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
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface CollegeOption {
  id: string;
  name: string;
  code: string;
  departments: { id: string; name: string }[];
}

const DEFAULT_COLLEGES: CollegeOption[] = [
  {
    id: 'ceg-anna-univ',
    name: 'College of Engineering, Guindy (Anna University)',
    code: 'CEG',
    departments: [
      { id: 'ceg-cse', name: 'Computer Science and Engineering' },
      { id: 'ceg-it', name: 'Information Technology' },
      { id: 'ceg-ece', name: 'Electronics and Communication Engineering' },
      { id: 'ceg-mech', name: 'Mechanical Engineering' },
    ],
  },
  {
    id: 'psg-tech',
    name: 'PSG College of Technology, Coimbatore',
    code: 'PSGTECH',
    departments: [
      { id: 'psg-cse', name: 'Computer Science and Engineering' },
      { id: 'psg-ra', name: 'Robotics and Automation' },
      { id: 'psg-eee', name: 'Electrical and Electronics Engineering' },
    ],
  },
  {
    id: 'tce-madurai',
    name: 'Thiagarajar College of Engineering, Madurai',
    code: 'TCE',
    departments: [
      { id: 'tce-cse', name: 'Computer Science and Engineering' },
      { id: 'tce-civil', name: 'Civil Engineering' },
      { id: 'tce-ece', name: 'Electronics and Communication Engineering' },
    ],
  },
  {
    id: 'gct-coimbatore',
    name: 'Government College of Technology, Coimbatore',
    code: 'GCT',
    departments: [
      { id: 'gct-cse', name: 'Computer Science and Engineering' },
      { id: 'gct-it', name: 'Information Technology' },
      { id: 'gct-ece', name: 'Electronics and Communication Engineering' },
    ],
  },
  {
    id: 'iit-madras',
    name: 'Indian Institute of Technology (IIT) Madras',
    code: 'IITM',
    departments: [
      { id: 'iitm-cse', name: 'Computer Science and Engineering' },
      { id: 'iitm-ee', name: 'Electrical Engineering' },
      { id: 'iitm-ds', name: 'Data Science & Artificial Intelligence' },
    ],
  },
  {
    id: 'nit-trichy',
    name: 'National Institute of Technology (NIT) Tiruchirappalli',
    code: 'NITT',
    departments: [
      { id: 'nitt-cse', name: 'Computer Science and Engineering' },
      { id: 'nitt-ece', name: 'Electronics & Communication Engineering' },
      { id: 'nitt-ice', name: 'Instrumentation and Control Engineering' },
    ],
  },
  {
    id: 'vit-vellore',
    name: 'Vellore Institute of Technology (VIT)',
    code: 'VIT',
    departments: [
      { id: 'vit-scope', name: 'School of Computer Science and Engineering' },
      { id: 'vit-sense', name: 'School of Electronics Engineering' },
      { id: 'vit-smec', name: 'School of Mechanical Engineering' },
    ],
  },
];

export default function OnboardingPage() {
  const router = useRouter();

  const [name, setName] = React.useState('');
  const [selectedCollegeId, setSelectedCollegeId] = React.useState(DEFAULT_COLLEGES[0].id);
  const [selectedDeptId, setSelectedDeptId] = React.useState(
    DEFAULT_COLLEGES[0].departments[0].id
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
            // If already fully onboarded with name & college, proceed to dashboard
            if (data.user.name && data.user.collegeId) {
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
    DEFAULT_COLLEGES.find((c) => c.id === selectedCollegeId) || DEFAULT_COLLEGES[0];

  const handleCollegeChange = (cId: string) => {
    setSelectedCollegeId(cId);
    const col = DEFAULT_COLLEGES.find((c) => c.id === cId) || DEFAULT_COLLEGES[0];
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
      setError('You must accept the Terms of Service and Privacy Policy to proceed.');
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
          }),
        });
      } catch (consentErr) {
        console.warn('Consent recording note:', consentErr);
      }

      // 3. Redirect to ambassador dashboard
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
    >
      <Card className="border-slate-200 bg-white/95 backdrop-blur-sm shadow-xl rounded-2xl p-6 sm:p-8">
        <div className="text-center space-y-2 mb-6">
          <Badge variant="primary" size="sm" className="mb-1">
            Student Profile Setup
          </Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
            Complete Your Ambassadorship Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            Provide your academic details to link your campus chapter and initialize your merit points ledger.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-[#B42318]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 leading-normal">{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full Legal Name *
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
              This name will be embossed on your cryptographically signed certificates.
            </p>
          </div>

          {/* College Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              College / University *
            </label>
            <select
              value={selectedCollegeId}
              onChange={(e) => handleCollegeChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] focus:border-[#1A9BD7]"
            >
              {DEFAULT_COLLEGES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          {/* Department & Year of Study */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Department *
              </label>
              <select
                value={selectedDeptId}
                onChange={(e) => setSelectedDeptId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
              >
                {activeCollege.departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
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
              placeholder="e.g. THZ-REF-102"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
            />
          </div>

          {/* Mandatory Consents */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1A9BD7] focus:ring-[#1A9BD7]"
              />
              <span className="text-xs text-slate-600 leading-normal">
                I have read and agree to the{' '}
                <Link href="/legal#terms" target="_blank" className="text-[#0A5C8F] font-semibold underline">
                  Terms of Service
                </Link>{' '}
                and the{' '}
                <Link href="/legal#conduct" target="_blank" className="text-[#0A5C8F] font-semibold underline">
                  Ambassador Code of Conduct
                </Link>
                . *
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={acceptedPrivacy}
                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1A9BD7] focus:ring-[#1A9BD7]"
              />
              <span className="text-xs text-slate-600 leading-normal">
                I acknowledge the{' '}
                <Link href="/legal#privacy" target="_blank" className="text-[#0A5C8F] font-semibold underline">
                  Privacy Policy
                </Link>{' '}
                and consent to data processing for ambassador task evaluation and certification. *
              </span>
            </label>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white font-medium py-3 rounded-xl shadow-md shadow-[#1A9BD7]/20 mt-2"
            isLoading={loading}
            loadingText="Initializing Ambassador Account..."
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Complete Onboarding & Enter Portal
          </Button>
        </form>
      </Card>
    </motion.div>
  );
}
