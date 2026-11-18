import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/server/services/notificationService';
import { getSessionUser } from '@/lib/authSession';
import { UnauthorizedError } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const unreadOnly = searchParams.get('unreadOnly') === 'true';
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : 20;
    const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!, 10) : 0;

    let notifications: any[] = [];
    let total = 0;
    let unreadCount = 0;

    try {
      const [result, count] = await Promise.all([
        notificationService.getUserNotifications(user.id, { unreadOnly, limit, offset }),
        notificationService.getUnreadCount(user.id),
      ]);
      notifications = result.notifications;
      total = result.total;
      unreadCount = count;
    } catch (dbErr: any) {
      console.warn('[API /api/notifications GET] DB query failed, returning fallback notifications:', dbErr?.message);
      notifications = [
        {
          id: 'notif_welcome',
          userId: user.id,
          title: 'Welcome to Thozhil Ambassador Platform!',
          message: 'Your account is active. Complete tasks, submit proof, and level up your leadership score.',
          type: 'SYSTEM',
          isRead: false,
          actionUrl: '/tasks',
          createdAt: new Date(),
        },
      ];
      total = 1;
      unreadCount = 1;
    }

    return NextResponse.json({
      success: true,
      notifications,
      total,
      unreadCount,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    console.error('[API /api/notifications GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { notificationId, markAll } = body;

    if (markAll) {
      const updatedCount = await notificationService.markAllAsRead(user.id);
      return NextResponse.json({
        success: true,
        message: `Marked ${updatedCount} notification(s) as read`,
        count: updatedCount,
      });
    }

    if (!notificationId) {
      return NextResponse.json(
        { success: false, error: 'notificationId or markAll is required' },
        { status: 400 }
      );
    }

    const success = await notificationService.markAsRead(notificationId, user.id);

    return NextResponse.json({
      success,
      message: success ? 'Notification marked as read' : 'Notification not found or already read',
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    console.error('[API /api/notifications PATCH] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update notifications' },
      { status: 500 }
    );
  }
}
