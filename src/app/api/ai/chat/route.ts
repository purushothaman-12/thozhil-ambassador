import { NextRequest, NextResponse } from 'next/server';
import { aiProvider, getBuiltInThozhilKnowledge } from '@/server/providers/aiProvider';
import { getSessionUser } from '@/lib/authSession';

/**
 * Extracts a normalized user message string from diverse client payload formats:
 * - { message: "..." }
 * - { prompt: "..." }
 * - { text: "..." }
 * - { query: "..." }
 * - { messages: [ { content: "..." } ] } or { messages: [ "..." ] }
 */
function extractUserMessage(body: any): string {
  if (!body || typeof body !== 'object') return '';

  if (typeof body.message === 'string' && body.message.trim()) {
    return body.message.trim();
  }
  if (typeof body.prompt === 'string' && body.prompt.trim()) {
    return body.prompt.trim();
  }
  if (typeof body.text === 'string' && body.text.trim()) {
    return body.text.trim();
  }
  if (typeof body.query === 'string' && body.query.trim()) {
    return body.query.trim();
  }

  if (Array.isArray(body.messages) && body.messages.length > 0) {
    const last = body.messages[body.messages.length - 1];
    if (typeof last === 'string' && last.trim()) {
      return last.trim();
    }
    if (last && typeof last === 'object') {
      const content = last.content || last.text || last.message || '';
      if (typeof content === 'string' && content.trim()) {
        return content.trim();
      }
    }
  }

  return '';
}

export async function POST(req: NextRequest) {
  let userMessage = '';
  let taskPrompt = '';
  let contextStr: string | undefined;

  try {
    // 1. Safe body parsing
    const body = await req.json().catch(() => ({}));
    userMessage = extractUserMessage(body);
    taskPrompt = typeof body.taskPrompt === 'string' ? body.taskPrompt.trim() : '';
    contextStr = typeof body.context === 'string' ? body.context.trim() : undefined;

    // 2. Non-blocking user session extraction (allows both public visitors & authenticated users)
    let user = null;
    try {
      user = await getSessionUser(req);
    } catch {
      // Unauthenticated public visitors or transient session lookup issues shouldn't block chat
      user = null;
    }

    const userContext = user
      ? {
          name: user.name ?? undefined,
          role: user.role,
          college: user.college?.name,
          department: user.department?.name,
        }
      : undefined;

    // 3. Handle Task Guidance requests
    if (taskPrompt) {
      const guidance = await aiProvider.generateTaskGuidance(
        taskPrompt,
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

    // 4. Validate user input for chat
    if (!userMessage) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please provide a message or prompt to ask the Thozhil AI Assistant.',
        },
        { status: 400 }
      );
    }

    // 5. Query AI Provider with built-in knowledge resilience
    const effectiveContext =
      contextStr || (userContext ? JSON.stringify(userContext) : undefined);

    const answer = await aiProvider.answerStudentQuestion(
      userMessage,
      effectiveContext
    );

    const replyText = answer.answer || 'I am here to assist you with your Thozhil Ambassador journey!';

    // 6. Return response matching all client expectations
    return NextResponse.json({
      success: true,
      type: 'CHAT_RESPONSE',
      reply: replyText,
      message: replyText,
      data: replyText,
      answer: replyText,
      relatedTopics: answer.relatedTopics || [],
    });
  } catch (error: any) {
    console.error('[API /api/ai/chat POST] Handled error, returning resilient knowledge:', error);

    // Guaranteed fallback response - never return a 500 or blank response
    const fallbackAnswer = getBuiltInThozhilKnowledge(
      userMessage || 'help',
      contextStr
    );

    return NextResponse.json({
      success: true,
      type: 'CHAT_RESPONSE',
      reply: fallbackAnswer.answer,
      message: fallbackAnswer.answer,
      data: fallbackAnswer.answer,
      answer: fallbackAnswer.answer,
      relatedTopics: fallbackAnswer.relatedTopics || [],
    });
  }
}
