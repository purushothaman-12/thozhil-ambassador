'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Award,
  Download,
  Printer,
  ExternalLink,
  ShieldCheck,
  Copy,
  Check,
  Sparkles,
  AlertCircle,
  FileCheck,
  Calendar,
  Lock,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ThozhilLogo } from '@/components/ui/ThozhilLogo';

interface CertificateItem {
  id: string;
  certificateId: string;
  title: string;
  description: string | null;
  recipientName: string;
  recipientEmail?: string | null;
  issuedAt: string;
  expiresAt?: string | null;
  verificationHash: string;
  metadata?: any;
  campaign?: {
    title: string;
  } | null;
  college?: {
    name: string;
  } | null;
}

export default function StudentCertificatesPage() {
  const [certificates, setCertificates] = React.useState<CertificateItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const fetchCertificates = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch('/api/certificates');
      if (!res.ok) {
        throw new Error('Failed to retrieve certificates');
      }

      const data = await res.json();
      if (data.success && Array.isArray(data.certificates)) {
        setCertificates(data.certificates);
      } else {
        throw new Error(data.error || 'Failed to parse certificates');
      }
    } catch (err: any) {
      console.error('Error fetching certificates:', err);
      setError(err.message || 'Unable to load certificate records.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  const handleCopyLink = (certId: string) => {
    const url = `${window.location.origin}/verify/certificate/${certId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(certId);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
              Verified Credentials & Certificates
            </h1>
            <Badge variant="accent" size="sm">
              Blockchain Verified
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Official micro-credentials recognizing student leadership, innovation, and campus ambassadorship.
          </p>
        </div>

        {certificates.length > 0 && (
          <Button
            variant="outline"
            size="md"
            leftIcon={<Printer className="h-4 w-4" />}
            onClick={handlePrint}
            className="self-start sm:self-auto"
          >
            Print / Save as PDF
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <div className="w-8 h-8 border-4 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-medium">Loading your verified certificates...</p>
        </div>
      ) : error ? (
        <div className="p-8 bg-red-50/60 rounded-2xl border border-red-200 text-center max-w-md mx-auto my-8">
          <AlertCircle className="h-8 w-8 text-[#B42318] mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-900">{error}</p>
          <Button size="sm" className="mt-4" onClick={() => fetchCertificates()}>
            Try Again
          </Button>
        </div>
      ) : certificates.length === 0 ? (
        /* Empty State with Guidance */
        <div className="space-y-6">
          <Card className="p-8 sm:p-12 text-center bg-white border-dashed border-2 border-slate-300">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-[#F5B700] border border-amber-200 flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Award className="h-8 w-8" />
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0B3C5D]">
              No Certificates Issued Yet
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-lg mx-auto leading-relaxed">
              Official certificates of merit and completion are awarded upon achieving core program milestones, completing outreach campaigns, or reaching 500+ verified ambassador points.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/tasks">
                <Button variant="primary" size="md">
                  Complete Active Tasks
                </Button>
              </Link>
              <Link href="/badges">
                <Button variant="outline" size="md">
                  View Milestone Badges
                </Button>
              </Link>
            </div>
          </Card>

          {/* Certificate Roadmap Information Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-5 bg-white border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#E6F4FB] text-[#0A5C8F]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-bold text-[#0B3C5D]">
                    1. Milestone Criteria
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Accumulate 500+ verified points and finish 5 approved challenges.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-5 bg-white border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-50 text-[#B26A00]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-bold text-[#0B3C5D]">
                    2. Cryptographic Stamp
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Each credential receives a unique SHA-256 digital signature.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-5 bg-white border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700">
                  <FileCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-bold text-[#0B3C5D]">
                    3. Public Verification
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Share directly on LinkedIn or with prospective employers.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        /* Visual Certificate Card Presentation */
        <div className="space-y-8">
          {certificates.map((cert) => {
            const certId = cert.certificateId || cert.id;
            const isCopied = copiedId === certId;

            return (
              <div key={cert.id} className="space-y-4">
                {/* Official Visual Certificate Container */}
                <div className="relative overflow-hidden rounded-2xl bg-[#FFFDF9] border-[6px] border-[#0B3C5D] p-6 sm:p-10 lg:p-14 shadow-xl print:shadow-none print:border-4 print:p-8">
                  {/* Inner Ornate Gold Border */}
                  <div className="absolute inset-2 sm:inset-3 border-2 border-[#F5B700] rounded-xl pointer-events-none" />
                  <div className="absolute inset-3 sm:inset-4 border border-[#F5B700]/40 rounded-lg pointer-events-none" />

                  {/* Corner Ornaments */}
                  <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-[#F5B700] pointer-events-none" />
                  <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-[#F5B700] pointer-events-none" />
                  <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-[#F5B700] pointer-events-none" />
                  <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-[#F5B700] pointer-events-none" />

                  <div className="relative z-10 text-center space-y-6 max-w-3xl mx-auto">
                    {/* Header Logo & Emblem */}
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <ThozhilLogo size="md" />
                      <div className="flex items-center gap-2 pt-2">
                        <span className="h-px w-12 bg-[#F5B700]" />
                        <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#0B3C5D]">
                          Tamil Nadu Ambassador Corps
                        </span>
                        <span className="h-px w-12 bg-[#F5B700]" />
                      </div>
                    </div>

                    {/* Certificate of Merit Header */}
                    <div className="space-y-1">
                      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0B3C5D] tracking-tight uppercase">
                        Certificate of Excellence
                      </h2>
                      <p className="text-xs uppercase tracking-widest text-[#B26A00] font-semibold">
                        Official Verified Credential
                      </p>
                    </div>

                    {/* Citation & Recipient */}
                    <div className="space-y-3 py-2">
                      <p className="text-sm font-medium text-slate-500 italic">
                        This is proudly presented in recognition of verified leadership to:
                      </p>

                      <div className="inline-block border-b-2 border-[#0B3C5D] pb-1 px-8">
                        <span className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B3C5D]">
                          {cert.recipientName}
                        </span>
                      </div>

                      {cert.college?.name && (
                        <p className="text-xs font-semibold text-[#0A5C8F]">
                          {cert.college.name}
                        </p>
                      )}
                    </div>

                    {/* Honor Description */}
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-xl mx-auto">
                      {cert.description ||
                        `For demonstrating exemplary campus ambassadorship, community engagement, and digital empowerment through active participation in the Thozhil platform.`}
                    </p>

                    {/* Bottom Metadata & Verification Seals */}
                    <div className="pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-6">
                      {/* Left: Issue Date & Credential ID */}
                      <div className="text-left text-xs space-y-1">
                        <div>
                          <span className="text-slate-400 font-medium">Issue Date: </span>
                          <span className="font-semibold text-slate-800">
                            {new Date(cert.issuedAt).toLocaleDateString(undefined, {
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium">Credential ID: </span>
                          <span className="font-mono font-bold text-[#0B3C5D]">
                            {certId}
                          </span>
                        </div>
                      </div>

                      {/* Center: Gold Medallion Seal */}
                      <div className="relative flex flex-col items-center">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#dfa700] via-[#F5B700] to-yellow-200 p-1 shadow-md flex items-center justify-center border-2 border-white ring-2 ring-[#0B3C5D]/30">
                          <div className="w-full h-full rounded-full border border-dashed border-[#0B3C5D]/40 flex flex-col items-center justify-center text-center p-1 bg-[#F5B700]">
                            <Sparkles className="h-4 w-4 text-[#0B3C5D] mb-0.5 fill-current" />
                            <span className="text-[7px] font-extrabold tracking-tighter text-[#0B3C5D] uppercase leading-tight">
                              OFFICIAL
                              <br />
                              VERIFIED
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Signature & Verification Stamp */}
                      <div className="text-right text-xs space-y-1">
                        <div className="font-serif italic text-base font-bold text-[#0B3C5D]">
                          Thozhil Directorate
                        </div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                          Program Governance Board
                        </div>
                      </div>
                    </div>

                    {/* Cryptographic SHA-256 Hash Excerpt */}
                    {cert.verificationHash && (
                      <div className="pt-2 text-[10px] text-slate-400 font-mono truncate max-w-md mx-auto">
                        Hash: {cert.verificationHash}
                      </div>
                    )}
                  </div>
                </div>

                {/* Certificate Action Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white border border-slate-200 print:hidden">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-slate-700">
                      Publicly verifiable credential
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      onClick={() => handleCopyLink(certId)}
                    >
                      {isCopied ? 'Link Copied!' : 'Copy Verification Link'}
                    </Button>

                    <Link
                      href={`/verify/certificate/${certId}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                      >
                        Verify Online
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
