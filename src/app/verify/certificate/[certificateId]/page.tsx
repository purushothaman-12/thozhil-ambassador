'use client';

import * as React from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  Printer,
  Share2,
  ExternalLink,
  Award,
  AlertTriangle,
  Search,
  ArrowLeft,
  Building2,
  Calendar,
  KeyRound,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ThozhilLogo } from '@/components/ui/ThozhilLogo';

interface VerifiedCertificateData {
  id: string;
  certificateNumber: string;
  title: string;
  description?: string | null;
  pdfUrl?: string | null;
  verificationHash: string;
  issuedAt: string;
  recipient: {
    name: string | null;
    college: string | null;
    collegeCode: string | null;
    department: string | null;
  };
}

export default function CertificateVerificationPage() {
  const params = useParams();
  const router = useRouter();
  const certificateId = typeof params?.certificateId === 'string' ? params.certificateId : '';

  const [data, setData] = React.useState<VerifiedCertificateData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [copiedHash, setCopiedHash] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [lookupId, setLookupId] = React.useState('');

  React.useEffect(() => {
    async function verifyCertificate() {
      if (!certificateId) return;
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`/api/certificates/verify/${encodeURIComponent(certificateId)}`);
        const json = await res.json();

        if (res.ok && json.success && json.valid && json.certificate) {
          setData(json.certificate);
        } else {
          setError(json.message || 'Certificate record could not be authenticated.');
        }
      } catch (err: any) {
        console.error('Certificate verification error:', err);
        setError('Network error validating certificate credential.');
      } finally {
        setLoading(false);
      }
    }
    verifyCertificate();
  }, [certificateId]);

  const copyToClipboard = (text: string, isHash = false) => {
    navigator.clipboard.writeText(text);
    if (isHash) {
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2500);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lookupId.trim()) {
      router.push(`/verify/certificate/${encodeURIComponent(lookupId.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-[#1A9BD7]/20">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 py-4 px-4 sm:px-6 lg:px-8 print:hidden">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <ThozhilLogo href="/" size="sm" />
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0A5C8F]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Platform</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Loading State */}
          {loading && (
            <div className="p-16 text-center text-slate-500 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-4" />
              <h3 className="font-serif text-xl font-bold text-slate-800">
                Querying Cryptographic Verification Ledger...
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Validating SHA-256 seal against Thozhil certificate authority registry.
              </p>
            </div>
          )}

          {/* Error / Not Found State */}
          {!loading && error && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <Card className="p-8 sm:p-12 text-center border-red-200 bg-white shadow-md rounded-2xl">
                <div className="w-16 h-16 rounded-full bg-red-50 text-[#B42318] flex items-center justify-center mx-auto mb-4 border border-red-200">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <Badge variant="danger" size="md" className="mb-2">
                  Verification Failed
                </Badge>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
                  Certificate Not Found or Invalid
                </h2>
                <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed mb-6">
                  The certificate identifier <strong className="font-mono text-slate-800">&quot;{certificateId}&quot;</strong> does not correspond to an active, authenticated credential in the Thozhil registry. It may have been revoked, expired, or mistyped.
                </p>

                {/* Lookup another ID */}
                <form
                  onSubmit={handleLookupSubmit}
                  className="max-w-md mx-auto flex items-center gap-2"
                >
                  <input
                    type="text"
                    placeholder="Enter Certificate ID (e.g. THZ-2026-A1B2)"
                    value={lookupId}
                    onChange={(e) => setLookupId(e.target.value)}
                    className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                  />
                  <Button type="submit" size="md" className="bg-[#0B3C5D] text-white">
                    Verify
                  </Button>
                </form>
              </Card>
            </motion.div>
          )}

          {/* Valid Certificate State */}
          {!loading && data && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              {/* Authenticity Banner */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 shadow-sm print:hidden">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1B7F4B] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#1B7F4B]">
                        Authentic & Verified Credential
                      </span>
                      <span className="inline-block w-2 h-2 rounded-full bg-[#1B7F4B] animate-pulse" />
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      This digital credential is authenticated by the Thozhil University Advisory Council.
                    </p>
                  </div>
                </div>

                {/* Print & Share actions */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 sm:flex-initial text-xs border-slate-300 bg-white"
                    leftIcon={<Printer className="w-3.5 h-3.5" />}
                    onClick={handlePrint}
                  >
                    Print Certificate
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 sm:flex-initial text-xs border-slate-300 bg-white"
                    leftIcon={copiedLink ? <Check className="w-3.5 h-3.5 text-[#1B7F4B]" /> : <Share2 className="w-3.5 h-3.5" />}
                    onClick={() => copyToClipboard(window.location.href, false)}
                  >
                    {copiedLink ? 'Link Copied!' : 'Share Link'}
                  </Button>
                </div>
              </div>

              {/* Official Certificate Visual Canvas */}
              <div className="relative rounded-2xl bg-white border-8 border-double border-[#0B3C5D] p-8 sm:p-12 shadow-2xl overflow-hidden print:border-none print:shadow-none print:p-0">
                {/* Background Guilloche Watermark */}
                <div className="absolute inset-0 bg-[radial-gradient(#1A9BD7_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

                {/* Gold Seal Corner Accents */}
                <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-[#F5B700] pointer-events-none" />
                <div className="absolute top-4 right-4 w-12 h-12 border-t-2 border-r-2 border-[#F5B700] pointer-events-none" />
                <div className="absolute bottom-4 left-4 w-12 h-12 border-b-2 border-l-2 border-[#F5B700] pointer-events-none" />
                <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-[#F5B700] pointer-events-none" />

                {/* Certificate Content */}
                <div className="relative z-10 text-center space-y-6">
                  {/* Seal Header */}
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <ThozhilLogo size="md" />
                    <div className="text-[11px] font-mono tracking-widest text-[#0A5C8F] uppercase font-bold pt-2">
                      Official Certificate of Ambassadorship & Merit
                    </div>
                  </div>

                  <div className="pt-2">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
                      This Credential Is Proudly Awarded To
                    </p>
                    <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#0B3C5D] tracking-tight mt-2">
                      {data.recipient.name || 'Verified Ambassador'}
                    </h1>
                  </div>

                  {/* Institution Details */}
                  <div className="max-w-xl mx-auto space-y-1 text-sm text-slate-700">
                    <p className="font-medium">
                      {data.recipient.college || 'Partner Collegiate Institution'}
                      {data.recipient.collegeCode ? ` (${data.recipient.collegeCode})` : ''}
                    </p>
                    {data.recipient.department && (
                      <p className="text-xs text-slate-500">{data.recipient.department}</p>
                    )}
                  </div>

                  {/* Achievement Title */}
                  <div className="py-4 max-w-2xl mx-auto border-y border-slate-200/80">
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0A5C8F]">
                      {data.title}
                    </h3>
                    {data.description && (
                      <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                        {data.description}
                      </p>
                    )}
                  </div>

                  {/* Verification Ledger Metadata Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-left max-w-2xl mx-auto">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        Credential ID
                      </div>
                      <div className="font-mono text-xs font-bold text-[#0B3C5D] mt-0.5">
                        {data.certificateNumber}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        Date of Issuance
                      </div>
                      <div className="text-xs font-semibold text-slate-800 mt-0.5">
                        {new Date(data.issuedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        Status
                      </div>
                      <div className="text-xs font-bold text-[#1B7F4B] flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>VERIFIED & ACTIVE</span>
                      </div>
                    </div>
                  </div>

                  {/* Cryptographic SHA-256 Hash Box */}
                  <div className="max-w-2xl mx-auto p-4 rounded-xl bg-slate-900 text-slate-200 text-left border border-slate-800">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-400">
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Cryptographic SHA-256 Verification Hash</span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(data.verificationHash, true)}
                        className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                      >
                        {copiedHash ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400 font-semibold">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Hash</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="font-mono text-[11px] break-all text-slate-300 bg-slate-950/60 p-2.5 rounded border border-slate-800 select-all">
                      {data.verificationHash}
                    </div>
                  </div>

                  {/* Signatures & Seal */}
                  <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-6 max-w-xl mx-auto border-t border-slate-100">
                    <div className="text-center sm:text-left">
                      <div className="font-serif font-bold text-base text-[#0B3C5D]">
                        Dr. R. Sundararajan
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Dean, Academic Partnerships & Accreditations
                      </div>
                    </div>

                    {/* Gold Ribbon Seal Emblem */}
                    <div className="w-16 h-16 rounded-full bg-[#F5B700] text-slate-950 font-bold flex flex-col items-center justify-center shadow-lg border-2 border-amber-600/30">
                      <Award className="w-6 h-6 text-slate-950" />
                      <span className="text-[8px] font-extrabold uppercase tracking-widest mt-0.5">
                        SEAL
                      </span>
                    </div>

                    <div className="text-center sm:text-right">
                      <div className="font-serif font-bold text-base text-[#0B3C5D]">
                        Aravind Venkataraman
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Chief Executive Officer, Thozhil Foundation
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 text-center text-xs text-slate-500 print:hidden">
        <p>
          Thozhil Platform Verification Authority • Public Credential Registry •{' '}
          <Link href="/legal#privacy" className="hover:underline">
            Privacy Policy
          </Link>
        </p>
      </footer>
    </div>
  );
}
