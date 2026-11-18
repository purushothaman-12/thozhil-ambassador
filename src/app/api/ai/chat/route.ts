import { NextRequest, NextResponse } from 'next/server';
import {
  aiProvider,
  normalizeMessages,
  extractLastUserMessage,
  getBuiltInThozhilKnowledge,
  streamKnowledgeChunks,
  createReadableStreamFromGenerator,
  UserContext,
} from '@/server/providers/aiProvider';
import { getSessionUser } from '@/lib/authSession';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let userContext: UserContext | undefined;

  try {
    // 1. Non-blocking user session lookup for context enrichment
    try {
      const user = await getSessionUser(req);
      if (user) {
        userContext = {
          name: user.name ?? undefined,
          role: user.role,
          college: user.college?.name,
          department: user.department?.name,
        };
      }
    } catch {
      // Unauthenticated public visitors or transient session lookup issues shouldn't block chat
      userContext = undefined;
    }

    // 2. Safe body parsing
    const body = await req.json().catch(() => ({}));

    // 3. Backward-compatible Task Guidance handler
    if (typeof body.taskPrompt === 'string' && body.taskPrompt.trim()) {
      const guidance = await aiProvider.generateTaskGuidance(
        body.taskPrompt.trim(),
        userContext
      );
      return NextResponse.json({
        success: true,
        type: 'TASK_GUIDANCE',
        reply: guidance.guidance,
        message: guidance.guidance,
        data: guidance.guidance,
        answer: guidance.guidance,
        tips: guidance.tips,
        recommendedResources: guidance.recommendedResources,
      });
    }

    // 4. Normalize multi-turn messages array or single message / prompt fallback
    const messages = normalizeMessages(body);

    if (messages.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please provide a message or conversation history to ask the Thozhil AI Assistant.',
        },
        { status: 400 }
      );
    }

    // 5. Optional static JSON mode (if client explicitly passes { stream: false })
    if (body.stream === false) {
      const lastUserMessage = extractLastUserMessage(messages);
      const answer = await aiProvider.answerStudentQuestion(
        lastUserMessage,
        userContext ? JSON.stringify(userContext) : undefined
      );
      return NextResponse.json({
        success: true,
        type: 'CHAT_RESPONSE',
        reply: answer.answer,
        message: answer.answer,
        data: answer.answer,
        answer: answer.answer,
        relatedTopics: answer.relatedTopics || [],
      });
    }

    // 6. Return real-time token streaming ReadableStream
    const stream = await aiProvider.streamChat(messages, userContext, req.signal);

    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error('[API /api/ai/chat POST] Streaming handler error:', error);

    // Guaranteed fallback stream - never return an error or blank screen to the user
    const fallbackAnswer = getBuiltInThozhilKnowledge(
      'help',
      userContext ? JSON.stringify(userContext) : undefined
    );
    const fallbackStream = createReadableStreamFromGenerator(
      streamKnowledgeChunks(fallbackAnswer.answer, 15)
    );

    return new Response(fallbackStream, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  }
}
