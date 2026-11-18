'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Lock,
  ArrowLeft,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const identifier = searchParams.get('identifier') || '';
  const devOtp = searchParams.get('devOtp') || '';

  const [digits, setDigits] = React.useState<string[]>(
    devOtp && devOtp.length === 6 ? devOtp.split('') : ['', '', '', '', '', '']
  );
  const [loading, setLoading] = React.useState(false);
  const [resending, setResending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = React.useState(45);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  const inputRefs = React.useRef<(HTMLInputElement | null)[]>([]);

  // Cooldown countdown
  React.useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // If no identifier, redirect back to login
  React.useEffect(() => {
    if (!identifier) {
      router.replace('/login');
    }
  }, [identifier, router]);

  // Handle single digit input
  const handleChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      const nextDigits = [...digits];
      nextDigits[index] = '';
      setDigits(nextDigits);
      return;
    }

    const nextDigits = [...digits];
    // If pasted multiple digits
    if (cleaned.length > 1) {
      const slice = cleaned.slice(0, 6).split('');
      for (let i = 0; i < 6; i++) {
        nextDigits[i] = slice[i] || '';
      }
      setDigits(nextDigits);
      const nextFocus = Math.min(slice.length, 5);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    nextDigits[index] = cleaned[cleaned.length - 1];
    setDigits(nextDigits);

    // Auto-advance to next box
    if (index < 5 && cleaned) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pastedData) return;

    const nextDigits = [...digits];
    for (let i = 0; i < 6; i++) {
      nextDigits[i] = pastedData[i] || '';
    }
    setDigits(nextDigits);
    const nextFocus = Math.min(pastedData.length, 5);
    inputRefs.current[nextFocus]?.focus();
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const otp = digits.join('');
    if (otp.length !== 6) {
      setError('Please enter all 6 digits of your one-time passcode.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          otp,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid or expired verification code.');
        setLoading(false);
        return;
      }

      setSuccessMsg('Passcode verified! Redirecting...');

      // Redirect logic per brief
      const user = data.user;
      const isAdmin =
        user?.role === 'SUPER_ADMIN' ||
        user?.role === 'PROGRAM_ADMIN' ||
        user?.role === 'COLLEGE_ADMIN' ||
        user?.role === 'MENTOR';

      setTimeout(() => {
        if (!user?.isOnboarded) {
          router.push('/onboarding');
        } else if (isAdmin) {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }, 500);
    } catch (err) {
      console.error('Verify error:', err);
      setError('An unexpected network error occurred. Please try again.');
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || resending) return;
    setResending(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, channel: 'AUTO' }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to resend code.');
      } else {
        setResendCooldown(60);
        if (data.devOtp) {
          router.replace(
            `/verify-otp?identifier=${encodeURIComponent(identifier)}&devOtp=${encodeURIComponent(data.devOtp)}`
          );
          setDigits(data.devOtp.slice(0, 6).split(''));
          setSuccessMsg(`New demo verification code generated: ${data.devOtp}`);
        } else {
          setSuccessMsg('A new verification code has been dispatched.');
        }
        setTimeout(() => setSuccessMsg(null), 3500);
      }
    } catch {
      setError('Failed to resend passcode.');
    } finally {
      setResending(false);
    }
  };

  const isComplete = digits.every((d) => d.length === 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="border-slate-200 bg-white/95 backdrop-blur-sm shadow-xl rounded-2xl p-6 sm:p-8">
        <div className="text-center space-y-2 mb-6">
          <Badge variant="primary" size="sm" className="mb-1">
            Security Check
          </Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
            Enter Passcode
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            We dispatched a 6-digit one-time passcode to{' '}
            <strong className="text-slate-800 font-medium">{identifier}</strong>.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-[#B42318]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 leading-normal">{error}</div>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-[#1B7F4B] font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {devOtp && (
          <div
            onClick={() => {
              setDigits(devOtp.slice(0, 6).split(''));
            }}
            className="mb-5 p-3.5 rounded-xl bg-sky-50 border border-sky-200 cursor-pointer hover:bg-sky-100 transition-colors flex items-center justify-between text-xs text-[#0A5C8F]"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#F5B700] shrink-0" />
              <span>
                <strong>Demo Mode:</strong> Verification code is{' '}
                <span className="font-mono font-bold tracking-widest text-[#0B3C5D] text-sm bg-white px-2 py-0.5 rounded border border-sky-300">
                  {devOtp}
                </span>
              </span>
            </div>
            <span className="text-[11px] underline font-semibold text-[#1A9BD7]">Click to fill</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          {/* 6 Digit Inputs */}
          <div className="flex items-center justify-center gap-2 sm:gap-3">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                autoFocus={idx === 0}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={idx === 0 ? handlePaste : undefined}
                className="w-11 h-12 sm:w-12 sm:h-14 text-center font-mono text-xl sm:text-2xl font-bold rounded-xl border-2 border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-[#1A9BD7] focus:ring-2 focus:ring-[#1A9BD7]/20 transition-all"
              />
            ))}
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white font-medium py-3 rounded-xl shadow-md shadow-[#1A9BD7]/20"
            isLoading={loading}
            loadingText="Verifying Security Code..."
            disabled={!isComplete || loading}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Verify Passcode & Continue
          </Button>
        </form>

        {/* Resend actions */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col items-center gap-3">
          <div className="text-xs text-slate-500">
            Didn&apos;t receive your code?{' '}
            {resendCooldown > 0 ? (
              <span className="text-slate-400 font-medium">
                Resend in {resendCooldown}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="text-[#0A5C8F] hover:underline font-semibold"
              >
                {resending ? 'Sending...' : 'Resend Code'}
              </button>
            )}
          </div>

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Use a different email or phone</span>
          </Link>
        </div>
      </Card>
    </motion.div>
  );
}

export default function VerifyOtpPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex flex-col items-center justify-center p-12 text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin text-[#1A9BD7] mb-3" />
          <p className="text-xs">Loading verification portal...</p>
        </div>
      }
    >
      <VerifyOtpContent />
    </React.Suspense>
  );
}
