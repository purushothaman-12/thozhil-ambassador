'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Sparkles,
  Bot,
  User,
  RotateCcw,
  ChevronDown,
  Square,
  Award,
  FileCheck,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  isStreaming?: boolean;
}

const INITIAL_SUGGESTIONS = [
  'How do I earn points?',
  'How do task submissions work?',
  'Verify a certificate',
  'What are the badge milestones?',
  'What are the task tiers and rewards?',
  'How do certificates get verified?',
];

const QUICK_CHIPS = [
  {
    label: 'How do I earn points?',
    query: 'How do I earn points?',
    desc: 'Points breakdown across task tiers',
    icon: Award,
  },
  {
    label: 'How do task submissions work?',
    query: 'How do task submissions work?',
    desc: 'Proof links, reviews & SLAs',
    icon: FileCheck,
  },
  {
    label: 'Verify a certificate',
    query: 'How do certificates get verified?',
    desc: 'Instant QR & SHA-256 hash checks',
    icon: ShieldCheck,
  },
  {
    label: 'What are the badge milestones?',
    query: 'What are the badge milestones?',
    desc: 'Unlock Bronze to Legendary Badges',
    icon: Sparkles,
  },
];

/**
 * Lightweight, robust markdown parser for AI Assistant messages.
 * Formats bold text (**text**), inline code (`code`), numbered lists, bullet points, and line breaks cleanly.
 * Renders a smooth real-time streaming cursor indicator when streaming tokens.
 */
function FormattedAssistantText({
  text,
  isStreaming,
}: {
  text: string;
  isStreaming?: boolean;
}) {
  if (!text && isStreaming) {
    return (
      <div className="flex items-center gap-1.5 py-1 text-slate-400 text-xs">
        <span className="h-2 w-2 rounded-full bg-[#1A9BD7] animate-bounce [animation-delay:-0.3s]" />
        <span className="h-2 w-2 rounded-full bg-[#1A9BD7] animate-bounce [animation-delay:-0.15s]" />
        <span className="h-2 w-2 rounded-full bg-[#1A9BD7] animate-bounce" />
        <span className="ml-1 text-[11px] font-medium text-slate-400">Thinking...</span>
      </div>
    );
  }

  const lines = text.split('\n');

  return (
    <div className="space-y-1.5 text-xs sm:text-sm">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        const isLastLine = idx === lines.length - 1;

        // Helper to parse bold & inline code within a line
        const renderFormattedSpans = (content: string) => {
          const tokens = content.split(/(\*\*.*?\*\*|`[^`]+`)/g);
          return tokens.map((token, tIdx) => {
            if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
              return (
                <strong key={tIdx} className="font-semibold text-slate-900">
                  {token.slice(2, -2)}
                </strong>
              );
            }
            if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
              return (
                <code
                  key={tIdx}
                  className="px-1.5 py-0.5 rounded bg-slate-100 text-[#0A5C8F] font-mono text-[11px] sm:text-xs font-semibold border border-slate-200/80"
                >
                  {token.slice(1, -1)}
                </code>
              );
            }
            return token;
          });
        };

        // Bullet point lines: •, -, *
        if (/^[•\-*]\s+/.test(trimmed)) {
          const bulletText = trimmed.replace(/^[•\-*]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1 text-slate-700">
              <span className="text-[#1A9BD7] select-none text-base leading-none mt-0.5">•</span>
              <span className="leading-relaxed">
                {renderFormattedSpans(bulletText)}
                {isStreaming && isLastLine && (
                  <span
                    className="inline-block w-1.5 h-3.5 ml-1 bg-[#1A9BD7] rounded-[1px] animate-pulse align-middle"
                    aria-hidden="true"
                  />
                )}
              </span>
            </div>
          );
        }

        // Numbered list lines: e.g. 1. , 2.
        const numberedMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numberedMatch) {
          const num = numberedMatch[1];
          const numText = numberedMatch[2];
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1 text-slate-700">
              <span className="text-[#1A9BD7] font-semibold text-xs select-none mt-0.5">
                {num}.
              </span>
              <span className="leading-relaxed">
                {renderFormattedSpans(numText)}
                {isStreaming && isLastLine && (
                  <span
                    className="inline-block w-1.5 h-3.5 ml-1 bg-[#1A9BD7] rounded-[1px] animate-pulse align-middle"
                    aria-hidden="true"
                  />
                )}
              </span>
            </div>
          );
        }

        return (
          <p key={idx} className="leading-relaxed text-slate-800">
            {renderFormattedSpans(line)}
            {isStreaming && isLastLine && (
              <span
                className="inline-block w-1.5 h-3.5 ml-1 bg-[#1A9BD7] rounded-[1px] animate-pulse align-middle"
                aria-hidden="true"
              />
            )}
          </p>
        );
      })}
    </div>
  );
}

export function AiAssistantWidget() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: "👋 Vanakkam! I'm your Thozhil Ambassador AI Advisor. Ask me anything about ambassador tasks, points, rewards, leaderboard rankings, or certificate verification!",
      timestamp: new Date(),
    },
  ]);
  const [suggestions, setSuggestions] = React.useState<string[]>(INITIAL_SUGGESTIONS);
  const [inputValue, setInputValue] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const messagesContainerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  // Auto-scroll handler: instant during streaming to prevent frame fighting, smooth on static updates
  const scrollToBottom = React.useCallback((instant = false) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: instant ? 'auto' : 'smooth',
        block: 'end',
      });
    }
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      const isCurrentlyStreaming = messages.some((m) => m.isStreaming);
      scrollToBottom(isCurrentlyStreaming);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages, scrollToBottom]);

  // Clean up ongoing stream on unmount
  React.useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const handleStopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setMessages((prev) =>
      prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m))
    );
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query || isLoading) return;

    // Abort any prior request if still active
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];

    // Placeholder for real-time assistant response
    const assistantMsgId = `ai-${Date.now()}`;
    const initialAssistantMessage: ChatMessage = {
      id: assistantMsgId,
      sender: 'assistant',
      text: '',
      timestamp: new Date(),
      isStreaming: true,
    };

    setMessages([...updatedMessages, initialAssistantMessage]);
    setInputValue('');
    setError(null);
    setIsLoading(true);

    // Format full multi-turn conversation history for API
    const conversationHistory = updatedMessages.map((msg) => ({
      role: msg.sender === 'user' ? ('user' as const) : ('assistant' as const),
      content: msg.text,
    }));

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: conversationHistory,
          message: query,
          prompt: query,
        }),
        signal: abortController.signal,
      });

      const contentType = res.headers.get('content-type') || '';

      // 1. JSON Fallback: Handle static or error JSON responses gracefully
      if (!res.body || contentType.includes('application/json')) {
        const data = await res.json();

        if (!res.ok && !data.reply && !data.message && !data.data && !data.answer) {
          throw new Error(data.error || `Server responded with status ${res.status}`);
        }

        const replyText =
          (typeof data.reply === 'string' && data.reply.trim()) ||
          (typeof data.message === 'string' && data.message.trim()) ||
          (typeof data.data === 'string' ? data.data.trim() : (data.data?.answer || '')) ||
          (typeof data.answer === 'string' && data.answer.trim()) ||
          'I am here to assist you with your Thozhil Ambassador journey!';

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, text: replyText, isStreaming: false }
              : msg
          )
        );

        if (Array.isArray(data.relatedTopics) && data.relatedTopics.length > 0) {
          setSuggestions(data.relatedTopics);
        }
        return;
      }

      // 2. HTTP Non-200 Stream Error Handling
      if (!res.ok) {
        let errMessage = `Request failed with status ${res.status}`;
        try {
          const errText = await res.text();
          if (errText) errMessage = errText;
        } catch {
          // ignore
        }
        throw new Error(errMessage);
      }

      // 3. Real-Time Token Streaming with ReadableStream and TextDecoder
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        if (!chunk) continue;

        accumulatedText += chunk;
        const currentSnapshot = accumulatedText;

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMsgId
              ? { ...msg, text: currentSnapshot, isStreaming: true }
              : msg
          )
        );
      }

      // Final decoder flush
      const remainder = decoder.decode();
      if (remainder) {
        accumulatedText += remainder;
      }

      // If the accumulated response happens to be JSON text, resolve cleanly
      const trimmed = accumulatedText.trim();
      if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
        try {
          const parsed = JSON.parse(trimmed);
          const resolvedText =
            (typeof parsed.reply === 'string' && parsed.reply.trim()) ||
            (typeof parsed.message === 'string' && parsed.message.trim()) ||
            (typeof parsed.data === 'string' ? parsed.data.trim() : (parsed.data?.answer || '')) ||
            (typeof parsed.answer === 'string' && parsed.answer.trim());
          if (resolvedText) {
            accumulatedText = resolvedText;
          }
          if (Array.isArray(parsed.relatedTopics) && parsed.relatedTopics.length > 0) {
            setSuggestions(parsed.relatedTopics);
          }
        } catch {
          // Keep raw accumulated text
        }
      }

      // Mark message streaming complete
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMsgId
            ? {
                ...msg,
                text: accumulatedText || 'I am here to assist you with your Thozhil Ambassador journey!',
                isStreaming: false,
              }
            : msg
        )
      );
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        // User intentionally cancelled stream
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? { ...m, isStreaming: false } : m))
        );
        return;
      }

      console.error('[AiAssistantWidget] Chat error:', err);
      setError(err?.message || 'Something went wrong. Please try again.');

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                text:
                  m.text ||
                  '⚠️ I encountered an interruption while answering. Please click Retry below to try again.',
                isStreaming: false,
              }
            : m
        )
      );
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleResetChat = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'assistant',
        text: "👋 Chat reset. What would you like to explore regarding the Thozhil Ambassador program?",
        timestamp: new Date(),
      },
    ]);
    setSuggestions(INITIAL_SUGGESTIONS);
    setError(null);
  };

  const isInitialState = messages.length <= 1 && !isLoading;

  return (
    <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] md:bottom-6 right-3 sm:right-6 z-50 select-none">
      {/* Floating Launcher Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="relative"
          >
            {/* Glowing Brand Pulse */}
            <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-[#1A9BD7] via-[#F5B700] to-[#0A5C8F] opacity-75 blur-sm animate-pulse pointer-events-none" />

            <button
              onClick={() => setIsOpen(true)}
              className="relative flex items-center gap-2.5 rounded-full bg-[#0B3C5D] px-4 py-3 text-white shadow-xl hover:bg-[#0A5C8F] hover:shadow-2xl transition-all duration-200 active:scale-95 border border-white/20 min-h-[48px] min-w-[48px] touch-manipulation"
              aria-label="Open Thozhil AI Assistant"
            >
              <div className="relative flex items-center justify-center">
                <Bot className="h-5 w-5 text-white" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F5B700] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F5B700]" />
                </span>
              </div>
              <span className="font-semibold text-sm pr-1">Ask AI</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Chat Drawer / Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-[calc(100vw-24px)] sm:w-[430px] h-[560px] max-h-[calc(100dvh-6rem-env(safe-area-inset-bottom))] flex flex-col rounded-2xl bg-white shadow-2xl border border-slate-200/90 overflow-hidden select-text"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3.5 bg-gradient-to-r from-[#0B3C5D] via-[#0A5C8F] to-[#1A9BD7] text-white shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm border border-white/20">
                  <Sparkles className="h-5 w-5 text-[#F5B700]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display font-bold text-sm tracking-wide">
                      Thozhil AI Advisor
                    </h3>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <p className="text-[11px] text-sky-200">
                    Real-Time Ambassador Intelligence
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleResetChat}
                  title="Reset Conversation"
                  aria-label="Reset Conversation"
                  className="rounded-lg p-2 text-white/80 hover:bg-white/15 hover:text-white transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center touch-manipulation"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close Assistant"
                  aria-label="Close Assistant"
                  className="rounded-lg p-2 text-white/80 hover:bg-white/15 hover:text-white transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center touch-manipulation"
                >
                  <ChevronDown className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Messages Body */}
            <div
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/70"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'flex gap-2.5 max-w-[90%]',
                    msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold shadow-xs',
                      msg.sender === 'user'
                        ? 'bg-[#1A9BD7] text-white'
                        : 'bg-[#0B3C5D] text-white'
                    )}
                  >
                    {msg.sender === 'user' ? (
                      <User className="h-3.5 w-3.5" />
                    ) : (
                      <Bot className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div
                    className={cn(
                      'rounded-2xl px-3.5 py-2.5 shadow-xs break-words',
                      msg.sender === 'user'
                        ? 'bg-[#1A9BD7] text-white rounded-tr-none text-xs sm:text-sm leading-relaxed'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                    )}
                  >
                    {msg.sender === 'user' ? (
                      <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                    ) : (
                      <FormattedAssistantText
                        text={msg.text}
                        isStreaming={msg.isStreaming}
                      />
                    )}
                    <span
                      className={cn(
                        'block text-[10px] mt-1.5',
                        msg.sender === 'user' ? 'text-sky-100 text-right' : 'text-slate-400'
                      )}
                    >
                      {new Intl.DateTimeFormat('en', {
                        hour: 'numeric',
                        minute: 'numeric',
                      }).format(msg.timestamp)}
                    </span>
                  </div>
                </div>
              ))}

              {/* Initial State: Quick-Start Prompt Cards */}
              {isInitialState && (
                <div className="pt-2 pb-1 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-1">
                    <Zap className="h-3.5 w-3.5 text-[#F5B700]" />
                    <span>Quick-Start Questions</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {QUICK_CHIPS.map((chip, idx) => {
                      const Icon = chip.icon;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(chip.query)}
                          className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200/90 bg-white hover:bg-sky-50/70 hover:border-[#1A9BD7]/50 text-left transition-all duration-150 shadow-2xs group active:scale-[0.98] min-h-[44px] touch-manipulation"
                        >
                          <div className="p-1.5 rounded-lg bg-sky-50 text-[#1A9BD7] group-hover:bg-[#1A9BD7] group-hover:text-white transition-colors shrink-0 mt-0.5">
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-slate-800 group-hover:text-[#0B3C5D] leading-tight">
                              {chip.label}
                            </p>
                            <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                              {chip.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Error display */}
              {error && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-[#B42318] flex items-center justify-between">
                  <span>{error}</span>
                  <button
                    onClick={() => handleSendMessage()}
                    className="underline font-semibold ml-2 hover:text-red-800 touch-manipulation"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions Horizontal Scroll Bar */}
            {!isLoading && suggestions.length > 0 && (
              <div className="px-3 py-2 bg-slate-100/80 border-t border-slate-200/60 overflow-x-auto flex gap-1.5 no-scrollbar shrink-0">
                {suggestions.map((sug, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(sug)}
                    className="shrink-0 text-left text-xs bg-white hover:bg-sky-50 text-slate-700 hover:text-[#0A5C8F] border border-slate-200 hover:border-[#1A9BD7] rounded-full px-3 py-1 transition-colors shadow-2xs min-h-[32px] flex items-center active:scale-95 touch-manipulation"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}

            {/* Input Row */}
            <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  isLoading
                    ? 'Streaming answer...'
                    : 'Ask about tasks, points, certificates...'
                }
                disabled={isLoading}
                className="flex-1 bg-slate-100 hover:bg-slate-100/80 focus:bg-white text-base sm:text-sm rounded-xl px-3.5 py-2.5 border border-transparent focus:border-[#1A9BD7] focus:outline-none focus:ring-1 focus:ring-[#1A9BD7] text-slate-900 placeholder:text-slate-400 transition-all disabled:opacity-60"
              />

              {isLoading ? (
                <button
                  type="button"
                  onClick={handleStopStreaming}
                  title="Stop generating"
                  className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl bg-slate-700 hover:bg-slate-800 text-white transition-all shadow-xs active:scale-95 min-h-[44px] min-w-[44px] touch-manipulation"
                  aria-label="Stop generation"
                >
                  <Square className="h-4 w-4 fill-white" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  disabled={!inputValue.trim()}
                  className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs active:scale-95 min-h-[44px] min-w-[44px] touch-manipulation"
                  aria-label="Send query"
                >
                  <Send className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}