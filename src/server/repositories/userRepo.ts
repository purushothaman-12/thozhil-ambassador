import { prisma } from '@/lib/prisma';
import { Role, User, College, Department } from '@prisma/client';

export type UserRecord = User;

export type UserWithRelations = User & {
  college?: College | null;
  department?: Department | null;
};

export interface CreateUserInput {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  role?: Role;
  collegeId?: string | null;
  departmentId?: string | null;
  avatarUrl?: string | null;
  referralCode?: string | null;
  referredById?: string | null;
  isVerified?: boolean;
  isActive?: boolean;
}

export interface UpdateProfileInput {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  collegeId?: string | null;
  departmentId?: string | null;
  bio?: string | null;
  socialLinks?: {
    github?: string | null;
    linkedin?: string | null;
    twitter?: string | null;
    portfolio?: string | null;
  } | null;
}

export interface CompleteOnboardingInput {
  name: string;
  collegeId: string;
  departmentId?: string | null;
  phone?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  referralCode?: string | null;
  yearOfStudy?: number;
}

export interface ListUsersFilter {
  collegeId?: string;
  departmentId?: string;
  role?: Role;
  search?: string;
  isActive?: boolean;
  isVerified?: boolean;
  page?: number;
  limit?: number;
  skip?: number;
  take?: number;
}

export interface ListUsersResult {
  users: UserWithRelations[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IUserRepository {
  findById(id: string): Promise<UserWithRelations | null>;
  findByIdentifier(identifier: string): Promise<UserWithRelations | null>;
  findByEmail(email: string): Promise<UserWithRelations | null>;
  findByPhone(phone: string): Promise<UserWithRelations | null>;
  createWithOtp(identifier: string, role?: Role): Promise<UserWithRelations>;
  create(data: CreateUserInput): Promise<UserWithRelations>;
  update(id: string, data: Partial<CreateUserInput>): Promise<UserWithRelations | null>;
  updateProfile(userId: string, data: UpdateProfileInput): Promise<UserWithRelations | null>;
  completeOnboarding(userId: string, data: CompleteOnboardingInput): Promise<UserWithRelations | null>;
  updateRole(userId: string, role: Role): Promise<UserWithRelations | null>;
  updateStatus(userId: string, status: { isActive?: boolean; isVerified?: boolean }): Promise<UserWithRelations | null>;
  listUsers(filter?: ListUsersFilter): Promise<ListUsersResult>;
  list(filter?: { collegeId?: string; role?: string; limit?: number; offset?: number }): Promise<UserWithRelations[]>;
  delete(id: string): Promise<boolean>;
}

export class UserRepository implements IUserRepository {
  /**
   * Find a user by their unique primary key ID.
   */
  async findById(id: string): Promise<UserWithRelations | null> {
    if (!id) return null;
    return prisma.user.findUnique({
      where: { id },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * Find a user by email or phone number identifier.
   */
  async findByIdentifier(identifier: string): Promise<UserWithRelations | null> {
    if (!identifier) return null;
    const normalized = identifier.trim().toLowerCase();
    const isEmail = normalized.includes('@');

    if (isEmail) {
      return prisma.user.findUnique({
        where: { email: normalized },
        include: {
          college: true,
          department: true,
        },
      });
    }

    // Phone lookup: also check without non-numeric characters if needed
    const cleanedPhone = identifier.trim();
    return prisma.user.findFirst({
      where: {
        OR: [
          { phone: cleanedPhone },
          { email: normalized },
        ],
      },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * Find a user by email.
   */
  async findByEmail(email: string): Promise<UserWithRelations | null> {
    if (!email) return null;
    return prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * Find a user by phone.
   */
  async findByPhone(phone: string): Promise<UserWithRelations | null> {
    if (!phone) return null;
    return prisma.user.findUnique({
      where: { phone: phone.trim() },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * Create or fetch a user associated with a verified OTP identifier.
   */
  async createWithOtp(identifier: string, role: Role = 'STUDENT'): Promise<UserWithRelations> {
    const normalized = identifier.trim().toLowerCase();
    const isEmail = normalized.includes('@');
    const isSuperAdmin =
      normalized === 'admin@thozhil.org' ||
      normalized === 'superadmin@thozhil.org' ||
      normalized === 'purushothaman120309@gmail.com' ||
      normalized.startsWith('admin@');
    const resolvedRole = isSuperAdmin ? Role.SUPER_ADMIN : role;

    const existing = await this.findByIdentifier(normalized);
    if (existing) {
      if (!existing.isVerified || (isSuperAdmin && existing.role !== Role.SUPER_ADMIN)) {
        return prisma.user.update({
          where: { id: existing.id },
          data: {
            isVerified: true,
            ...(isSuperAdmin ? { role: Role.SUPER_ADMIN } : {}),
          },
          include: {
            college: true,
            department: true,
          },
        });
      }
      return existing;
    }

    return prisma.user.create({
      data: {
        email: isEmail ? normalized.toLowerCase() : null,
        phone: isEmail ? null : normalized,
        role: resolvedRole,
        isVerified: true,
        isActive: true,
      },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * General user creation.
   */
  async create(data: CreateUserInput): Promise<UserWithRelations> {
    return prisma.user.create({
      data: {
        name: data.name ?? null,
        email: data.email ? data.email.trim().toLowerCase() : null,
        phone: data.phone ? data.phone.trim() : null,
        role: data.role ?? 'STUDENT',
        collegeId: data.collegeId ?? null,
        departmentId: data.departmentId ?? null,
        avatarUrl: data.avatarUrl ?? null,
        referralCode: data.referralCode ?? null,
        referredById: data.referredById ?? null,
        isVerified: data.isVerified ?? false,
        isActive: data.isActive ?? true,
      },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * General user update by ID.
   */
  async update(id: string, data: Partial<CreateUserInput>): Promise<UserWithRelations | null> {
    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) return null;

    return prisma.user.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.email !== undefined && { email: data.email ? data.email.trim().toLowerCase() : null }),
        ...(data.phone !== undefined && { phone: data.phone ? data.phone.trim() : null }),
        ...(data.role !== undefined && { role: data.role }),
        ...(data.collegeId !== undefined && { collegeId: data.collegeId }),
        ...(data.departmentId !== undefined && { departmentId: data.departmentId }),
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
        ...(data.referralCode !== undefined && { referralCode: data.referralCode }),
        ...(data.referredById !== undefined && { referredById: data.referredById }),
        ...(data.isVerified !== undefined && { isVerified: data.isVerified }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * Update profile fields for a user.
   */
  async updateProfile(userId: string, data: UpdateProfileInput): Promise<UserWithRelations | null> {
    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) return null;

    return prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
        ...(data.collegeId !== undefined && { collegeId: data.collegeId }),
        ...(data.departmentId !== undefined && { departmentId: data.departmentId }),
        ...(data.phone !== undefined && { phone: data.phone ? data.phone.trim() : null }),
        ...(data.email !== undefined && { email: data.email ? data.email.trim().toLowerCase() : null }),
      },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * Complete user onboarding with profile info and referral attribution.
   */
  async completeOnboarding(
    userId: string,
    data: CompleteOnboardingInput
  ): Promise<UserWithRelations | null> {
    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) return null;

    // Check referral attribution if referralCode was submitted
    let referredById: string | null = null;
    if (data.referralCode) {
      const referrer = await prisma.user.findUnique({
        where: { referralCode: data.referralCode.trim() },
        select: { id: true },
      });
      if (referrer && referrer.id !== userId) {
        referredById = referrer.id;
      }
    }

    return prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name.trim(),
        collegeId: data.collegeId,
        departmentId: data.departmentId ?? null,
        isVerified: true,
        ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl }),
        ...(data.phone && { phone: data.phone.trim() }),
        ...(data.email && { email: data.email.trim().toLowerCase() }),
        ...(referredById && !existing.referredById && { referredById }),
      },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * Update a user's role.
   */
  async updateRole(userId: string, role: Role): Promise<UserWithRelations | null> {
    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) return null;

    return prisma.user.update({
      where: { id: userId },
      data: { role },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * Update a user's active/verified status flags.
   */
  async updateStatus(
    userId: string,
    status: { isActive?: boolean; isVerified?: boolean }
  ): Promise<UserWithRelations | null> {
    const existing = await prisma.user.findUnique({ where: { id: userId } });
    if (!existing) return null;

    return prisma.user.update({
      where: { id: userId },
      data: {
        ...(status.isActive !== undefined && { isActive: status.isActive }),
        ...(status.isVerified !== undefined && { isVerified: status.isVerified }),
      },
      include: {
        college: true,
        department: true,
      },
    });
  }

  /**
   * List users with comprehensive filters and pagination.
   */
  async listUsers(filter?: ListUsersFilter): Promise<ListUsersResult> {
    const page = Math.max(1, filter?.page ?? 1);
    const limit = Math.min(100, Math.max(1, filter?.limit ?? 20));
    const skip = filter?.skip ?? (page - 1) * limit;
    const take = filter?.take ?? limit;

    const where: any = {};

    if (filter?.collegeId) {
      where.collegeId = filter.collegeId;
    }
    if (filter?.departmentId) {
      where.departmentId = filter.departmentId;
    }
    if (filter?.role) {
      where.role = filter.role;
    }
    if (filter?.isActive !== undefined) {
      where.isActive = filter.isActive;
    }
    if (filter?.isVerified !== undefined) {
      where.isVerified = filter.isVerified;
    }
    if (filter?.search) {
      const q = filter.search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          college: true,
          department: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    const totalPages = Math.ceil(total / take) || 1;

    return {
      users,
      total,
      page,
      limit: take,
      totalPages,
    };
  }

  /**
   * Legacy list method for backward compatibility.
   */
  async list(filter?: {
    collegeId?: string;
    role?: string;
    limit?: number;
    offset?: number;
  }): Promise<UserWithRelations[]> {
    const result = await this.listUsers({
      collegeId: filter?.collegeId,
      role: filter?.role as Role | undefined,
      skip: filter?.offset,
      take: filter?.limit,
    });
    return result.users;
  }

  /**
   * Delete a user by ID.
   */
  async delete(id: string): Promise<boolean> {
    try {
      await prisma.user.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }
}

export const userRepo = new UserRepository();
