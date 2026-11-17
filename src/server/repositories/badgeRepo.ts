import { prisma } from '@/lib/prisma';
import { Badge, Prisma, UserBadge } from '@prisma/client';

export type UserBadgeWithBadge = Prisma.UserBadgeGetPayload<{
  include: {
    badge: true;
  };
}>;

export type BadgeRecord = Badge;
export type UserBadgeRecord = UserBadgeWithBadge;

export interface CreateBadgeData {
  name: string;
  slug: string;
  description: string;
  iconUrl: string;
  pointsRequirement?: number;
  criteria?: string | null;
}

export interface IBadgeRepository {
  listAllBadges(): Promise<Badge[]>;
  getUserBadges(userId: string): Promise<UserBadgeWithBadge[]>;
  awardBadgeToUser(userId: string, badgeId: string): Promise<UserBadgeWithBadge>;
  findById(id: string): Promise<Badge | null>;
  findBySlug(slug: string): Promise<Badge | null>;
  createBadge(data: CreateBadgeData): Promise<Badge>;
  updateBadge(id: string, data: Partial<CreateBadgeData>): Promise<Badge | null>;
  listAll(): Promise<Badge[]>;
  awardBadge(userId: string, badgeId: string): Promise<UserBadgeWithBadge>;
}

export class BadgeRepository implements IBadgeRepository {
  async listAllBadges(): Promise<Badge[]> {
    return prisma.badge.findMany({
      orderBy: { pointsRequirement: 'asc' },
    });
  }

  async getUserBadges(userId: string): Promise<UserBadgeWithBadge[]> {
    return prisma.userBadge.findMany({
      where: { userId },
      include: {
        badge: true,
      },
      orderBy: { awardedAt: 'desc' },
    });
  }

  async awardBadgeToUser(userId: string, badgeId: string): Promise<UserBadgeWithBadge> {
    return prisma.userBadge.upsert({
      where: {
        userId_badgeId: {
          userId,
          badgeId,
        },
      },
      update: {},
      create: {
        userId,
        badgeId,
      },
      include: {
        badge: true,
      },
    });
  }

  async findById(id: string): Promise<Badge | null> {
    return prisma.badge.findUnique({
      where: { id },
    });
  }

  async findBySlug(slug: string): Promise<Badge | null> {
    return prisma.badge.findUnique({
      where: { slug },
    });
  }

  async createBadge(data: CreateBadgeData): Promise<Badge> {
    return prisma.badge.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        iconUrl: data.iconUrl,
        pointsRequirement: data.pointsRequirement ?? 0,
        criteria: data.criteria ?? null,
      },
    });
  }

  async updateBadge(id: string, data: Partial<CreateBadgeData>): Promise<Badge | null> {
    try {
      return await prisma.badge.update({
        where: { id },
        data,
      });
    } catch {
      return null;
    }
  }

  // Aliases for compatibility
  async listAll(): Promise<Badge[]> {
    return this.listAllBadges();
  }

  async awardBadge(userId: string, badgeId: string): Promise<UserBadgeWithBadge> {
    return this.awardBadgeToUser(userId, badgeId);
  }
}

export const badgeRepo = new BadgeRepository();
