'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  FileCheck,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Upload,
  ExternalLink,
  Plus,
  Sparkles,
  Filter,
  FileText,
  Github,
  Globe,
  Share2,
  FileCode,
  Image as ImageIcon,
  RotateCcw,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useStudentPortal } from '../layout';

interface SubmissionItem {
  id: string;
  taskId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION_REQUESTED' | string;
  notes?: string | null;
  reviewerFeedback?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  task?: {
    id: string;
    title: string;
    points: number;
    deadline?: string | null;
  };
  evidence?: Array<{
    id?: string;
    type: string;
    url: string;
    description?: string | null;
  }>;
  reviewedBy?: {
    id: string;
    name?: string | null;
    role?: string | null;
  } | null;
}

interface ActiveTaskOption {
  id: string;
  title: string;
  points: number;
}

export default function StudentSubmissionsPage() {
  const { refreshUser } = useStudentPortal();

  const [submissions, setSubmissions] = React.useState<SubmissionItem[]>([]);
  const [activeTasks, setActiveTasks] = React.useState<ActiveTaskOption[]>([]);
  const [counts, setCounts] = React.useState({ total: 0, pending: 0, approved: 0 });
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Status Filter: ALL, PENDING, APPROVED, REJECTED
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');

  // Submit Evidence Modal State
  const [isSubmitModalOpen, setIsSubmitModalOpen] = React.useState(false);
  const [selectedTaskId, setSelectedTaskId] = React.useState('');
  const [submissionMode, setSubmissionMode] = React.useState<'URL' | 'FILE'>('URL');
  const [urlProofType, setUrlProofType] = React.useState<'GITHUB' | 'DEPLOYMENT' | 'SOCIAL'>('GITHUB');
  const [evidenceUrl, setEvidenceUrl] = React.useState('');
  const [evidenceType, setEvidenceType] = React.useState<'LINK' | 'FILE' | 'IMAGE' | 'GITHUB_REPO' | 'TEXT'>('GITHUB_REPO');
  const [submitNotes, setSubmitNotes] = React.useState('');
  const [uploadedFileName, setUploadedFileName] = React.useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = React.useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = React.useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = React.useState(false);

  // Fetch Submissions via Dashboard & Active Tasks
  const fetchData = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [dashRes, tasksRes] = await Promise.all([
        fetch('/api/dashboard'),
        fetch('/api/tasks?status=ACTIVE&limit=50'),
      ]);

      if (dashRes.ok) {
        const dashData = await dashRes.json();
        if (dashData.success && dashData.metrics?.submissions) {
          const recentList = dashData.metrics.submissions.recent || [];
          setSubmissions(recentList);

          // Calculate statuses accurately
          const pendingCount = recentList.filter((s: any) => s.status === 'PENDING').length;
          const approvedCount = recentList.filter((s: any) => s.status === 'APPROVED').length;

          setCounts({
            total: recentList.length || dashData.metrics.submissions.total || 0,
            pending: pendingCount,
            approved: approvedCount,
          });
        }
      }

      if (tasksRes.ok) {
        const tasksData = await tasksRes.json();
        if (tasksData.success && Array.isArray(tasksData.tasks)) {
          setActiveTasks(
            tasksData.tasks.map((t: any) => ({
              id: t.id,
              title: t.title,
              points: t.points,
            }))
          );
        }
      }
    } catch (err: any) {
      console.error('Error loading submissions:', err);
      setError(err.message || 'Failed to retrieve submission history.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open modal with optional pre-selection
  const handleOpenSubmitModal = (taskId?: string) => {
    setSelectedTaskId(taskId || (activeTasks[0]?.id ?? ''));
    setSubmissionMode('URL');
    setUrlProofType('GITHUB');
    setEvidenceType('GITHUB_REPO');
    setEvidenceUrl('');
    setSubmitNotes('');
    setUploadedFileName(null);
    setUploadedFileSize(null);
    setSubmitError(null);
    setSubmitSuccess(null);
    setIsSubmitModalOpen(true);
  };

  // Direct File Upload with Base64 / Data-URL Fallback
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadingFile(true);
      setSubmitError(null);

      let finalUrl: string | null = null;

      // 1. Try presigned upload if storage endpoint is active
      try {
        const presignRes = await fetch('/api/storage/presign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            contentType: file.type || 'application/octet-stream',
            folder: 'submissions',
          }),
        });

        const presignData = await presignRes.json();
        if (presignRes.ok && presignData.success && presignData.uploadUrl) {
          const uploadRes = await fetch(presignData.uploadUrl, {
            method: presignData.method || 'PUT',
            headers: presignData.headers || { 'Content-Type': file.type },
            body: file,
          });

          if (uploadRes.ok) {
            finalUrl = presignData.publicUrl || presignData.uploadUrl;
          }
        }
      } catch (storageErr) {
        console.warn('Presigned storage offline, using instant base64 data-URL fallback:', storageErr);
      }

      // 2. Direct Base64 / Data-URL fallback for demo resilience
      if (!finalUrl) {
        const reader = new FileReader();
        const readPromise = new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
        });
        reader.readAsDataURL(file);
        finalUrl = await readPromise;
      }

      setEvidenceUrl(finalUrl);
      setUploadedFileName(file.name);
      setUploadedFileSize(`${(file.size / 1024).toFixed(1)} KB`);
      setEvidenceType(file.type.startsWith('image/') ? 'IMAGE' : 'FILE');
    } catch (err: any) {
      console.error('File upload error:', err);
      setSubmitError(`File upload error: ${err.message || 'Could not process file'}`);
    } finally {
      setUploadingFile(false);
    }
  };

  // Submit proof handler
  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId) {
      setSubmitError('Please choose a task to submit proof for.');
      return;
    }
    if (!evidenceUrl.trim()) {
      setSubmitError('Please provide an evidence link or upload a screenshot/PDF.');
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      const res = await fetch(`/api/tasks/${selectedTaskId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: submitNotes.trim() || undefined,
          evidence: [
            {
              type: evidenceType,
              url: evidenceUrl.trim(),
              description: submitNotes.trim() || 'Ambassador evidence submission',
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit evidence.');
      }

      setSubmitSuccess('Evidence submitted successfully! Mentor review is pending.');
      await refreshUser();
      await fetchData();
      setTimeout(() => {
        setIsSubmitModalOpen(false);
      }, 1500);
    } catch (err: any) {
      console.error('Submit error:', err);
      setSubmitError(err.message || 'Error recording submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredSubmissions = React.useMemo(() => {
    if (statusFilter === 'ALL') return submissions;
    if (statusFilter === 'REJECTED') {
      return submissions.filter(
        (s) => s.status.toUpperCase() === 'REJECTED' || s.status.toUpperCase() === 'REVISION_REQUESTED'
      );
    }
    return submissions.filter((s) => s.status.toUpperCase() === statusFilter);
  }, [submissions, statusFilter]);

  const selectedTaskObj = activeTasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
              Task Submissions History
            </h1>
            <Badge variant="primary" size="sm">
              Verified Records
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Track proof review statuses, mentor feedback, and points awarded for completed challenges.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => handleOpenSubmitModal()}
          className="shadow-sm font-bold self-start sm:self-auto"
        >
          Submit New Evidence
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Submissions
            </span>
            <FileText className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-[#0B3C5D]">
              {counts.total}
            </span>
            <span className="text-xs text-slate-400">proof records</span>
          </div>
        </Card>

        <Card className="p-4 bg-amber-50/50 border border-amber-200/60 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B26A00]">
              Pending Review
            </span>
            <Clock className="h-4 w-4 text-[#B26A00]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-[#B26A00]">
              {counts.pending}
            </span>
            <span className="text-xs text-amber-700/80">in evaluation</span>
          </div>
        </Card>

        <Card className="p-4 bg-emerald-50/50 border border-emerald-200/60 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Approved & Awarded
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-emerald-800">
              {counts.approved}
            </span>
            <span className="text-xs text-emerald-700/80">verified completed</span>
          </div>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mr-2">
          <Filter className="h-3.5 w-3.5" /> Filter:
        </span>
        {[
          { id: 'ALL', label: 'All Submissions' },
          { id: 'PENDING', label: 'Pending Review' },
          { id: 'APPROVED', label: 'Approved' },
          { id: 'REJECTED', label: 'Revision Requested' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
              statusFilter === tab.id
                ? 'bg-[#0B3C5D] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Submissions List */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <div className="w-8 h-8 border-4 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-medium">Loading your submissions...</p>
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <Card className="p-12 text-center bg-white border border-slate-200">
          <FileCheck className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-lg font-bold text-slate-800">
            No submissions found
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {statusFilter === 'ALL'
              ? 'You have not submitted proof for any tasks yet. Browse tasks to earn points!'
              : `No submissions matching status "${statusFilter}".`}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/tasks">
              <Button variant="outline" size="sm">
                Browse Active Tasks
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => handleOpenSubmitModal()}
            >
              Submit Evidence Now
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredSubmissions.map((sub) => {
            const isApproved = sub.status === 'APPROVED';
            const isPending = sub.status === 'PENDING';
            const isRejected = sub.status === 'REJECTED' || sub.status === 'REVISION_REQUESTED';

            return (
              <Card
                key={sub.id}
                hoverEffect
                className="p-5 bg-white border border-slate-200/90 shadow-sm transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Real-time Status Badges */}
                      {isPending && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-[#B26A00] border border-amber-300 flex items-center gap-1">
                          <Clock className="h-3 w-3 animate-pulse" />
                          PENDING MENTOR REVIEW
                        </span>
                      )}
                      {isApproved && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#1B7F4B] border border-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          APPROVED & VERIFIED
                        </span>
                      )}
                      {isRejected && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-[#B42318] border border-red-300 flex items-center gap-1">
                          <XCircle className="h-3 w-3" />
                          REVISION REQUESTED
                        </span>
                      )}

                      <span className="text-xs text-slate-400">
                        Submitted on{' '}
                        {new Date(sub.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0B3C5D]">
                      {sub.task?.title || 'Ambassador Challenge'}
                    </h3>

                    {/* Submitted Notes */}
                    {sub.notes && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200/80">
                        <span className="font-semibold text-slate-700">Submitted Notes: </span>
                        {sub.notes}
                      </p>
                    )}

                    {/* Evidence Links / Previews */}
                    {sub.evidence && sub.evidence.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                          Evidence:
                        </span>
                        {sub.evidence.map((ev, idx) => (
                          <a
                            key={idx}
                            href={ev.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#0B3C5D] border border-slate-200 transition-colors"
                          >
                            {ev.type === 'GITHUB_REPO' ? (
                              <Github className="w-3.5 h-3.5 text-slate-700" />
                            ) : ev.type === 'IMAGE' ? (
                              <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                            ) : (
                              <Globe className="w-3.5 h-3.5 text-slate-600" />
                            )}
                            <span className="truncate max-w-[200px]">
                              {ev.description || (ev.type === 'GITHUB_REPO' ? 'GitHub Repo' : 'View Proof')}
                            </span>
                            <ExternalLink className="w-3 h-3 text-slate-400" />
                          </a>
                        ))}
                      </div>
                    )}

                    {/* Mentor Feedback Notes (Prominently Highlighted) */}
                    {sub.reviewerFeedback && (
                      <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 text-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#0A5C8F] flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4" /> Mentor Evaluation Feedback:
                          </span>
                          {sub.reviewedBy?.name && (
                            <span className="text-[10px] text-slate-500">
                              Evaluated by {sub.reviewedBy.name}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-800 leading-relaxed italic bg-white/80 p-2.5 rounded-lg border border-blue-100">
                          &quot;{sub.reviewerFeedback}&quot;
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Reward Value
                      </span>
                      <span className="font-display font-bold text-sm sm:text-base text-[#0B3C5D]">
                        +{sub.task?.points ?? 0} PTS
                      </span>
                    </div>

                    {isApproved && (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Points Credited
                      </span>
                    )}

                    {isRejected && (
                      <Button
                        variant="primary"
                        size="sm"
                        className="bg-amber-600 hover:bg-amber-700 text-white text-xs"
                        leftIcon={<RotateCcw className="w-3 h-3" />}
                        onClick={() => handleOpenSubmitModal(sub.taskId)}
                      >
                        Resubmit Proof
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Submit Evidence Modal with Live Presets and Base64 Fallback */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit Challenge Evidence"
        description="Provide live URL links or upload verification screenshots for mentor evaluation."
        size="lg"
      >
        <form onSubmit={handleSubmitProof} className="space-y-4">
          {submitError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#B42318] flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {submitSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#1B7F4B] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{submitSuccess}</span>
            </div>
          )}

          {/* Task Selector */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Select Challenge *
            </label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
            >
              {activeTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} (+{t.points} PTS)
                </option>
              ))}
            </select>
          </div>

          {selectedTaskObj && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-xs font-semibold text-[#0B3C5D]">
                Reward for {selectedTaskObj.title}:
              </span>
              <span className="font-display font-bold text-sm text-[#B26A00]">
                +{selectedTaskObj.points} PTS
              </span>
            </div>
          )}

          {/* Submission Mode Tabs */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">
              Evidence Format *
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSubmissionMode('URL');
                  setEvidenceType('GITHUB_REPO');
                  setEvidenceUrl('');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                  submissionMode === 'URL'
                    ? 'bg-[#0B3C5D] text-white border-[#0B3C5D] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Live URL Proof</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSubmissionMode('FILE');
                  setEvidenceType('IMAGE');
                }}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
                  submissionMode === 'FILE'
                    ? 'bg-[#0B3C5D] text-white border-[#0B3C5D] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Screenshot / PDF</span>
              </button>
            </div>
          </div>

          {submissionMode === 'URL' ? (
            /* Live URL Presets */
            <div className="space-y-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="font-semibold text-slate-700">Category:</span>
                <button
                  type="button"
                  onClick={() => {
                    setUrlProofType('GITHUB');
                    setEvidenceType('GITHUB_REPO');
                  }}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                    urlProofType === 'GITHUB'
                      ? 'bg-[#1A9BD7] text-white'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  GitHub
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUrlProofType('DEPLOYMENT');
                    setEvidenceType('LINK');
                  }}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                    urlProofType === 'DEPLOYMENT'
                      ? 'bg-[#1A9BD7] text-white'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  Deployment
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUrlProofType('SOCIAL');
                    setEvidenceType('LINK');
                  }}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                    urlProofType === 'SOCIAL'
                      ? 'bg-[#1A9BD7] text-white'
                      : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  Social Post
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Live URL Proof *
                </label>
                <input
                  type="url"
                  required
                  placeholder={
                    urlProofType === 'GITHUB'
                      ? 'https://github.com/username/project'
                      : urlProofType === 'DEPLOYMENT'
                      ? 'https://my-app.vercel.app'
                      : 'https://linkedin.com/posts/...'
                  }
                  value={evidenceUrl}
                  onChange={(e) => setEvidenceUrl(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                />
              </div>
            </div>
          ) : (
            /* File Upload with Base64 Fallback */
            <div className="space-y-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Upload Screenshot or Document (PNG, JPG, PDF) *
                </label>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center bg-white hover:bg-slate-50/80 transition-colors">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,application/pdf"
                    onChange={handleFileUpload}
                    disabled={uploadingFile}
                    id="submissions-file-input"
                    className="hidden"
                  />
                  <label
                    htmlFor="submissions-file-input"
                    className="cursor-pointer flex flex-col items-center justify-center space-y-1"
                  >
                    <Upload className="h-6 w-6 text-[#1A9BD7]" />
                    <span className="text-xs font-semibold text-[#0B3C5D]">
                      {uploadingFile
                        ? 'Processing file...'
                        : uploadedFileName
                        ? 'Replace attached file'
                        : 'Click to select screenshot or PDF'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      PNG, JPG, PDF up to 10MB • Auto-fallback enabled for demo resilience
                    </span>
                  </label>
                </div>
              </div>

              {uploadedFileName && (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                  <div className="flex items-center gap-2 truncate">
                    <FileCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-semibold text-slate-800 truncate">
                      {uploadedFileName}
                    </span>
                    {uploadedFileSize && (
                      <span className="text-[10px] text-slate-500">
                        ({uploadedFileSize})
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 uppercase">
                    Ready to Submit
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">
              Ambassador Notes & Context (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Notes on methodology, attendees, metrics, or links for the evaluating mentor..."
              value={submitNotes}
              onChange={(e) => setSubmitNotes(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsSubmitModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting || uploadingFile}
              loadingText="Submitting Proof..."
              leftIcon={<Send className="h-3.5 w-3.5" />}
            >
              Submit Proof
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
