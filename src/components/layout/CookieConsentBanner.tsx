'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, ShieldCheck, Settings, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const STORAGE_KEY = 'thozhil_cookie_consent';

export interface CookiePreferences {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
  consentedAt?: string;
}

export function CookieConsentBanner() {
  const [mounted, setMounted] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(false);
  const [showPreferencesModal, setShowPreferencesModal] = React.useState(false);

  const [preferences, setPreferences] = React.useState<CookiePreferences>({
    necessary: true,
    functional: true,
    analytics: true,
    marketing: false,
  });

  // Check stored consent on mount
  React.useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        setIsVisible(true);
      } else {
        const parsed = JSON.parse(stored);
        setPreferences((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      setIsVisible(true);
    }
  }, []);

  const saveConsent = async (prefs: CookiePreferences) => {
    try {
      const payload: CookiePreferences = {
        ...prefs,
        necessary: true,
        consentedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setIsVisible(false);
      setShowPreferencesModal(false);

      // Post to /api/consent
      await fetch('/api/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'COOKIE_PREFERENCES',
          preferences: {
            necessary: true,
            functional: payload.functional,
            analytics: payload.analytics,
            marketing: payload.marketing,
          },
        }),
      }).catch((err) => {
        console.warn('[CookieConsent] Failed to record consent on backend:', err);
      });
    } catch (e) {
      console.warn('[CookieConsent] Storage error:', e);
      setIsVisible(false);
    }
  };

  const handleAcceptAll = () => {
    saveConsent({
      necessary: true,
      functional: true,
      analytics: true,
      marketing: true,
    });
  };

  const handleRejectNonEssential = () => {
    saveConsent({
      necessary: true,
      functional: false,
      analytics: false,
      marketing: false,
    });
  };

  const handleSaveCustom = () => {
    saveConsent(preferences);
  };

  if (!mounted || !isVisible) {
    return null;
  }

  return (
    <>
      {/* Banner */}
      <AnimatePresence>
        {isVisible && !showPreferencesModal && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-0 inset-x-0 z-50 bg-[#0B3C5D]/95 backdrop-blur-md text-white border-t border-sky-900/60 shadow-2xl p-4 sm:p-5"
            role="dialog"
            aria-live="polite"
            aria-label="Cookie consent banner"
          >
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              {/* Message */}
              <div className="flex items-start gap-3.5 max-w-4xl">
                <div className="h-10 w-10 shrink-0 rounded-xl bg-[#1A9BD7]/20 border border-[#1A9BD7]/40 flex items-center justify-center text-[#F5B700] mt-0.5">
                  <Cookie className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display font-bold text-sm text-white">
                    We Value Your Privacy &amp; Data Integrity
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Thozhil uses cookies and secure storage to authenticate your ambassador sessions,
                    track task milestones, and measure platform performance under strict GDPR &amp; DPDP compliance.
                    Learn more in our{' '}
                    <Link href="/legal#cookies" className="text-[#F5B700] hover:underline font-medium">
                      Cookie Policy
                    </Link>.
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto shrink-0 justify-end">
                <button
                  type="button"
                  onClick={() => setShowPreferencesModal(true)}
                  className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span>Preferences</span>
                </button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRejectNonEssential}
                  className="border-slate-500 text-slate-200 hover:bg-white/10 hover:text-white"
                >
                  Reject Non-Essential
                </Button>

                <Button
                  variant="accent"
                  size="sm"
                  onClick={handleAcceptAll}
                  className="shadow-md"
                >
                  Accept All
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preferences Modal */}
      <AnimatePresence>
        {showPreferencesModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPreferencesModal(false)}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative z-10 w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/60">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-[#1A9BD7]" />
                  <h3 className="font-display font-bold text-base text-[#0B3C5D]">
                    Cookie Preferences
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPreferencesModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Preferences List */}
              <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
                <p className="text-xs text-slate-500 leading-normal">
                  Customize the categories of cookies you consent to. Strictly necessary cookies
                  cannot be disabled as they are required for security and core platform functions.
                </p>

                {/* Necessary (Locked) */}
                <div className="flex items-start justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="pr-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-800">
                        Strictly Necessary
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                        Required
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Enables session authentication, CSRF security, and core ambassador portal features.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={true}
                    disabled={true}
                    className="h-4 w-4 mt-1 rounded text-[#1A9BD7] cursor-not-allowed opacity-60"
                  />
                </div>

                {/* Functional */}
                <label className="flex items-start justify-between p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer">
                  <div className="pr-4">
                    <span className="text-sm font-semibold text-slate-800">
                      Functional Cookies
                    </span>
                    <p className="text-xs text-slate-500 mt-1">
                      Remembers your portal preferences, theme states, and task filters.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.functional}
                    onChange={(e) =>
                      setPreferences((prev) => ({ ...prev, functional: e.target.checked }))
                    }
                    className="h-4 w-4 mt-1 rounded text-[#1A9BD7] focus:ring-[#1A9BD7] cursor-pointer"
                  />
                </label>

                {/* Analytics */}
                <label className="flex items-start justify-between p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer">
                  <div className="pr-4">
                    <span className="text-sm font-semibold text-slate-800">
                      Performance &amp; Analytics
                    </span>
                    <p className="text-xs text-slate-500 mt-1">
                      Collects anonymous telemetry to help optimize leaderboard speed and submission queues.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.analytics}
                    onChange={(e) =>
                      setPreferences((prev) => ({ ...prev, analytics: e.target.checked }))
                    }
                    className="h-4 w-4 mt-1 rounded text-[#1A9BD7] focus:ring-[#1A9BD7] cursor-pointer"
                  />
                </label>

                {/* Marketing */}
                <label className="flex items-start justify-between p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer">
                  <div className="pr-4">
                    <span className="text-sm font-semibold text-slate-800">
                      Communications &amp; Events
                    </span>
                    <p className="text-xs text-slate-500 mt-1">
                      Enables personalized reminders for upcoming ambassador masterclasses and hackathons.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.marketing}
                    onChange={(e) =>
                      setPreferences((prev) => ({ ...prev, marketing: e.target.checked }))
                    }
                    className="h-4 w-4 mt-1 rounded text-[#1A9BD7] focus:ring-[#1A9BD7] cursor-pointer"
                  />
                </label>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between p-4 bg-slate-50 border-t border-slate-100">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPreferencesModal(false)}
                >
                  Cancel
                </Button>
                <div className="flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSaveCustom}
                    leftIcon={<Check className="h-4 w-4" />}
                  >
                    Save Preferences
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
