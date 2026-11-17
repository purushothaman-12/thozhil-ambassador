import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { auditService } from '@/server/services/auditService';
import { dataRequestProcessSchema } from '@/lib/validators';
import { DataRequestStatus } from '@prisma/client';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.DATA_REQUESTS_MANAGE);

    const body = await req.json().catch(() => ({}));
    const validated = dataRequestProcessSchema.parse({
      requestId: params.id,
      ...body,
    });

    const targetRequest = await prisma.dataRequest.findUnique({
      where: { id: params.id },
      include: { user: true },
    });

    if (!targetRequest) {
      return NextResponse.json({ success: false, error: 'Data request not found' }, { status: 404 });
    }

    const updated = await prisma.dataRequest.update({
      where: { id: params.id },
      data: {
        status: validated.status as DataRequestStatus,
        details: validated.details ?? targetRequest.details,
        responseFileUrl: validated.responseFileUrl ?? targetRequest.responseFileUrl,
        completedAt:
          validated.status === 'COMPLETED' || validated.status === 'REJECTED'
            ? new Date()
            : targetRequest.completedAt,
      },
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || null;
    const userAgent = req.headers.get('user-agent') || null;

    await auditService.logAction(
      user.id,
      'DATA_REQUEST_PROCESSED',
      'DataRequest',
      updated.id,
      { status: targetRequest.status },
      { status: updated.status, details: updated.details },
      ipAddress,
      userAgent
    );

    return NextResponse.json({
      success: true,
      message: 'Data request updated successfully',
      dataRequest: updated,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    if (error.name === 'ZodError') {
      return NextResponse.json({ success: false, error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error(`[API /api/admin/legal/requests/${params.id} PATCH] Error:`, error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update data request' },
      { status: 500 }
    );
  }
}
