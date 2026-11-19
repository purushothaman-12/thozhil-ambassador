import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { createCampaignSchema } from '@/lib/validators';
import { auditService } from '@/server/services/auditService';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.ADMIN_ACCESS);

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || undefined;
    const activeParam = searchParams.get('isActive');

    let campaigns: any[] = [];
    try {
      campaigns = await prisma.taskCampaign.findMany({
        where: {
          ...(activeParam !== null ? { isActive: activeParam === 'true' } : {}),
          ...(search
            ? {
                OR: [
                  { title: { contains: search, mode: 'insensitive' } },
                  { description: { contains: search, mode: 'insensitive' } },
                ],
              }
            : {}),
        },
        include: {
          tasks: {
            select: {
              id: true,
              title: true,
              points: true,
              status: true,
              _count: { select: { submissions: true } },
            },
          },
          _count: {
            select: { tasks: true },
          },
        },
        orderBy: { startDate: 'desc' },
      });
    } catch (dbErr: any) {
      console.warn('[API /api/admin/campaigns GET] DB query failed:', dbErr?.message);
      campaigns = [];
    }

    return NextResponse.json({
      success: true,
      campaigns,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    console.error('[API /api/admin/campaigns GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to list campaigns' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.CAMPAIGNS_MANAGE);

    const body = await req.json().catch(() => ({}));
    const validated = createCampaignSchema.parse(body);

    const existingSlug = await prisma.taskCampaign.findUnique({
      where: { slug: validated.slug },
    });

    let slug = validated.slug;
    if (existingSlug) {
      slug = `${validated.slug}-${Date.now().toString(36)}`;
    }

    const campaign = await prisma.taskCampaign.create({
      data: {
        title: validated.title,
        slug,
        description: validated.description,
        bannerUrl: validated.bannerUrl,
        startDate: validated.startDate,
        endDate: validated.endDate,
        isActive: validated.isActive ?? true,
      },
      include: {
        _count: { select: { tasks: true } },
      },
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || null;
    const userAgent = req.headers.get('user-agent') || null;

    await auditService.logAction(
      user.id,
      'CAMPAIGN_CREATED',
      'TaskCampaign',
      campaign.id,
      null,
      { title: campaign.title, slug: campaign.slug },
      ipAddress,
      userAgent
    );

    return NextResponse.json(
      {
        success: true,
        message: 'Campaign created successfully',
        campaign,
      },
      { status: 201 }
    );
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
    console.error('[API /api/admin/campaigns POST] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create campaign' },
      { status: 500 }
    );
  }
}
