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
  QrCode as QrIcon,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ThozhilLogo } from '@/components/ui/ThozhilLogo';
import { CertificateQrCode } from '@/components/certificate/CertificateQrCode';
import { useStudentPortal } from '../layout';

interface CertificateItem {
  id: string;
  certificateNumber?: string;
  certificateId?: string;
  title: string;
  description: string | null;
  recipientName?: string;
  recipientEmail?: string | null;
  issuedAt: string;
  expiresAt?: string | null;
  verificationHash: string;
  metadata?: any;
  college?: {
    name: string;
    code?: string | null;
  } | null;
  department?: {
    name: string;
  } | null;
}

export default function StudentCertificatesPage() {
  const { user } = useStudentPortal();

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
    const url = `https://thozil-ambassador.vercel.app/verify/certificate/${certId}`;
    navigator.clipboard.writeText(url);
    setCopiedId(certId);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Print Styles Injection */}
      <style jsx global>{`
        @media print {
          @page {
            size: landscape;
            margin: 8mm;
          }
          body {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background: white !important;
          }
          header,
          nav,
          aside,
          footer,
          .print\\:hidden {
            display: none !important;
          }
          .certificate-container {
            border: 4px solid #0b3c5d !important;
            box-shadow: none !important;
            page-break-inside: avoid;
            margin: 0 !important;
            width: 100% !important;
          }
        }
      `}</style>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
              Verified Credentials & Certificates
            </h1>
            <Badge variant="accent" size="sm">
              Cryptographically Signed
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Official collegiate micro-credentials recognizing student leadership, community advocacy, and campus ambassadorship.
          </p>
        </div>

        {certificates.length > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button
              variant="outline"
              size="md"
              leftIcon={<Printer className="h-4 w-4" />}
              onClick={handlePrint}
              className="border-slate-300 bg-white"
            >
              Download / Print Certificate
            </Button>
          </div>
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
        /* Empty State with Fallback Guidance */
        <div className="space-y-6">
          <Card className="p-8 sm:p-12 text-center bg-white border-dashed border-2 border-slate-300">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-[#F5B700] border border-amber-200 flex items-center justify-center mx-auto mb-4 shadow-sm">
              <Award className="h-8 w-8" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0B3C5D]">
              No Issued Certificates Yet
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-lg mx-auto leading-relaxed">
              Official certificates of merit are awarded upon reaching 500+ verified ambassador points or completing flagship statewide campaign tasks.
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
        </div>
      ) : (
        /* High-Craft Official Certificate Canvas */
        <div className="space-y-8">
          {certificates.map((cert) => {
            const certId = cert.certificateNumber || cert.certificateId || cert.id;
            const recipient = cert.recipientName || user?.name || 'Verified Ambassador';
            const collegeName = cert.college?.name || user?.college?.name || 'College of Engineering, Guindy (Anna University)';
            const departmentName = cert.department?.name || user?.department?.name || 'Computer Science and Engineering';
            const verificationUrl = `https://thozil-ambassador.vercel.app/verify/certificate/${certId}`;
            const isCopied = copiedId === certId;

            return (
              <div key={cert.id} className="space-y-4">
                {/* Visual Certificate Card */}
                <div className="certificate-container relative overflow-hidden rounded-2xl bg-[#FFFDF9] border-[6px] border-[#0B3C5D] p-6 sm:p-10 lg:p-14 shadow-2xl">
                  {/* Outer Gold Seal Border (#F5B700) */}
                  <div className="absolute inset-2 sm:inset-3 border-2 border-[#F5B700] rounded-xl pointer-events-none" />
                  <div className="absolute inset-3.5 sm:inset-4 border border-[#F5B700]/50 rounded-lg pointer-events-none" />

                  {/* Corner Ornaments */}
                  <div className="absolute top-4 left-4 w-7 h-7 border-t-3 border-l-3 border-[#F5B700] pointer-events-none" />
                  <div className="absolute top-4 right-4 w-7 h-7 border-t-3 border-r-3 border-[#F5B700] pointer-events-none" />
                  <div className="absolute bottom-4 left-4 w-7 h-7 border-b-3 border-l-3 border-[#F5B700] pointer-events-none" />
                  <div className="absolute bottom-4 right-4 w-7 h-7 border-b-3 border-r-3 border-[#F5B700] pointer-events-none" />

                  {/* Background Guilloche Watermark Pattern */}
                  <div className="absolute inset-0 bg-[radial-gradient(#1A9BD7_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.07] pointer-events-none" />

                  <div className="relative z-10 text-center space-y-6 max-w-4xl mx-auto">
                    {/* Header: Thozhil Branding & Emblem */}
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <ThozhilLogo size="md" />
                      <div className="flex items-center gap-3 pt-2">
                        <span className="h-0.5 w-16 bg-[#F5B700]" />
                        <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#0B3C5D]">
                          Tamil Nadu Ambassador Corps • Collegiate Leadership
                        </span>
                        <span className="h-0.5 w-16 bg-[#F5B700]" />
                      </div>
                    </div>

                    {/* Certificate Title */}
                    <div className="space-y-1.5 pt-1">
                      <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#0B3C5D] tracking-tight uppercase">
                        Certificate of Excellence
                      </h2>
                      <p className="text-xs uppercase tracking-[0.2em] text-[#B26A00] font-bold">
                        Official Verified Fellowship Credential
                      </p>
                    </div>

                    {/* Recipient Details & Citation */}
                    <div className="space-y-3 py-2">
                      <p className="text-sm font-medium text-slate-500 italic">
                        This credential is proudly conferred in recognition of outstanding ambassadorship and impact to:
                      </p>

                      <div className="inline-block border-b-2 border-[#0B3C5D] pb-1.5 px-8">
                        <span className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#0B3C5D] tracking-tight">
                          {recipient}
                        </span>
                      </div>

                      <div className="space-y-0.5 pt-1">
                        <p className="text-sm font-bold text-[#0A5C8F]">
                          {collegeName}
                        </p>
                        {departmentName && (
                          <p className="text-xs font-semibold text-slate-500">
                            {departmentName}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Honor Description */}
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-2xl mx-auto">
                      {cert.description ||
                        `For demonstrating exemplary campus ambassadorship, technological enablement, and student leadership through active contribution to the Thozhil Statewide Innovation Initiative.`}
                    </p>

                    {/* Bottom Grid: Metadata, Signatures & QR Code */}
                    <div className="pt-6 border-t border-slate-200/90 grid grid-cols-1 sm:grid-cols-4 items-center gap-6">
                      {/* Left: Credential ID & Date */}
                      <div className="text-left text-xs space-y-1.5">
                        <div>
                          <span className="text-slate-400 font-medium block text-[10px] uppercase tracking-wider">
                            Date of Issuance
                          </span>
                          <span className="font-semibold text-slate-800">
                            {new Date(cert.issuedAt).toLocaleDateString(undefined, {
                              month: 'long',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium block text-[10px] uppercase tracking-wider">
                            Credential Identifier
                          </span>
                          <span className="font-mono font-bold text-xs text-[#0B3C5D]">
                            {certId}
                          </span>
                        </div>
                      </div>

                      {/* Center-Left: Gold Ribbon Medallion Seal (#F5B700) */}
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#d69f00] via-[#F5B700] to-yellow-200 p-1 shadow-md flex items-center justify-center border-2 border-white ring-2 ring-[#0B3C5D]/30">
                          <div className="w-full h-full rounded-full border border-dashed border-[#0B3C5D]/50 flex flex-col items-center justify-center text-center p-1 bg-[#F5B700]">
                            <Sparkles className="h-4 w-4 text-[#0B3C5D] mb-0.5 fill-current" />
                            <span className="text-[7.5px] font-extrabold tracking-tighter text-[#0B3C5D] uppercase leading-tight">
                              OFFICIAL
                              <br />
                              VERIFIED
                              <br />
                              SEAL
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Center-Right: Official Signature */}
                      <div className="text-center sm:text-left text-xs space-y-1">
                        <div className="font-display italic text-base font-bold text-[#0B3C5D]">
                          Dr. R. Sundararajan
                        </div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                          Dean of Academic Partnerships
                        </div>
                        <div className="text-[9px] text-slate-400">
                          Thozhil University Advisory Council
                        </div>
                      </div>

                      {/* Right: Cryptographic QR Code pointing to verification URL */}
                      <div className="flex flex-col items-center sm:items-end justify-center">
                        <CertificateQrCode
                          url={verificationUrl}
                          size={95}
                          darkColor="#0B3C5D"
                          lightColor="#FFFFFF"
                        />
                      </div>
                    </div>

                    {/* SHA-256 Digital Fingerprint */}
                    {cert.verificationHash && (
                      <div className="pt-2 text-[10px] text-slate-400 font-mono truncate max-w-lg mx-auto">
                        SHA-256 Hash: {cert.verificationHash}
                      </div>
                    )}
                  </div>
                </div>

                {/* Certificate Action Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white border border-slate-200 shadow-sm print:hidden">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-slate-700">
                      Publicly verifiable credential hosted on Thozhil Registry
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Printer className="h-3.5 w-3.5" />}
                      onClick={handlePrint}
                    >
                      Download / Print Certificate
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={
                        isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )
                      }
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
