import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auditService } from '@/server/services/auditService';
import { taskRepo } from '@/server/repositories/taskRepo';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { createTaskSchema } from '@/lib/validators';
import { TaskStatus, Prisma, Role } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.TASKS_READ);

    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get('categoryId') || undefined;
    const campaignId = searchParams.get('campaignId') || undefined;
    let collegeId = searchParams.get('collegeId') || undefined;
    const status = searchParams.get('status') as TaskStatus | null;
    const search = searchParams.get('search') || undefined;
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
    const skip = (page - 1) * limit;

    const where: Prisma.TaskWhereInput = {
      ...(categoryId ? { categoryId } : {}),
      ...(campaignId ? { campaignId } : {}),
      ...(status ? { status } : {}),
      ...(user.role === Role.COLLEGE_ADMIN
        ? {
            OR: [{ collegeId: user.collegeId }, { collegeId: null }],
          }
        : collegeId
        ? { collegeId }
        : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    let tasks: any[] = [];
    let total = 0;

    try {
      const [dbTasks, dbTotal] = await Promise.all([
        prisma.task.findMany({
          where,
          include: {
            category: { select: { id: true, name: true, slug: true, color: true } },
            campaign: { select: { id: true, title: true, slug: true } },
            college: { select: { id: true, name: true, code: true } },
            _count: { select: { submissions: true } },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.task.count({ where }),
      ]);
      tasks = dbTasks;
      total = dbTotal;
    } catch (dbErr: any) {
      console.warn('[API /api/admin/tasks GET] DB query failed, falling back to taskRepo:', dbErr?.message);
      const res = await taskRepo.findMany({
        categoryId,
        campaignId,
        collegeId,
        status: status || undefined,
        search,
        page,
        limit,
      });
      tasks = res.tasks;
      total = res.total;
    }

    return NextResponse.json({
      success: true,
      tasks,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    console.error('[API /api/admin/tasks GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to list tasks' },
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

    assertPermission(user.role, Permissions.TASKS_CREATE);

    const body = await req.json().catch(() => ({}));
    const validated = createTaskSchema.parse(body);

    const slug =
      validated.slug ||
      validated.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
        '-' +
        Math.random().toString(36).substring(2, 6);

    let collegeId = validated.collegeId;
    if (user.role === Role.COLLEGE_ADMIN) {
      collegeId = user.collegeId;
    }

    const task = await prisma.task.create({
      data: {
        title: validated.title,
        slug,
        description: validated.description,
        instructions: validated.instructions,
        points: validated.points,
        status: validated.status as TaskStatus,
        deadline: validated.deadline,
        maxSubmissions: validated.maxSubmissions,
        categoryId: validated.categoryId,
        campaignId: validated.campaignId,
        collegeId,
      },
      include: {
        category: true,
        campaign: true,
        college: true,
      },
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || null;
    const userAgent = req.headers.get('user-agent') || null;

    await auditService.logAction(
      user.id,
      'TASK_CREATED',
      'Task',
      task.id,
      null,
      { title: task.title, points: task.points, status: task.status, collegeId: task.collegeId },
      ipAddress,
      userAgent
    );

    return NextResponse.json({ success: true, task }, { status: 201 });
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
    console.error('[API /api/admin/tasks POST] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create task' },
      { status: 500 }
    );
  }
}
