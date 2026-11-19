'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCircle2,
  Clock,
  Sparkles,
  Award,
  FileCheck,
  Calendar,
  AlertCircle,
  ExternalLink,
  Check,
  Filter,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useStudentPortal } from '../layout';

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

export default function StudentNotificationsPage() {
  const { refreshNotifications } = useStudentPortal();

  const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [filterUnreadOnly, setFilterUnreadOnly] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isMarkingAll, setIsMarkingAll] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const fetchNotifications = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filterUnreadOnly) {
        params.set('unreadOnly', 'true');
      }
      params.set('limit', '50');

      const res = await fetch(`/api/notifications?${params.toString()}`);
      if (!res.ok) {
        throw new Error('Failed to retrieve notifications');
      }

      const data = await res.json();
      if (data.success && Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount ?? 0);
      } else {
        throw new Error(data.error || 'Failed to parse notifications');
      }
    } catch (err: any) {
      console.error('Error fetching notifications:', err);
      setError(err.message || 'Unable to load notifications.');
    } finally {
      setIsLoading(false);
    }
  }, [filterUnreadOnly]);

  React.useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Mark all notifications as read
  const handleMarkAllRead = async () => {
    try {
      setIsMarkingAll(true);
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      });

      if (res.ok) {
        setUnreadCount(0);
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        await refreshNotifications();
      }
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    } finally {
      setIsMarkingAll(false);
    }
  };

  // Mark single notification as read
  const handleMarkSingleRead = async (id: string) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationId: id }),
      });

      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
        await refreshNotifications();
      }
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'POINTS_AWARDED':
        return <Sparkles className="h-5 w-5 text-[#F5B700]" />;
      case 'BADGE_EARNED':
        return <Award className="h-5 w-5 text-amber-500" />;
      case 'SUBMISSION_UPDATE':
        return <FileCheck className="h-5 w-5 text-emerald-600" />;
      case 'EVENT_REMINDER':
        return <Calendar className="h-5 w-5 text-[#1A9BD7]" />;
      case 'CERTIFICATE_ISSUED':
        return <Award className="h-5 w-5 text-[#0B3C5D]" />;
      default:
        return <Bell className="h-5 w-5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
              Notifications Inbox
            </h1>
            {unreadCount > 0 && (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-[#B26A00] border border-amber-300">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Real-time updates regarding your submissions, points, milestone awards, and event reminders.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Check className="h-4 w-4" />}
            isLoading={isMarkingAll}
            loadingText="Marking..."
            onClick={handleMarkAllRead}
            className="self-start sm:self-auto"
          >
            Mark All as Read
          </Button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setFilterUnreadOnly(false)}
          className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
            !filterUnreadOnly
              ? 'bg-[#0B3C5D] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Notifications
        </button>
        <button
          type="button"
          onClick={() => setFilterUnreadOnly(true)}
          className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
            filterUnreadOnly
              ? 'bg-[#0B3C5D] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Unread Only {unreadCount > 0 && `(${unreadCount})`}
        </button>
      </div>

      {/* Notifications List */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <div className="w-8 h-8 border-4 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-medium">Loading notifications...</p>
        </div>
      ) : error ? (
        <div className="p-8 bg-red-50/60 rounded-2xl border border-red-200 text-center max-w-md mx-auto my-8">
          <AlertCircle className="h-8 w-8 text-[#B42318] mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-900">{error}</p>
          <Button size="sm" className="mt-4" onClick={() => fetchNotifications()}>
            Retry
          </Button>
        </div>
      ) : notifications.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <CheckCircle2 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-lg font-bold text-slate-800">
            {filterUnreadOnly ? 'No unread notifications' : 'Inbox is empty'}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {filterUnreadOnly
              ? 'You have read all pending notifications. Switch to "All Notifications" to view your history.'
              : 'You will receive notifications whenever tasks are reviewed, points are awarded, or certificates are issued.'}
          </p>
          {filterUnreadOnly && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => setFilterUnreadOnly(false)}
            >
              View All Notifications
            </Button>
          )}
        </Card>
      ) : (
        <Card className="divide-y divide-slate-100 bg-white overflow-hidden shadow-sm">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-5 flex items-start gap-4 transition-colors ${
                !notif.isRead
                  ? 'bg-[#E6F4FB]/30 hover:bg-[#E6F4FB]/50'
                  : 'hover:bg-slate-50/80'
              }`}
            >
              {/* Type Icon */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-xs shrink-0 mt-0.5">
                {getNotificationIcon(notif.type)}
              </div>

              {/* Notification Content */}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-[#0B3C5D]">
                      {notif.title}
                    </h3>
                    {!notif.isRead && (
                      <span className="h-2 w-2 rounded-full bg-[#1A9BD7] shrink-0" />
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {new Date(notif.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {notif.message}
                </p>

                {/* Optional Link and Mark Read actions */}
                <div className="flex items-center gap-4 pt-1">
                  {notif.link && (
                    <Link
                      href={notif.link}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A9BD7] hover:text-[#0A5C8F]"
                    >
                      View Details &rarr;
                    </Link>
                  )}

                  {!notif.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkSingleRead(notif.id)}
                      className="text-[11px] text-slate-400 hover:text-slate-700 font-medium transition-colors"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
