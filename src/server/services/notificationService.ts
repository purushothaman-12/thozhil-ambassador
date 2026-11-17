import { prisma } from '@/lib/prisma';
import { emailProvider } from '@/server/providers/emailProvider';
import { NotificationType, UserNotification } from '@prisma/client';

export interface CreateNotificationInput {
  userId: string;
  title: string;
  message: string;
  type?: NotificationType;
  link?: string | null;
}

export interface INotificationService {
  createNotification(
    userId: string,
    title: string,
    message: string,
    type?: NotificationType,
    link?: string | null
  ): Promise<UserNotification>;
  markAsRead(notificationId: string, userId: string): Promise<boolean>;
  markAllAsRead(userId: string): Promise<number>;
  getUnread(userId: string, limit?: number): Promise<UserNotification[]>;
  getUnreadCount(userId: string): Promise<number>;
  getUserNotifications(
    userId: string,
    options?: { limit?: number; offset?: number; unreadOnly?: boolean }
  ): Promise<{ notifications: UserNotification[]; total: number }>;
}

export class NotificationService implements INotificationService {
  /**
   * Creates a notification record for the user and triggers an email alert for high-priority types.
   */
  async createNotification(
    userId: string,
    title: string,
    message: string,
    type: NotificationType = NotificationType.SYSTEM,
    link?: string | null
  ): Promise<UserNotification> {
    const notification = await prisma.userNotification.create({
      data: {
        userId,
        title,
        message,
        type,
        link: link ?? null,
      },
    });

    // Check if this is a high-priority notification that warrants an email
    const highPriorityTypes: NotificationType[] = [
      NotificationType.CERTIFICATE_ISSUED,
      NotificationType.SUBMISSION_UPDATE,
      NotificationType.SYSTEM,
    ];

    if (highPriorityTypes.includes(type)) {
      try {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { email: true, name: true },
        });

        if (user?.email) {
          await emailProvider.sendEmail({
            to: user.email,
            subject: `[Thozhil Platform] ${title}`,
            text: `${message}\n\n${link ? `Link: ${link}` : ''}`,
            html: `
              <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
                <h2 style="color: #0B3C5D; margin-top: 0;">${title}</h2>
                <p style="color: #334155; line-height: 1.5;">${message}</p>
                ${
                  link
                    ? `<div style="margin-top: 24px;">
                        <a href="${link}" style="background-color: #1A9BD7; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; font-weight: 500;">
                          View Details
                        </a>
                      </div>`
                    : ''
                }
                <hr style="margin-top: 32px; border: none; border-top: 1px solid #e2e8f0;" />
                <p style="color: #94a3b8; font-size: 12px; margin-bottom: 0;">
                  This is an automated notification from the Thozhil Platform.
                </p>
              </div>
            `,
          });
        }
      } catch (err) {
        console.warn(`[notificationService] Failed to send email alert to user ${userId}:`, err);
      }
    }

    return notification;
  }

  async markAsRead(notificationId: string, userId: string): Promise<boolean> {
    const updated = await prisma.userNotification.updateMany({
      where: {
        id: notificationId,
        userId,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return updated.count > 0;
  }

  async markAllAsRead(userId: string): Promise<number> {
    const updated = await prisma.userNotification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });

    return updated.count;
  }

  async getUnread(userId: string, limit = 20): Promise<UserNotification[]> {
    return prisma.userNotification.findMany({
      where: {
        userId,
        isRead: false,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return prisma.userNotification.count({
      where: {
        userId,
        isRead: false,
      },
    });
  }

  async getUserNotifications(
    userId: string,
    options: { limit?: number; offset?: number; unreadOnly?: boolean } = {}
  ): Promise<{ notifications: UserNotification[]; total: number }> {
    const where = {
      userId,
      ...(options.unreadOnly ? { isRead: false } : {}),
    };

    const [notifications, total] = await Promise.all([
      prisma.userNotification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: options.limit ?? 20,
        skip: options.offset ?? 0,
      }),
      prisma.userNotification.count({ where }),
    ]);

    return { notifications, total };
  }
}

export const notificationService = new NotificationService();
