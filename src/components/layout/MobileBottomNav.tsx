'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CheckSquare,
  FileCheck,
  Calendar,
  User,
  ListTodo,
  Users,
  BarChart3,
  LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MobileBottomNavProps {
  mode: 'student' | 'admin';
  className?: string;
}

interface NavItemConfig {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const STUDENT_NAV: NavItemConfig[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/submissions', label: 'Submissions', icon: FileCheck },
  { href: '/my-events', label: 'Events', icon: Calendar },
  { href: '/profile', label: 'Profile', icon: User },
];

const ADMIN_NAV: NavItemConfig[] = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/submissions', label: 'Submissions', icon: CheckSquare },
  { href: '/admin/tasks', label: 'Tasks', icon: ListTodo },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

export function MobileBottomNav({ mode, className }: MobileBottomNavProps) {
  const pathname = usePathname();
  const items = mode === 'student' ? STUDENT_NAV : ADMIN_NAV;

  return (
    <nav
      aria-label={`${mode === 'student' ? 'Student' : 'Admin'} Mobile Navigation`}
      className={cn(
        'md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgba(0,0,0,0.06)]',
        className
      )}
    >
      <div className="flex items-center justify-around h-16 px-1 max-w-md mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex-1 flex flex-col items-center justify-center min-h-[48px] min-w-[44px] py-1 px-1 rounded-xl transition-all duration-150 active:scale-95 touch-manipulation select-none',
                isActive
                  ? 'text-[#0A5C8F] font-semibold'
                  : 'text-slate-500 hover:text-slate-900 active:text-slate-900'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <div className="relative flex items-center justify-center">
                <Icon
                  className={cn(
                    'w-5 h-5 transition-transform duration-150',
                    isActive ? 'text-[#1A9BD7] scale-110' : 'text-slate-500'
                  )}
                />
                {isActive && (
                  <span className="absolute -bottom-1.5 w-1 h-1 rounded-full bg-[#1A9BD7]" />
                )}
              </div>
              <span
                className={cn(
                  'text-[10px] tracking-tight leading-tight mt-1 truncate max-w-[64px]',
                  isActive ? 'font-bold text-[#0A5C8F]' : 'font-medium text-slate-500'
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
