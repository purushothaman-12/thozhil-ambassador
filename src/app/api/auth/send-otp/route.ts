import { NextRequest, NextResponse } from 'next/server';
import { sendOtpSchema } from '@/lib/validators';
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

    const validation = sendOtpSchema.safeParse(body);
    if (!validation.success) {
      const errorMessage = validation.error.errors
        .map((e) => e.message)
        .join(', ');
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 400 }
      );
    }

    const { identifier, channel } = validation.data;

    // Extract client IP address for dual-layer rate limiting
    const forwardedFor = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const clientIp = forwardedFor
      ? forwardedFor.split(',')[0].trim()
      : realIp?.trim() || '127.0.0.1';

    const result = await authService.sendOtp(identifier, clientIp, channel);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to dispatch verification code' },
        { status: result.status || 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      delivered: result.delivered ?? true,
      demoMode: result.demoMode ?? false,
      devOtp: result.devOtp,
      expiresInSeconds: result.expiresInSeconds ?? 300,
    });
  } catch (error: any) {
    console.error('Error in /api/auth/send-otp:', error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'An unexpected server error occurred.',
      },
      { status: 500 }
    );
  }
}
