'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FileText,
  Shield,
  Lock,
  Cookie,
  Award,
  CheckCircle2,
  Calendar,
  ExternalLink,
  ChevronRight,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RevealText } from '@/components/ui/RevealText';

interface LegalDoc {
  id: string;
  title: string;
  slug: string;
  version: string;
  content: string;
  effectiveAt: string;
}

export default function LegalPage() {
  const [activeTab, setActiveTab] = React.useState<
    'terms' | 'privacy' | 'conduct' | 'cookies'
  >('terms');
  const [documents, setDocuments] = React.useState<LegalDoc[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadConsentData() {
      try {
        const res = await fetch('/api/consent');
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.legalDocuments)) {
            setDocuments(data.legalDocuments);
          }
        }
      } catch (err) {
        console.error('Failed to load legal document versioning:', err);
      } finally {
        setLoading(false);
      }
    }
    loadConsentData();
  }, []);

  const tabs = [
    { id: 'terms' as const, label: 'Terms of Service', icon: FileText },
    { id: 'privacy' as const, label: 'Privacy & GDPR', icon: Lock },
    { id: 'conduct' as const, label: 'Ambassador Code of Conduct', icon: Award },
    { id: 'cookies' as const, label: 'Cookie Policy', icon: Cookie },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO HEADER */}
      <section className="bg-gradient-to-b from-[#E6F4FB]/60 via-white to-white py-14 md:py-20 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="secondary" size="md" className="mb-4">
            Governance & Privacy
          </Badge>
          <RevealText
            text="Legal Agreements & Standards"
            as="h1"
            className="font-display text-4xl sm:text-5xl font-bold text-[#0B3C5D] max-w-3xl mx-auto tracking-tight leading-tight"
          />
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Review the official Terms of Service, Privacy Policy, Ambassador Ethical Guidelines,
            and Cookie Consents governing the Thozhil Platform.
          </p>

          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500 font-mono">
            <Calendar className="w-3.5 h-3.5 text-[#1A9BD7]" />
            <span>Effective Version: v1.0 • Updated January 2026</span>
          </div>
        </div>
      </section>

      {/* 2. TABS & CONTENT LAYOUT */}
      <section className="py-12 bg-white flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Sidebar navigation */}
            <div className="lg:col-span-4 space-y-2">
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left ${
                        isActive
                          ? 'bg-[#0B3C5D] text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-[#F5B700]' : 'text-slate-400'}`} />
                        <span>{tab.label}</span>
                      </div>
                      <ChevronRight className={`w-4 h-4 ${isActive ? 'opacity-100' : 'opacity-30'}`} />
                    </button>
                  );
                })}
              </div>

              {/* Security & Verification Callout */}
              <div className="p-5 rounded-xl bg-[#E6F4FB]/50 border border-[#1A9BD7]/20 text-xs text-slate-600 space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#0A5C8F]">
                  <Shield className="w-4 h-4" />
                  <span>Immutable Versioning</span>
                </div>
                <p className="leading-relaxed">
                  Every user consent event is timestamped, hashed, and stored in compliance with the Digital Personal Data Protection (DPDP) Act and GDPR standards.
                </p>
              </div>
            </div>

            {/* Document Body */}
            <div className="lg:col-span-8">
              <Card className="p-8 sm:p-10 border-slate-200 bg-white shadow-sm leading-relaxed text-slate-700">
                {/* 1. TERMS */}
                {activeTab === 'terms' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-100 pb-4">
                      <Badge variant="primary" size="sm" className="mb-2">Document #THZ-LEG-01</Badge>
                      <h2 className="font-display text-3xl font-bold text-[#0B3C5D]">
                        Terms of Service
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">Last revised: January 15, 2026</p>
                    </div>

                    <div className="space-y-4 text-sm sm:text-base">
                      <h3 className="font-display text-lg font-bold text-slate-900">1. Acceptance of Terms</h3>
                      <p>
                        By creating an account, authenticating via one-time passcode (OTP), or participating in the Thozhil Ambassador initiative, you confirm that you are at least 18 years of age (or have verified parental/guardian permission) and agree to be legally bound by these Terms of Service.
                      </p>

                      <h3 className="font-display text-lg font-bold text-slate-900">2. Ambassador Role & Independence</h3>
                      <p>
                        Ambassadors participate on a voluntary, project-based educational basis. Participation does not create an employer-employee relationship, agency, or partnership between the student and Thozhil Foundation. All stipends and rewards are merit-based discretionary awards tied directly to verified task completions.
                      </p>

                      <h3 className="font-display text-lg font-bold text-slate-900">3. Task Submission Integrity</h3>
                      <p>
                        All evidence submitted for quest evaluation—including photos, attendance registers, social media posts, and repositories—must represent genuine, original student work. Fabricating evidence or misrepresenting attendance will lead to immediate account suspension and revocation of all awarded points and credentials.
                      </p>

                      <h3 className="font-display text-lg font-bold text-slate-900">4. Intellectual Property & Brand Marks</h3>
                      <p>
                        Thozhil grants ambassadors a non-transferable, revocable license to utilize official promotional collateral solely for promoting authorized university workshops and recruitment drives. No ambassador may alter brand logos or enter into contractual obligations on behalf of Thozhil.
                      </p>
                    </div>
                  </div>
                )}

                {/* 2. PRIVACY */}
                {activeTab === 'privacy' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-100 pb-4">
                      <Badge variant="primary" size="sm" className="mb-2">Document #THZ-LEG-02</Badge>
                      <h2 className="font-display text-3xl font-bold text-[#0B3C5D]">
                        Privacy Policy & Data Rights
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">GDPR & DPDP Act 2023 Compliant</p>
                    </div>

                    <div className="space-y-4 text-sm sm:text-base">
                      <h3 className="font-display text-lg font-bold text-slate-900">1. Information We Collect</h3>
                      <p>
                        We collect only the information necessary to facilitate your ambassadorship: email address, mobile phone number, academic institution, department, year of study, submitted project evidence, and verified points ledger.
                      </p>

                      <h3 className="font-display text-lg font-bold text-slate-900">2. Public vs. Private Data</h3>
                      <p>
                        Your public leaderboard profile displays your name, affiliated college, total earned points, and earned milestone badges. Your phone number, email address, and IP address remain strictly confidential and will never be sold or rented to third-party advertisers.
                      </p>

                      <h3 className="font-display text-lg font-bold text-slate-900">3. GDPR & Data Subject Rights</h3>
                      <p>
                        You retain full control over your personal data. Registered students can request a machine-readable export of their profile and points history or trigger complete account deletion via our consent management endpoint (`POST /api/consent`) or the settings tab.
                      </p>

                      <h3 className="font-display text-lg font-bold text-slate-900">4. Cryptographic Proof Records</h3>
                      <p>
                        Issued digital credentials contain cryptographic SHA-256 digests published to our verification registry to allow employers to validate certificate authenticity without revealing private student contact information.
                      </p>
                    </div>
                  </div>
                )}

                {/* 3. CODE OF CONDUCT */}
                {activeTab === 'conduct' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-100 pb-4">
                      <Badge variant="accent" size="sm" className="mb-2">Document #THZ-LEG-03</Badge>
                      <h2 className="font-display text-3xl font-bold text-[#0B3C5D]">
                        Ambassador Code of Conduct
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">Ethical Leadership Standards</p>
                    </div>

                    <div className="space-y-4 text-sm sm:text-base">
                      <h3 className="font-display text-lg font-bold text-slate-900">1. Fostering Inclusive Campus Communities</h3>
                      <p>
                        Ambassadors must maintain an welcoming, discrimination-free environment during all workshops, meetups, and online forums regardless of gender, sexual orientation, disability, physical appearance, race, or religion.
                      </p>

                      <h3 className="font-display text-lg font-bold text-slate-900">2. Professional Representation</h3>
                      <p>
                        When speaking with college faculty, department heads, or corporate guest mentors, ambassadors must communicate respectfully and uphold the academic reputation of their university and Thozhil.
                      </p>

                      <h3 className="font-display text-lg font-bold text-slate-900">3. Zero-Tolerance for Fraud</h3>
                      <p>
                        Any attempt to manipulate points through automated bot scripts, fake event registrations, or stolen credentials results in permanent banishment from all Thozhil partner programs and forfeiture of letters of recommendation.
                      </p>
                    </div>
                  </div>
                )}

                {/* 4. COOKIES */}
                {activeTab === 'cookies' && (
                  <div className="space-y-6">
                    <div className="border-b border-slate-100 pb-4">
                      <Badge variant="primary" size="sm" className="mb-2">Document #THZ-LEG-04</Badge>
                      <h2 className="font-display text-3xl font-bold text-[#0B3C5D]">
                        Cookie & Tracking Policy
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">Transparent Browser Storage</p>
                    </div>

                    <div className="space-y-4 text-sm sm:text-base">
                      <h3 className="font-display text-lg font-bold text-slate-900">1. Essential Authentication Cookies</h3>
                      <p>
                        We use a single strictly necessary session cookie (`thozhil_session`) configured with `HttpOnly; Secure; SameSite=Strict` flags. This cookie preserves your login state across requests for up to 7 days and cannot be accessed by client-side JavaScript.
                      </p>

                      <h3 className="font-display text-lg font-bold text-slate-900">2. Consent Preference Storage</h3>
                      <p>
                        We record your cookie preferences (`thozhil_cookie_consent`) locally in browser localStorage to remember your choice regarding analytical telemetry.
                      </p>

                      <h3 className="font-display text-lg font-bold text-slate-900">3. Managing Preferences</h3>
                      <p>
                        You can adjust your cookie settings at any time using the Cookie Preferences button in our footer or by clearing your browser cache.
                      </p>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
