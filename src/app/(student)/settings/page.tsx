'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Cookie,
  Shield,
  Download,
  Trash2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Save,
  Send,
  Lock,
  Eye,
  Info,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface CookiePreferences {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

interface DataRequestItem {
  id: string;
  type: 'EXPORT' | 'DELETION' | 'CORRECTION' | 'ACCESS' | string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'REJECTED' | string;
  details?: string | null;
  createdAt: string;
  completedAt?: string | null;
}

interface LegalDocItem {
  id: string;
  title: string;
  slug: string;
  version: string;
  effectiveAt: string;
}

export default function StudentSettingsPage() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [cookiePrefs, setCookiePrefs] = React.useState<CookiePreferences>({
    necessary: true,
    functional: true,
    analytics: false,
    marketing: false,
  });
  const [dataRequests, setDataRequests] = React.useState<DataRequestItem[]>([]);
  const [legalDocs, setLegalDocs] = React.useState<LegalDocItem[]>([]);

  // Cookie Save State
  const [isSavingCookies, setIsSavingCookies] = React.useState(false);
  const [cookieFeedback, setCookieFeedback] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Data Request State
  const [requestType, setRequestType] = React.useState<'EXPORT' | 'DELETION' | 'CORRECTION' | 'ACCESS'>('EXPORT');
  const [requestDetails, setRequestDetails] = React.useState('');
  const [isSubmittingRequest, setIsSubmittingRequest] = React.useState(false);
  const [requestFeedback, setRequestFeedback] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchSettingsData = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/consent');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          if (data.userConsent?.cookiePreference) {
            setCookiePrefs({
              necessary: true,
              functional: Boolean(data.userConsent.cookiePreference.functional),
              analytics: Boolean(data.userConsent.cookiePreference.analytics),
              marketing: Boolean(data.userConsent.cookiePreference.marketing),
            });
          }
          if (Array.isArray(data.userConsent?.dataRequests)) {
            setDataRequests(data.userConsent.dataRequests);
          }
          if (Array.isArray(data.legalDocuments)) {
            setLegalDocs(data.legalDocuments);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching consent settings:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchSettingsData();
  }, [fetchSettingsData]);

  // Save Cookie Preferences
  const handleSaveCookies = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSavingCookies(true);
      setCookieFeedback(null);

      const res = await fetch('/api/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'COOKIE_PREFERENCES',
          preferences: {
            functional: cookiePrefs.functional,
            analytics: cookiePrefs.analytics,
            marketing: cookiePrefs.marketing,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save cookie preferences');
      }

      setCookieFeedback({ type: 'success', text: 'Cookie preferences saved successfully!' });
      setTimeout(() => setCookieFeedback(null), 3000);
    } catch (err: any) {
      console.error('Error saving cookies:', err);
      setCookieFeedback({ type: 'error', text: err.message || 'Error updating preferences.' });
    } finally {
      setIsSavingCookies(false);
    }
  };

  // Submit GDPR / DPDP Data Request
  const handleSubmitDataRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmittingRequest(true);
      setRequestFeedback(null);

      const res = await fetch('/api/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'DATA_REQUEST',
          type: requestType,
          details: requestDetails.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit data request');
      }

      setRequestFeedback({
        type: 'success',
        text: `Your ${requestType} request has been submitted and is pending review by the compliance officer.`,
      });
      setRequestDetails('');
      await fetchSettingsData();
    } catch (err: any) {
      console.error('Error submitting data request:', err);
      setRequestFeedback({ type: 'error', text: err.message || 'Error recording request.' });
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-5">
        <div className="flex items-center gap-2">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
            Privacy & Governance Settings
          </h1>
          <Badge variant="secondary" size="sm">
            GDPR / DPDP Compliant
          </Badge>
        </div>
        <p className="text-sm text-slate-600 mt-1">
          Control your cookie preferences, review privacy policies, and exercise your statutory data subject rights.
        </p>
      </div>

      {/* Section 1: Cookie & Tracking Preferences */}
      <Card className="p-6 bg-white border border-slate-200 shadow-sm">
        <CardHeader className="p-0 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-50 text-[#B26A00]">
              <Cookie className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Cookie & Tracking Preferences</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose which categories of cookies and local telemetry you permit.
              </p>
            </div>
          </div>
        </CardHeader>

        {cookieFeedback && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs flex items-center gap-2 ${
              cookieFeedback.type === 'success'
                ? 'bg-emerald-50 text-[#1B7F4B] border border-emerald-200'
                : 'bg-red-50 text-[#B42318] border border-red-200'
            }`}
          >
            {cookieFeedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{cookieFeedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSaveCookies} className="space-y-5 pt-4">
          {/* Strictly Necessary */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="space-y-0.5 pr-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#0B3C5D]">
                  Strictly Necessary Cookies
                </span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                  Always Active
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Required for core authentication, security session verification, and CSRF token integrity.
              </p>
            </div>
            <input
              type="checkbox"
              checked
              disabled
              className="h-4 w-4 rounded text-[#1A9BD7] cursor-not-allowed opacity-60"
            />
          </div>

          {/* Functional Cookies */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50/50 transition-colors">
            <div className="space-y-0.5 pr-4">
              <span className="text-xs font-bold text-slate-800">
                Functional & UI Customization Cookies
              </span>
              <p className="text-[11px] text-slate-500">
                Remembers your sidebar expansion state, theme preferences, and portal view filters.
              </p>
            </div>
            <input
              type="checkbox"
              checked={cookiePrefs.functional}
              onChange={(e) =>
                setCookiePrefs((prev) => ({ ...prev, functional: e.target.checked }))
              }
              className="h-4 w-4 rounded text-[#1A9BD7] focus:ring-[#1A9BD7] cursor-pointer"
            />
          </div>

          {/* Analytics Cookies */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50/50 transition-colors">
            <div className="space-y-0.5 pr-4">
              <span className="text-xs font-bold text-slate-800">
                Performance & Analytics Telemetry
              </span>
              <p className="text-[11px] text-slate-500">
                Helps us monitor portal latency, submission processing velocity, and optimize task workflows.
              </p>
            </div>
            <input
              type="checkbox"
              checked={cookiePrefs.analytics}
              onChange={(e) =>
                setCookiePrefs((prev) => ({ ...prev, analytics: e.target.checked }))
              }
              className="h-4 w-4 rounded text-[#1A9BD7] focus:ring-[#1A9BD7] cursor-pointer"
            />
          </div>

          {/* Marketing Cookies */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50/50 transition-colors">
            <div className="space-y-0.5 pr-4">
              <span className="text-xs font-bold text-slate-800">
                Communications & Campaign Notices
              </span>
              <p className="text-[11px] text-slate-500">
                Allows relevant event notifications and statewide competition alerts to be tailored to your college.
              </p>
            </div>
            <input
              type="checkbox"
              checked={cookiePrefs.marketing}
              onChange={(e) =>
                setCookiePrefs((prev) => ({ ...prev, marketing: e.target.checked }))
              }
              className="h-4 w-4 rounded text-[#1A9BD7] focus:ring-[#1A9BD7] cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-end pt-2">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSavingCookies}
              loadingText="Saving..."
              leftIcon={<Save className="h-3.5 w-3.5" />}
            >
              Save Cookie Preferences
            </Button>
          </div>
        </form>
      </Card>

      {/* Section 2: GDPR & DPDP Data Subject Rights */}
      <Card className="p-6 bg-white border border-slate-200 shadow-sm">
        <CardHeader className="p-0 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#E6F4FB] text-[#0A5C8F]">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Data Subject Rights (GDPR & DPDP Act)</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Submit formal requests to export a copy of your records or request account erasure.
              </p>
            </div>
          </div>
        </CardHeader>

        {requestFeedback && (
          <div
            className={`mt-4 p-3 rounded-xl text-xs flex items-center gap-2 ${
              requestFeedback.type === 'success'
                ? 'bg-emerald-50 text-[#1B7F4B] border border-emerald-200'
                : 'bg-red-50 text-[#B42318] border border-red-200'
            }`}
          >
            {requestFeedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{requestFeedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmitDataRequest} className="space-y-4 pt-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Select Request Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { type: 'EXPORT', label: 'Data Export', icon: Download },
                { type: 'DELETION', label: 'Account Erasure', icon: Trash2 },
                { type: 'CORRECTION', label: 'Data Correction', icon: FileText },
                { type: 'ACCESS', label: 'Access Audit', icon: Eye },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = requestType === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setRequestType(item.type as any)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#0B3C5D] text-white border-[#0B3C5D] shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4 mb-1.5" />
                    <span className="text-xs font-bold block">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Reason / Request Specifics (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Provide any additional context or specific items to include..."
              value={requestDetails}
              onChange={(e) => setRequestDetails(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] resize-none"
            />
          </div>

          {requestType === 'DELETION' && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#B42318] flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Important Notice:</span>
                Submitting an account erasure request initiates permanent de-identification of your ambassador record, forfeiting all unclaimed points and credentials.
              </div>
            </div>
          )}

          <div className="flex items-center justify-end pt-2">
            <Button
              type="submit"
              variant={requestType === 'DELETION' ? 'danger' : 'secondary'}
              size="sm"
              isLoading={isSubmittingRequest}
              loadingText="Submitting..."
              leftIcon={<Send className="h-3.5 w-3.5" />}
            >
              Submit Data Request
            </Button>
          </div>
        </form>

        {/* Previous Requests Table */}
        {dataRequests.length > 0 && (
          <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
            <h4 className="font-display text-sm font-bold text-[#0B3C5D]">
              Previous Data Requests
            </h4>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
              {dataRequests.map((req) => (
                <div key={req.id} className="p-3.5 flex items-center justify-between text-xs bg-white">
                  <div>
                    <span className="font-bold text-slate-900">{req.type}</span>
                    <span className="text-slate-400 block text-[11px]">
                      Submitted on{' '}
                      {new Date(req.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <Badge
                    variant={req.status === 'COMPLETED' ? 'success' : 'warning'}
                    size="sm"
                  >
                    {req.status}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Section 3: Legal Policy Review */}
      <Card className="p-6 bg-white border border-slate-200 shadow-sm">
        <CardHeader className="p-0 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Program Governance & Legal Policies</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Active legal versions governing ambassador participation.
              </p>
            </div>
          </div>
        </CardHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-4">
          {legalDocs.length > 0 ? (
            legalDocs.map((doc) => (
              <div key={doc.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                <div>
                  <h4 className="font-display text-xs font-bold text-[#0B3C5D]">
                    {doc.title}
                  </h4>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Version {doc.version}
                  </span>
                </div>
                <Link
                  href="/legal"
                  className="mt-3 text-xs font-semibold text-[#1A9BD7] hover:text-[#0A5C8F]"
                >
                  View Document &rarr;
                </Link>
              </div>
            ))
          ) : (
            <>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h4 className="font-display text-xs font-bold text-[#0B3C5D]">
                  Terms of Service (v1.0)
                </h4>
                <p className="text-[11px] text-slate-500 mt-1">
                  Ambassador code of conduct and program commitments.
                </p>
                <Link href="/legal" className="mt-3 text-xs font-semibold text-[#1A9BD7] inline-block">
                  View Document &rarr;
                </Link>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h4 className="font-display text-xs font-bold text-[#0B3C5D]">
                  Privacy Policy (v1.0)
                </h4>
                <p className="text-[11px] text-slate-500 mt-1">
                  Institutional data processing and verification standards.
                </p>
                <Link href="/legal" className="mt-3 text-xs font-semibold text-[#1A9BD7] inline-block">
                  View Document &rarr;
                </Link>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <h4 className="font-display text-xs font-bold text-[#0B3C5D]">
                  Cookie Policy (v1.0)
                </h4>
                <p className="text-[11px] text-slate-500 mt-1">
                  Local storage, session tokens, and telemetry disclosures.
                </p>
                <Link href="/legal" className="mt-3 text-xs font-semibold text-[#1A9BD7] inline-block">
                  View Document &rarr;
                </Link>
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
