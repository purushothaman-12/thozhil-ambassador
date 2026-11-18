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
  const [evidenceUrl, setEvidenceUrl] = React.useState('');
  const [evidenceType, setEvidenceType] = React.useState<'LINK' | 'FILE' | 'IMAGE' | 'GITHUB_REPO' | 'TEXT'>('LINK');
  const [submitNotes, setSubmitNotes] = React.useState('');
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
          setSubmissions(dashData.metrics.submissions.recent || []);
          setCounts({
            total: dashData.metrics.submissions.total || 0,
            pending: dashData.metrics.submissions.pending || 0,
            approved: dashData.metrics.submissions.approved || 0,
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
    setEvidenceUrl('');
    setSubmitNotes('');
    setSubmitError(null);
    setSubmitSuccess(null);
    setIsSubmitModalOpen(true);
  };

  // Direct File Upload via /api/storage/presign
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadingFile(true);
      setSubmitError(null);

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
      if (!presignRes.ok || !presignData.success) {
        throw new Error(presignData.error || 'Failed to acquire upload authorization');
      }

      if (presignData.uploadUrl) {
        await fetch(presignData.uploadUrl, {
          method: presignData.method || 'PUT',
          headers: presignData.headers || { 'Content-Type': file.type },
          body: file,
        });
      }

      setEvidenceUrl(presignData.publicUrl || presignData.uploadUrl || 'https://storage.thozhil.org/' + presignData.fileKey);
      setEvidenceType('FILE');
    } catch (err: any) {
      console.error('File upload error:', err);
      setSubmitError('File upload error: ' + err.message);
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
      setSubmitError('Please provide an evidence link or upload a file.');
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
    return submissions.filter((s) => s.status.toUpperCase() === statusFilter);
  }, [submissions, statusFilter]);

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
              Task Submissions History
            </h1>
            <Badge variant="primary" size="sm">
              Verified Records
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Track proof review statuses, mentor feedback, and points awarded for completed tasks.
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

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 border-l-4 border-l-slate-400 bg-white">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Logged
            </span>
            <FileCheck className="h-5 w-5 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-serif text-2xl font-bold text-[#0B3C5D]">
              {counts.total}
            </span>
            <span className="text-xs text-slate-500">submissions</span>
          </div>
        </Card>

        {/* Pending Review */}
        <Card className="p-4 border-l-4 border-l-[#F5B700] bg-amber-50/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B26A00]">
              Pending Review
            </span>
            <Clock className="h-5 w-5 text-[#F5B700]" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-serif text-2xl font-bold text-[#B26A00]">
              {counts.pending}
            </span>
            <span className="text-xs text-amber-700">awaiting mentor</span>
          </div>
        </Card>

        {/* Approved Submissions */}
        <Card className="p-4 border-l-4 border-l-emerald-500 bg-emerald-50/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Approved & Verified
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-serif text-2xl font-bold text-emerald-700">
              {counts.approved}
            </span>
            <span className="text-xs text-emerald-600">points credited</span>
          </div>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mr-2">
          <Filter className="h-3.5 w-3.5" /> Filter:
        </span>
        {[
          { id: 'ALL', label: 'All' },
          { id: 'PENDING', label: 'Pending' },
          { id: 'APPROVED', label: 'Approved' },
          { id: 'REJECTED', label: 'Rejected' },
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

      {/* Submissions List / Table */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <div className="w-8 h-8 border-4 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-medium">Loading your submissions...</p>
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <FileCheck className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-serif text-lg font-bold text-slate-800">
            No submissions found
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {statusFilter === 'ALL'
              ? 'You have not submitted proof for any tasks yet. Browse tasks to earn points!'
              : `No submissions with status "${statusFilter}".`}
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
            const isRejected = sub.status === 'REJECTED';

            return (
              <Card
                key={sub.id}
                hoverEffect
                className="p-5 bg-white border border-slate-200/90 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Status Badges with specific colors */}
                      {isPending && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-[#B26A00] border border-amber-300 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          PENDING REVIEW
                        </span>
                      )}
                      {isApproved && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#1B7F4B] border border-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          APPROVED
                        </span>
                      )}
                      {isRejected && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-[#B42318] border border-red-300 flex items-center gap-1">
                          <XCircle className="h-3 w-3" />
                          REJECTED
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

                    <h3 className="font-serif text-base sm:text-lg font-bold text-[#0B3C5D]">
                      {sub.task?.title || 'Ambassador Task'}
                    </h3>

                    {sub.notes && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        <span className="font-semibold text-slate-700">Submitted Notes: </span>
                        {sub.notes}
                      </p>
                    )}

                    {sub.reviewerFeedback && (
                      <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-200/60 text-xs">
                        <span className="font-semibold text-[#0A5C8F]">
                          Mentor Review Feedback:
                        </span>
                        <p className="text-slate-700 mt-0.5">{sub.reviewerFeedback}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Reward Value
                      </span>
                      <span className="font-serif font-bold text-sm sm:text-base text-[#0B3C5D]">
                        +{sub.task?.points ?? 0} PTS
                      </span>
                    </div>

                    {isApproved && (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        Points Credited
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Submit Evidence Modal */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit New Evidence"
        description="Select a task and provide documentation, public link, or upload an evidence file."
        size="lg"
      >
        <form onSubmit={handleSubmitProof} className="space-y-4">
          {submitError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-[#B42318] flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {submitSuccess && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-[#1B7F4B] flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{submitSuccess}</span>
            </div>
          )}

          {/* Task Select */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Select Active Task <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              required
              className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
            >
              <option value="" disabled>
                -- Choose an active task --
              </option>
              {activeTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} (+{t.points} PTS)
                </option>
              ))}
            </select>
          </div>

          {/* Evidence Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Evidence Type
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {(['LINK', 'FILE', 'IMAGE', 'GITHUB_REPO', 'TEXT'] as const).map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setEvidenceType(type)}
                  className={`text-[11px] font-semibold py-1.5 px-2 rounded-lg border text-center transition-all ${
                    evidenceType === type
                      ? 'bg-[#0B3C5D] text-white border-[#0B3C5D]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* File Upload Trigger */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span>Direct File Upload (via S3 Presigned URL)</span>
              {uploadingFile && (
                <span className="text-[11px] text-[#1A9BD7] font-medium animate-pulse">
                  Uploading to secure storage...
                </span>
              )}
            </label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 font-medium transition-colors">
                <Upload className="h-4 w-4 text-slate-500" />
                <span>Choose Evidence File</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploadingFile}
                />
              </label>
              {evidenceUrl && (
                <span className="text-[11px] text-emerald-600 truncate max-w-xs font-medium">
                  File successfully attached
                </span>
              )}
            </div>
          </div>

          {/* Evidence URL Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Evidence Link / Public URL <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              required
              placeholder="https://drive.google.com/... or https://github.com/..."
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
            />
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Notes & Metrics (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Explain how you completed the task, outcomes achieved, or peer reach..."
              value={submitNotes}
              onChange={(e) => setSubmitNotes(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] resize-none"
            />
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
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
              isLoading={isSubmitting}
              loadingText="Submitting..."
            >
              Submit Evidence
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
