import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SESSION_COOKIE_NAME = 'thozhil_session';

const ADMIN_ROLES = new Set<string>([
  'MENTOR',
  'COLLEGE_ADMIN',
  'PROGRAM_ADMIN',
  'SUPER_ADMIN',
]);

const PROTECTED_STUDENT_ROUTES = [
  '/dashboard',
  '/profile',
  '/tasks',
  '/submissions',
  '/my-events',
  '/certificates',
  '/badges',
  '/notifications',
  '/settings',
];

/**
 * Constant-time string equality check to prevent timing attacks.
 */
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

/**
 * Cryptographically verifies HMAC-SHA256 signature using Edge-compatible Web Crypto API.
 */
async function verifyTokenSignature(
  rawToken: string,
  role: string,
  signature: string,
  secret: string
): Promise<boolean> {
  try {
    const encoder = new TextEncoder();
    const data = `${rawToken}.${role}`;
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signatureBuffer = await crypto.subtle.sign(
      'HMAC',
      key,
      encoder.encode(data)
    );
    const expectedSignature = Array.from(new Uint8Array(signatureBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    return constantTimeEqual(expectedSignature, signature);
  } catch {
    return false;
  }
}

/**
 * Decodes and verifies the role stored within a signed session token.
 */
async function getVerifiedRoleFromToken(token: string): Promise<string | null> {
  if (!token || !token.includes('.')) {
    return null;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }

  const [rawToken, role, signature] = parts;
  if (!rawToken || !role || !signature) {
    return null;
  }

  const secret = process.env.SESSION_SECRET || 'thozhil-platform-session-default-secret-dev-only';
  const isValid = await verifyTokenSignature(rawToken, role, signature, secret);
  return isValid ? role : null;
}

/**
 * Resolves user role for admin authorization via signed token, signed companion cookie, or Edge Redis lookup.
 */
async function getRoleForSession(request: NextRequest, token: string): Promise<string | null> {
  // 1. Signed token payload (<rawToken>.<role>.<sig>)
  const signedRole = await getVerifiedRoleFromToken(token);
  if (signedRole) {
    return signedRole;
  }

  // 2. Signed companion role cookie: <role>.<sig>
  const rawToken = token.includes('.') ? token.split('.')[0] : token;
  const roleCookie = request.cookies.get('thozhil_role')?.value;
  if (roleCookie && roleCookie.includes('.')) {
    const [role, sig] = roleCookie.split('.');
    const secret = process.env.SESSION_SECRET || 'thozhil-platform-session-default-secret-dev-only';
    const isValid = await verifyTokenSignature(rawToken, role, sig, secret);
    if (isValid) {
      return role;
    }
  }

  // 3. Upstash Redis REST query (supported in Edge runtime)
  try {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (url && redisToken && !url.includes('example.upstash.io') && !url.includes('placeholder')) {
      const res = await fetch(`${url}/get/session:${rawToken}:role`, {
        headers: { Authorization: `Bearer ${redisToken}` },
        signal: AbortSignal.timeout(1000),
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string };
        if (json?.result) {
          return json.result;
        }
      }
    }
  } catch {}

  return null;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Allow static assets, Next.js system routes, and favicon
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.match(/\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2)$/)
  ) {
    return NextResponse.next();
  }

  // 2. Allow public auth endpoints unconditionally
  if (pathname.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // 3. Allow public verification endpoints
  if (pathname.startsWith('/verify')) {
    return NextResponse.next();
  }

  // Extract session token from cookie
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = Boolean(sessionCookie && sessionCookie.trim().length > 0);

  // Check if route is an admin route (/admin, /admin/*, /api/admin, /api/admin/*)
  const isAdminRoute =
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/api/admin' ||
    pathname.startsWith('/api/admin/');

  if (isAdminRoute) {
    // Unauthenticated: redirect to login or return 401
    if (!isAuthenticated) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized: Authentication required' },
          { status: 401 }
        );
      }
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Authenticated: verify role
    const verifiedRole = await getRoleForSession(request, sessionCookie!);
    const hasAdminRole = Boolean(verifiedRole && ADMIN_ROLES.has(verifiedRole));

    if (!hasAdminRole) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { success: false, error: 'Forbidden: Insufficient privileges for admin resource' },
          { status: 403 }
        );
      }
      // Redirect non-admin user to student dashboard
      const dashboardUrl = new URL('/dashboard', request.url);
      return NextResponse.redirect(dashboardUrl);
    }

    // Admin authorized
    return NextResponse.next();
  }

  // Check if route is a protected student route
  const isProtectedStudentRoute = PROTECTED_STUDENT_ROUTES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + '/')
  );

  if (isProtectedStudentRoute) {
    if (!isAuthenticated) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { success: false, error: 'Unauthorized: Authentication required' },
          { status: 401 }
        );
      }
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // Allow all other public routes (e.g. /, /about, /program, /leaderboard, /resources, /faq, /contact, /legal, /login, /verify-otp, /onboarding)
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - static files with extensions
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2)$).*)',
  ],
};
