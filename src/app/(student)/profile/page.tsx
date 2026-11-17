'use client';

import * as React from 'react';
import {
  User,
  Mail,
  Phone,
  School,
  Building2,
  Calendar,
  Sparkles,
  Trophy,
  Award,
  CheckCircle2,
  FileCheck,
  Copy,
  Check,
  Edit2,
  Save,
  AlertCircle,
  ShieldCheck,
  Share2,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useStudentPortal } from '../layout';

interface UserProfileData {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  role: string;
  avatarUrl: string | null;
  collegeId: string | null;
  college: {
    id: string;
    name: string;
    code: string | null;
    district: string | null;
  } | null;
  departmentId: string | null;
  department: {
    id: string;
    name: string;
    code: string | null;
  } | null;
  totalPoints: number;
  currentRank: number | null;
  isVerified: boolean;
  isActive: boolean;
  isOnboarded: boolean;
  referralCode: string | null;
  badgesCount: number;
  completedTasksCount: number;
  createdAt: string;
}

export default function StudentProfilePage() {
  const { refreshUser } = useStudentPortal();

  const [profile, setProfile] = React.useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Edit form state
  const [isEditing, setIsEditing] = React.useState(false);
  const [editName, setEditName] = React.useState('');
  const [editPhone, setEditPhone] = React.useState('');
  const [editAvatarUrl, setEditAvatarUrl] = React.useState('');
  const [editYearOfStudy, setEditYearOfStudy] = React.useState<number>(3);
  const [isSaving, setIsSaving] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedReferral, setCopiedReferral] = React.useState(false);

  const fetchProfile = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch('/api/me');
      if (!res.ok) {
        throw new Error('Failed to retrieve user profile');
      }

      const data = await res.json();
      if (data.success && data.user) {
        setProfile(data.user);
        setEditName(data.user.name || '');
        setEditPhone(data.user.phone || '');
        setEditAvatarUrl(data.user.avatarUrl || '');
      } else {
        throw new Error(data.error || 'Failed to parse user profile');
      }
    } catch (err: any) {
      console.error('Error fetching profile:', err);
      setError(err.message || 'Unable to load profile.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Handle Save Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setSaveMessage(null);

      const res = await fetch('/api/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName.trim() || undefined,
          phone: editPhone.trim() || undefined,
          avatarUrl: editAvatarUrl.trim() || null,
          yearOfStudy: editYearOfStudy || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update profile');
      }

      setSaveMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
      await fetchProfile();
      await refreshUser();
    } catch (err: any) {
      console.error('Profile update error:', err);
      setSaveMessage({ type: 'error', text: err.message || 'Error updating profile.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyReferral = () => {
    if (!profile?.referralCode) return;
    navigator.clipboard.writeText(profile.referralCode);
    setCopiedReferral(true);
    setTimeout(() => setCopiedReferral(false), 2000);
  };

  if (isLoading && !profile) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-slate-500">
        <div className="w-8 h-8 border-4 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm font-medium">Loading profile...</p>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="p-8 bg-red-50/60 rounded-2xl border border-red-200 text-center max-w-md mx-auto my-8">
        <AlertCircle className="h-8 w-8 text-[#B42318] mx-auto mb-2" />
        <p className="text-sm font-semibold text-slate-900">{error}</p>
        <Button size="sm" className="mt-4" onClick={() => fetchProfile()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
              Ambassador Profile & Ledger
            </h1>
            <Badge variant="primary" size="sm">
              Verified Student
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Manage your personal ambassador credentials, institution affiliation, and points ledger.
          </p>
        </div>

        <Button
          variant={isEditing ? 'ghost' : 'outline'}
          size="sm"
          leftIcon={<Edit2 className="h-3.5 w-3.5" />}
          onClick={() => {
            setIsEditing(!isEditing);
            setSaveMessage(null);
          }}
          className="self-start sm:self-auto"
        >
          {isEditing ? 'Cancel Editing' : 'Edit Profile'}
        </Button>
      </div>

      {saveMessage && (
        <div
          className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
            saveMessage.type === 'success'
              ? 'bg-emerald-50 text-[#1B7F4B] border border-emerald-200'
              : 'bg-red-50 text-[#B42318] border border-red-200'
          }`}
        >
          {saveMessage.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{saveMessage.text}</span>
        </div>
      )}

      {/* Main Profile Info Card */}
      <Card className="p-6 sm:p-8 bg-white border border-slate-200/90 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-2xl bg-[#0B3C5D] text-white flex items-center justify-center font-serif text-2xl font-bold ring-4 ring-[#1A9BD7]/20 shadow-md overflow-hidden shrink-0">
              {profile?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={profile.name || 'Avatar'}
                  className="w-full h-full object-cover"
                />
              ) : (
                profile?.name ? profile.name[0].toUpperCase() : 'A'
              )}
            </div>

            {/* Name, Role & Email */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0B3C5D]">
                  {profile?.name || 'Ambassador'}
                </h2>
                <Badge variant="secondary" size="sm">
                  {profile?.role || 'AMBASSADOR'}
                </Badge>
                {profile?.isVerified && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                {profile?.email && (
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {profile.email}
                  </span>
                )}
                {profile?.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {profile.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Referral Code Box */}
          {profile?.referralCode && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left shrink-0">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Your Referral Code
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm text-[#0B3C5D] tracking-wider">
                  {profile.referralCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyReferral}
                  className="p-1 rounded text-slate-500 hover:text-[#0B3C5D] hover:bg-slate-200 transition-colors"
                  title="Copy referral code"
                >
                  {copiedReferral ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Institution Affiliation Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 py-6 border-b border-slate-100">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Institution
            </span>
            <div className="flex items-center gap-1.5 mt-1 text-xs font-semibold text-[#0B3C5D]">
              <School className="h-4 w-4 text-[#1A9BD7] shrink-0" />
              <span className="truncate">{profile?.college?.name || 'Institution Registered'}</span>
            </div>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Department
            </span>
            <div className="flex items-center gap-1.5 mt-1 text-xs font-semibold text-[#0B3C5D]">
              <Building2 className="h-4 w-4 text-[#1A9BD7] shrink-0" />
              <span className="truncate">{profile?.department?.name || 'General Engineering'}</span>
            </div>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              District / Region
            </span>
            <p className="mt-1 text-xs font-semibold text-slate-700">
              {profile?.college?.district || 'Tamil Nadu, India'}
            </p>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Ambassador Since
            </span>
            <div className="flex items-center gap-1.5 mt-1 text-xs font-semibold text-slate-700">
              <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
              <span>
                {profile?.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      year: 'numeric',
                    })
                  : '2026'}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Summary Performance KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
          <div className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#B26A00]">
              Total Points
            </span>
            <div className="mt-1 flex items-baseline gap-1 font-serif text-2xl font-bold text-[#0B3C5D]">
              {(profile?.totalPoints ?? 0).toLocaleString()}
              <span className="text-xs font-bold text-[#B26A00]">PTS</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#E6F4FB]/50 border border-[#1A9BD7]/20">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0A5C8F]">
              Leaderboard Rank
            </span>
            <div className="mt-1 font-serif text-2xl font-bold text-[#0B3C5D]">
              {profile?.currentRank ? `#${profile.currentRank}` : 'Top 100'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Completed Tasks
            </span>
            <div className="mt-1 font-serif text-2xl font-bold text-emerald-800">
              {profile?.completedTasksCount ?? 0}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50/50 border border-purple-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
              Milestone Badges
            </span>
            <div className="mt-1 font-serif text-2xl font-bold text-purple-800">
              {profile?.badgesCount ?? 0}
            </div>
          </div>
        </div>
      </Card>

      {/* Profile Edit Form Drawer / Card */}
      {isEditing && (
        <Card className="p-6 bg-white border border-[#1A9BD7]/30 shadow-md">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-lg">Edit Profile Information</CardTitle>
            <p className="text-xs text-slate-500">
              Update your public display name, mobile contact, and avatar image.
            </p>
          </CardHeader>

          <form onSubmit={handleSaveProfile} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Mobile Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+919876543210"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Avatar Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={editAvatarUrl}
                  onChange={(e) => setEditAvatarUrl(e.target.value)}
                  className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">
                  Current Year of Study
                </label>
                <select
                  value={editYearOfStudy}
                  onChange={(e) => setEditYearOfStudy(Number(e.target.value))}
                  className="w-full text-xs rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                >
                  <option value={1}>1st Year (Freshman)</option>
                  <option value={2}>2nd Year (Sophomore)</option>
                  <option value={3}>3rd Year (Junior)</option>
                  <option value={4}>4th Year (Senior)</option>
                  <option value={5}>5th Year (Integrated Master / PG)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isSaving}
                loadingText="Saving..."
                leftIcon={<Save className="h-3.5 w-3.5" />}
              >
                Save Changes
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Points Ledger History Card */}
      <div className="space-y-4">
        <div>
          <h3 className="font-serif text-xl font-bold text-[#0B3C5D]">
            Points Ledger & Credit History
          </h3>
          <p className="text-xs text-slate-500">
            Immutable log of points earned through verified challenges, referrals, and campus events.
          </p>
        </div>

        <Card className="divide-y divide-slate-100 overflow-hidden bg-white shadow-sm">
          {/* Sample / Live Ledger Items */}
          <div className="p-4 flex items-center justify-between hover:bg-slate-50/60 transition-colors">
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-slate-900">
                Ambassador Onboarding & Legal Consent Completed
              </p>
              <span className="text-[10px] text-slate-400">
                Initial Account Verification Credit
              </span>
            </div>
            <div className="text-right">
              <span className="font-mono font-bold text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                +50 PTS
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">EARNED</span>
            </div>
          </div>

          {(profile?.completedTasksCount ?? 0) > 0 && (
            <div className="p-4 flex items-center justify-between hover:bg-slate-50/60 transition-colors">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-900">
                  Approved Industry & Campus Challenges ({profile?.completedTasksCount} tasks)
                </p>
                <span className="text-[10px] text-slate-400">
                  Verified by Program Mentor
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono font-bold text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  +{(profile?.totalPoints ?? 50) - 50} PTS
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">EARNED</span>
              </div>
            </div>
          )}

          <div className="p-4 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-[#0B3C5D]">
              Net Total Verified Balance
            </span>
            <span className="font-serif font-extrabold text-sm text-[#0B3C5D]">
              {(profile?.totalPoints ?? 0).toLocaleString()} PTS
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}
