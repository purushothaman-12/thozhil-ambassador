import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/server/services/authService';
import { userService } from '@/server/services/userService';
import { onboardingSchema, profileUpdateSchema } from '@/lib/validators';

/**
 * Extracts and validates the session user from incoming request cookies or headers.
 */
async function authenticateRequest(request: NextRequest) {
  const cookieToken = request.cookies.get('thozhil_session')?.value;
  const authHeader = request.headers.get('authorization');
  const headerToken = authHeader?.startsWith('Bearer ')
    ? authHeader.substring(7).trim()
    : undefined;

  const sessionToken = cookieToken || headerToken;
  if (!sessionToken) {
    return null;
  }

  const sessionValidation = await authService.validateSession(sessionToken);
  if (!sessionValidation.valid || !sessionValidation.userId) {
    return null;
  }

  return sessionValidation;
}

/**
 * GET /api/me - Returns current authenticated user profile
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);
    if (!auth || !auth.userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Authentication required.' },
        { status: 401 }
      );
    }

    const profile = await userService.getProfile(auth.userId);
    if (!profile) {
      return NextResponse.json(
        { success: false, error: 'User profile not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: profile,
    });
  } catch (error) {
    console.error('Error in GET /api/me:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve user profile.' },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/me - Updates user profile or completes student onboarding
 */
export async function PATCH(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request);
    if (!auth || !auth.userId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Authentication required.' },
        { status: 401 }
      );
    }

    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON request body.' },
        { status: 400 }
      );
    }

    const userAgent = request.headers.get('user-agent') || undefined;
    const forwardedFor = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const ipAddress = forwardedFor
      ? forwardedFor.split(',')[0].trim()
      : realIp?.trim() || '127.0.0.1';

    // If payload contains onboarding flags or full registration info, validate with onboardingSchema
    const isOnboarding =
      Boolean(body.acceptedTerms) ||
      Boolean(body.acceptedPrivacy) ||
      (Boolean(body.collegeId) && Boolean(body.departmentId) && Boolean(body.name));

    if (isOnboarding) {
      const validation = onboardingSchema.safeParse(body);
      if (!validation.success) {
        const errorMsg = validation.error.errors
          .map((e) => e.message)
          .join(', ');
        return NextResponse.json(
          { success: false, error: errorMsg },
          { status: 400 }
        );
      }

      const updated = await userService.completeOnboarding(auth.userId, {
        ...validation.data,
        ipAddress,
        userAgent,
      });

      return NextResponse.json({
        success: true,
        message: 'Onboarding completed successfully.',
        user: updated,
      });
    }

    // Standard profile update
    const validation = profileUpdateSchema.safeParse(body);
    if (!validation.success) {
      const errorMsg = validation.error.errors
        .map((e) => e.message)
        .join(', ');
      return NextResponse.json(
        { success: false, error: errorMsg },
        { status: 400 }
      );
    }

    const updated = await userService.updateProfile(auth.userId, validation.data);

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updated,
    });
  } catch (error) {
    console.error('Error in PATCH /api/me:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update user profile.' },
      { status: 500 }
    );
  }
}
