'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Award,
  Plus,
  Search,
  CheckCircle,
  AlertCircle,
  Copy,
  ExternalLink,
  RefreshCw,
  X,
  FileCheck,
  User,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  Coins,
  Sparkles,
} from 'lucide-react';

interface CertificateItem {
  id: string;
  certificateNumber: string;
  userId: string;
  title: string;
  description: string | null;
  pdfUrl: string | null;
  verificationHash: string;
  metadata: string | null;
  issuedAt: string;
  user: {
    id: string;
    name: string | null;
    email: string | null;
    college: { id: string; name: string; code: string | null } | null;
    department: { id: string; name: string } | null;
  };
}

interface EligibleAmbassador {
  id: string;
  name: string | null;
  email: string | null;
  avatarUrl: string | null;
  role: string;
  totalPoints: number;
  currentRank: number | null;
  college: { id: string; name: string; code: string | null } | null;
  department: { id: string; name: string } | null;
  approvedSubmissionsCount: number;
  hasCertificate: boolean;
  latestCertificate: {
    id: string;
    certificateNumber: string;
    title: string;
    issuedAt: string;
  } | null;
}

export default function AdminCertificatesPage() {
  const [activeTab, setActiveTab] = useState<'ELIGIBLE' | 'LEDGER'>('ELIGIBLE');
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Eligible Ambassadors State
  const [eligibleAmbassadors, setEligibleAmbassadors] = useState<EligibleAmbassador[]>([]);
  const [loadingEligible, setLoadingEligible] = useState(false);
  const [issuingUserId, setIssuingUserId] = useState<string | null>(null);

  // Search & Pagination
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Issue Certificate Modal State
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [issueFormData, setIssueFormData] = useState({
    userId: '',
    title: '',
    description: '',
    pdfUrl: '',
    metadata: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Student search for issuance
  const [userQuery, setUserQuery] = useState('');
  const [suggestedUsers, setSuggestedUsers] = useState<
    Array<{ id: string; name: string | null; email: string | null; college?: { name: string } | null }>
  >([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);

  const fetchCertificates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      params.set('page', page.toString());
      params.set('limit', '15');

      const res = await fetch(`/api/admin/certificates?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setCertificates(data.certificates || []);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.total || 0);
      } else {
        setError(data.error || 'Failed to fetch certificates history');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with certificate service');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  const fetchEligible = useCallback(async () => {
    setLoadingEligible(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      const res = await fetch(`/api/admin/certificates/eligible?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setEligibleAmbassadors(data.ambassadors || []);
      }
    } catch (e) {
      console.error('Error fetching eligible ambassadors:', e);
    } finally {
      setLoadingEligible(false);
    }
  }, [search]);

  useEffect(() => {
    fetchCertificates();
    fetchEligible();
  }, [fetchCertificates, fetchEligible]);

  // One-click certificate issuance
  const handleOneClickIssue = async (ambassador: EligibleAmbassador) => {
    setIssuingUserId(ambassador.id);
    try {
      const res = await fetch('/api/admin/certificates/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: ambassador.id,
          title: 'Official Thozhil Campus Ambassador Certificate 2026',
          description:
            'Awarded in recognition of outstanding initiative, leadership, and exemplary student ambassadorship in the Thozhil network.',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setToastMessage(
          `Official Certificate ${data.certificate.certificateNumber} issued to ${
            ambassador.name || 'Ambassador'
          }!`
        );
        setTimeout(() => setToastMessage(null), 5000);
        fetchEligible();
        fetchCertificates();
      } else {
        alert(data.error || 'Failed to issue certificate');
      }
    } catch (err: any) {
      alert(err.message || 'Error processing 1-click certificate issuance');
    } finally {
      setIssuingUserId(null);
    }
  };

  // Search users for issuance
  useEffect(() => {
    if (!userQuery.trim() || userQuery.length < 2) {
      setSuggestedUsers([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearchingUsers(true);
      try {
        const res = await fetch(`/api/admin/users?search=${encodeURIComponent(userQuery.trim())}&limit=5`);
        const json = await res.json();
        if (json.success) {
          setSuggestedUsers(json.users || []);
        }
      } catch (e) {
        console.error('User query error:', e);
      } finally {
        setIsSearchingUsers(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [userQuery]);

  const handleOpenIssue = () => {
    setIssueFormData({
      userId: '',
      title: 'Excellence in Campus Leadership',
      description: 'Awarded for exemplary ambassador performance, initiative, and community engagement.',
      pdfUrl: '',
      metadata: '',
    });
    setUserQuery('');
    setSuggestedUsers([]);
    setIssueError(null);
    setIsIssueModalOpen(true);
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueFormData.userId) {
      setIssueError('Please select a recipient student account.');
      return;
    }

    setIsSubmitting(true);
    setIssueError(null);

    try {
      const payload: any = {
        userId: issueFormData.userId,
        title: issueFormData.title.trim(),
        description: issueFormData.description.trim() || null,
        pdfUrl: issueFormData.pdfUrl.trim() || null,
        metadata: issueFormData.metadata.trim() || null,
      };

      const res = await fetch('/api/admin/certificates/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (json.success) {
        setToastMessage(`Certificate ${json.certificate.certificateNumber} issued successfully!`);
        setTimeout(() => setToastMessage(null), 4000);
        setIsIssueModalOpen(false);
        fetchCertificates();
      } else {
        setIssueError(json.error || 'Failed to issue certificate');
      }
    } catch (err: any) {
      setIssueError(err.message || 'Network error issuing certificate');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setToastMessage('Copied cryptographic hash to clipboard');
    setTimeout(() => setToastMessage(null), 2500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0B3C5D]/10 text-[#0B3C5D] font-mono">
              Tamper-Proof Credentials
            </span>
            <span className="text-xs text-slate-500 font-mono">
              Total {totalCount} credentials issued
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Certificate Governance & Issuance
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Authorize official credentials, generate SHA-256 cryptographic verification hashes, and audit issued certificates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchCertificates()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 shadow-xs transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleOpenIssue}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 text-[#F5B700]" />
            <span>Issue Certificate</span>
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="font-semibold">{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Workflow Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('ELIGIBLE')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'ELIGIBLE'
              ? 'border-[#0B3C5D] text-[#0B3C5D]'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Zap className="w-4 h-4 text-[#F5B700]" />
          <span>Eligible Ambassadors (1-Click Issuance)</span>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-100 text-amber-900">
            {eligibleAmbassadors.filter((a) => !a.hasCertificate).length} ready
          </span>
        </button>

        <button
          onClick={() => setActiveTab('LEDGER')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'LEDGER'
              ? 'border-[#0B3C5D] text-[#0B3C5D]'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Award className="w-4 h-4 text-[#1A9BD7]" />
          <span>Issued Certificate Ledger</span>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-slate-100 text-slate-700">
            {totalCount} total
          </span>
        </button>
      </div>

      {activeTab === 'ELIGIBLE' ? (
        /* Eligible Ambassadors Tab */
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search eligible ambassadors by name or email..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
              />
            </div>
            <div className="text-xs text-slate-500 font-mono">
              {eligibleAmbassadors.length} eligible ambassadors listed
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 font-mono uppercase text-[11px] text-slate-500 font-bold tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Ambassador Profile</th>
                    <th className="py-3 px-4">College & Dept</th>
                    <th className="py-3 px-4">Points & Rank</th>
                    <th className="py-3 px-4 text-center">Approved Proofs</th>
                    <th className="py-3 px-4">Credential Status</th>
                    <th className="py-3 px-4 text-right">Issuance Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {loadingEligible ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <RefreshCw className="w-6 h-6 animate-spin text-[#1A9BD7]" />
                          <span>Scanning for eligible campus ambassadors...</span>
                        </div>
                      </td>
                    </tr>
                  ) : eligibleAmbassadors.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <CheckCircle className="w-8 h-8 text-slate-300" />
                          <span className="font-semibold text-slate-700">No eligible ambassadors found</span>
                          <span className="text-xs text-slate-500">
                            Ambassadors with completed tasks or points will automatically appear here.
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    eligibleAmbassadors.map((amb) => (
                      <tr key={amb.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* Ambassador Profile */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-[#0B3C5D] text-white font-bold flex items-center justify-center shrink-0 overflow-hidden text-xs">
                              {amb.avatarUrl ? (
                                <img src={amb.avatarUrl} alt={amb.name || 'User'} className="w-full h-full object-cover" />
                              ) : (
                                (amb.name || 'A')[0].toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 truncate">{amb.name || 'Unnamed Student'}</p>
                              <p className="text-[11px] text-slate-500 font-mono truncate">{amb.email}</p>
                            </div>
                          </div>
                        </td>

                        {/* College & Department */}
                        <td className="py-3.5 px-4 text-slate-600">
                          <div className="truncate max-w-[190px] font-medium text-slate-800">
                            {amb.college?.name || 'Unassigned College'}
                          </div>
                          {amb.department && (
                            <div className="text-[10px] text-slate-400 truncate">{amb.department.name}</div>
                          )}
                        </td>

                        {/* Points & Rank */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1 font-mono text-xs font-bold text-slate-900">
                            <Coins className="w-3.5 h-3.5 text-[#F5B700]" />
                            <span>{amb.totalPoints.toLocaleString()} pts</span>
                          </div>
                          {amb.currentRank && (
                            <div className="text-[10px] font-mono text-[#0A5C8F]">Rank #{amb.currentRank}</div>
                          )}
                        </td>

                        {/* Approved Deliverables */}
                        <td className="py-3.5 px-4 text-center">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {amb.approvedSubmissionsCount} verified
                          </span>
                        </td>

                        {/* Credential Status */}
                        <td className="py-3.5 px-4">
                          {amb.hasCertificate && amb.latestCertificate ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                {amb.latestCertificate.certificateNumber}
                              </span>
                              <div className="text-[10px] text-slate-400 font-mono">
                                Issued: {new Date(amb.latestCertificate.issuedAt).toLocaleDateString()}
                              </div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 font-mono bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              <Sparkles className="w-3 h-3 text-amber-500" />
                              Ready for Issuance
                            </span>
                          )}
                        </td>

                        {/* Issuance Action */}
                        <td className="py-3.5 px-4 text-right">
                          {amb.hasCertificate && amb.latestCertificate ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <Link
                                href={`/verify/certificate/${amb.latestCertificate.certificateNumber}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-sky-50 text-[#0A5C8F] border border-slate-200 transition-colors"
                              >
                                <span>View Cert</span>
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                              <button
                                onClick={() =>
                                  copyToClipboard(
                                    `https://thozil-ambassador.vercel.app/verify/certificate/${amb.latestCertificate?.certificateNumber}`
                                  )
                                }
                                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                                title="Copy Verification URL"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleOneClickIssue(amb)}
                              disabled={issuingUserId === amb.id}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-xs transition-all active:scale-[0.98] disabled:opacity-50"
                              title="Generate THOZHIL-2026-XXX Official Certificate"
                            >
                              {issuingUserId === amb.id ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Zap className="w-3.5 h-3.5 text-[#F5B700]" />
                              )}
                              <span>1-Click Issue Certificate</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Issued Ledger Tab */
        <div className="space-y-4">

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by certificate #, student name, or verification hash..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
          />
        </div>

        <div className="text-xs text-slate-500 font-mono">
          Page {page} of {totalPages}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <p className="flex-1">{error}</p>
          <button onClick={fetchCertificates} className="text-xs font-bold underline">
            Retry
          </button>
        </div>
      )}

      {/* High Density Certificates Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 font-mono uppercase text-[11px] text-slate-500 font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Credential ID & Title</th>
                <th className="py-3 px-4">Recipient Student</th>
                <th className="py-3 px-4">College</th>
                <th className="py-3 px-4">Verification Hash</th>
                <th className="py-3 px-4">Issued Date</th>
                <th className="py-3 px-4 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-6 h-6 animate-spin text-[#1A9BD7]" />
                      <span>Loading certificate ledger...</span>
                    </div>
                  </td>
                </tr>
              ) : certificates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Award className="w-8 h-8 text-slate-300" />
                      <span className="font-semibold text-slate-700">No certificates recorded</span>
                      <button
                        onClick={handleOpenIssue}
                        className="text-xs font-bold text-[#1A9BD7] underline"
                      >
                        Issue the first certificate
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                certificates.map((cert) => (
                  <tr key={cert.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Number & Title */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-[#0B3C5D] shrink-0" />
                        <div>
                          <span className="font-mono font-bold text-xs text-[#0A5C8F]">
                            {cert.certificateNumber}
                          </span>
                          <div className="font-semibold text-slate-900 text-xs mt-0.5">
                            {cert.title}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Recipient */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">
                        {cert.user.name || 'Unnamed Student'}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {cert.user.email}
                      </div>
                    </td>

                    {/* College */}
                    <td className="py-3.5 px-4 text-slate-600">
                      <div className="truncate max-w-[190px]">
                        {cert.user.college?.name || 'Unassigned College'}
                      </div>
                    </td>

                    {/* Verification Hash */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                        <span className="truncate max-w-[130px]">
                          {cert.verificationHash}
                        </span>
                        <button
                          onClick={() => copyToClipboard(cert.verificationHash)}
                          className="p-1 hover:text-slate-900 hover:bg-slate-100 rounded"
                          title="Copy SHA-256 Hash"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </td>

                    {/* Issued Date */}
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                      {new Date(cert.issuedAt).toLocaleDateString()}
                    </td>

                    {/* Action: Open Public Verification */}
                    <td className="py-3.5 px-4 text-right">
                      <a
                        href={`/verify/certificate/${cert.certificateNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-sky-50 text-[#0A5C8F] hover:bg-[#1A9BD7] hover:text-white transition-all shadow-xs"
                      >
                        <ShieldCheck className="w-3 h-3" />
                        <span>Verify Publicly</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-mono">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      </div>
      )}

      {/* Manual Certificate Issuance Modal */}
      {isIssueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Issue Official Certificate
              </h3>
              <button
                onClick={() => setIsIssueModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleIssueSubmit} className="p-6 overflow-y-auto space-y-4">
              {issueError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{issueError}</span>
                </div>
              )}

              {/* Student Lookup Field */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                  Recipient Ambassador / Student *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="Search by student name or email to select..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] text-slate-900"
                  />
                  {isSearchingUsers && (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  )}
                </div>

                {suggestedUsers.length > 0 && (
                  <div className="mt-1 border border-slate-200 rounded-lg bg-white shadow-lg overflow-hidden divide-y divide-slate-100 max-h-40 overflow-y-auto">
                    {suggestedUsers.map((su) => (
                      <button
                        type="button"
                        key={su.id}
                        onClick={() => {
                          setIssueFormData({ ...issueFormData, userId: su.id });
                          setUserQuery(`${su.name || 'User'} (${su.email})`);
                          setSuggestedUsers([]);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-sky-50 flex items-center justify-between"
                      >
                        <div>
                          <span className="font-semibold text-slate-800">{su.name}</span>
                          <span className="text-[11px] text-slate-500 ml-1.5 font-mono">
                            {su.email}
                          </span>
                        </div>
                        {su.college && (
                          <span className="text-[10px] text-slate-400">{su.college.name}</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
                {issueFormData.userId && (
                  <p className="text-[10px] font-mono text-emerald-700 mt-1">
                    ✓ User ID selected: {issueFormData.userId}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                  Certificate Title *
                </label>
                <input
                  type="text"
                  required
                  value={issueFormData.title}
                  onChange={(e) => setIssueFormData({ ...issueFormData, title: e.target.value })}
                  placeholder="e.g. Master Ambassador of the Year"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                  Citation / Description
                </label>
                <textarea
                  rows={3}
                  value={issueFormData.description}
                  onChange={(e) => setIssueFormData({ ...issueFormData, description: e.target.value })}
                  placeholder="Official commendation text printed on the credential..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                  PDF Asset URL (optional)
                </label>
                <input
                  type="url"
                  value={issueFormData.pdfUrl}
                  onChange={(e) => setIssueFormData({ ...issueFormData, pdfUrl: e.target.value })}
                  placeholder="https://storage.thozhil.org/certs/..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] font-mono text-slate-900"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsIssueModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-xs disabled:opacity-50"
                >
                  {isSubmitting && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSubmitting ? 'Issuing...' : 'Generate & Issue'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
