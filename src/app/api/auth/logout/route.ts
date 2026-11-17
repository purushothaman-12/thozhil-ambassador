import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/server/services/authService';

export async function POST(request: NextRequest) {
  try {
    // Extract session token from cookie or authorization header
    const cookieToken = request.cookies.get('thozhil_session')?.value;
    const authHeader = request.headers.get('authorization');
    const headerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.substring(7).trim()
      : undefined;

    const sessionToken = cookieToken || headerToken;

    if (sessionToken) {
      await authService.logout(sessionToken);
    }

    const response = NextResponse.json({
      success: true,
      message: 'Logged out successfully',
    });

    // Clear session cookie
    response.cookies.delete('thozhil_session');
    response.cookies.set('thozhil_session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error('Error in /api/auth/logout:', error);
    return NextResponse.json(
      { success: false, error: 'An error occurred while logging out.' },
      { status: 500 }
    );
  }
}
