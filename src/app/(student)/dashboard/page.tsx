'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Trophy,
  CheckCircle2,
  Clock,
  ArrowRight,
  Send,
  Award,
  Bell,
  Upload,
  ExternalLink,
  ChevronRight,
  AlertCircle,
  FileCheck,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useStudentPortal } from '../layout';

interface DashboardMetrics {
  points: number;
  rank: {
    global: number | null;
    college: number | null;
  };
  badges: {
    total: number;
    recent: Array<{
      id: string;
      badgeId: string;
      awardedAt: string;
      badge: {
        id: string;
        name: string;
        slug: string;
        description: string;
        iconUrl: string;
        pointsRequirement: number;
      };
    }>;
  };
  tasks: {
    activeCount: number;
    recent: Array<{
      id: string;
      title: string;
      slug: string;
      description: string;
      points: number;
      deadline: string | null;
      category?: { id: string; name: string } | null;
    }>;
  };
  submissions: {
    total: number;
    pending: number;
    approved: number;
    recent: Array<{
      id: string;
      taskId: string;
      status: string;
      createdAt: string;
      task: {
        id: string;
        title: string;
        points: number;
        deadline: string | null;
      };
    }>;
  };
  unreadNotificationsCount: number;
}

interface DashboardUserData {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  avatarUrl: string | null;
  college?: {
    id: string;
    name: string;
    code: string | null;
    district: string | null;
  } | null;
  department?: {
    id: string;
    name: string;
    code: string | null;
  } | null;
}

export default function StudentDashboardPage() {
  const { refreshUser } = useStudentPortal();

  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [metrics, setMetrics] = React.useState<DashboardMetrics | null>(null);
  const [user, setUser] = React.useState<DashboardUserData | null>(null);

  // Quick submit modal state
  const [isSubmitModalOpen, setIsSubmitModalOpen] = React.useState(false);
  const [selectedTaskId, setSelectedTaskId] = React.useState<string>('');
  const [evidenceUrl, setEvidenceUrl] = React.useState('');
  const [evidenceType, setEvidenceType] = React.useState<'LINK' | 'FILE' | 'IMAGE' | 'GITHUB_REPO' | 'TEXT'>('LINK');
  const [submitNotes, setSubmitNotes] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = React.useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = React.useState(false);

  const fetchDashboardData = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch('/api/dashboard');
      if (!res.ok) {
        throw new Error('Failed to load dashboard metrics');
      }
      const data = await res.json();
      if (data.success) {
        setMetrics(data.metrics);
        setUser(data.user);
      } else {
        throw new Error(data.error || 'Unable to retrieve dashboard information');
      }
    } catch (err: any) {
      console.error('Error fetching dashboard:', err);
      setError(err.message || 'Error loading dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Open Quick Submit Modal with optional pre-selected task
  const handleOpenSubmitModal = (taskId?: string) => {
    setSelectedTaskId(taskId || (metrics?.tasks.recent[0]?.id ?? ''));
    setEvidenceUrl('');
    setSubmitNotes('');
    setSubmitError(null);
    setSubmitSuccess(null);
    setIsSubmitModalOpen(true);
  };

  // Handle direct file upload via presign endpoint
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadingFile(true);
      setSubmitError(null);

      // Request presigned URL from backend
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

      // Upload file directly using the presigned URL or public URL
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
      setSubmitError('File upload failed: ' + err.message);
    } finally {
      setUploadingFile(false);
    }
  };

  // Handle task submission
  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId) {
      setSubmitError('Please select a task to submit proof for.');
      return;
    }
    if (!evidenceUrl.trim()) {
      setSubmitError('Please provide a valid evidence URL or upload a file.');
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
              description: submitNotes.trim() || 'Task proof submission',
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit proof.');
      }

      setSubmitSuccess('Proof submitted successfully! It is now pending mentor review.');
      await refreshUser();
      await fetchDashboardData();
      setTimeout(() => {
        setIsSubmitModalOpen(false);
      }, 1500);
    } catch (err: any) {
      console.error('Submit error:', err);
      setSubmitError(err.message || 'Failed to submit proof. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading && !metrics) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-slate-500">
        <div className="w-10 h-10 border-4 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-sm font-medium">Loading your ambassador dashboard...</p>
      </div>
    );
  }

  if (error && !metrics) {
    return (
      <div className="p-8 bg-red-50/50 rounded-2xl border border-red-200 text-center max-w-xl mx-auto my-12">
        <AlertCircle className="h-10 w-10 text-[#B42318] mx-auto mb-3" />
        <h2 className="font-display text-lg font-bold text-slate-900 mb-2">
          Unable to Load Dashboard
        </h2>
        <p className="text-sm text-slate-600 mb-6">{error}</p>
        <Button onClick={() => fetchDashboardData()}>Try Again</Button>
      </div>
    );
  }

  const points = metrics?.points ?? 0;
  const globalRank = metrics?.rank.global;
  const collegeRank = metrics?.rank.college;

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Greeting & Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B3C5D] via-[#0A5C8F] to-[#1A9BD7] p-6 sm:p-8 text-white shadow-md">
        {/* Background decorative pattern */}
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-72 h-72 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 -mb-16 w-56 h-56 rounded-full bg-[#F5B700]/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase bg-[#F5B700] text-slate-950">
                Active Ambassador
              </span>
              <span className="text-xs text-white/80">
                {new Date().toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
              Welcome back, {user?.name || 'Ambassador'}!
            </h1>
            <p className="text-sm text-white/90 max-w-2xl leading-relaxed">
              Drive campus impact, complete verified industry challenges, and earn micro-credentials representing{' '}
              <span className="font-semibold text-[#F5B700]">
                {user?.college?.name || 'your institution'}
              </span>
              .
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant="accent"
              size="md"
              leftIcon={<Send className="w-4 h-4" />}
              onClick={() => handleOpenSubmitModal()}
              className="shadow-md font-bold"
            >
              Quick Submit Proof
            </Button>
            <Link href="/tasks">
              <Button
                variant="outline"
                size="md"
                className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white"
              >
                Browse Tasks
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Primary Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Points Card */}
        <Card hoverEffect className="border-l-4 border-l-[#F5B700] relative overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Points Balance
              </span>
              <div className="p-2 rounded-xl bg-amber-50 text-[#F5B700] border border-amber-200">
                <Sparkles className="h-5 w-5 fill-current" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-extrabold text-[#0B3C5D]">
                {points.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-[#B26A00]">PTS</span>
            </div>
            <p className="text-xs text-slate-500">
              Lifetime verified credits earned
            </p>
          </CardContent>
        </Card>

        {/* Statewide Leaderboard Rank */}
        <Card hoverEffect className="border-l-4 border-l-[#1A9BD7]">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Statewide Rank
              </span>
              <div className="p-2 rounded-xl bg-[#E6F4FB] text-[#1A9BD7] border border-[#1A9BD7]/20">
                <Trophy className="h-5 w-5" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-1">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-extrabold text-[#0B3C5D]">
                {globalRank ? `#${globalRank}` : 'Unranked'}
              </span>
              {collegeRank && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                  #{collegeRank} Campus
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Global standing among ambassadors
            </p>
          </CardContent>
        </Card>

        {/* Submissions Stats */}
        <Card hoverEffect className="border-l-4 border-l-emerald-500">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Submissions
              </span>
              <div className="p-2 rounded-xl bg-emerald-50 text-[#1B7F4B] border border-emerald-200">
                <FileCheck className="h-5 w-5" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-1">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-extrabold text-[#0B3C5D]">
                {metrics?.submissions.approved ?? 0}
              </span>
              <span className="text-xs text-emerald-700 font-semibold">
                Approved
              </span>
              {(metrics?.submissions.pending ?? 0) > 0 && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-[#B26A00] font-bold">
                  {metrics?.submissions.pending} Pending
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {metrics?.submissions.total ?? 0} total submissions logged
            </p>
          </CardContent>
        </Card>

        {/* Earned Badges */}
        <Card hoverEffect className="border-l-4 border-l-[#0B3C5D]">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Badges Unlocked
              </span>
              <div className="p-2 rounded-xl bg-slate-100 text-[#0B3C5D] border border-slate-200">
                <Award className="h-5 w-5" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-1">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-extrabold text-[#0B3C5D]">
                {metrics?.badges.total ?? 0}
              </span>
              <span className="text-xs text-slate-500">Badges</span>
            </div>
            <p className="text-xs text-slate-500">
              Milestone achievements earned
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Active Tasks + Badges (Left) vs Submissions & Activity (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols wide) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Tasks Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B3C5D]">
                  Active Pending Tasks
                </h2>
                <p className="text-xs text-slate-500">
                  Tasks available right now to boost your points
                </p>
              </div>
              <Link
                href="/tasks"
                className="text-xs font-semibold text-[#1A9BD7] hover:text-[#0A5C8F] flex items-center gap-1 group"
              >
                View all tasks
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {(!metrics?.tasks.recent || metrics.tasks.recent.length === 0) ? (
              <Card className="p-8 text-center bg-white">
                <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2 opacity-80" />
                <h3 className="font-display text-base font-bold text-slate-800">
                  All caught up!
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  New campus challenges and technical tasks are published regularly. Check back soon.
                </p>
              </Card>
            ) : (
              <div className="space-y-3">
                {metrics.tasks.recent.map((task) => (
                  <Card
                    key={task.id}
                    hoverEffect
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {task.category?.name && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E6F4FB] text-[#0A5C8F]">
                            {task.category.name}
                          </span>
                        )}
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-[#B26A00] border border-amber-200">
                          +{task.points} PTS
                        </span>
                        {task.deadline && (
                          <span className="flex items-center gap-1 text-[11px] text-slate-500">
                            <Clock className="h-3 w-3" />
                            Due{' '}
                            {new Date(task.deadline).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-bold text-[#0B3C5D] truncate">
                        {task.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-1 leading-relaxed">
                        {task.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleOpenSubmitModal(task.id)}
                        leftIcon={<Send className="w-3.5 h-3.5" />}
                      >
                        Submit
                      </Button>
                      <Link href={`/tasks`}>
                        <Button size="sm" variant="ghost">
                          Details
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Earned Badges Showcase */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0B3C5D]">
                  Earned Milestone Badges
                </h2>
                <p className="text-xs text-slate-500">
                  Recognition awarded for campus excellence & task milestones
                </p>
              </div>
              <Link
                href="/badges"
                className="text-xs font-semibold text-[#1A9BD7] hover:text-[#0A5C8F] flex items-center gap-1 group"
              >
                All badges
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {(!metrics?.badges.recent || metrics.badges.recent.length === 0) ? (
              <Card className="p-8 text-center bg-white border-dashed">
                <Award className="h-10 w-10 text-amber-400 mx-auto mb-2 opacity-80" />
                <h3 className="font-display text-base font-bold text-slate-800">
                  No badges earned yet
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Submit verified tasks and participate in campus challenges to unlock your first milestone badge!
                </p>
                <div className="mt-4">
                  <Link href="/badges">
                    <Button variant="outline" size="sm">
                      View Milestone Criteria
                    </Button>
                  </Link>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {metrics.badges.recent.map((userBadge) => (
                  <Card
                    key={userBadge.id}
                    hoverEffect
                    className="p-4 flex flex-col items-center text-center bg-gradient-to-b from-white to-amber-50/30 border border-amber-200/60"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-200 to-yellow-100 flex items-center justify-center p-2 mb-3 shadow-inner border border-amber-300">
                      {userBadge.badge.iconUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={userBadge.badge.iconUrl}
                          alt={userBadge.badge.name}
                          className="w-10 h-10 object-contain drop-shadow"
                        />
                      ) : (
                        <Award className="w-8 h-8 text-[#B26A00]" />
                      )}
                    </div>
                    <h4 className="font-display text-xs font-bold text-[#0B3C5D] line-clamp-1">
                      {userBadge.badge.name}
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">
                      {userBadge.badge.description}
                    </p>
                    <span className="mt-2 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Unlocked
                    </span>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col wide) */}
        <div className="space-y-8">
          {/* Recent Submissions Feed */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B3C5D]">
                  Recent Submissions
                </h2>
                <p className="text-xs text-slate-500">Status of your proof evidence</p>
              </div>
              <Link
                href="/submissions"
                className="text-xs font-semibold text-[#1A9BD7] hover:text-[#0A5C8F]"
              >
                View all
              </Link>
            </div>

            <Card className="divide-y divide-slate-100 overflow-hidden bg-white">
              {(!metrics?.submissions.recent || metrics.submissions.recent.length === 0) ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No submissions yet. Submit proof for an active task to start earning points!
                </div>
              ) : (
                metrics.submissions.recent.map((sub) => {
                  const isApproved = sub.status === 'APPROVED';
                  const isPending = sub.status === 'PENDING';
                  const isRejected = sub.status === 'REJECTED';

                  return (
                    <div key={sub.id} className="p-4 hover:bg-slate-50/60 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <p className="font-display text-xs font-bold text-[#0B3C5D] truncate">
                            {sub.task?.title || 'Task Submission'}
                          </p>
                          <span className="text-[10px] text-slate-400 block">
                            {new Date(sub.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <Badge
                          variant={
                            isApproved
                              ? 'success'
                              : isPending
                              ? 'warning'
                              : isRejected
                              ? 'danger'
                              : 'default'
                          }
                          size="sm"
                        >
                          {sub.status}
                        </Badge>
                      </div>
                      {isApproved && (
                        <div className="mt-2 flex items-center justify-between text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                          <span>Verified</span>
                          <span className="font-bold">+{sub.task?.points ?? 0} PTS</span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </Card>
          </div>

          {/* Quick Info Box: Certificate Eligibility */}
          <Card className="p-5 bg-gradient-to-br from-[#E6F4FB] via-white to-white border border-[#1A9BD7]/30">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-[#0B3C5D] text-white shrink-0">
                <Award className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-sm font-bold text-[#0B3C5D]">
                  Official Certificates
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Earn cryptographically verifiable micro-credentials signed by industry partners as you reach program milestones.
                </p>
                <Link
                  href="/certificates"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#1A9BD7] hover:text-[#0A5C8F] pt-2"
                >
                  Check Certificate Status &rarr;
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Quick Submit Proof Modal */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit Task Proof"
        description="Provide documentation, URLs, or files verifying completion of this ambassador task."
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

          {/* Task Selection Dropdown */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Select Active Task
            </label>
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              required
              className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
            >
              <option value="" disabled>
                -- Choose a task to submit --
              </option>
              {metrics?.tasks.recent.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title} (+{task.points} PTS)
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

          {/* Direct File Upload Trigger */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span>Upload Document / Image (Optional)</span>
              {uploadingFile && (
                <span className="text-[11px] text-[#1A9BD7] font-medium animate-pulse">
                  Uploading to secure storage...
                </span>
              )}
            </label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 font-medium transition-colors">
                <Upload className="h-4 w-4 text-slate-500" />
                <span>Choose File to Upload</span>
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
                  File uploaded & attached
                </span>
              )}
            </div>
          </div>

          {/* Evidence URL Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Evidence Link / Live URL <span className="text-red-500">*</span>
            </label>
            <input
              type="url"
              required
              placeholder="https://drive.google.com/... or https://github.com/..."
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
            />
            <p className="text-[10px] text-slate-400">
              Paste public Google Drive, GitHub repository, social post, or proof document URL.
            </p>
          </div>

          {/* Notes Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Notes & Execution Summary (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Describe what you accomplished and any relevant metrics..."
              value={submitNotes}
              onChange={(e) => setSubmitNotes(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] resize-none"
            />
          </div>

          {/* Submit Actions */}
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
              Confirm Submission
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
