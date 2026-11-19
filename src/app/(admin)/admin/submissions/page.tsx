'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckSquare,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  ExternalLink,
  Clock,
  AlertCircle,
  FileText,
  User,
  Building2,
  Coins,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  X,
  Sparkles,
  Edit,
} from 'lucide-react';

interface SubmissionEvidence {
  id: string;
  type: string;
  url: string;
  description: string | null;
  fileKey: string | null;
  fileSize: number | null;
  mimeType: string | null;
}

interface SubmissionItem {
  id: string;
  taskId: string;
  userId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION_REQUESTED';
  notes: string | null;
  feedback: string | null;
  awardedPoints: number | null;
  createdAt: string;
  task: {
    id: string;
    title: string;
    points: number;
    slug: string;
  };
  user: {
    id: string;
    name: string | null;
    email: string | null;
    avatarUrl: string | null;
    totalPoints?: number;
    currentRank?: number | null;
    college: { id: string; name: string; code: string | null } | null;
    department: { id: string; name: string } | null;
  };
  evidence: SubmissionEvidence[];
  reviewedBy: {
    id: string;
    name: string | null;
    email: string | null;
  } | null;
}

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Pagination
  const [statusFilter, setStatusFilter] = useState<string>('PENDING');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modals state
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionItem | null>(null);
  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // Review Form state
  const [reviewStatus, setReviewStatus] = useState<'APPROVED' | 'REJECTED' | 'REVISION_REQUESTED'>('APPROVED');
  const [awardedPoints, setAwardedPoints] = useState<number>(0);
  const [reviewFeedback, setReviewFeedback] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewActionError, setReviewActionError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (statusFilter && statusFilter !== 'ALL') {
        queryParams.set('status', statusFilter);
      }
      queryParams.set('page', page.toString());
      queryParams.set('limit', '15');

      const res = await fetch(`/api/admin/submissions?${queryParams.toString()}`);
      const data = await res.json();

      if (data.success) {
        setSubmissions(data.submissions || []);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.total || 0);
      } else {
        setError(data.error || 'Failed to load submissions queue');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with submissions service');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  // Quick 1-click Approve handler
  const [quickApprovingId, setQuickApprovingId] = useState<string | null>(null);

  const handleQuickApprove = async (sub: SubmissionItem) => {
    setQuickApprovingId(sub.id);
    try {
      const res = await fetch(`/api/admin/submissions/${sub.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'APPROVED',
          awardedPoints: sub.task.points,
          feedback: 'Deliverable verified and approved.',
        }),
      });
      const result = await res.json();
      if (result.success) {
        setSuccessToast(
          `Approved ${sub.user.name || 'Student'}'s submission! +${sub.task.points} pts awarded${
            result.currentRank ? ` (Rank #${result.currentRank})` : ''
          }.`
        );
        setTimeout(() => setSuccessToast(null), 4000);
        fetchSubmissions();
      } else {
        alert(result.error || 'Failed to approve submission');
      }
    } catch (err: any) {
      alert(err.message || 'Error executing quick approval');
    } finally {
      setQuickApprovingId(null);
    }
  };

  // Open review modal
  const handleOpenReview = (submission: SubmissionItem, action: 'APPROVED' | 'REJECTED' = 'APPROVED') => {
    setSelectedSubmission(submission);
    setReviewStatus(action);
    setAwardedPoints(submission.task.points);
    setReviewFeedback(submission.feedback || '');
    setReviewActionError(null);
    setIsReviewModalOpen(true);
  };

  // Open evidence preview modal
  const handleOpenEvidence = (submission: SubmissionItem) => {
    setSelectedSubmission(submission);
    setIsEvidenceModalOpen(true);
  };

  // Submit review POST /api/admin/submissions/[id]/review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    setIsSubmittingReview(true);
    setReviewActionError(null);

    try {
      const res = await fetch(`/api/admin/submissions/${selectedSubmission.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: reviewStatus,
          awardedPoints: reviewStatus === 'APPROVED' ? Number(awardedPoints) : 0,
          feedback: reviewFeedback.trim() || undefined,
        }),
      });

      const result = await res.json();
      if (result.success) {
        setSuccessToast(
          `Submission ${reviewStatus === 'APPROVED' ? 'Approved & points awarded!' : 'marked as ' + reviewStatus}`
        );
        setTimeout(() => setSuccessToast(null), 4000);
        setIsReviewModalOpen(false);
        fetchSubmissions();
      } else {
        setReviewActionError(result.error || 'Failed to submit review');
      }
    } catch (err: any) {
      setReviewActionError(err.message || 'Network error submitting review');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3 h-3" />
            Approved
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
      case 'REVISION_REQUESTED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
            <RefreshCw className="w-3 h-3" />
            Revision
          </span>
        );
      case 'PENDING':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" />
            Pending Review
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0B3C5D]/10 text-[#0B3C5D] font-mono">
              Quality Assurance
            </span>
            <span className="text-xs text-slate-500 font-mono">
              Total {totalCount} submissions
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Submissions Review Queue
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Inspect ambassador deliverables, examine proof URLs, and execute atomic point and badge awards.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchSubmissions()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 shadow-xs transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successToast && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-emerald-800 text-sm shadow-xs animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2.5">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="font-semibold">{successToast}</span>
          </div>
          <button
            onClick={() => setSuccessToast(null)}
            className="text-emerald-700 hover:text-emerald-950 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'PENDING', label: 'Pending Review' },
            { id: 'APPROVED', label: 'Approved' },
            { id: 'REJECTED', label: 'Rejected' },
            { id: 'ALL', label: 'All Submissions' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === tab.id
                  ? 'bg-[#0B3C5D] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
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
          <button onClick={fetchSubmissions} className="text-xs font-bold underline">
            Retry
          </button>
        </div>
      )}

      {/* Submissions High Density Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 font-mono uppercase text-[11px] text-slate-500 font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Ambassador</th>
                <th className="py-3 px-4">Task & Points</th>
                <th className="py-3 px-4">College</th>
                <th className="py-3 px-4">Evidence</th>
                <th className="py-3 px-4">Submitted At</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-6 h-6 animate-spin text-[#1A9BD7]" />
                      <span>Loading submission queue...</span>
                    </div>
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <CheckCircle className="w-8 h-8 text-emerald-400" />
                      <span className="font-semibold text-slate-700">No submissions found in this view</span>
                      <span className="text-xs text-slate-500">
                        {statusFilter === 'PENDING'
                          ? 'Great job! The review queue is currently clear.'
                          : 'Try adjusting your status filter.'}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Ambassador info */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center shrink-0 overflow-hidden text-xs">
                          {sub.user.avatarUrl ? (
                            <img
                              src={sub.user.avatarUrl}
                              alt={sub.user.name || 'User'}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            (sub.user.name || 'A')[0].toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {sub.user.name || 'Anonymous Student'}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{sub.user.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Task Title & Points */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 line-clamp-1">
                        {sub.task.title}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-[#0A5C8F]">
                        <Coins className="w-3 h-3 text-[#F5B700]" />
                        <span className="font-bold">{sub.task.points} pts</span>
                        {sub.awardedPoints !== null && sub.awardedPoints !== sub.task.points && (
                          <span className="text-slate-500">
                            (Awarded: {sub.awardedPoints} pts)
                          </span>
                        )}
                      </div>
                    </td>

                    {/* College & Department */}
                    <td className="py-3.5 px-4 text-slate-600">
                      <div className="truncate max-w-[180px]">
                        {sub.user.college?.name || 'Unassigned College'}
                      </div>
                      {sub.user.department && (
                        <div className="text-[10px] text-slate-400 truncate">
                          {sub.user.department.name}
                        </div>
                      )}
                    </td>

                    {/* Evidence preview count */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleOpenEvidence(sub)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-[#0A5C8F] border border-slate-200 transition-colors"
                      >
                        <Eye className="w-3 h-3 text-[#1A9BD7]" />
                        <span>{sub.evidence.length} Evidence</span>
                      </button>
                    </td>

                    {/* Submitted At */}
                    <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">
                      {new Date(sub.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">{getStatusBadge(sub.status)}</td>

                    {/* Action buttons */}
                    <td className="py-3.5 px-4 text-right">
                      {sub.status === 'PENDING' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleQuickApprove(sub)}
                            disabled={quickApprovingId === sub.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-all shadow-xs disabled:opacity-50"
                            title={`1-Click Approve & Award ${sub.task.points} pts`}
                          >
                            {quickApprovingId === sub.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <CheckCircle className="w-3 h-3" />
                            )}
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleOpenReview(sub, 'REJECTED')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 transition-all shadow-xs"
                            title="Reject with Feedback"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Reject</span>
                          </button>
                          <button
                            onClick={() => handleOpenReview(sub, 'APPROVED')}
                            className="px-2 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all"
                            title="Custom Score & Feedback"
                          >
                            Review
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEvidence(sub)}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
                          >
                            Details
                          </button>
                          <button
                            onClick={() => handleOpenReview(sub, sub.status as any)}
                            className="p-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                            title="Edit Review Decision"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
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
            <span className="text-xs text-slate-500">
              Showing page {page} of {totalPages} ({totalCount} items)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Proof Evidence Preview Modal */}
      {isEvidenceModalOpen && selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Submission Proof & Evidence
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Deliverable for: {selectedSubmission.task.title}
                </p>
              </div>
              <button
                onClick={() => setIsEvidenceModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {/* Ambassador Context */}
              <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0B3C5D] text-white font-bold flex items-center justify-center shrink-0 overflow-hidden text-sm shadow-xs">
                    {selectedSubmission.user.avatarUrl ? (
                      <img
                        src={selectedSubmission.user.avatarUrl}
                        alt={selectedSubmission.user.name || 'User'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (selectedSubmission.user.name || 'S')[0].toUpperCase()
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {selectedSubmission.user.name || 'Student'}
                      </span>
                      {selectedSubmission.user.currentRank && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0A5C8F] text-white">
                          Rank #{selectedSubmission.user.currentRank}
                        </span>
                      )}
                    </div>
                    <span className="text-slate-500 font-mono text-[11px]">{selectedSubmission.user.email}</span>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {selectedSubmission.user.college?.name || 'Unassigned College'}
                      {selectedSubmission.user.department ? ` • ${selectedSubmission.user.department.name}` : ''}
                    </div>
                  </div>
                </div>
                <div className="text-left sm:text-right pt-2 sm:pt-0 border-t sm:border-t-0 border-sky-200">
                  <span className="font-mono font-bold text-[#0A5C8F] text-sm">
                    {selectedSubmission.task.points} Points
                  </span>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Lifetime: {selectedSubmission.user.totalPoints ?? 0} pts
                  </div>
                </div>
              </div>

              {/* Student Notes */}
              {selectedSubmission.notes && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 font-mono">
                    Student Submission Notes
                  </h4>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {selectedSubmission.notes}
                  </div>
                </div>
              )}

              {/* Evidence items */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 font-mono">
                  Submitted Proof Files & Deliverables ({selectedSubmission.evidence.length})
                </h4>

                {selectedSubmission.evidence.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No evidence files attached.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedSubmission.evidence.map((ev, idx) => {
                      const isImage =
                        ev.type === 'IMAGE' ||
                        ev.mimeType?.startsWith('image/') ||
                        ev.url.startsWith('data:image/') ||
                        /\.(png|jpe?g|webp|gif|svg)($|\?)/i.test(ev.url);

                      return (
                        <div
                          key={ev.id || idx}
                          className="p-3.5 rounded-xl border border-slate-200 hover:border-[#1A9BD7] bg-white transition-all text-xs space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <FileText className="w-4 h-4 text-[#1A9BD7] shrink-0" />
                              <div className="min-w-0">
                                <span className="font-mono uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 mr-2">
                                  {ev.type}
                                </span>
                                {ev.description && (
                                  <span className="font-semibold text-slate-800 text-xs mr-2">
                                    {ev.description}
                                  </span>
                                )}
                                <span className="text-[11px] text-slate-500 font-mono truncate inline-block max-w-[200px] sm:max-w-xs align-bottom">
                                  {ev.url}
                                </span>
                              </div>
                            </div>

                            <a
                              href={ev.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 text-[#0A5C8F] hover:bg-[#1A9BD7] hover:text-white transition-all text-xs font-semibold shrink-0"
                            >
                              <span>Open External</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>

                          {/* Image preview rendering */}
                          {isImage && (
                            <div className="mt-2 rounded-lg overflow-hidden border border-slate-200 bg-slate-950/5 p-2 flex items-center justify-center max-h-72">
                              <img
                                src={ev.url}
                                alt="Proof Deliverable Preview"
                                className="max-h-64 max-w-full object-contain rounded shadow-xs"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2.5">
              <button
                onClick={() => setIsEvidenceModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Close Preview
              </button>

              <div className="flex items-center gap-2">
                {selectedSubmission.status === 'PENDING' ? (
                  <>
                    <button
                      onClick={() => {
                        setIsEvidenceModalOpen(false);
                        handleOpenReview(selectedSubmission, 'REJECTED');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-white text-rose-700 border border-rose-300 hover:bg-rose-50 shadow-xs transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject with Feedback</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsEvidenceModalOpen(false);
                        handleQuickApprove(selectedSubmission);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>1-Click Approve (+{selectedSubmission.task.points} pts)</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setIsEvidenceModalOpen(false);
                      handleOpenReview(selectedSubmission, 'APPROVED');
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-bold bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-xs"
                  >
                    Adjust Score / Feedback
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review & Score Modal */}
      {isReviewModalOpen && selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Evaluate & Review Submission
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedSubmission.task.title}
                </p>
              </div>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="p-6 space-y-4">
              {reviewActionError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{reviewActionError}</span>
                </div>
              )}

              {/* Status Decision Buttons */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 font-mono">
                  Review Decision
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewStatus('APPROVED')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                      reviewStatus === 'APPROVED'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Approve
                  </button>

                  <button
                    type="button"
                    onClick={() => setReviewStatus('REJECTED')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                      reviewStatus === 'REJECTED'
                        ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={() => setReviewStatus('REVISION_REQUESTED')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border flex items-center justify-center gap-1.5 transition-all ${
                      reviewStatus === 'REVISION_REQUESTED'
                        ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Revision
                  </button>
                </div>
              </div>

              {/* Awarded Points Input (shown only if APPROVED) */}
              {reviewStatus === 'APPROVED' && (
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                  <label className="block text-xs font-bold text-amber-950 mb-1">
                    Awarded Points (Task default: {selectedSubmission.task.points} pts)
                  </label>
                  <div className="relative">
                    <Coins className="w-4 h-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="number"
                      min={0}
                      value={awardedPoints}
                      onChange={(e) => setAwardedPoints(Number(e.target.value))}
                      className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono font-bold text-slate-900"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-amber-800 mt-1">
                    Approving triggers atomic PointsTransaction creation, updates user totalPoints, and pushes Redis leaderboard scores.
                  </p>
                </div>
              )}

              {/* Feedback Note Textarea */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5 font-mono">
                  Mentor / Evaluator Feedback Note
                </label>
                <textarea
                  rows={3}
                  value={reviewFeedback}
                  onChange={(e) => setReviewFeedback(e.target.value)}
                  placeholder="Provide constructive feedback for the student ambassador..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(false)}
                  disabled={isSubmittingReview}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-xs disabled:opacity-50"
                >
                  {isSubmittingReview && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSubmittingReview ? 'Submitting...' : 'Confirm Decision'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
