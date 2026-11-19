'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Download,
  Users,
  Coins,
  CheckCircle2,
  Clock,
  XCircle,
  Building2,
  Calendar,
  Award,
  RefreshCw,
  AlertCircle,
  ArrowUpRight,
  PieChart,
} from 'lucide-react';

interface AnalyticsPayload {
  scope: string;
  collegeId: string | null;
  kpis: {
    totalStudents: number;
    totalAmbassadors: number;
    totalUsers: number;
    totalPointsDistributed: number;
    totalEvents: number;
    totalCertificatesIssued: number;
  };
  submissions: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    approvalRate: number;
  };
  topColleges: Array<{
    id: string;
    name: string;
    code: string | null;
    district: string | null;
    studentCount: number;
    totalPoints: number;
  }>;
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/analytics');
      const json = await res.json();
      if (json.success && json.analytics) {
        setData(json.analytics);
      } else {
        setError(json.error || 'Failed to aggregate analytics');
      }
    } catch (err: any) {
      setError(err.message || 'Network error fetching analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleExportReport = () => {
    if (!data) return;
    setExporting(true);

    try {
      // Build CSV content
      const headers = ['Rank', 'College Name', 'Code', 'District', 'Students', 'Total Points'];
      const rows = data.topColleges.map((col, idx) => [
        idx + 1,
        `"${col.name.replace(/"/g, '""')}"`,
        col.code || 'N/A',
        `"${(col.district || 'Tamil Nadu').replace(/"/g, '""')}"`,
        col.studentCount,
        col.totalPoints,
      ]);

      const csvContent =
        'data:text/csv;charset=utf-8,' +
        [
          ['THOZHIL AMBASSADOR PLATFORM - EXECUTIVE ANALYTICS REPORT'],
          [`Generated on ${new Date().toISOString()}`],
          [`Total Ambassadors: ${data.kpis.totalAmbassadors}`],
          [`Total Points Distributed: ${data.kpis.totalPointsDistributed}`],
          [`Submission Approval Rate: ${data.submissions.approvalRate}%`],
          [],
          headers,
          ...rows,
        ]
          .map((e) => e.join(','))
          .join('\n');

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute(
        'download',
        `thozhil-analytics-${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0B3C5D]/10 text-[#0B3C5D] font-mono">
              Business Intelligence
            </span>
            <span className="text-xs text-slate-500 font-mono">
              Scope: {data?.scope || 'GLOBAL'}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Platform Analytics & KPI Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Operational metrics, submission approval velocity, and regional institutional penetration.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 shadow-xs transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleExportReport}
            disabled={loading || !data}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
          >
            <Download className="w-3.5 h-3.5 text-[#F5B700]" />
            <span>{exporting ? 'Exporting...' : 'Export CSV Report'}</span>
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <p className="flex-1">{error}</p>
          <button onClick={fetchAnalytics} className="text-xs font-bold underline">
            Retry
          </button>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
              Ambassador Enrollment
            </span>
            <div className="p-2 rounded-lg bg-sky-50 text-[#1A9BD7]">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-display font-black text-slate-900">
              {loading ? '—' : data?.kpis.totalAmbassadors.toLocaleString() || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Active student ambassadors driving campus initiatives
            </p>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
              Points Ecosystem
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-display font-black text-slate-900 font-mono">
              {loading ? '—' : data?.kpis.totalPointsDistributed.toLocaleString() || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Total atomic reward points distributed across Tamil Nadu
            </p>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
              Official Certificates
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-display font-black text-slate-900">
              {loading ? '—' : data?.kpis.totalCertificatesIssued.toLocaleString() || 0}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Cryptographically verified completion and honor credentials
            </p>
          </div>
        </div>
      </div>

      {/* Review Velocity & Submissions Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Submissions Velocity Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#0B3C5D]" />
                  Submission Evaluation Breakdown
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Approval velocity and review distribution metrics
                </p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-display font-black text-slate-900 font-mono">
                  {data?.submissions.total || 0}
                </span>
                <span className="block text-[10px] text-slate-400 font-mono uppercase">
                  Total Submissions
                </span>
              </div>
            </div>

            {/* Visual Multi-Segment Bar */}
            <div className="h-6 w-full rounded-lg bg-slate-100 flex overflow-hidden p-0.5 gap-0.5 mb-6">
              {data && data.submissions.total > 0 ? (
                <>
                  <div
                    style={{
                      width: `${(data.submissions.approved / data.submissions.total) * 100}%`,
                    }}
                    className="bg-emerald-500 rounded-sm hover:opacity-90 transition-all"
                    title={`Approved: ${data.submissions.approved}`}
                  />
                  <div
                    style={{
                      width: `${(data.submissions.pending / data.submissions.total) * 100}%`,
                    }}
                    className="bg-amber-400 rounded-sm hover:opacity-90 transition-all"
                    title={`Pending: ${data.submissions.pending}`}
                  />
                  <div
                    style={{
                      width: `${(data.submissions.rejected / data.submissions.total) * 100}%`,
                    }}
                    className="bg-rose-400 rounded-sm hover:opacity-90 transition-all"
                    title={`Rejected: ${data.submissions.rejected}`}
                  />
                </>
              ) : (
                <div className="w-full bg-slate-200" />
              )}
            </div>

            {/* Metric Rows */}
            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="p-3.5 rounded-lg bg-emerald-50/60 border border-emerald-100 text-center">
                <div className="flex items-center justify-center gap-1 text-emerald-800 text-xs font-bold mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Approved</span>
                </div>
                <div className="text-xl font-black font-mono text-emerald-900">
                  {data?.submissions.approved || 0}
                </div>
                <div className="text-[10px] text-emerald-700/80 mt-0.5">
                  {data?.submissions.approvalRate || 0}% overall rate
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-amber-50/60 border border-amber-100 text-center">
                <div className="flex items-center justify-center gap-1 text-amber-800 text-xs font-bold mb-1">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>In Queue</span>
                </div>
                <div className="text-xl font-black font-mono text-amber-900">
                  {data?.submissions.pending || 0}
                </div>
                <div className="text-[10px] text-amber-700/80 mt-0.5">Awaiting Mentor</div>
              </div>

              <div className="p-3.5 rounded-lg bg-rose-50/60 border border-rose-100 text-center">
                <div className="flex items-center justify-center gap-1 text-rose-800 text-xs font-bold mb-1">
                  <XCircle className="w-3.5 h-3.5 text-rose-600" />
                  <span>Rejected</span>
                </div>
                <div className="text-xl font-black font-mono text-rose-900">
                  {data?.submissions.rejected || 0}
                </div>
                <div className="text-[10px] text-rose-700/80 mt-0.5">Needs Revision</div>
              </div>
            </div>
          </div>
        </div>

        {/* Platform Engagement Metrics */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2 mb-1">
              <TrendingUp className="w-5 h-5 text-[#0B3C5D]" />
              Platform Penetration & Reach
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Institutional distribution and community participation levels
            </p>

            <div className="space-y-4 text-xs font-medium">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-white border border-slate-200 text-[#0B3C5D]">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">Participating Colleges</div>
                    <div className="text-[11px] text-slate-500">Districts across Tamil Nadu</div>
                  </div>
                </div>
                <span className="font-mono font-black text-lg text-slate-900">
                  {data?.topColleges.length || 0}+
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-white border border-slate-200 text-[#1A9BD7]">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">Active State Events</div>
                    <div className="text-[11px] text-slate-500">Symposiums, Hackathons, Workshops</div>
                  </div>
                </div>
                <span className="font-mono font-black text-lg text-slate-900">
                  {data?.kpis.totalEvents || 0}
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-white border border-slate-200 text-amber-600">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">Verified Credentials</div>
                    <div className="text-[11px] text-slate-500">Cryptographically verifiable hashes</div>
                  </div>
                </div>
                <span className="font-mono font-black text-lg text-slate-900">
                  {data?.kpis.totalCertificatesIssued || 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* College Performance Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#0B3C5D]" />
              Institutional Ranking & Engagement Table
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ranked breakdown of ambassador counts and aggregate points scored.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 font-mono uppercase text-[11px] text-slate-500 font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Institution Name</th>
                <th className="py-3 px-4">District</th>
                <th className="py-3 px-4 text-center">Active Ambassadors</th>
                <th className="py-3 px-4 text-right">Aggregate Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#1A9BD7] mb-2" />
                    Loading institution analytics...
                  </td>
                </tr>
              ) : !data?.topColleges || data.topColleges.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    No institutional data available yet.
                  </td>
                </tr>
              ) : (
                data.topColleges.map((col, idx) => (
                  <tr key={col.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                          idx === 0
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : idx === 1
                            ? 'bg-slate-200 text-slate-800'
                            : idx === 2
                            ? 'bg-amber-50 text-amber-700'
                            : 'text-slate-500 font-mono'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{col.name}</div>
                      {col.code && (
                        <span className="text-[10px] font-mono text-slate-400">
                          CODE: {col.code}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {col.district || 'Tamil Nadu'}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-[#0A5C8F] border border-sky-100">
                        {col.studentCount}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900 font-mono">
                      {col.totalPoints.toLocaleString()} pts
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
