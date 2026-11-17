import { getSessionUser } from '@/lib/authSession';
import { createSubmissionSchema } from '@/lib/validators';
import { taskService } from '@/server/services/taskService';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Please sign in to submit tasks.' },
        { status: 401 }
      );
    }

    const resolvedParams = await Promise.resolve(params);
    const taskId = resolvedParams.id;

    if (!taskId) {
      return NextResponse.json(
        { success: false, error: 'Task ID is required' },
        { status: 400 }
      );
    }

    let body: any;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid JSON payload' },
        { status: 400 }
      );
    }

    const payload = {
      ...body,
      taskId,
    };

    const parsed = createSubmissionSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation failed',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const submission = await taskService.submitTask(user.id, taskId, {
      notes: parsed.data.notes,
      evidence: parsed.data.evidence,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Task submitted successfully and is pending review',
        submission,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[POST /api/tasks/[id]/submit] Error:', error);

    const message = error.message || 'Failed to submit task';
    const status = message.includes('Task not found') ? 404 : 400;

    return NextResponse.json(
      { success: false, error: message },
      { status }
    );
  }
}
