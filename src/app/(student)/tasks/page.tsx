'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Search,
  CheckSquare,
  Clock,
  Sparkles,
  Send,
  Upload,
  CheckCircle2,
  AlertCircle,
  FileText,
  Users,
  ChevronRight,
  Filter,
  XCircle,
  ExternalLink,
  FileCheck,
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

interface TaskItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  instructions: string | null;
  points: number;
  status: string;
  deadline: string | null;
  maxSubmissions: number | null;
  categoryId: string | null;
  campaignId: string | null;
  category?: {
    id: string;
    name: string;
    slug: string;
    color?: string | null;
    icon?: string | null;
  } | null;
  _count?: {
    submissions: number;
  };
}

interface UserTaskSubmission {
  id: string;
  taskId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVISION_REQUESTED' | string;
  notes?: string | null;
  reviewerFeedback?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  evidence?: Array<{
    type: string;
    url: string;
    description?: string | null;
  }>;
}

const CATEGORY_TABS = [
  { id: 'all', label: 'All Tasks' },
  { id: 'campus', label: 'Campus' },
  { id: 'social', label: 'Social' },
  { id: 'technical', label: 'Technical' },
  { id: 'outreach', label: 'Outreach' },
];

export default function StudentTasksPage() {
  const { refreshUser } = useStudentPortal();

  const [tasks, setTasks] = React.useState<TaskItem[]>([]);
  const [userSubmissions, setUserSubmissions] = React.useState<Record<string, UserTaskSubmission>>({});
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Filters
  const [selectedCategory, setSelectedCategory] = React.useState('all');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'ACTIVE' | 'ALL'>('ACTIVE');

  // Detail & Submit Modal State
  const [activeTask, setActiveTask] = React.useState<TaskItem | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = React.useState(false);
  const [showSubmitForm, setShowSubmitForm] = React.useState(false);

  // Submission Form State
  const [submissionMode, setSubmissionMode] = React.useState<'URL' | 'FILE'>('URL');
  const [urlProofType, setUrlProofType] = React.useState<'GITHUB' | 'DEPLOYMENT' | 'SOCIAL' | 'CUSTOM'>('GITHUB');
  const [evidenceUrl, setEvidenceUrl] = React.useState('');
  const [evidenceType, setEvidenceType] = React.useState<'LINK' | 'FILE' | 'IMAGE' | 'GITHUB_REPO' | 'TEXT'>('GITHUB_REPO');
  const [submitNotes, setSubmitNotes] = React.useState('');
  const [uploadedFileName, setUploadedFileName] = React.useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = React.useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = React.useState(false);

  // Fetch Tasks and Existing Submissions
  const fetchTasksAndSubmissions = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') {
        params.set('status', statusFilter);
      }
      if (searchQuery.trim()) {
        params.set('search', searchQuery.trim());
      }
      params.set('limit', '50');

      const [tasksRes, dashRes] = await Promise.all([
        fetch(`/api/tasks?${params.toString()}`),
        fetch('/api/dashboard'),
      ]);

      if (!tasksRes.ok) {
        throw new Error('Failed to retrieve tasks catalog');
      }

      const tasksData = await tasksRes.json();
      if (tasksData.success && Array.isArray(tasksData.tasks)) {
        setTasks(tasksData.tasks);
      } else {
        throw new Error(tasksData.error || 'Failed to parse tasks response');
      }

      if (dashRes.ok) {
        const dashData = await dashRes.json();
        if (dashData.success && dashData.metrics?.submissions?.recent) {
          const map: Record<string, UserTaskSubmission> = {};
          dashData.metrics.submissions.recent.forEach((s: any) => {
            const tId = s.taskId || s.task?.id;
            if (tId) {
              map[tId] = s;
            }
          });
          setUserSubmissions(map);
        }
      }
    } catch (err: any) {
      console.error('Error fetching tasks:', err);
      setError(err.message || 'Unable to load tasks.');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, statusFilter]);

  React.useEffect(() => {
    fetchTasksAndSubmissions();
  }, [fetchTasksAndSubmissions]);

  // Client-side category filtering
  const filteredTasks = React.useMemo(() => {
    if (selectedCategory === 'all') return tasks;

    return tasks.filter((t) => {
      const catName = t.category?.name?.toLowerCase() || '';
      const catSlug = t.category?.slug?.toLowerCase() || '';
      const titleLower = t.title.toLowerCase();

      if (selectedCategory === 'campus') {
        return catName.includes('campus') || catSlug.includes('campus') || titleLower.includes('campus');
      }
      if (selectedCategory === 'social') {
        return catName.includes('social') || catSlug.includes('social') || titleLower.includes('social');
      }
      if (selectedCategory === 'technical') {
        return catName.includes('tech') || catSlug.includes('tech') || titleLower.includes('tech');
      }
      if (selectedCategory === 'outreach') {
        return catName.includes('outreach') || catSlug.includes('outreach') || titleLower.includes('outreach');
      }
      return true;
    });
  }, [tasks, selectedCategory]);

  const handleOpenDetail = (task: TaskItem, startWithSubmit = false) => {
    setActiveTask(task);
    setShowSubmitForm(startWithSubmit);
    setSubmissionMode('URL');
    setUrlProofType('GITHUB');
    setEvidenceType('GITHUB_REPO');
    setEvidenceUrl('');
    setSubmitNotes('');
    setUploadedFileName(null);
    setUploadedFileSize(null);
    setSubmitError(null);
    setSubmitSuccess(null);
    setIsDetailModalOpen(true);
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
        console.warn('Presigned storage upload note, activating immediate base64 data-URL fallback:', storageErr);
      }

      // 2. Direct Base64 / Data-URL fallback (guarantees uploads never fail during testing or demos)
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

  // Submit Task Proof
  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTask) return;

    if (!evidenceUrl.trim()) {
      setSubmitError('Please provide a valid evidence URL or upload a proof document/screenshot.');
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError(null);

      const res = await fetch(`/api/tasks/${activeTask.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: submitNotes.trim() || undefined,
          evidence: [
            {
              type: evidenceType,
              url: evidenceUrl.trim(),
              description: submitNotes.trim() || `${activeTask.title} verified completion proof`,
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit task proof');
      }

      setSubmitSuccess('Proof submitted successfully! Your submission is now marked as PENDING review.');

      // Update local submission status immediately
      setUserSubmissions((prev) => ({
        ...prev,
        [activeTask.id]: {
          id: data.submission?.id || `sub_${Date.now()}`,
          taskId: activeTask.id,
          status: 'PENDING',
          notes: submitNotes.trim(),
          createdAt: new Date().toISOString(),
        },
      }));

      await refreshUser();
      setTimeout(() => {
        setIsDetailModalOpen(false);
      }, 1500);
    } catch (err: any) {
      console.error('Submit error:', err);
      setSubmitError(err.message || 'Submission failed. Please check your evidence URL and retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
              Ambassador Tasks & Challenges
            </h1>
            <Badge variant="primary" size="sm">
              Live Catalog
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Complete high-impact collegiate challenges, submit live URL or screenshot proof, and accumulate verified credits.
          </p>
        </div>

        {/* Status switch */}
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setStatusFilter('ACTIVE')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
              statusFilter === 'ACTIVE'
                ? 'bg-white text-[#0B3C5D] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Active Only
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
              statusFilter === 'ALL'
                ? 'bg-white text-[#0B3C5D] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Challenges
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {CATEGORY_TABS.map((tab) => {
            const isSelected = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`text-xs font-semibold px-3.5 py-2 rounded-xl whitespace-nowrap transition-all select-none ${
                  isSelected
                    ? 'bg-[#0B3C5D] text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search challenges..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
          />
        </div>
      </div>

      {/* Task Grid */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <div className="w-8 h-8 border-4 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-medium">Loading challenge opportunities...</p>
        </div>
      ) : error ? (
        <div className="p-8 bg-red-50/60 rounded-2xl border border-red-200 text-center max-w-md mx-auto my-8">
          <AlertCircle className="h-8 w-8 text-[#B42318] mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-900">{error}</p>
          <Button size="sm" className="mt-4" onClick={() => fetchTasksAndSubmissions()}>
            Retry
          </Button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <Card className="p-12 text-center bg-white border border-slate-200">
          <CheckSquare className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-lg font-bold text-slate-800">
            No matching tasks found
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search criteria or switching categories to discover active ambassador challenges.
          </p>
          {(searchQuery || selectedCategory !== 'all') && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
            >
              Clear Filters
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTasks.map((task) => {
            const submission = userSubmissions[task.id];
            const isApproved = submission?.status === 'APPROVED';
            const isPending = submission?.status === 'PENDING';
            const isRejected = submission?.status === 'REJECTED' || submission?.status === 'REVISION_REQUESTED';

            return (
              <Card
                key={task.id}
                hoverEffect
                className="flex flex-col justify-between p-5 bg-white border border-slate-200/90 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E6F4FB] text-[#0A5C8F] truncate max-w-[140px]">
                      {task.category?.name || 'Ambassador Task'}
                    </span>
                    <div className="flex items-center gap-1 font-bold text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-[#B26A00] border border-amber-200">
                      <Sparkles className="h-3 w-3 fill-current" />
                      +{task.points} PTS
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-bold text-[#0B3C5D] leading-snug line-clamp-2">
                      {task.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-3 leading-relaxed">
                      {task.description}
                    </p>
                  </div>

                  {/* Real-time Submission Status Badge */}
                  {submission && (
                    <div className="pt-2">
                      {isApproved && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#1B7F4B]">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Approved (+{task.points} PTS)</span>
                        </div>
                      )}

                      {isPending && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-[#B26A00]">
                          <Clock className="w-3.5 h-3.5 shrink-0 animate-pulse" />
                          <span>Pending Mentor Review</span>
                        </div>
                      )}

                      {isRejected && (
                        <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-xs space-y-1">
                          <div className="flex items-center gap-1.5 font-bold text-[#B42318]">
                            <XCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>Revision Needed</span>
                          </div>
                          {submission.reviewerFeedback && (
                            <p className="text-[11px] text-slate-700 italic">
                              Mentor: &quot;{submission.reviewerFeedback}&quot;
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    {task.deadline ? (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        Deadline:{' '}
                        {new Date(task.deadline).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    ) : (
                      <span>Open enrollment</span>
                    )}
                    {task.maxSubmissions && (
                      <span className="text-slate-400">
                        Max {task.maxSubmissions} proofs
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isApproved ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 border-emerald-300 text-emerald-800 bg-emerald-50/50"
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                        onClick={() => handleOpenDetail(task, false)}
                      >
                        Completed
                      </Button>
                    ) : isRejected ? (
                      <Button
                        variant="primary"
                        size="sm"
                        className="flex-1 bg-amber-600 hover:bg-amber-700 text-white"
                        leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                        onClick={() => handleOpenDetail(task, true)}
                      >
                        Resubmit Proof
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        className="flex-1"
                        leftIcon={<Send className="h-3.5 w-3.5" />}
                        onClick={() => handleOpenDetail(task, true)}
                      >
                        {isPending ? 'Update Proof' : 'Submit Proof'}
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenDetail(task, false)}
                    >
                      Guidelines
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Task Detail & Proof Submission Modal */}
      {activeTask && (
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title={showSubmitForm ? 'Submit Challenge Proof' : activeTask.title}
          description={
            showSubmitForm
              ? `Verification evidence submission for "${activeTask.title}"`
              : activeTask.category?.name || 'Ambassador Guidelines'
          }
          size="lg"
        >
          {showSubmitForm ? (
            /* Rich Submission Form */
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

              {/* Existing Mentor Feedback Note if Re-submitting */}
              {userSubmissions[activeTask.id]?.reviewerFeedback && (
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs space-y-1">
                  <span className="font-bold text-[#0A5C8F] flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> Mentor Feedback Note:
                  </span>
                  <p className="text-slate-700 italic">
                    &quot;{userSubmissions[activeTask.id].reviewerFeedback}&quot;
                  </p>
                  <p className="text-[11px] text-slate-500 pt-0.5">
                    Please incorporate the mentor&apos;s feedback in your new proof link or uploaded evidence.
                  </p>
                </div>
              )}

              {/* Task Reward Banner */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200">
                <span className="text-xs font-semibold text-[#0B3C5D]">
                  Merit Points Upon Mentor Approval:
                </span>
                <span className="font-display font-bold text-sm text-[#B26A00]">
                  +{activeTask.points} PTS
                </span>
              </div>

              {/* Submission Mode Tabs: Live URL vs File Upload */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Select Evidence Type *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmissionMode('URL');
                      if (evidenceType === 'FILE' || evidenceType === 'IMAGE') {
                        setEvidenceType('GITHUB_REPO');
                        setEvidenceUrl('');
                      }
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
                /* Mode 1: Live URL Proof */
                <div className="space-y-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">Quick URL Category:</span>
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
                      GitHub Repo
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
                      Live Deployment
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
                          ? 'https://github.com/your-username/your-ambassador-project'
                          : urlProofType === 'DEPLOYMENT'
                          ? 'https://your-app.vercel.app or live project link'
                          : urlProofType === 'SOCIAL'
                          ? 'https://linkedin.com/posts/... or https://x.com/...'
                          : 'https://...'
                      }
                      value={evidenceUrl}
                      onChange={(e) => {
                        setEvidenceUrl(e.target.value);
                        if (submitError) setSubmitError(null);
                      }}
                      className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                    />
                    <p className="text-[11px] text-slate-400">
                      Ensure your repository or link is publicly accessible for mentor review.
                    </p>
                  </div>
                </div>
              ) : (
                /* Mode 2: Screenshot / PDF File Upload with Instant Base64 Fallback */
                <div className="space-y-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Attach Screenshot or Document (PNG, JPG, PDF) *
                    </label>
                    <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center bg-white hover:bg-slate-50/80 transition-colors">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        onChange={handleFileUpload}
                        disabled={uploadingFile}
                        id="evidence-file-input"
                        className="hidden"
                      />
                      <label
                        htmlFor="evidence-file-input"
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

              {/* Context / Submission Notes */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Ambassador Notes & Highlights (Optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={1000}
                  placeholder="Describe your implementation, attendance numbers, peer reactions, or specific highlights for the evaluating mentor..."
                  value={submitNotes}
                  onChange={(e) => setSubmitNotes(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                />
              </div>

              {/* Form Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSubmitForm(false)}
                >
                  View Guidelines
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isSubmitting || uploadingFile}
                  loadingText="Submitting Proof..."
                  leftIcon={<Send className="h-3.5 w-3.5" />}
                >
                  Confirm & Submit Proof
                </Button>
              </div>
            </form>
          ) : (
            /* Task Guidelines & Instructions View */
            <div className="space-y-5">
              {/* Task Header Information */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Category
                  </span>
                  <p className="text-xs font-bold text-[#0B3C5D]">
                    {activeTask.category?.name || 'General Task'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Verified Reward
                  </span>
                  <p className="font-display font-bold text-base text-[#B26A00]">
                    +{activeTask.points} PTS
                  </p>
                </div>
              </div>

              {/* Instructions & Guidelines */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-[#0B3C5D] uppercase tracking-wider">
                  Submission Instructions & Evidence Requirements
                </h4>
                <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                  {activeTask.instructions ||
                    '1. Review the challenge scope.\n2. Complete the activity with your campus chapter.\n3. Capture evidence: GitHub URL, deployment link, or screenshot/PDF acknowledgment.\n4. Submit proof for mentor evaluation.'}
                </div>
              </div>

              {/* Existing Submission Status if Any */}
              {userSubmissions[activeTask.id] && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-700">Current Status:</span>
                    <span className="font-mono font-bold text-[#0B3C5D]">
                      {userSubmissions[activeTask.id].status}
                    </span>
                  </div>
                  {userSubmissions[activeTask.id].reviewerFeedback && (
                    <p className="text-slate-600 italic">
                      Mentor Feedback: &quot;{userSubmissions[activeTask.id].reviewerFeedback}&quot;
                    </p>
                  )}
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDetailModalOpen(false)}
                >
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Send className="h-3.5 w-3.5" />}
                  onClick={() => setShowSubmitForm(true)}
                >
                  {userSubmissions[activeTask.id] ? 'Resubmit / Edit Proof' : 'Proceed to Submit'}
                </Button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
