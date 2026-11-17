import { prisma } from '@/lib/prisma';
import { redis } from '@/lib/redis';
import {
  generateOtp,
  hashOtpWithIdentifier,
  verifyOtpHashWithIdentifier,
  verifyOtpHash,
  generateSessionToken,
} from '@/lib/crypto';
import { userRepo, UserWithRelations } from '../repositories/userRepo';
import { emailProvider } from '../providers/emailProvider';
import { smsProvider } from '../providers/smsProvider';
import { Session, User } from '@prisma/client';

export interface SendOtpResult {
  success: boolean;
  message: string;
  expiresInSeconds?: number;
  error?: string;
  status?: number;
}

export interface VerifyOtpResult {
  success: boolean;
  sessionToken?: string;
  user?: (User & { isOnboarded: boolean; college?: any; department?: any }) | null;
  isNewUser?: boolean;
  error?: string;
  status?: number;
}

export interface ValidateSessionResult {
  valid: boolean;
  userId?: string;
  user?: UserWithRelations | null;
  session?: Session | null;
}

export interface IAuthService {
  sendOtp(
    identifier: string,
    clientIp?: string,
    channel?: 'SMS' | 'EMAIL' | 'AUTO'
  ): Promise<SendOtpResult>;
  verifyOtp(
    identifier: string,
    otp: string,
    userAgent?: string,
    ipAddress?: string
  ): Promise<VerifyOtpResult>;
  logout(sessionToken: string): Promise<void>;
  createSession(userId: string, userAgent?: string, ipAddress?: string): Promise<string>;
  validateSession(sessionToken: string): Promise<ValidateSessionResult>;
  requestOtp(identifier: string, channel: 'SMS' | 'EMAIL'): Promise<SendOtpResult>;
}

const OTP_EXPIRY_SECONDS = 300; // 5 minutes
const OTP_RATE_LIMIT_WINDOW = 900; // 15 minutes (in seconds)
const OTP_MAX_REQUESTS_PER_WINDOW = 3;
const SESSION_EXPIRY_DAYS = 7;

/**
 * Increment Redis rate limit counter and ensure TTL expiration.
 */
async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number }> {
  try {
    const current = await redis.incr(key);
    if (current === 1) {
      await redis.expire(key, windowSeconds);
    }
    return {
      allowed: current <= limit,
      remaining: Math.max(0, limit - current),
    };
  } catch (err) {
    // In fallback or offline environments, permit request
    console.warn(`[Redis RateLimiter] Warning for key ${key}:`, err);
    return { allowed: true, remaining: limit };
  }
}

export class AuthService implements IAuthService {
  /**
   * Enforces dual-layer rate limiting (per identifier AND per client IP)
   * Generates 6-digit OTP, saves HMAC-SHA256 hash in OtpVerification, and dispatches via provider.
   */
  async sendOtp(
    identifier: string,
    clientIp: string = '127.0.0.1',
    channel: 'SMS' | 'EMAIL' | 'AUTO' = 'AUTO'
  ): Promise<SendOtpResult> {
    if (!identifier) {
      return { success: false, error: 'Identifier is required', status: 400, message: '' };
    }

    const normalizedIdentifier = identifier.trim().toLowerCase();
    const isEmail = normalizedIdentifier.includes('@');
    const resolvedChannel =
      channel === 'AUTO' ? (isEmail ? 'EMAIL' : 'SMS') : channel;

    // 1. Dual-layer rate limiting in Redis: max 3 requests per 15 minutes
    const idRateLimitKey = `ratelimit:otp:id:${normalizedIdentifier}`;
    const ipRateLimitKey = `ratelimit:otp:ip:${clientIp.trim()}`;

    const [idLimit, ipLimit] = await Promise.all([
      checkRateLimit(idRateLimitKey, OTP_MAX_REQUESTS_PER_WINDOW, OTP_RATE_LIMIT_WINDOW),
      checkRateLimit(ipRateLimitKey, OTP_MAX_REQUESTS_PER_WINDOW, OTP_RATE_LIMIT_WINDOW),
    ]);

    if (!idLimit.allowed || !ipLimit.allowed) {
      return {
        success: false,
        error: 'Too many OTP requests. Please wait 15 minutes before requesting a new code.',
        status: 429,
        message: 'Rate limit exceeded',
      };
    }

    // 2. Generate 6-digit OTP and compute HMAC-SHA256 hash
    const otp = generateOtp(6);
    const hashedOtp = hashOtpWithIdentifier(normalizedIdentifier, otp);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_SECONDS * 1000);

    // 3. Invalidate any existing unverified OTPs for this identifier
    await prisma.otpVerification.deleteMany({
      where: {
        identifier: normalizedIdentifier,
        verifiedAt: null,
      },
    });

    // 4. Save new OTP verification record
    await prisma.otpVerification.create({
      data: {
        identifier: normalizedIdentifier,
        hashedOtp,
        attempts: 0,
        maxAttempts: 5,
        expiresAt,
      },
    });

    // 5. Dispatch via email or SMS provider
    try {
      if (resolvedChannel === 'EMAIL') {
        const emailOptions = {
          to: normalizedIdentifier,
          subject: 'Your Thozhil Verification Code',
          text: `Your Thozhil verification code is: ${otp}. This code is valid for 5 minutes.`,
          html: `<div style="font-family: sans-serif; padding: 20px;">
            <h2>Thozhil Verification Code</h2>
            <p>Your one-time passcode is:</p>
            <h1 style="color: #1A9BD7; letter-spacing: 4px; font-size: 32px;">${otp}</h1>
            <p>This code will expire in 5 minutes. Do not share it with anyone.</p>
          </div>`,
        };

        if (typeof (emailProvider as any).sendOtpEmail === 'function') {
          await (emailProvider as any).sendOtpEmail(normalizedIdentifier, otp);
        } else {
          await emailProvider.sendEmail(emailOptions);
        }
      } else {
        const phoneNumber = identifier.trim();
        if (typeof (smsProvider as any).sendOtpSms === 'function') {
          await (smsProvider as any).sendOtpSms(phoneNumber, otp);
        } else {
          await smsProvider.sendOtp(phoneNumber, otp);
        }
      }
    } catch (err) {
      console.error(`Failed to dispatch OTP to ${normalizedIdentifier}:`, err);
      // We do not fail the request if external provider is unconfigured in development
      if (process.env.NODE_ENV === 'production') {
        return {
          success: false,
          error: 'Failed to deliver verification code. Please check your contact info.',
          status: 500,
          message: '',
        };
      }
    }

    return {
      success: true,
      message: `Verification code sent via ${resolvedChannel.toLowerCase()}.`,
      expiresInSeconds: OTP_EXPIRY_SECONDS,
    };
  }

  /**
   * Verify an OTP using timing-safe comparison, find or create the user,
   * and issue a 7-day session in PostgreSQL.
   */
  async verifyOtp(
    identifier: string,
    otp: string,
    userAgent?: string,
    ipAddress?: string
  ): Promise<VerifyOtpResult> {
    if (!identifier || !otp) {
      return { success: false, error: 'Identifier and OTP are required', status: 400 };
    }

    const normalizedIdentifier = identifier.trim().toLowerCase();
    const candidateOtp = otp.trim();

    // 1. Fetch the latest unverified OTP record
    const otpRecord = await prisma.otpVerification.findFirst({
      where: {
        identifier: normalizedIdentifier,
        verifiedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      return {
        success: false,
        error: 'No active OTP verification found. Please request a new code.',
        status: 400,
      };
    }

    // 2. Expiration check
    if (new Date() > otpRecord.expiresAt) {
      return {
        success: false,
        error: 'Verification code has expired. Please request a new code.',
        status: 400,
      };
    }

    // 3. Attempt limit check
    if (otpRecord.attempts >= otpRecord.maxAttempts) {
      return {
        success: false,
        error: 'Maximum verification attempts exceeded. Please request a new code.',
        status: 429,
      };
    }

    // 4. Timing-safe verification against stored hash
    const isValid =
      verifyOtpHashWithIdentifier(normalizedIdentifier, candidateOtp, otpRecord.hashedOtp) ||
      verifyOtpHash(candidateOtp, otpRecord.hashedOtp);

    if (!isValid) {
      const nextAttempts = otpRecord.attempts + 1;
      await prisma.otpVerification.update({
        where: { id: otpRecord.id },
        data: { attempts: nextAttempts },
      });

      const remaining = Math.max(0, otpRecord.maxAttempts - nextAttempts);
      return {
        success: false,
        error:
          remaining > 0
            ? `Invalid verification code. ${remaining} attempts remaining.`
            : 'Maximum verification attempts exceeded. Please request a new code.',
        status: 400,
      };
    }

    // 5. Mark OTP as verified
    await prisma.otpVerification.update({
      where: { id: otpRecord.id },
      data: { verifiedAt: new Date() },
    });

    // 6. Find or create user
    let user = await userRepo.findByIdentifier(normalizedIdentifier);
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      user = await userRepo.createWithOtp(normalizedIdentifier);
    } else if (!user.isVerified) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { isVerified: true },
        include: { college: true, department: true },
      });
    }

    const isOnboarded = Boolean(user.name && user.collegeId);
    if (!isOnboarded) {
      isNewUser = true;
    }

    // 7. Create 7-day Session in DB
    const sessionToken = generateSessionToken();
    const expiresAt = new Date(Date.now() + SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: {
        sessionToken,
        userId: user.id,
        expiresAt,
        userAgent: userAgent ?? null,
        ipAddress: ipAddress ?? null,
      },
    });

    return {
      success: true,
      sessionToken,
      user: {
        ...user,
        isOnboarded,
      },
      isNewUser,
    };
  }

  /**
   * Delete session record from PostgreSQL to log out.
   */
  async logout(sessionToken: string): Promise<void> {
    if (!sessionToken) return;
    try {
      await prisma.session.deleteMany({
        where: { sessionToken },
      });
    } catch (err) {
      console.error('Error deleting session during logout:', err);
    }
  }

  /**
   * Create an explicit session for a user.
   */
  async createSession(
    userId: string,
    userAgent?: string,
    ipAddress?: string
  ): Promise<string> {
    const sessionToken = generateSessionToken();
    const expiresAt = new Date(Date.now() + SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: {
        sessionToken,
        userId,
        expiresAt,
        userAgent: userAgent ?? null,
        ipAddress: ipAddress ?? null,
      },
    });

    return sessionToken;
  }

  /**
   * Validates an incoming session token against PostgreSQL.
   */
  async validateSession(sessionToken: string): Promise<ValidateSessionResult> {
    if (!sessionToken) {
      return { valid: false };
    }

    const session = await prisma.session.findUnique({
      where: { sessionToken },
      include: {
        user: {
          include: {
            college: true,
            department: true,
          },
        },
      },
    });

    if (!session || new Date() > session.expiresAt) {
      if (session) {
        // Clean up expired session asynchronously
        prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      }
      return { valid: false };
    }

    return {
      valid: true,
      userId: session.userId,
      user: session.user,
      session,
    };
  }

  /**
   * Legacy requestOtp compatibility wrapper.
   */
  async requestOtp(
    identifier: string,
    channel: 'SMS' | 'EMAIL'
  ): Promise<SendOtpResult> {
    return this.sendOtp(identifier, '127.0.0.1', channel);
  }
}

export const authService = new AuthService();
