'use client';

import * as React from 'react';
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
  const [evidenceUrl, setEvidenceUrl] = React.useState('');
  const [evidenceType, setEvidenceType] = React.useState<'LINK' | 'FILE' | 'IMAGE' | 'GITHUB_REPO' | 'TEXT'>('LINK');
  const [submitNotes, setSubmitNotes] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = React.useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = React.useState(false);

  // Fetch Tasks
  const fetchTasks = React.useCallback(async () => {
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

      const res = await fetch(`/api/tasks?${params.toString()}`);
      if (!res.ok) {
        throw new Error('Failed to retrieve tasks catalog');
      }

      const data = await res.json();
      if (data.success && Array.isArray(data.tasks)) {
        setTasks(data.tasks);
      } else {
        throw new Error(data.error || 'Failed to parse tasks response');
      }
    } catch (err: any) {
      console.error('Error fetching tasks:', err);
      setError(err.message || 'Unable to load tasks.');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, statusFilter]);

  React.useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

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
    setEvidenceUrl('');
    setSubmitNotes('');
    setSubmitError(null);
    setSubmitSuccess(null);
    setIsDetailModalOpen(true);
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

  // Submit Task Proof
  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTask) return;

    if (!evidenceUrl.trim()) {
      setSubmitError('Please provide a valid evidence URL or upload a file.');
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
              description: submitNotes.trim() || 'Ambassador task completion proof',
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit task proof');
      }

      setSubmitSuccess('Proof submitted successfully! A mentor will review it shortly.');
      await refreshUser();
      setTimeout(() => {
        setIsDetailModalOpen(false);
      }, 1500);
    } catch (err: any) {
      console.error('Submit error:', err);
      setSubmitError(err.message || 'Submission failed. Please verify the URL and try again.');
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
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
              Ambassador Tasks & Challenges
            </h1>
            <Badge variant="primary" size="sm">
              Live Catalog
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Complete tasks, submit proof, and accumulate verified credits to climb the leaderboard.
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
                    ? 'bg-[#0B3C5D] text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[260px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search tasks by keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
          />
        </div>
      </div>

      {/* Tasks Grid */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <div className="w-9 h-9 border-4 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-medium">Loading challenges...</p>
        </div>
      ) : error ? (
        <div className="p-8 bg-red-50/60 rounded-2xl border border-red-200 text-center max-w-md mx-auto my-8">
          <AlertCircle className="h-8 w-8 text-[#B42318] mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-900">{error}</p>
          <Button size="sm" className="mt-4" onClick={() => fetchTasks()}>
            Retry
          </Button>
        </div>
      ) : filteredTasks.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <CheckSquare className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-serif text-lg font-bold text-slate-800">
            No tasks found
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `No challenges matched your search "${searchQuery}". Try a different keyword.`
              : 'There are no active tasks under this category at this moment.'}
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
            const isCompleted = task.status === 'COMPLETED';
            return (
              <Card
                key={task.id}
                hoverEffect
                className="flex flex-col justify-between p-5 bg-white border border-slate-200/90"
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
                    <h3 className="font-serif text-base font-bold text-[#0B3C5D] leading-snug line-clamp-2">
                      {task.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-3 leading-relaxed">
                      {task.description}
                    </p>
                  </div>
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
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      leftIcon={<Send className="h-3.5 w-3.5" />}
                      onClick={() => handleOpenDetail(task, true)}
                    >
                      Submit Proof
                    </Button>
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
          title={showSubmitForm ? 'Submit Task Proof' : activeTask.title}
          description={
            showSubmitForm
              ? `Submitting verification evidence for "${activeTask.title}"`
              : activeTask.category?.name || 'Ambassador Guideline'
          }
          size="lg"
        >
          {showSubmitForm ? (
            /* Inline Submission Form */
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

              {/* Task Reward Pill */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50/70 border border-amber-200/80">
                <span className="text-xs font-semibold text-[#0B3C5D]">
                  Points Reward Upon Verification:
                </span>
                <span className="font-serif font-bold text-sm text-[#B26A00]">
                  +{activeTask.points} PTS
                </span>
              </div>

              {/* Evidence Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Evidence Format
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
                  <span>Upload File or Document (Optional)</span>
                  {uploadingFile && (
                    <span className="text-[11px] text-[#1A9BD7] font-medium animate-pulse">
                      Uploading to cloud storage...
                    </span>
                  )}
                </label>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 font-medium transition-colors">
                    <Upload className="h-4 w-4 text-slate-500" />
                    <span>Choose File to Upload</span>
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={uploadingFile}
                    />
                  </label>
                  {evidenceUrl && (
                    <span className="text-[11px] text-emerald-600 truncate max-w-xs font-medium">
                      File linked successfully
                    </span>
                  )}
                </div>
              </div>

              {/* Evidence URL Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Evidence URL <span className="text-red-500">*</span>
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
                  Execution Summary & Observations (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Share details on how you completed this task..."
                  value={submitNotes}
                  onChange={(e) => setSubmitNotes(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] resize-none"
                />
              </div>

              {/* Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSubmitForm(false)}
                >
                  &larr; Back to Guidelines
                </Button>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsDetailModalOpen(false)}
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
                    Submit Proof
                  </Button>
                </div>
              </div>
            </form>
          ) : (
            /* Task Guidelines View */
            <div className="space-y-5">
              {/* Task Header Highlights */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    Reward
                  </span>
                  <div className="flex items-center gap-1.5 text-base font-extrabold text-[#B26A00]">
                    <Sparkles className="h-4 w-4 fill-current" />
                    +{activeTask.points} Points
                  </div>
                </div>

                {activeTask.deadline && (
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      Deadline
                    </span>
                    <p className="text-xs font-semibold text-slate-700">
                      {new Date(activeTask.deadline).toLocaleDateString(undefined, {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                )}

                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    Status
                  </span>
                  <div>
                    <Badge variant="success" size="sm">
                      {activeTask.status}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Challenge Overview
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {activeTask.description}
                </p>
              </div>

              {/* Guidelines / Instructions */}
              {activeTask.instructions && (
                <div className="space-y-1.5 p-4 rounded-xl bg-[#E6F4FB]/50 border border-[#1A9BD7]/20">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0A5C8F] flex items-center gap-1.5">
                    <FileText className="h-4 w-4" />
                    Execution Guidelines & Acceptance Criteria
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap mt-1">
                    {activeTask.instructions}
                  </p>
                </div>
              )}

              {/* Action */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  variant="ghost"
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
                  Submit Proof Now
                </Button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
