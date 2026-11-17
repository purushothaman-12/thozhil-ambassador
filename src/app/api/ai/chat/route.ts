import { NextRequest, NextResponse } from 'next/server';
import { aiProvider } from '@/server/providers/aiProvider';
import { getSessionUser } from '@/lib/authSession';
import { z } from 'zod';

const aiChatRequestSchema = z.object({
  message: z.string().trim().min(1, 'Message is required').max(2000),
  taskPrompt: z.string().trim().optional(),
  context: z.string().trim().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    const body = await req.json().catch(() => ({}));
    const validated = aiChatRequestSchema.parse(body);

    const userContext = user
      ? {
          name: user.name ?? undefined,
          role: user.role,
          college: user.college?.name,
          department: user.department?.name,
        }
      : undefined;

    if (validated.taskPrompt) {
      const guidance = await aiProvider.generateTaskGuidance(
        validated.taskPrompt,
        userContext
      );
      return NextResponse.json({
        success: true,
        type: 'TASK_GUIDANCE',
        data: guidance,
      });
    }

    const answer = await aiProvider.answerStudentQuestion(
      validated.message,
      validated.context ?? (userContext ? JSON.stringify(userContext) : undefined)
    );

    return NextResponse.json({
      success: true,
      type: 'CHAT_RESPONSE',
      data: answer,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    console.error('[API /api/ai/chat POST] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'AI assistant encountered an error' },
      { status: 500 }
    );
  }
}
