'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Home,
  CheckSquare,
  ListTodo,
  Flag,
  Users,
  Award,
  BarChart3,
  ShieldCheck,
  Scale,
  Menu,
  X,
  LogOut,
  ExternalLink,
  Search,
  Building2,
  ChevronRight,
  Shield,
  Sparkles,
} from 'lucide-react';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { AiAssistantWidget } from '@/components/ai/AiAssistantWidget';

interface CurrentUser {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  avatarUrl: string | null;
  college?: { id: string; name: string; code: string | null } | null;
}

const NAV_ITEMS = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Submissions Queue', href: '/admin/submissions', icon: CheckSquare },
  { label: 'Task Manager', href: '/admin/tasks', icon: ListTodo },
  { label: 'Campaigns', href: '/admin/campaigns', icon: Flag },
  { label: 'User Directory', href: '/admin/users', icon: Users },
  { label: 'Certificates', href: '/admin/certificates', icon: Award },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Audit Logs', href: '/admin/audit-logs', icon: ShieldCheck },
  { label: 'Legal & Consent', href: '/admin/legal', icon: Scale },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    // Fetch user profile from /api/me
    fetch('/api/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user) {
          setCurrentUser(data.user);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch user session:', err);
      });
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      window.location.href = '/login';
    }
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'bg-amber-400/20 text-amber-300 border-amber-400/30';
      case 'PROGRAM_ADMIN':
        return 'bg-sky-400/20 text-sky-200 border-sky-400/30';
      case 'COLLEGE_ADMIN':
        return 'bg-emerald-400/20 text-emerald-300 border-emerald-400/30';
      case 'MENTOR':
        return 'bg-purple-400/20 text-purple-200 border-purple-400/30';
      default:
        return 'bg-slate-700 text-slate-300 border-slate-600';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-900 font-sans antialiased">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 h-screen w-72 bg-[#0B3C5D] text-slate-100 flex flex-col shadow-2xl transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand & Platform Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#1A9BD7] to-[#0A5C8F] p-0.5 shadow-md flex items-center justify-center text-white font-display font-black text-xl tracking-wider">
              TZ
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xl font-bold tracking-tight text-white group-hover:text-amber-300 transition-colors">
                  THOZHIL
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest bg-amber-400/25 text-amber-300 px-1.5 py-0.5 rounded border border-amber-400/30">
                  Gov
                </span>
              </div>
              <p className="text-xs text-sky-200/70 font-medium">Ambassador Command Center</p>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Identity & Role Pill Card */}
        <div className="px-5 py-4 bg-white/5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/15 text-white border border-white/20 flex items-center justify-center font-bold text-sm shadow-inner overflow-hidden">
              {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name || 'User'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{(currentUser?.name || 'Admin')[0].toUpperCase()}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {currentUser?.name || 'Platform Administrator'}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full border uppercase ${getRoleBadgeStyle(
                    currentUser?.role || 'SUPER_ADMIN'
                  )}`}
                >
                  <Shield className="w-2.5 h-2.5" />
                  {(currentUser?.role || 'SUPER_ADMIN').replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {currentUser?.college && (
            <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center gap-1.5 text-xs text-sky-200/80">
              <Building2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span className="truncate">{currentUser.college.name}</span>
            </div>
          )}
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-sky-300/60 font-mono">
            Navigation
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-[#1A9BD7] text-white shadow-md shadow-sky-900/40 font-semibold'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-white' : 'text-sky-300/80 group-hover:text-white'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-white/70" />}
              </Link>
            );
          })}
        </nav>

        {/* Console Foot Actions */}
        <div className="p-4 border-t border-white/10 space-y-2 bg-black/10">
          <Link
            href="/"
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/10 border border-transparent transition-all group"
          >
            <span className="flex items-center gap-2">
              <Home className="w-3.5 h-3.5 text-sky-400" />
              Visit Public Home
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            href="/dashboard"
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-white/10 text-sky-100 hover:bg-white/15 hover:text-white border border-white/15 transition-all shadow-sm group"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Switch to Student View
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-sky-300 group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-rose-300 hover:text-rose-100 hover:bg-rose-500/20 border border-transparent hover:border-rose-400/30 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* Main Administrative Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Executive Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 shadow-xs px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
              aria-label="Open mobile menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Quick Command & Search Bar */}
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    router.push(`/admin/users?search=${encodeURIComponent(searchQuery.trim())}`);
                  }
                }}
                placeholder="Search ambassadors, colleges, tasks, or audit actions... (Enter to query)"
                className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]/50 focus:border-[#1A9BD7] text-slate-800 placeholder-slate-400 transition-all shadow-inner"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {currentUser?.college && (
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
                <Building2 className="w-3.5 h-3.5 text-[#0B3C5D]" />
                <span className="truncate max-w-[180px]">{currentUser.college.name}</span>
              </div>
            )}

            <div className="hidden sm:flex items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                Live Console
              </span>
            </div>

            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
            >
              <span>Student View</span>
              <ExternalLink className="w-3 h-3 text-slate-500" />
            </Link>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-8 pb-20 md:pb-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav mode="admin" />

      {/* AI Assistant Widget */}
      <AiAssistantWidget />
    </div>
  );
}
