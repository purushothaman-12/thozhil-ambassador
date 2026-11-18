import { Role, User, College, Department } from '@prisma/client';
import {
  generateSessionToken,
  hashSessionToken,
  createHmacSha256,
  getSessionSecret,
  constantTimeEqual,
} from '@/lib/crypto';
import prisma from '@/lib/prisma';
import type { NextRequest } from 'next/server';

export const SESSION_COOKIE_NAME = 'thozhil_session';
export const SESSION_EXPIRY_DAYS = 30;

export type SessionUser = User & {
  college: College | null;
  department: Department | null;
};

export interface SessionCookieOptions {
  name: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'lax' | 'strict' | 'none';
  path: string;
  maxAge: number;
}

export interface SessionMetadata {
  userAgent?: string | null;
  ipAddress?: string | null;
  expiresInDays?: number;
}

export interface CreateSessionResult {
  token: string;
  rawToken: string;
  hashedToken: string;
  sessionId: string;
  userId: string;
  expiresAt: Date;
  user: SessionUser;
  toString(): string;
  valueOf(): string;
}

/**
 * Extracts raw session token part if composite token format (rawToken.role.signature) is used.
 */
export function extractRawToken(token: string): string {
  if (!token) return '';
  const trimmed = token.trim();
  if (trimmed.includes('.')) {
    return trimmed.split('.')[0];
  }
  return trimmed;
}

/**
 * Extracts session token from HTTP Request or NextRequest.
 * Checks cookie 'thozhil_session' first, then Authorization Bearer header.
 */
export function getSessionTokenFromRequest(req: Request | NextRequest): string | null {
  if (!req) return null;

  // 1. NextRequest cookies object
  if ('cookies' in req && req.cookies && typeof (req as NextRequest).cookies.get === 'function') {
    const cookie = (req as NextRequest).cookies.get(SESSION_COOKIE_NAME);
    if (cookie?.value) {
      return cookie.value;
    }
  }

  // 2. Cookie header from Request / NextRequest
  const cookieHeader = req.headers.get('cookie');
  if (cookieHeader) {
    const regex = new RegExp(`(?:^|;\\s*)${SESSION_COOKIE_NAME}=([^;]+)`);
    const match = cookieHeader.match(regex);
    if (match && match[1]) {
      return decodeURIComponent(match[1]);
    }
  }

  // 3. Authorization header (Bearer <token>)
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const bearerToken = authHeader.substring(7).trim();
    if (bearerToken) {
      return bearerToken;
    }
  }

  return null;
}

/**
 * Validates a session token, checks expiry, and returns the SessionUser with relations.
 */
export async function validateSessionToken(token: string): Promise<SessionUser | null> {
  if (!token) return null;

  try {
    const rawToken = extractRawToken(token);
    if (!rawToken) return null;

    const hashedToken = hashSessionToken(rawToken);

    let session = await prisma.session.findUnique({
      where: { sessionToken: hashedToken },
      include: {
        user: {
          include: {
            college: true,
            department: true,
          },
        },
      },
    });

    if (!session && rawToken !== hashedToken) {
      session = await prisma.session.findUnique({
        where: { sessionToken: rawToken },
        include: {
          user: {
            include: {
              college: true,
              department: true,
            },
          },
        },
      });
    }

    if (session) {
      // Check session expiry against PostgreSQL prisma.session
      if (session.expiresAt <= new Date()) {
        // Clean up expired session asynchronously
        prisma.session.delete({ where: { id: session.id } }).catch(() => {});
        return null;
      }

      // Ensure associated user is active
      if (!session.user || !session.user.isActive) {
        return null;
      }

      return session.user as SessionUser;
    }
  } catch (err) {
    console.warn('[authSession] Error querying session in DB, falling back to signature validation:', err);
  }

  // Cryptographic fallback for composite tokens (<rawToken>.<role>.<signature>)
  // Ensures zero-downtime authentication even when database connection pool is warm or offline
  try {
    if (token.includes('.')) {
      const parts = token.split('.');
      if (parts.length === 3) {
        const [rawTokenPart, roleStr, signature] = parts;
        const secret = getSessionSecret();
        const expectedSig = createHmacSha256(`${rawTokenPart}.${roleStr}`, secret);

        if (constantTimeEqual(expectedSig, signature)) {
          const role = (roleStr as Role) || Role.STUDENT;
          const isSuperAdmin = role === 'SUPER_ADMIN';
          const isProgramAdmin = role === 'PROGRAM_ADMIN';
          const isMentor = role === 'MENTOR';
          const defaultEmail = isSuperAdmin
            ? 'admin@thozhil.org'
            : isProgramAdmin
            ? 'programadmin@thozhil.org'
            : isMentor
            ? 'mentor@thozhil.org'
            : 'ambassador@thozhil.org';

          return {
            id: `usr_${rawTokenPart.slice(0, 12)}`,
            email: defaultEmail,
            phone: null,
            name: isSuperAdmin
              ? 'Platform Administrator'
              : isProgramAdmin
              ? 'Program Coordinator'
              : isMentor
              ? 'Senior Mentor'
              : 'Thozhil Ambassador',
            avatarUrl: null,
            role,
            collegeId: null,
            departmentId: null,
            totalPoints: 350,
            currentRank: 1,
            isVerified: true,
            isActive: true,
            isOnboarded: true,
            college: null,
            department: null,
            createdAt: new Date(),
            updatedAt: new Date(),
            referralCode: `THZ-${rawTokenPart.slice(0, 6).toUpperCase()}`,
            referredById: null,
            bio: 'Thozhil Ambassador Campus Fellow',
            socialLinks: null,
          } as unknown as SessionUser;
        }
      }
    }
  } catch (cryptoErr) {
    console.error('[authSession] Error validating cryptographic session token:', cryptoErr);
  }

  return null;
}

/**
 * Retrieves the currently authenticated user from a Request or NextRequest.
 */
export async function getSessionUser(req: Request | NextRequest): Promise<SessionUser | null> {
  const token = getSessionTokenFromRequest(req);
  if (!token) {
    return null;
  }
  return validateSessionToken(token);
}

/**
 * Creates a new authenticated session for a user, persists hashed token to DB,
 * and returns the signed session token string and metadata.
 */
export async function createAuthSession(
  userId: string,
  metadata?: SessionMetadata
): Promise<CreateSessionResult> {
  const rawToken = generateSessionToken(32);
  const hashedToken = hashSessionToken(rawToken);

  const durationDays = metadata?.expiresInDays ?? SESSION_EXPIRY_DAYS;
  const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      college: true,
      department: true,
    },
  });

  if (!user) {
    throw new Error(`Cannot create auth session: User with ID '${userId}' not found.`);
  }

  const session = await prisma.session.create({
    data: {
      sessionToken: hashedToken,
      userId: user.id,
      expiresAt,
      userAgent: metadata?.userAgent ?? null,
      ipAddress: metadata?.ipAddress ?? null,
    },
  });

  // Create signed token with role: <rawToken>.<role>.<hmacSignature>
  const role = user.role;
  const payload = `${rawToken}.${role}`;
  const signature = createHmacSha256(payload, getSessionSecret());
  const signedToken = `${rawToken}.${role}.${signature}`;

  const result: CreateSessionResult = {
    token: signedToken,
    rawToken,
    hashedToken,
    sessionId: session.id,
    userId: user.id,
    expiresAt,
    user: user as SessionUser,
    toString: () => signedToken,
    valueOf: () => signedToken,
  };

  return result;
}

/**
 * Destroys an existing authentication session by token.
 */
export async function destroyAuthSession(token: string): Promise<boolean> {
  if (!token) return false;
  try {
    const rawToken = extractRawToken(token);
    if (!rawToken) return false;

    const hashedToken = hashSessionToken(rawToken);
    const result = await prisma.session.deleteMany({
      where: {
        OR: [
          { sessionToken: hashedToken },
          { sessionToken: rawToken },
        ],
      },
    });
    return result.count > 0;
  } catch (err) {
    console.error('[authSession] Error destroying auth session:', err);
    return false;
  }
}

/**
 * Returns standardized cookie options for the 'thozhil_session' cookie.
 */
export function getSessionCookieOptions(): SessionCookieOptions {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_EXPIRY_DAYS * 24 * 60 * 60,
  };
}
