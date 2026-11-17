'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  User,
  Loader2,
  RotateCcw,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

const INITIAL_SUGGESTIONS = [
  'How do I earn ambassador points?',
  'What are the task tiers and rewards?',
  'How do certificates get verified?',
  'What are the criteria for milestone badges?',
];

export function AiAssistantWidget() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: "👋 Hi! I'm your Thozhil Ambassador AI Assistant. Ask me anything about ambassador tasks, points, rewards, leaderboard rankings, or certificate verification!",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  React.useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch AI response');
      }

      const assistantMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        text: data.data || 'I am here to assist you with your Thozhil journey!',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error('[AiAssistantWidget] Error:', err);
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'assistant',
        text: "👋 Chat reset. What would you like to explore regarding the Thozhil Ambassador program?",
        timestamp: new Date(),
      },
    ]);
    setError(null);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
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
            <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-[#1A9BD7] via-[#F5B700] to-[#0A5C8F] opacity-75 blur-sm animate-pulse" />
            
            <button
              onClick={() => setIsOpen(true)}
              className="relative flex items-center gap-2.5 rounded-full bg-[#0B3C5D] px-4 py-3.5 text-white shadow-xl hover:bg-[#0A5C8F] hover:shadow-2xl transition-all duration-200 active:scale-95 border border-white/20"
              aria-label="Open Thozhil AI Assistant"
            >
              <div className="relative flex items-center justify-center">
                <Bot className="h-5 w-5 text-white" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F5B700] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F5B700]" />
                </span>
              </div>
              <span className="font-medium text-sm pr-1">Ask AI</span>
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
            className="w-[350px] sm:w-[410px] h-[560px] max-h-[85vh] flex flex-col rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3.5 bg-gradient-to-r from-[#0B3C5D] via-[#0A5C8F] to-[#1A9BD7] text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm border border-white/20">
                  <Sparkles className="h-5 w-5 text-[#F5B700]" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-serif font-bold text-sm tracking-wide">
                      Thozhil AI Advisor
                    </h3>
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <p className="text-[11px] text-sky-200">
                    Ambassador & Task Assistant
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleResetChat}
                  title="Reset Chat"
                  className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close Assistant"
                  className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <ChevronDown className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/60">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'flex gap-2.5 max-w-[88%]',
                    msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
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
                      'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm break-words',
                      msg.sender === 'user'
                        ? 'bg-[#1A9BD7] text-white rounded-tr-none'
                        : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                    )}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                    <span
                      className={cn(
                        'block text-[10px] mt-1',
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

              {/* Typing indicator */}
              {isLoading && (
                <div className="flex gap-2.5 mr-auto">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0B3C5D] text-white">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="rounded-2xl rounded-tl-none bg-white border border-slate-200 px-4 py-3 shadow-sm flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#1A9BD7] animate-bounce [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 rounded-full bg-[#1A9BD7] animate-bounce [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 rounded-full bg-[#1A9BD7] animate-bounce" />
                  </div>
                </div>
              )}

              {/* Error display */}
              {error && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-[#B42318] flex items-center justify-between">
                  <span>{error}</span>
                  <button
                    onClick={() => handleSendMessage()}
                    className="underline font-semibold ml-2"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions (if fewer than 4 messages) */}
            {messages.length <= 3 && !isLoading && (
              <div className="px-3 py-2 bg-slate-100/70 border-t border-slate-200/60 overflow-x-auto flex gap-1.5 no-scrollbar">
                {INITIAL_SUGGESTIONS.map((sug, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(sug)}
                    className="shrink-0 text-left text-xs bg-white hover:bg-slate-50 text-slate-700 hover:text-[#0A5C8F] border border-slate-200 rounded-full px-2.5 py-1 transition-colors shadow-2xs"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}

            {/* Input Row */}
            <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about tasks, points, certificates..."
                disabled={isLoading}
                className="flex-1 bg-slate-100 hover:bg-slate-100/80 focus:bg-white text-sm rounded-xl px-3.5 py-2.5 border border-transparent focus:border-[#1A9BD7] focus:outline-none focus:ring-1 focus:ring-[#1A9BD7] text-slate-900 placeholder:text-slate-400 transition-all"
              />
              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={!inputValue.trim() || isLoading}
                className="h-9 w-9 shrink-0 flex items-center justify-center rounded-xl bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm active:scale-95"
                aria-label="Send query"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
