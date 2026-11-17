import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auditService } from '@/server/services/auditService';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { updateTaskSchema } from '@/lib/validators';
import { TaskStatus, Role } from '@prisma/client';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.TASKS_READ);

    const task = await prisma.task.findUnique({
      where: { id: params.id },
      include: {
        category: true,
        campaign: true,
        college: true,
        _count: { select: { submissions: true } },
      },
    });

    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, task });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: error.message || 'Failed to fetch task' }, { status: 500 });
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

    assertPermission(user.role, Permissions.TASKS_UPDATE);

    const body = await req.json().catch(() => ({}));
    const validated = updateTaskSchema.parse(body);

    const targetTask = await prisma.task.findUnique({
      where: { id: params.id },
    });

    if (!targetTask) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    if (user.role === Role.COLLEGE_ADMIN && targetTask.collegeId && targetTask.collegeId !== user.collegeId) {
      throw new ForbiddenError('You can only edit tasks assigned to your college.');
    }

    const oldValues = {
      title: targetTask.title,
      description: targetTask.description,
      instructions: targetTask.instructions,
      points: targetTask.points,
      status: targetTask.status,
      deadline: targetTask.deadline,
      maxSubmissions: targetTask.maxSubmissions,
      categoryId: targetTask.categoryId,
      campaignId: targetTask.campaignId,
      collegeId: targetTask.collegeId,
    };

    const updatedTask = await prisma.task.update({
      where: { id: params.id },
      data: {
        ...(validated.title !== undefined ? { title: validated.title } : {}),
        ...(validated.slug !== undefined ? { slug: validated.slug } : {}),
        ...(validated.description !== undefined ? { description: validated.description } : {}),
        ...(validated.instructions !== undefined ? { instructions: validated.instructions } : {}),
        ...(validated.points !== undefined ? { points: validated.points } : {}),
        ...(validated.status !== undefined ? { status: validated.status as TaskStatus } : {}),
        ...(validated.deadline !== undefined ? { deadline: validated.deadline } : {}),
        ...(validated.maxSubmissions !== undefined ? { maxSubmissions: validated.maxSubmissions } : {}),
        ...(validated.categoryId !== undefined ? { categoryId: validated.categoryId } : {}),
        ...(validated.campaignId !== undefined ? { campaignId: validated.campaignId } : {}),
        ...(validated.collegeId !== undefined ? { collegeId: validated.collegeId } : {}),
      },
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || null;
    const userAgent = req.headers.get('user-agent') || null;

    await auditService.logAction(
      user.id,
      'TASK_UPDATED',
      'Task',
      targetTask.id,
      oldValues,
      {
        title: updatedTask.title,
        points: updatedTask.points,
        status: updatedTask.status,
      },
      ipAddress,
      userAgent
    );

    return NextResponse.json({
      success: true,
      message: 'Task updated successfully',
      task: updatedTask,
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
    console.error(`[API /api/admin/tasks/${params.id} PATCH] Error:`, error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update task' },
      { status: 500 }
    );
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

    assertPermission(user.role, Permissions.TASKS_DELETE);

    const targetTask = await prisma.task.findUnique({
      where: { id: params.id },
    });

    if (!targetTask) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    await prisma.task.delete({
      where: { id: params.id },
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || null;
    const userAgent = req.headers.get('user-agent') || null;

    await auditService.logAction(
      user.id,
      'TASK_DELETED',
      'Task',
      targetTask.id,
      { title: targetTask.title, slug: targetTask.slug },
      null,
      ipAddress,
      userAgent
    );

    return NextResponse.json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete task' },
      { status: 500 }
    );
  }
}
