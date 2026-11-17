import { taskFilterSchema } from '@/lib/validators';
import { taskService } from '@/server/services/taskService';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const queryObj = {
      categoryId: searchParams.get('categoryId') || searchParams.get('category') || undefined,
      campaignId: searchParams.get('campaignId') || searchParams.get('campaign') || undefined,
      collegeId: searchParams.get('collegeId') || undefined,
      status: searchParams.get('status') || undefined,
      search: searchParams.get('search') || undefined,
      page: searchParams.get('page') || undefined,
      limit: searchParams.get('limit') || undefined,
    };

    const parsed = taskFilterSchema.safeParse(queryObj);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid query parameters',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { tasks, total, page, limit, totalPages } = await taskService.getTasks({
      categoryId: parsed.data.categoryId,
      campaignId: parsed.data.campaignId,
      collegeId: parsed.data.collegeId,
      status: parsed.data.status,
      search: parsed.data.search,
      page: parsed.data.page,
      limit: parsed.data.limit,
    });

    return NextResponse.json({
      success: true,
      tasks,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error: any) {
    console.error('[GET /api/tasks] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
