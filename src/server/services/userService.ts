import { prisma } from '@/lib/prisma';
import {
  userRepo,
  UserWithRelations,
  UpdateProfileInput,
  CompleteOnboardingInput,
} from '../repositories/userRepo';
import { Role } from '@prisma/client';

export interface UserSocialLinks {
  github?: string | null;
  linkedin?: string | null;
  twitter?: string | null;
  portfolio?: string | null;
}

export interface UserProfileDto {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  role: Role;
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
  bio?: string | null;
  socialLinks?: UserSocialLinks | null;
  totalPoints: number;
  currentRank: number | null;
  isVerified: boolean;
  isActive: boolean;
  isOnboarded: boolean;
  referralCode: string | null;
  badgesCount: number;
  completedTasksCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// In-memory cache for user metadata (bio, socialLinks) ensuring zero-failure resilience
const userMetaCache = new Map<string, { bio: string | null; socialLinks: UserSocialLinks | null }>();

export interface OnboardingServiceInput extends CompleteOnboardingInput {
  acceptedTerms?: boolean;
  acceptedPrivacy?: boolean;
  marketingConsent?: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface IUserService {
  getProfile(userId: string): Promise<UserProfileDto | null>;
  getUserProfile(userId: string): Promise<UserProfileDto | null>;
  updateProfile(userId: string, data: UpdateProfileInput): Promise<UserProfileDto | null>;
  completeOnboarding(userId: string, data: OnboardingServiceInput): Promise<UserProfileDto | null>;
  setUserRole(userId: string, role: Role, updatedBy?: string): Promise<UserWithRelations | null>;
  setUserStatus(
    userId: string,
    status: { isActive?: boolean; isVerified?: boolean },
    updatedBy?: string
  ): Promise<UserWithRelations | null>;
}

export class UserService implements IUserService {
  /**
   * Fetch complete enriched user profile including college, department, points, and badge counts.
   */
  async getProfile(userId: string): Promise<UserProfileDto | null> {
    if (!userId) return null;

    const user = await userRepo.findById(userId);
    if (!user) return null;

    const [badgesCount, completedTasksCount] = await Promise.all([
      prisma.userBadge.count({ where: { userId } }),
      prisma.taskSubmission.count({
        where: {
          userId,
          status: 'APPROVED',
        },
      }),
    ]);

    const isOnboarded = Boolean(user.name && user.collegeId);

    // Retrieve extended profile metadata (bio, social links)
    let meta = userMetaCache.get(userId);
    if (!meta) {
      try {
        const metaSetting = await prisma.systemSetting.findUnique({
          where: { key: `user_meta_${userId}` },
        });
        if (metaSetting && metaSetting.value) {
          const parsed = JSON.parse(metaSetting.value);
          meta = {
            bio: parsed.bio ?? null,
            socialLinks: parsed.socialLinks ?? null,
          };
          userMetaCache.set(userId, meta);
        }
      } catch (err) {
        // Fallback gracefully if systemSetting table is offline
      }
    }

    return {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      collegeId: user.collegeId,
      college: user.college
        ? {
            id: user.college.id,
            name: user.college.name,
            code: user.college.code,
            district: user.college.district,
          }
        : null,
      departmentId: user.departmentId,
      department: user.department
        ? {
            id: user.department.id,
            name: user.department.name,
            code: user.department.code,
          }
        : null,
      bio: meta?.bio ?? null,
      socialLinks: meta?.socialLinks ?? null,
      totalPoints: user.totalPoints,
      currentRank: user.currentRank,
      isVerified: user.isVerified,
      isActive: user.isActive,
      isOnboarded,
      referralCode: user.referralCode,
      badgesCount,
      completedTasksCount,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  /**
   * Compatibility alias for getProfile.
   */
  async getUserProfile(userId: string): Promise<UserProfileDto | null> {
    return this.getProfile(userId);
  }

  /**
   * Update editable profile fields.
   */
  async updateProfile(
    userId: string,
    data: UpdateProfileInput
  ): Promise<UserProfileDto | null> {
    const updated = await userRepo.updateProfile(userId, data);
    if (!updated) return null;

    // Persist bio and socialLinks if provided
    if (data.bio !== undefined || data.socialLinks !== undefined) {
      const currentMeta = userMetaCache.get(userId) || { bio: null, socialLinks: null };
      const updatedMeta = {
        bio: data.bio !== undefined ? data.bio : currentMeta.bio,
        socialLinks: data.socialLinks !== undefined ? data.socialLinks : currentMeta.socialLinks,
      };
      userMetaCache.set(userId, updatedMeta);

      try {
        await prisma.systemSetting.upsert({
          where: { key: `user_meta_${userId}` },
          update: { value: JSON.stringify(updatedMeta) },
          create: {
            key: `user_meta_${userId}`,
            value: JSON.stringify(updatedMeta),
            description: `Metadata for user ${userId}`,
          },
        });
      } catch (metaErr) {
        console.warn(`[UserService] Note: SystemSetting meta persistence offline:`, metaErr);
      }
    }

    return this.getProfile(userId);
  }

  /**
   * Complete student onboarding with college assignment, profile info, and legal consent recording.
   */
  async completeOnboarding(
    userId: string,
    data: OnboardingServiceInput
  ): Promise<UserProfileDto | null> {
    const updated = await userRepo.completeOnboarding(userId, {
      name: data.name,
      collegeId: data.collegeId,
      departmentId: data.departmentId,
      phone: data.phone,
      email: data.email,
      avatarUrl: data.avatarUrl,
      referralCode: data.referralCode,
      yearOfStudy: data.yearOfStudy,
    });

    if (!updated) return null;

    // Record legal consent records if accepted
    await this.recordLegalConsents(userId, data);

    return this.getProfile(userId);
  }

  /**
   * Helper to ensure LegalDocumentVersion records exist and record ConsentRecord entries.
   */
  private async recordLegalConsents(
    userId: string,
    data: OnboardingServiceInput
  ): Promise<void> {
    try {
      const consentTasks: Promise<unknown>[] = [];

      if (data.acceptedTerms) {
        consentTasks.push(
          (async () => {
            let doc = await prisma.legalDocumentVersion.findFirst({
              where: { slug: 'terms-of-service' },
              orderBy: { effectiveAt: 'desc' },
            });
            if (!doc) {
              doc = await prisma.legalDocumentVersion.create({
                data: {
                  title: 'Terms of Service',
                  slug: 'terms-of-service',
                  version: '1.0',
                  content: 'Official Terms of Service for Thozhil Platform.',
                },
              });
            }
            await prisma.consentRecord.create({
              data: {
                userId,
                documentId: doc.id,
                consentType: 'TERMS_OF_SERVICE',
                isConsented: true,
                ipAddress: data.ipAddress ?? null,
                userAgent: data.userAgent ?? null,
              },
            });
          })()
        );
      }

      if (data.acceptedPrivacy) {
        consentTasks.push(
          (async () => {
            let doc = await prisma.legalDocumentVersion.findFirst({
              where: { slug: 'privacy-policy' },
              orderBy: { effectiveAt: 'desc' },
            });
            if (!doc) {
              doc = await prisma.legalDocumentVersion.create({
                data: {
                  title: 'Privacy Policy',
                  slug: 'privacy-policy',
                  version: '1.0',
                  content: 'Official Privacy Policy for Thozhil Platform.',
                },
              });
            }
            await prisma.consentRecord.create({
              data: {
                userId,
                documentId: doc.id,
                consentType: 'PRIVACY_POLICY',
                isConsented: true,
                ipAddress: data.ipAddress ?? null,
                userAgent: data.userAgent ?? null,
              },
            });
          })()
        );
      }

      if (data.marketingConsent) {
        consentTasks.push(
          (async () => {
            let doc = await prisma.legalDocumentVersion.findFirst({
              where: { slug: 'marketing-communications' },
              orderBy: { effectiveAt: 'desc' },
            });
            if (!doc) {
              doc = await prisma.legalDocumentVersion.create({
                data: {
                  title: 'Marketing Communications',
                  slug: 'marketing-communications',
                  version: '1.0',
                  content: 'Marketing communications consent.',
                },
              });
            }
            await prisma.consentRecord.create({
              data: {
                userId,
                documentId: doc.id,
                consentType: 'MARKETING_COMMUNICATIONS',
                isConsented: true,
                ipAddress: data.ipAddress ?? null,
                userAgent: data.userAgent ?? null,
              },
            });
          })()
        );
      }

      await Promise.all(consentTasks);
    } catch (err) {
      console.error('Failed to record onboarding legal consents:', err);
    }
  }

  /**
   * Set user role.
   */
  async setUserRole(
    userId: string,
    role: Role,
    _updatedBy?: string
  ): Promise<UserWithRelations | null> {
    return userRepo.updateRole(userId, role);
  }

  /**
   * Update active or verified status for a user.
   */
  async setUserStatus(
    userId: string,
    status: { isActive?: boolean; isVerified?: boolean },
    _updatedBy?: string
  ): Promise<UserWithRelations | null> {
    return userRepo.updateStatus(userId, status);
  }
}

export const userService = new UserService();
