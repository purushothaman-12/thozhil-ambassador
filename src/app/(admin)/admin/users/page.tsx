'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Search,
  Filter,
  Shield,
  ShieldAlert,
  Building2,
  Coins,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Edit,
  Power,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  Phone,
  Mail,
  Award,
  GraduationCap,
} from 'lucide-react';

interface UserItem {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  role: 'STUDENT' | 'AMBASSADOR' | 'MENTOR' | 'COLLEGE_ADMIN' | 'PROGRAM_ADMIN' | 'SUPER_ADMIN';
  totalPoints: number;
  currentRank: number | null;
  isVerified: boolean;
  isActive: boolean;
  collegeId: string | null;
  departmentId: string | null;
  college?: { id: string; name: string; code: string | null } | null;
  department?: { id: string; name: string; code: string | null } | null;
  _count?: {
    submissions: number;
    badges: number;
    eventRegistrations: number;
  };
  createdAt: string;
}

const ROLES = [
  'STUDENT',
  'AMBASSADOR',
  'MENTOR',
  'COLLEGE_ADMIN',
  'PROGRAM_ADMIN',
  'SUPER_ADMIN',
] as const;

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  // Modals state
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [newRole, setNewRole] = useState<string>('STUDENT');
  const [isSubmittingMutation, setIsSubmittingMutation] = useState(false);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (roleFilter && roleFilter !== 'ALL') params.set('role', roleFilter);
      if (statusFilter === 'ACTIVE') params.set('isActive', 'true');
      if (statusFilter === 'SUSPENDED') params.set('isActive', 'false');
      params.set('page', page.toString());
      params.set('limit', '15');

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setUsers(data.users || []);
        setTotalPages(data.totalPages || 1);
        setTotalUsers(data.total || 0);
      } else {
        setError(data.error || 'Failed to fetch user directory');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with user directory');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Open role modal
  const handleOpenRoleModal = (user: UserItem) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setMutationError(null);
    setIsRoleModalOpen(true);
  };

  const [promotingUserId, setPromotingUserId] = useState<string | null>(null);

  // Quick 1-click promotion to Ambassador or Mentor
  const handlePromoteUser = async (user: UserItem, targetRole: 'AMBASSADOR' | 'MENTOR') => {
    setPromotingUserId(user.id);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: targetRole }),
      });
      const json = await res.json();
      if (json.success) {
        const logId = json.auditLogId ? ` (AuditLog #${json.auditLogId.slice(-6)})` : '';
        setToastMessage(`Promoted ${user.name || 'User'} to ${targetRole} cleanly!${logId}`);
        setTimeout(() => setToastMessage(null), 5000);
        fetchUsers();
      } else {
        alert(json.error || `Failed to promote user to ${targetRole}`);
      }
    } catch (err: any) {
      alert(err.message || 'Network error updating user role');
    } finally {
      setPromotingUserId(null);
    }
  };

  // Submit Role Change PATCH /api/admin/users/[id]
  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setIsSubmittingMutation(true);
    setMutationError(null);

    try {
      const res = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });

      const json = await res.json();
      if (json.success) {
        const logId = json.auditLogId ? ` (AuditLog #${json.auditLogId.slice(-6)})` : '';
        setToastMessage(`Updated ${selectedUser.name || 'User'}'s role to ${newRole}${logId}`);
        setTimeout(() => setToastMessage(null), 5000);
        setIsRoleModalOpen(false);
        fetchUsers();
      } else {
        setMutationError(json.error || 'Failed to update role');
      }
    } catch (err: any) {
      setMutationError(err.message || 'Network error updating role');
    } finally {
      setIsSubmittingMutation(false);
    }
  };

  // Toggle user active status PATCH /api/admin/users/[id]
  const handleToggleStatus = async (user: UserItem) => {
    const nextStatus = !user.isActive;
    const confirmPrompt = nextStatus
      ? `Re-activate ${user.name || 'this user'}?`
      : `Suspend ${user.name || 'this user'}? They will be unable to log in or submit tasks.`;

    if (!window.confirm(confirmPrompt)) return;

    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextStatus }),
      });

      const json = await res.json();
      if (json.success) {
        setToastMessage(`User ${nextStatus ? 'activated' : 'suspended'} successfully`);
        setTimeout(() => setToastMessage(null), 4000);
        fetchUsers();
      } else {
        alert(json.error || 'Failed to change user status');
      }
    } catch (err: any) {
      alert(err.message || 'Network error updating user status');
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-800 border border-amber-300">
            <Shield className="w-2.5 h-2.5" />
            Super Admin
          </span>
        );
      case 'PROGRAM_ADMIN':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-100 text-[#0A5C8F] border border-sky-300">
            <Shield className="w-2.5 h-2.5" />
            Program Admin
          </span>
        );
      case 'COLLEGE_ADMIN':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
            <Building2 className="w-2.5 h-2.5" />
            College Admin
          </span>
        );
      case 'MENTOR':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-300">
            Mentor
          </span>
        );
      case 'AMBASSADOR':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            Ambassador
          </span>
        );
      case 'STUDENT':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300">
            Student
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
              Identity & Access Management
            </span>
            <span className="text-xs text-slate-500 font-mono">
              {totalUsers} registered accounts
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            User & Ambassador Directory
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Inspect ambassador credentials, manage RBAC role escalation, and monitor student participation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchUsers()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 shadow-xs transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            Refresh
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

      {/* Filters Toolbar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
          />
        </div>

        {/* Role & Status pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            {['ALL', 'AMBASSADOR', 'STUDENT', 'COLLEGE_ADMIN', 'SUPER_ADMIN'].map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRoleFilter(r);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  roleFilter === r
                    ? 'bg-[#0B3C5D] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {r.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-200 hidden sm:block" />

          {/* Status selector */}
          <div className="flex items-center gap-1">
            {['ALL', 'ACTIVE', 'SUSPENDED'].map((st) => (
              <button
                key={st}
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  statusFilter === st
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <p className="flex-1">{error}</p>
          <button onClick={fetchUsers} className="text-xs font-bold underline">
            Retry
          </button>
        </div>
      )}

      {/* Users High-Density Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 font-mono uppercase text-[11px] text-slate-500 font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">College & Dept</th>
                <th className="py-3 px-4">Points & Rank</th>
                <th className="py-3 px-4 text-center">Submissions</th>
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
                      <span>Loading user directory...</span>
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="w-8 h-8 text-slate-300" />
                      <span className="font-semibold text-slate-700">No users match your criteria</span>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* User profile */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center shrink-0 overflow-hidden text-xs">
                          {u.avatarUrl ? (
                            <img
                              src={u.avatarUrl}
                              alt={u.name || 'User'}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            (u.name || 'U')[0].toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">
                            {u.name || 'Unnamed User'}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono mt-0.5">
                            {u.email && <span className="truncate">{u.email}</span>}
                            {u.phone && <span className="text-slate-400">| {u.phone}</span>}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Role Pill */}
                    <td className="py-3.5 px-4">{getRoleBadge(u.role)}</td>

                    {/* College & Department */}
                    <td className="py-3.5 px-4 text-slate-600">
                      <div className="truncate max-w-[190px] font-medium text-slate-800">
                        {u.college?.name || 'Unassigned College'}
                      </div>
                      {u.department && (
                        <div className="text-[10px] text-slate-400 truncate">
                          {u.department.name}
                        </div>
                      )}
                    </td>

                    {/* Points & Rank */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-900">
                        <Coins className="w-3.5 h-3.5 text-[#F5B700]" />
                        <span>{u.totalPoints.toLocaleString()} pts</span>
                      </div>
                      {u.currentRank && (
                        <div className="text-[10px] font-mono text-[#0A5C8F]">
                          Rank #{u.currentRank}
                        </div>
                      )}
                    </td>

                    {/* Submissions count */}
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                        {u._count?.submissions || 0}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {u.isActive ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle className="w-3 h-3" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600">
                          <XCircle className="w-3 h-3" />
                          Suspended
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {u.role === 'STUDENT' && (
                          <button
                            onClick={() => handlePromoteUser(u, 'AMBASSADOR')}
                            disabled={promotingUserId === u.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors disabled:opacity-50"
                            title="Promote directly to Ambassador with AuditLog tracking"
                          >
                            {promotingUserId === u.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Sparkles className="w-3 h-3 text-blue-600" />
                            )}
                            <span>To Ambassador</span>
                          </button>
                        )}
                        {(u.role === 'STUDENT' || u.role === 'AMBASSADOR') && (
                          <button
                            onClick={() => handlePromoteUser(u, 'MENTOR')}
                            disabled={promotingUserId === u.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition-colors disabled:opacity-50"
                            title="Promote directly to Mentor with AuditLog tracking"
                          >
                            <GraduationCap className="w-3 h-3 text-purple-600" />
                            <span>To Mentor</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenRoleModal(u)}
                          className="px-2 py-1 rounded-md text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                          title="Manage Role & RBAC Permissions"
                        >
                          Role
                        </button>
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className={`p-1 rounded-md border transition-colors ${
                            u.isActive
                              ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                              : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={u.isActive ? 'Suspend User' : 'Activate User'}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                      </div>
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

      {/* Role Change Modal */}
      {isRoleModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Modify Platform Role
              </h3>
              <button
                onClick={() => setIsRoleModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="p-6 space-y-4">
              {mutationError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{mutationError}</span>
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="font-semibold text-slate-900">{selectedUser.name}</div>
                <div className="text-slate-500 font-mono text-[11px]">{selectedUser.email}</div>
                <div className="text-slate-600">
                  Current Role:{' '}
                  <span className="font-bold text-[#0B3C5D]">{selectedUser.role}</span>
                </div>
              </div>

              {/* Quick Role Presets */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2 font-mono">
                  Quick Promotion Presets
                </label>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setNewRole('AMBASSADOR')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      newRole === 'AMBASSADOR'
                        ? 'border-blue-500 bg-blue-50/80 ring-1 ring-blue-500 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs text-blue-900">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>Campus Ambassador</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                      Lead college initiatives and coordinate campus challenges.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewRole('MENTOR')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      newRole === 'MENTOR'
                        ? 'border-purple-500 bg-purple-50/80 ring-1 ring-purple-500 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs text-purple-900">
                      <GraduationCap className="w-3.5 h-3.5 text-purple-600" />
                      <span>Technical Mentor</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                      Evaluate student submissions and advise ambassadors.
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                  Or Select Any Platform Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] font-semibold text-slate-900"
                >
                  {ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role.replace('_', ' ')}
                    </option>
                  ))}
                </select>
                <div className="mt-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                    <Shield className="w-3.5 h-3.5 text-[#0B3C5D]" />
                    <span>Instant AuditLog Enforcement</span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Every role mutation is permanently tracked in the AuditLog with actor ID, timestamp, prior role, and network IP.
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRoleModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingMutation}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-xs disabled:opacity-50"
                >
                  {isSubmittingMutation && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isSubmittingMutation ? 'Updating...' : 'Apply Role Change'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
