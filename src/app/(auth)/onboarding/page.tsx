'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Building2,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Sparkles,
  School,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TAMIL_NADU_COLLEGES, CollegeOption } from '@/lib/constants/colleges';

export default function OnboardingPage() {
  const router = useRouter();

  const [name, setName] = React.useState('');
  const [selectedCollegeId, setSelectedCollegeId] = React.useState(TAMIL_NADU_COLLEGES[0].id);
  const [selectedDeptId, setSelectedDeptId] = React.useState(
    TAMIL_NADU_COLLEGES[0].departments[0].id
  );
  const [yearOfStudy, setYearOfStudy] = React.useState('3');
  const [referralCode, setReferralCode] = React.useState('');

  const [acceptedTerms, setAcceptedTerms] = React.useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = React.useState(false);

  const [loading, setLoading] = React.useState(false);
  const [fetchingProfile, setFetchingProfile] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Check current profile on mount
  React.useEffect(() => {
    async function checkProfile() {
      try {
        const res = await fetch('/api/me');
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            if (data.user.name) setName(data.user.name);
            if (data.user.collegeId) setSelectedCollegeId(data.user.collegeId);
            if (data.user.departmentId) setSelectedDeptId(data.user.departmentId);

            // If already fully onboarded with name & college, proceed directly to dashboard
            if (data.user.isOnboarded || (data.user.name && data.user.collegeId)) {
              router.replace('/dashboard');
              return;
            }
          }
        }
      } catch (err) {
        console.error('Failed to load user profile in onboarding:', err);
      } finally {
        setFetchingProfile(false);
      }
    }
    checkProfile();
  }, [router]);

  // Update available departments when college changes
  const activeCollege =
    TAMIL_NADU_COLLEGES.find((c) => c.id === selectedCollegeId) || TAMIL_NADU_COLLEGES[0];

  const handleCollegeChange = (cId: string) => {
    setSelectedCollegeId(cId);
    const col = TAMIL_NADU_COLLEGES.find((c) => c.id === cId) || TAMIL_NADU_COLLEGES[0];
    if (col && col.departments.length > 0) {
      setSelectedDeptId(col.departments[0].id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || name.trim().length < 2) {
      setError('Please provide your full legal name (minimum 2 characters).');
      return;
    }

    if (!selectedCollegeId || !selectedDeptId) {
      setError('Please select your college and academic department.');
      return;
    }

    if (!acceptedTerms || !acceptedPrivacy) {
      setError('You must accept the Terms of Service (v1.0) and Privacy Policy (v1.0) to proceed.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Dispatch profile onboarding completion to PATCH /api/me
      const meRes = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          collegeId: selectedCollegeId,
          departmentId: selectedDeptId,
          yearOfStudy: parseInt(yearOfStudy, 10),
          referralCode: referralCode.trim() || undefined,
          acceptedTerms: true,
          acceptedPrivacy: true,
        }),
      });

      const meData = await meRes.json();

      if (!meRes.ok || !meData.success) {
        setError(meData.error || 'Failed to complete profile onboarding.');
        setLoading(false);
        return;
      }

      // 2. Dispatch explicit consent recording to POST /api/consent
      try {
        await fetch('/api/consent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'RECORD_CONSENT',
            consentType: 'TERMS_OF_SERVICE',
            version: 'v1.0',
          }),
        });
      } catch (consentErr) {
        console.warn('Consent recording note:', consentErr);
      }

      // 3. Smoothly redirect to ambassador dashboard
      router.push('/dashboard');
    } catch (err) {
      console.error('Onboarding error:', err);
      setError('A network error occurred. Please check your connection and retry.');
      setLoading(false);
    }
  };

  if (fetchingProfile) {
    return (
      <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm">Loading onboarding credentials...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-xl mx-auto"
    >
      <Card className="border-slate-200 bg-white/95 backdrop-blur-sm shadow-xl rounded-2xl p-6 sm:p-8">
        <div className="text-center space-y-2 mb-6">
          <Badge variant="primary" size="sm" className="mb-1">
            Student Ambassador Onboarding
          </Badge>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
            Complete Your Ambassadorship Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            Link your collegiate chapter, confirm your academic department, and accept official program governance terms to enter your ambassador portal.
          </p>
        </div>

        {/* Step Progression Indicators */}
        <div className="grid grid-cols-3 gap-2 pb-6 border-b border-slate-100 text-center">
          <div className="flex flex-col items-center gap-1">
            <span className="w-6 h-6 rounded-full bg-[#1A9BD7] text-white text-[11px] font-bold flex items-center justify-center">
              1
            </span>
            <span className="text-[10px] font-semibold text-slate-700">Identity</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="w-6 h-6 rounded-full bg-[#1A9BD7] text-white text-[11px] font-bold flex items-center justify-center">
              2
            </span>
            <span className="text-[10px] font-semibold text-slate-700">College & Dept</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="w-6 h-6 rounded-full bg-[#0B3C5D] text-white text-[11px] font-bold flex items-center justify-center">
              3
            </span>
            <span className="text-[10px] font-semibold text-slate-700">Legal v1.0</span>
          </div>
        </div>

        {error && (
          <div className="mt-4 mb-3 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-[#B42318]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 leading-normal">{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center justify-between">
              <span>Full Legal Name *</span>
              <span className="text-[10px] text-slate-400 font-normal">For Official Certificates</span>
            </label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="e.g. Priya Sharma"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] focus:border-[#1A9BD7]"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              This exact name will be engraved on your verified certificates and official letters.
            </p>
          </div>

          {/* College Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Collegiate Institution (Tamil Nadu) *
            </label>
            <select
              value={selectedCollegeId}
              onChange={(e) => handleCollegeChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] focus:border-[#1A9BD7]"
            >
              {TAMIL_NADU_COLLEGES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code}) - {c.district}
                </option>
              ))}
            </select>
          </div>

          {/* Department & Year of Study */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Academic Department *
              </label>
              <select
                value={selectedDeptId}
                onChange={(e) => setSelectedDeptId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
              >
                {activeCollege.departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} {d.code ? `(${d.code})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Year of Study *
              </label>
              <select
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
              >
                <option value="1">1st Year (Freshman)</option>
                <option value="2">2nd Year (Sophomore)</option>
                <option value="3">3rd Year (Junior)</option>
                <option value="4">4th Year (Senior)</option>
                <option value="5">5th Year (Postgraduate)</option>
              </select>
            </div>
          </div>

          {/* Referral Code (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Ambassador Referral Code (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. AMB-ARUN-2026"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Enter the referral code of the senior ambassador or campus lead who invited you.
            </p>
          </div>

          {/* Mandatory Consents (v1.0) */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0B3C5D]">
              <ShieldCheck className="h-4 w-4 text-[#1A9BD7]" />
              <span>Program Legal Terms & Data Governance (v1.0)</span>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100/60 transition-colors">
              <input
                type="checkbox"
                required
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1A9BD7] focus:ring-[#1A9BD7]"
              />
              <span className="text-xs text-slate-600 leading-normal">
                I agree to the{' '}
                <Link href="/legal#terms" target="_blank" className="text-[#0A5C8F] font-semibold underline">
                  Terms of Service (v1.0)
                </Link>{' '}
                and the{' '}
                <Link href="/legal#conduct" target="_blank" className="text-[#0A5C8F] font-semibold underline">
                  Ambassador Fellowship Agreement
                </Link>
                . I agree to adhere to ethics and authentic evidence standards. *
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100/60 transition-colors">
              <input
                type="checkbox"
                required
                checked={acceptedPrivacy}
                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1A9BD7] focus:ring-[#1A9BD7]"
              />
              <span className="text-xs text-slate-600 leading-normal">
                I acknowledge the{' '}
                <Link href="/legal#privacy" target="_blank" className="text-[#0A5C8F] font-semibold underline">
                  Privacy Policy (v1.0)
                </Link>{' '}
                and consent to data processing under DPDP Act 2023 for point verification and official certificate issuance. *
              </span>
            </label>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white font-medium py-3 rounded-xl shadow-md shadow-[#1A9BD7]/20 mt-4"
            isLoading={loading}
            loadingText="Activating Ambassador Ledger..."
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Complete Onboarding & Enter Portal
          </Button>
        </form>
      </Card>
    </motion.div>
  );
}
