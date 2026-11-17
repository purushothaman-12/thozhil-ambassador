import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { updateCampaignSchema } from '@/lib/validators';
import { auditService } from '@/server/services/auditService';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.ADMIN_ACCESS);

    const campaign = await prisma.taskCampaign.findUnique({
      where: { id: params.id },
      include: {
        tasks: true,
        _count: { select: { tasks: true } },
      },
    });

    if (!campaign) {
      return NextResponse.json({ success: false, error: 'Campaign not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, campaign });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: error.message || 'Failed to fetch campaign' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.CAMPAIGNS_MANAGE);

    const body = await req.json().catch(() => ({}));
    const validated = updateCampaignSchema.parse(body);

    const target = await prisma.taskCampaign.findUnique({
      where: { id: params.id },
    });

    if (!target) {
      return NextResponse.json({ success: false, error: 'Campaign not found' }, { status: 404 });
    }

    const updated = await prisma.taskCampaign.update({
      where: { id: params.id },
      data: {
        ...(validated.title !== undefined ? { title: validated.title } : {}),
        ...(validated.slug !== undefined ? { slug: validated.slug } : {}),
        ...(validated.description !== undefined ? { description: validated.description } : {}),
        ...(validated.bannerUrl !== undefined ? { bannerUrl: validated.bannerUrl } : {}),
        ...(validated.startDate !== undefined ? { startDate: validated.startDate } : {}),
        ...(validated.endDate !== undefined ? { endDate: validated.endDate } : {}),
        ...(validated.isActive !== undefined ? { isActive: validated.isActive } : {}),
      },
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || null;
    const userAgent = req.headers.get('user-agent') || null;

    await auditService.logAction(
      user.id,
      'CAMPAIGN_UPDATED',
      'TaskCampaign',
      target.id,
      { title: target.title, isActive: target.isActive },
      { title: updated.title, isActive: updated.isActive },
      ipAddress,
      userAgent
    );

    return NextResponse.json({
      success: true,
      message: 'Campaign updated successfully',
      campaign: updated,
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
    return NextResponse.json({ success: false, error: error.message || 'Failed to update campaign' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.CAMPAIGNS_MANAGE);

    const target = await prisma.taskCampaign.findUnique({
      where: { id: params.id },
    });

    if (!target) {
      return NextResponse.json({ success: false, error: 'Campaign not found' }, { status: 404 });
    }

    await prisma.taskCampaign.delete({
      where: { id: params.id },
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || null;
    const userAgent = req.headers.get('user-agent') || null;

    await auditService.logAction(
      user.id,
      'CAMPAIGN_DELETED',
      'TaskCampaign',
      target.id,
      { title: target.title, slug: target.slug },
      null,
      ipAddress,
      userAgent
    );

    return NextResponse.json({
      success: true,
      message: 'Campaign deleted successfully',
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: error.message || 'Failed to delete campaign' }, { status: 500 });
  }
}
