import { NextRequest, NextResponse } from 'next/server';
import { certificateService } from '@/server/services/certificateService';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.CERTIFICATES_READ_SELF);

    const certificates = await certificateService.getUserCertificates(user.id);

    return NextResponse.json({
      success: true,
      certificates,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    console.error('[API /api/certificates GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch certificates' },
      { status: 500 }
    );
  }
}
