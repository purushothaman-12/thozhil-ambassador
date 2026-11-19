'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  CheckCircle2,
  Clock,
  Coins,
  Flag,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  Building2,
  Award,
  ListTodo,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

interface AnalyticsData {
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

export default function AdminOverviewPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/analytics');
      const json = await res.json();
      if (json.success && json.analytics) {
        setData(json.analytics);
      } else {
        setError(json.error || 'Failed to load executive analytics');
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

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header section with Serif title & Live Status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0B3C5D]/10 text-[#0B3C5D] font-mono">
              Administrative Control Hub
            </span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs text-slate-500 font-medium">Real-time sync</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Executive Overview
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Platform governance, ambassador activation velocity, and institutional performance metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-xs transition-all active:scale-[0.98]"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>
          <Link
            href="/admin/submissions"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-[#0B3C5D] text-white hover:bg-[#082B42] shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#F5B700]" />
            Review Queue
          </Link>
        </div>
      </div>

      {/* Error Banner if any */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-800 text-sm">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Unable to fetch live metrics</p>
            <p className="text-xs text-rose-600 mt-0.5">{error}</p>
          </div>
          <button
            onClick={fetchAnalytics}
            className="text-xs font-bold underline hover:text-rose-950"
          >
            Retry
          </button>
        </div>
      )}

      {/* Pending Reviews Alert Banner */}
      {data && data.submissions.pending > 0 && (
        <div className="p-4 sm:p-5 rounded-xl bg-amber-50/80 border border-amber-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-amber-100 text-amber-800 shrink-0">
              <Clock className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-amber-900 font-display">
                Action Required: {data.submissions.pending} Pending Submissions in Queue
              </h2>
              <p className="text-xs text-amber-800/90 mt-0.5">
                Students have submitted task evidence waiting for mentor evaluation and atomic point awards.
              </p>
            </div>
          </div>
          <Link
            href="/admin/submissions?status=PENDING"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B3C5D] text-white text-xs font-bold hover:bg-[#0A2F49] transition-all shrink-0 shadow-xs"
          >
            <span>Review Pending</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-amber-300" />
          </Link>
        </div>
      )}

      {/* Executive Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Ambassadors Card */}
        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1A9BD7] to-[#0B3C5D]" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 font-mono">
              Ambassadors
            </span>
            <div className="p-2 rounded-lg bg-sky-50 text-[#1A9BD7] group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-display font-black tracking-tight text-slate-900">
              {loading ? '—' : data?.kpis.totalAmbassadors.toLocaleString() || 0}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>
                <strong className="text-slate-700 font-semibold">{data?.kpis.totalStudents || 0}</strong> students enrolled
              </span>
            </div>
          </div>
        </div>

        {/* Pending Reviews Card */}
        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-[#F5B700]" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 font-mono">
              Pending Reviews
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600 group-hover:scale-110 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-display font-black tracking-tight text-slate-900">
              {loading ? '—' : data?.submissions.pending.toLocaleString() || 0}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
              <span className="text-emerald-700 font-semibold">{data?.submissions.approvalRate || 0}%</span> approval rate
            </div>
          </div>
        </div>

        {/* Points Distributed Card */}
        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#F5B700] to-amber-500" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 font-mono">
              Points Distributed
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600 group-hover:scale-110 transition-transform">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-display font-black tracking-tight text-slate-900">
              {loading ? '—' : data?.kpis.totalPointsDistributed.toLocaleString() || 0}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
              <span className="text-slate-700 font-semibold">{data?.submissions.approved || 0}</span> approved submissions
            </div>
          </div>
        </div>

        {/* Total Certificates Issued Card */}
        <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0B3C5D] to-[#1A9BD7]" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 font-mono">
              Certificates Issued
            </span>
            <div className="p-2 rounded-lg bg-sky-50 text-[#0B3C5D] group-hover:scale-110 transition-transform">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-3xl font-display font-black tracking-tight text-slate-900">
              {loading ? '—' : data?.kpis.totalCertificatesIssued.toLocaleString() || 0}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
              <span className="text-slate-700 font-semibold">{data?.kpis.totalEvents || 0}</span> platform events active
            </div>
          </div>
        </div>
      </div>

      {/* Main Row: Top Colleges Performance Table & Quick Launchpads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 cols): Top Colleges Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0B3C5D]" />
                Institutional Leaderboard
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Top colleges ranked by ambassador engagement and points accumulated.
              </p>
            </div>
            <Link
              href="/admin/analytics"
              className="text-xs font-semibold text-[#1A9BD7] hover:text-[#0A5C8F] flex items-center gap-1"
            >
              Full Analytics <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 font-mono uppercase text-[11px] text-slate-500 font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">College Name</th>
                  <th className="py-3 px-4">District</th>
                  <th className="py-3 px-4 text-center">Ambassadors</th>
                  <th className="py-3 px-4 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Loading college performance...
                    </td>
                  </tr>
                ) : !data?.topColleges || data.topColleges.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No college records available yet.
                    </td>
                  </tr>
                ) : (
                  data.topColleges.map((college, idx) => (
                    <tr key={college.id} className="hover:bg-slate-50/80 transition-colors">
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
                        <div className="font-semibold text-slate-900">{college.name}</div>
                        {college.code && (
                          <span className="text-[10px] font-mono text-slate-400">
                            CODE: {college.code}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {college.district || 'Tamil Nadu'}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-[#0A5C8F] border border-sky-100">
                          {college.studentCount}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-slate-900 font-mono">
                        {college.totalPoints.toLocaleString()} pts
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column (1 col): Quick Administrative Launchpads */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
            <h2 className="font-display text-lg font-bold text-slate-900 mb-1">
              Quick Admin Actions
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Rapid access to critical operational controls.
            </p>

            <div className="space-y-2.5">
              <Link
                href="/admin/submissions"
                className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-[#1A9BD7] hover:bg-sky-50/50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-amber-50 text-amber-600 group-hover:bg-[#1A9BD7] group-hover:text-white transition-colors">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 group-hover:text-[#0B3C5D]">
                      Review Queue
                    </div>
                    <div className="text-[11px] text-slate-500">Score submitted evidence</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#1A9BD7] transition-colors" />
              </Link>

              <Link
                href="/admin/tasks"
                className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-[#1A9BD7] hover:bg-sky-50/50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-sky-50 text-[#1A9BD7] group-hover:bg-[#1A9BD7] group-hover:text-white transition-colors">
                    <ListTodo className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 group-hover:text-[#0B3C5D]">
                      Create New Task
                    </div>
                    <div className="text-[11px] text-slate-500">Publish tasks with point rewards</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#1A9BD7] transition-colors" />
              </Link>

              <Link
                href="/admin/certificates"
                className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-[#1A9BD7] hover:bg-sky-50/50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-emerald-50 text-emerald-600 group-hover:bg-[#1A9BD7] group-hover:text-white transition-colors">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 group-hover:text-[#0B3C5D]">
                      Issue Certificate
                    </div>
                    <div className="text-[11px] text-slate-500">Generate cryptographic credential</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#1A9BD7] transition-colors" />
              </Link>

              <Link
                href="/admin/audit-logs"
                className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-[#1A9BD7] hover:bg-sky-50/50 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-purple-50 text-purple-600 group-hover:bg-[#1A9BD7] group-hover:text-white transition-colors">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800 group-hover:text-[#0B3C5D]">
                      Audit Trail
                    </div>
                    <div className="text-[11px] text-slate-500">View immutable system mutations</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#1A9BD7] transition-colors" />
              </Link>
            </div>
          </div>

          {/* Submission Status Summary Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5">
            <h3 className="font-display text-sm font-bold text-slate-900 mb-3 flex items-center justify-between">
              <span>Submission Velocity</span>
              <span className="text-xs font-mono text-[#0B3C5D] font-bold">
                {data?.submissions.total || 0} total
              </span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between font-medium text-slate-600 mb-1">
                  <span>Approved</span>
                  <span className="font-bold text-emerald-700">{data?.submissions.approved || 0}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-2 rounded-full"
                    style={{
                      width: `${data?.submissions.total ? (data.submissions.approved / data.submissions.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-medium text-slate-600 mb-1">
                  <span>Pending Evaluation</span>
                  <span className="font-bold text-amber-700">{data?.submissions.pending || 0}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-amber-400 h-2 rounded-full"
                    style={{
                      width: `${data?.submissions.total ? (data.submissions.pending / data.submissions.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between font-medium text-slate-600 mb-1">
                  <span>Rejected / Revision</span>
                  <span className="font-bold text-rose-700">{data?.submissions.rejected || 0}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-rose-400 h-2 rounded-full"
                    style={{
                      width: `${data?.submissions.total ? (data.submissions.rejected / data.submissions.total) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
