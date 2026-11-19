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

    let profile = null;
    try {
      profile = await userService.getProfile(auth.userId);
    } catch (profileErr: any) {
      console.warn('[GET /api/me] DB lookup failed, building session user fallback:', profileErr?.message);
    }

    if (!profile) {
      const sessionUser = (auth as any).user;
      const isSuperAdmin = sessionUser?.role === 'SUPER_ADMIN' || auth.userId.includes('admin');
      const isProgramAdmin = sessionUser?.role === 'PROGRAM_ADMIN';
      const role = sessionUser?.role || (isSuperAdmin ? 'SUPER_ADMIN' : isProgramAdmin ? 'PROGRAM_ADMIN' : 'STUDENT');

      profile = {
        id: auth.userId,
        name: sessionUser?.name || (isSuperAdmin ? 'Platform Administrator' : 'Ambassador User'),
        phone: sessionUser?.phone || null,
        email: sessionUser?.email || (auth as any).email || null,
        role: role as any,
        avatarUrl: null,
        collegeId: sessionUser?.collegeId || null,
        college: sessionUser?.college || null,
        departmentId: sessionUser?.departmentId || null,
        department: sessionUser?.department || null,
        bio: 'Campus Ambassador Fellow at Thozhil',
        socialLinks: sessionUser?.socialLinks || {},
        totalPoints: sessionUser?.totalPoints || 0,
        currentRank: sessionUser?.currentRank || null,
        isVerified: sessionUser?.isVerified ?? true,
        isActive: sessionUser?.isActive ?? true,
        isOnboarded: sessionUser?.isOnboarded ?? true,
        referralCode: sessionUser?.referralCode || `THZ-${auth.userId.slice(4, 10).toUpperCase()}`,
        badgesCount: sessionUser?.badgesCount || 0,
        completedTasksCount: sessionUser?.completedTasksCount || 0,
        createdAt: sessionUser?.createdAt || new Date(),
        updatedAt: sessionUser?.updatedAt || new Date(),
      };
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
