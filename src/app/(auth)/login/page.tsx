'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Mail,
  Phone,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [rateLimitTimer, setRateLimitTimer] = React.useState<number | null>(null);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);

  // Rate-limit countdown timer
  React.useEffect(() => {
    if (rateLimitTimer === null || rateLimitTimer <= 0) return;
    const interval = setInterval(() => {
      setRateLimitTimer((prev) => (prev && prev > 1 ? prev - 1 : null));
    }, 1000);
    return () => clearInterval(interval);
  }, [rateLimitTimer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Please provide a university email address or mobile number.');
      return;
    }

    if (rateLimitTimer && rateLimitTimer > 0) {
      setError(`Rate limit active. Please wait ${rateLimitTimer} seconds before retrying.`);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          channel: 'AUTO',
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (res.status === 429) {
          setRateLimitTimer(60); // 60-second cooldown in UI
          setError(
            data.error || 'Too many OTP requests. Please wait before requesting a new code.'
          );
        } else {
          setError(data.error || 'Failed to dispatch verification code. Please check your input.');
        }
        setLoading(false);
        return;
      }

      if (data.devOtp) {
        setSuccessMsg(data.message || `Demo Mode: Verification code generated: ${data.devOtp}`);
        setTimeout(() => {
          router.push(
            `/verify-otp?identifier=${encodeURIComponent(identifier.trim())}&devOtp=${encodeURIComponent(data.devOtp)}`
          );
        }, 500);
      } else {
        setSuccessMsg(data.message || 'One-time passcode dispatched successfully!');
        // Short delay before redirect so user sees positive feedback
        setTimeout(() => {
          router.push(`/verify-otp?identifier=${encodeURIComponent(identifier.trim())}`);
        }, 700);
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError('A network error occurred. Please check your connection and retry.');
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="border-slate-200 bg-white/95 backdrop-blur-sm shadow-xl rounded-2xl p-6 sm:p-8">
        <div className="text-center space-y-2 mb-6">
          <Badge variant="primary" size="sm" className="mb-1">
            Passwordless Authentication
          </Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
            Sign In or Register
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            Enter your college email or mobile phone. We will dispatch a 6-digit verification code.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-[#B42318]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 leading-normal">{error}</div>
          </div>
        )}

        {rateLimitTimer && rateLimitTimer > 0 && (
          <div className="mb-5 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs text-[#B26A00]">
            <Clock className="w-4 h-4 shrink-0" />
            <span>Cooldown active: retry available in {rateLimitTimer} seconds</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-[#1B7F4B] font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email Address or Phone Number
            </label>
            <div className="relative">
              <input
                type="text"
                required
                autoFocus
                placeholder="name@college.edu or +91 98765 43210"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (error) setError(null);
                }}
                disabled={loading || Boolean(successMsg)}
                className="w-full px-4 py-3 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] focus:border-[#1A9BD7] transition-all disabled:opacity-60"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Use your active college email or E.164 mobile number with country code.
            </p>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white font-medium py-3 rounded-xl shadow-md shadow-[#1A9BD7]/20"
            isLoading={loading}
            loadingText="Dispatching Passcode..."
            disabled={Boolean(rateLimitTimer && rateLimitTimer > 0) || Boolean(successMsg)}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Send One-Time Passcode
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            By continuing, you agree to the{' '}
            <Link href="/legal#terms" className="text-[#0A5C8F] hover:underline font-medium">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="/legal#privacy" className="text-[#0A5C8F] hover:underline font-medium">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </Card>
    </motion.div>
  );
}
