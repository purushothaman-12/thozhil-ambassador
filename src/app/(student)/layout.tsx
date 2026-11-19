'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  LayoutDashboard,
  CheckSquare,
  FileCheck,
  Calendar,
  Award,
  Medal,
  Bell,
  User,
  Settings,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
  Check,
  AlertCircle,
} from 'lucide-react';
import { ThozhilLogo } from '@/components/ui/ThozhilLogo';
import { AiAssistantWidget } from '@/components/ai/AiAssistantWidget';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export interface StudentUser {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  avatarUrl: string | null;
  totalPoints: number;
  isOnboarded?: boolean;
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

export interface StudentNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

interface StudentPortalContextType {
  user: StudentUser | null;
  points: number;
  unreadCount: number;
  refreshUser: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
}

export const StudentPortalContext = React.createContext<StudentPortalContextType>({
  user: null,
  points: 0,
  unreadCount: 0,
  refreshUser: async () => {},
  refreshNotifications: async () => {},
});

export const useStudentPortal = () => React.useContext(StudentPortalContext);

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/submissions', label: 'Submissions', icon: FileCheck },
  { href: '/my-events', label: 'Events', icon: Calendar },
  { href: '/certificates', label: 'Certificates', icon: Award },
  { href: '/badges', label: 'Badges', icon: Medal },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function StudentPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const [user, setUser] = React.useState<StudentUser | null>(null);
  const [points, setPoints] = React.useState<number>(0);
  const [unreadCount, setUnreadCount] = React.useState<number>(0);
  const [recentNotifications, setRecentNotifications] = React.useState<StudentNotification[]>([]);
  const [isNotifOpen, setIsNotifOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const notifRef = React.useRef<HTMLDivElement>(null);

  // Fetch current user details
  const refreshUser = React.useCallback(async () => {
    try {
      const res = await fetch('/api/me');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          setPoints(data.user.totalPoints ?? 0);
        }
      }
    } catch (err) {
      console.error('Error fetching student user:', err);
    }
  }, []);

  // Fetch notifications
  const refreshNotifications = React.useCallback(async () => {
    try {
      const res = await fetch('/api/notifications?limit=5');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setRecentNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount ?? 0);
        }
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  }, []);

  React.useEffect(() => {
    refreshUser();
    refreshNotifications();
  }, [refreshUser, refreshNotifications]);

  // Ensure newly logged-in users who have not onboarded are routed to onboarding
  React.useEffect(() => {
    if (user && user.isOnboarded === false && pathname !== '/onboarding') {
      router.replace('/onboarding');
    }
  }, [user, pathname, router]);

  // Close notifications popover on click outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    if (isNotifOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isNotifOpen]);

  // Handle Mark All Read
  const handleMarkAllRead = async () => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      });
      if (res.ok) {
        setUnreadCount(0);
        setRecentNotifications((prev) =>
          prev.map((n) => ({ ...n, isRead: true }))
        );
      }
    } catch (err) {
      console.error('Error marking all notifications read:', err);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
      router.push('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <StudentPortalContext.Provider
      value={{
        user,
        points,
        unreadCount,
        refreshUser,
        refreshNotifications,
      }}
    >
      <div className="min-h-screen bg-slate-50 flex flex-col antialiased selection:bg-[#E6F4FB] selection:text-[#0A5C8F]">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 h-16 transition-all">
          <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
            {/* Left section: mobile hamburger & desktop collapse toggle */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileOpen((prev) => !prev)}
                className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label="Toggle mobile menu"
              >
                {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>

              <button
                type="button"
                onClick={() => setIsSidebarCollapsed((prev) => !prev)}
                className="hidden lg:flex p-1.5 rounded-lg text-slate-500 hover:text-[#0B3C5D] hover:bg-slate-100 transition-colors"
                title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-label="Toggle sidebar collapse"
              >
                {isSidebarCollapsed ? (
                  <ChevronRight className="h-5 w-5" />
                ) : (
                  <ChevronLeft className="h-5 w-5" />
                )}
              </button>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block font-display text-lg font-bold text-[#0B3C5D] tracking-tight">
                  Ambassador Portal
                </span>
                {user?.college?.name && (
                  <span className="hidden md:inline-flex text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 truncate max-w-[200px]">
                    {user.college.code || user.college.name}
                  </span>
                )}
              </div>
            </div>

            {/* Right section: Points badge, notification bell, user card, logout */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Live Points Badge */}
              <Link
                href="/dashboard"
                className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-50 to-yellow-100/70 border border-[#F5B700]/40 text-slate-900 hover:border-[#F5B700] hover:shadow-sm transition-all"
                title="Your Earned Ambassador Points"
              >
                <div className="flex items-center justify-center w-5 h-5 rounded-full bg-[#F5B700] text-slate-950">
                  <Sparkles className="h-3 w-3 fill-current" />
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-xs font-bold text-[#0B3C5D] tracking-tight">
                    {points.toLocaleString()}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#B26A00]">
                    PTS
                  </span>
                </div>
              </Link>

              {/* Notification Bell with Popover */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setIsNotifOpen((prev) => !prev)}
                  className="relative p-2 rounded-xl text-slate-600 hover:text-[#0B3C5D] hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
                  aria-label="View notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#B42318] text-white text-[10px] font-bold ring-2 ring-white animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Popover */}
                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-xl border border-slate-200/90 py-3 z-50 animate-in fade-in-50 slide-in-from-top-2 duration-150">
                    <div className="px-4 pb-2 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-sm text-[#0B3C5D]">
                          Notifications
                        </span>
                        {unreadCount > 0 && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-[#B26A00]">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="text-xs text-[#1A9BD7] hover:text-[#0A5C8F] font-medium transition-colors"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {recentNotifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500">
                          No notifications yet. You are all caught up!
                        </div>
                      ) : (
                        recentNotifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-3.5 hover:bg-slate-50/80 transition-colors ${
                              !notif.isRead ? 'bg-[#E6F4FB]/30' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900 leading-snug">
                                {notif.title}
                              </p>
                              {!notif.isRead && (
                                <span className="h-2 w-2 rounded-full bg-[#1A9BD7] shrink-0 mt-0.5" />
                              )}
                            </div>
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                              {notif.message}
                            </p>
                            <span className="text-[10px] text-slate-400 mt-1.5 block">
                              {new Date(notif.createdAt).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="px-4 pt-2.5 border-t border-slate-100 text-center">
                      <Link
                        href="/notifications"
                        onClick={() => setIsNotifOpen(false)}
                        className="text-xs font-semibold text-[#0A5C8F] hover:text-[#0B3C5D] transition-colors"
                      >
                        View all notifications &rarr;
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* User Avatar / Name */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <Link
                  href="/profile"
                  className="flex items-center gap-2.5 p-1 rounded-lg hover:bg-slate-100 transition-colors"
                  title="View Profile"
                >
                  <div className="w-8 h-8 rounded-full bg-[#0B3C5D] text-white flex items-center justify-center font-bold text-xs ring-2 ring-[#1A9BD7]/30 overflow-hidden shrink-0">
                    {user?.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.avatarUrl}
                        alt={user.name || 'User'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (user?.name ? user.name[0].toUpperCase() : 'A')
                    )}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-semibold text-slate-900 truncate max-w-[120px]">
                      {user?.name || 'Ambassador'}
                    </span>
                    <span className="text-[10px] font-medium text-[#1A9BD7] tracking-wider uppercase">
                      {user?.role || 'AMBASSADOR'}
                    </span>
                  </div>
                </Link>

                {/* Logout Button */}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="p-2 rounded-xl text-slate-500 hover:text-[#B42318] hover:bg-red-50 transition-colors"
                  title="Sign out of student portal"
                  aria-label="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Layout Body: Sidebar + Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Desktop Sidebar */}
          <aside
            className={`hidden lg:flex flex-col border-r border-slate-200 bg-white transition-all duration-300 z-30 ${
              isSidebarCollapsed ? 'w-20' : 'w-64'
            }`}
          >
            {/* Sidebar Brand Header */}
            <div className="h-16 flex items-center px-5 border-b border-slate-100 overflow-hidden">
              <ThozhilLogo
                variant={isSidebarCollapsed ? 'mark' : 'full'}
                size={isSidebarCollapsed ? 'sm' : 'md'}
                withSubtitle={!isSidebarCollapsed}
                href="/dashboard"
              />
            </div>

            {/* Sidebar Navigation */}
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 group relative ${
                      isActive
                        ? 'bg-[#E6F4FB] text-[#0A5C8F] font-semibold shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                    title={isSidebarCollapsed ? item.label : undefined}
                  >
                    <Icon
                      className={`h-5 w-5 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                        isActive ? 'text-[#1A9BD7]' : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    {!isSidebarCollapsed && (
                      <span className="truncate flex-1">{item.label}</span>
                    )}

                    {/* Unread badge for notifications */}
                    {item.href === '/notifications' && unreadCount > 0 && (
                      <span
                        className={`text-[10px] font-bold rounded-full px-2 py-0.5 bg-[#B42318] text-white shrink-0 ${
                          isSidebarCollapsed ? 'absolute top-1 right-1 h-2 w-2 p-0' : ''
                        }`}
                      >
                        {!isSidebarCollapsed && (unreadCount > 9 ? '9+' : unreadCount)}
                      </span>
                    )}

                    {/* Active Indicator bar */}
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#1A9BD7]" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Sidebar Footer Card */}
            {!isSidebarCollapsed && (
              <div className="p-4 border-t border-slate-100 space-y-2">
                <Link
                  href="/"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-[#0B3C5D] hover:bg-slate-100 transition-colors"
                >
                  <Home className="w-4 h-4 text-[#1A9BD7]" />
                  <span>Public Home Page</span>
                </Link>

                <div className="p-3 rounded-xl bg-gradient-to-br from-[#E6F4FB] to-white border border-[#1A9BD7]/20 text-center">
                  <p className="text-xs font-semibold text-[#0B3C5D]">
                    Statewide Leaderboard
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Earn points & rise in rank
                  </p>
                  <Link
                    href="/dashboard"
                    className="inline-block mt-2 text-xs font-bold text-[#1A9BD7] hover:text-[#0A5C8F]"
                  >
                    View Status &rarr;
                  </Link>
                </div>
              </div>
            )}
          </aside>

          {/* Mobile Drawer (Overlay + Drawer) */}
          {isMobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div
                className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs transition-opacity"
                onClick={() => setIsMobileOpen(false)}
                aria-hidden="true"
              />
              <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
                <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
                  <ThozhilLogo size="sm" href="/dashboard" />
                  <button
                    type="button"
                    onClick={() => setIsMobileOpen(false)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileOpen(false)}
                        className={`flex items-center gap-3 px-3.5 py-3 rounded-xl font-medium text-sm transition-all ${
                          isActive
                            ? 'bg-[#E6F4FB] text-[#0A5C8F] font-semibold'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 shrink-0 ${
                            isActive ? 'text-[#1A9BD7]' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate flex-1">{item.label}</span>
                        {item.href === '/notifications' && unreadCount > 0 && (
                          <span className="text-[10px] font-bold rounded-full px-2 py-0.5 bg-[#B42318] text-white">
                            {unreadCount}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </nav>

                <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#0B3C5D] text-white flex items-center justify-center font-bold text-xs">
                      {user?.name ? user.name[0].toUpperCase() : 'A'}
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-semibold text-slate-900 truncate max-w-[120px]">
                        {user?.name || 'Ambassador'}
                      </span>
                      <span className="text-[10px] text-[#1A9BD7] font-bold">
                        {points} PTS
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-2 rounded-lg text-slate-400 hover:text-[#B42318] hover:bg-red-50"
                    title="Logout"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main App Content Container */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 pb-20 md:pb-6 bg-slate-50/60 focus:outline-none">
            <div className="max-w-7xl mx-auto space-y-6 pb-20 md:pb-6">
              {children}
            </div>
          </main>
        </div>

        {/* Mobile Bottom Navigation */}
        <MobileBottomNav mode="student" />

        {/* Floating AI Assistant Widget in Bottom-Right Corner */}
        <AiAssistantWidget />
      </div>
    </StudentPortalContext.Provider>
  );
}
