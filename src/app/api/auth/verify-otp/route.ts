import { NextRequest, NextResponse } from 'next/server';
import { verifyOtpSchema } from '@/lib/validators';
import { authService } from '@/server/services/authService';

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON request body' },
        { status: 400 }
      );
    }

    const validation = verifyOtpSchema.safeParse(body);
    if (!validation.success) {
      const errorMessage = validation.error.errors
        .map((e) => e.message)
        .join(', ');
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 400 }
      );
    }

    const { identifier, otp } = validation.data;

    const userAgent = request.headers.get('user-agent') || undefined;
    const forwardedFor = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const clientIp = forwardedFor
      ? forwardedFor.split(',')[0].trim()
      : realIp?.trim() || '127.0.0.1';

    const result = await authService.verifyOtp(identifier, otp, userAgent, clientIp);

    if (!result.success || !result.sessionToken) {
      return NextResponse.json(
        { success: false, error: result.error || 'Verification failed' },
        { status: result.status || 400 }
      );
    }

    const response = NextResponse.json({
      success: true,
      user: result.user,
      isNewUser: result.isNewUser,
      sessionToken: result.sessionToken,
    });

    // Set HttpOnly; Secure; SameSite=Lax cookie for 7 days
    const maxAge = 7 * 24 * 60 * 60; // 7 days in seconds
    response.cookies.set('thozhil_session', result.sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge,
    });

    return response;
  } catch (error: any) {
    console.error('Error in /api/auth/verify-otp:', error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'An unexpected server error occurred during verification.',
      },
      { status: 500 }
    );
  }
}
