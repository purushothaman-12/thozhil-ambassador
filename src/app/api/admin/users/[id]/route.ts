import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auditService } from '@/server/services/auditService';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError, ROLE_HIERARCHY } from '@/lib/permissions';
import { Role } from '@prisma/client';
import { z } from 'zod';

const updateUserPatchSchema = z.object({
  role: z.nativeEnum(Role).optional(),
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
  collegeId: z.string().trim().nullable().optional(),
  departmentId: z.string().trim().nullable().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const actor = await getSessionUser(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(actor.role, Permissions.USERS_READ);

    const targetUser = await prisma.user.findUnique({
      where: { id: params.id },
      include: {
        college: true,
        department: true,
        _count: {
          select: {
            submissions: true,
            badges: true,
            certificates: true,
            eventRegistrations: true,
          },
        },
      },
    });

    if (!targetUser) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    if (actor.role === Role.COLLEGE_ADMIN && targetUser.collegeId !== actor.collegeId) {
      return NextResponse.json({ success: false, error: 'Access restricted to your college' }, { status: 403 });
    }

    return NextResponse.json({ success: true, user: targetUser });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: error.message || 'Failed to fetch user' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const actor = await getSessionUser(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const validated = updateUserPatchSchema.parse(body);

    const targetUser = await prisma.user.findUnique({
      where: { id: params.id },
    });

    if (!targetUser) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // RBAC checks based on mutation intent
    if (validated.role !== undefined && validated.role !== targetUser.role) {
      assertPermission(actor.role, Permissions.USERS_CHANGE_ROLE);

      // Hierarchical protection: cannot elevate above or equal to your own level unless SUPER_ADMIN
      const actorLevel = ROLE_HIERARCHY[actor.role as Role] || 0;
      const targetNewLevel = ROLE_HIERARCHY[validated.role] || 0;
      if (actor.role !== Role.SUPER_ADMIN && targetNewLevel >= actorLevel) {
        throw new ForbiddenError('Cannot assign a role equal to or higher than your own.');
      }
    }

    if (validated.isActive !== undefined || validated.isVerified !== undefined || validated.collegeId !== undefined) {
      try {
        assertPermission(actor.role, Permissions.USERS_MANAGE);
      } catch {
        assertPermission(actor.role, Permissions.USERS_MANAGE_COLLEGE);
        if (targetUser.collegeId !== actor.collegeId) {
          throw new ForbiddenError('You can only manage users within your assigned college.');
        }
      }
    }

    const oldValues = {
      role: targetUser.role,
      isActive: targetUser.isActive,
      isVerified: targetUser.isVerified,
      collegeId: targetUser.collegeId,
      departmentId: targetUser.departmentId,
    };

    const updatedUser = await prisma.user.update({
      where: { id: params.id },
      data: {
        ...(validated.role !== undefined ? { role: validated.role } : {}),
        ...(validated.isActive !== undefined ? { isActive: validated.isActive } : {}),
        ...(validated.isVerified !== undefined ? { isVerified: validated.isVerified } : {}),
        ...(validated.collegeId !== undefined ? { collegeId: validated.collegeId } : {}),
        ...(validated.departmentId !== undefined ? { departmentId: validated.departmentId } : {}),
      },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        isActive: true,
        isVerified: true,
        collegeId: true,
        departmentId: true,
        updatedAt: true,
      },
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || null;
    const userAgent = req.headers.get('user-agent') || null;

    const auditAction =
      validated.role && validated.role !== targetUser.role
        ? `USER_PROMOTED_TO_${validated.role}`
        : 'USER_ROLE_OR_STATUS_UPDATED';

    const auditRecord = await auditService.logAction(
      actor.id,
      auditAction,
      'User',
      targetUser.id,
      oldValues,
      {
        role: updatedUser.role,
        isActive: updatedUser.isActive,
        isVerified: updatedUser.isVerified,
        collegeId: updatedUser.collegeId,
        departmentId: updatedUser.departmentId,
      },
      ipAddress,
      userAgent
    );

    return NextResponse.json({
      success: true,
      message: `User ${targetUser.name || targetUser.email || 'account'} updated to ${updatedUser.role}`,
      user: updatedUser,
      auditLogId: auditRecord.id,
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
    console.error(`[API /api/admin/users/${params.id} PATCH] Error:`, error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update user' },
      { status: 500 }
    );
  }
}
