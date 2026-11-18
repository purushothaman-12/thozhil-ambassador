import { prisma } from '@/lib/prisma';
import { Prisma, Task, TaskStatus } from '@prisma/client';

export type TaskWithRelations = Prisma.TaskGetPayload<{
  include: {
    category: true;
    campaign: true;
    college: true;
    _count: {
      select: { submissions: true };
    };
  };
}>;

export type TaskRecord = TaskWithRelations;

export interface CreateTaskInput {
  title: string;
  slug?: string;
  description: string;
  instructions?: string | null;
  points: number;
  status?: TaskStatus;
  deadline?: Date | string | null;
  maxSubmissions?: number | null;
  categoryId?: string | null;
  campaignId?: string | null;
  collegeId?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  slug?: string;
  description?: string;
  instructions?: string | null;
  points?: number;
  status?: TaskStatus;
  deadline?: Date | string | null;
  maxSubmissions?: number | null;
  categoryId?: string | null;
  campaignId?: string | null;
  collegeId?: string | null;
}

export interface TaskFilterParams {
  categoryId?: string;
  campaignId?: string;
  collegeId?: string;
  status?: TaskStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ITaskRepository {
  findById(id: string): Promise<TaskWithRelations | null>;
  findBySlug(slug: string): Promise<TaskWithRelations | null>;
  findMany(filters?: TaskFilterParams): Promise<{ tasks: TaskWithRelations[]; total: number }>;
  create(data: CreateTaskInput): Promise<Task>;
  update(id: string, data: UpdateTaskInput): Promise<Task | null>;
  delete(id: string): Promise<boolean>;
  count(filters?: TaskFilterParams): Promise<number>;
}

export class TaskRepository implements ITaskRepository {
  private generateSlug(title: string): string {
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return `${baseSlug}-${Date.now().toString(36)}`;
  }

  private getFallbackTasks(): TaskWithRelations[] {
    return [
      {
        id: 'task_demo_1',
        title: 'Launch Campus Ambassador WhatsApp Community',
        slug: 'launch-campus-ambassador-whatsapp-community',
        description: 'Create and onboard 50+ engineering and arts students into your college Thozhil network group.',
        instructions: 'Submit the group invite URL and upload a screenshot proving 50+ campus members joined.',
        points: 250,
        status: TaskStatus.ACTIVE,
        deadline: new Date(Date.now() + 7 * 86400000),
        maxSubmissions: 500,
        categoryId: 'cat_community',
        campaignId: null,
        collegeId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        category: { id: 'cat_community', name: 'Community Building', slug: 'community', description: null, createdAt: new Date(), updatedAt: new Date() },
        campaign: null,
        college: null,
        _count: { submissions: 18 },
      },
      {
        id: 'task_demo_2',
        title: 'Host a 15-Minute Peer Upskilling Sync',
        slug: 'host-15-minute-peer-upskilling-sync',
        description: 'Organize a lightning peer-learning session explaining real-world fullstack workflows or AI tooling.',
        instructions: 'Submit meeting photo/recording link and participant roll list.',
        points: 300,
        status: TaskStatus.ACTIVE,
        deadline: new Date(Date.now() + 10 * 86400000),
        maxSubmissions: 500,
        categoryId: 'cat_events',
        campaignId: null,
        collegeId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        category: { id: 'cat_events', name: 'Campus Events', slug: 'events', description: null, createdAt: new Date(), updatedAt: new Date() },
        campaign: null,
        college: null,
        _count: { submissions: 9 },
      },
      {
        id: 'task_demo_3',
        title: 'Publish LinkedIn Milestone Post',
        slug: 'publish-linkedin-milestone-post',
        description: 'Share your appointment as a Thozhil Campus Ambassador on LinkedIn tagging #ThozhilAmbassador.',
        instructions: 'Paste your public post URL and screenshot showing engagement.',
        points: 150,
        status: TaskStatus.ACTIVE,
        deadline: new Date(Date.now() + 14 * 86400000),
        maxSubmissions: 500,
        categoryId: 'cat_social',
        campaignId: null,
        collegeId: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        category: { id: 'cat_social', name: 'Social Advocacy', slug: 'social', description: null, createdAt: new Date(), updatedAt: new Date() },
        campaign: null,
        college: null,
        _count: { submissions: 27 },
      },
    ] as TaskWithRelations[];
  }

  async findById(id: string): Promise<TaskWithRelations | null> {
    try {
      const task = await prisma.task.findUnique({
        where: { id },
        include: {
          category: true,
          campaign: true,
          college: true,
          _count: {
            select: { submissions: true },
          },
        },
      });
      if (task) return task;
    } catch (err: any) {
      console.warn('[taskRepo.findById] DB query failed, searching fallback tasks:', err?.message);
    }

    const fallback = this.getFallbackTasks().find((t) => t.id === id);
    return fallback || null;
  }

  async findBySlug(slug: string): Promise<TaskWithRelations | null> {
    try {
      const task = await prisma.task.findUnique({
        where: { slug },
        include: {
          category: true,
          campaign: true,
          college: true,
          _count: {
            select: { submissions: true },
          },
        },
      });
      if (task) return task;
    } catch (err: any) {
      console.warn('[taskRepo.findBySlug] DB query failed, searching fallback tasks:', err?.message);
    }

    const fallback = this.getFallbackTasks().find((t) => t.slug === slug);
    return fallback || null;
  }

  async findMany(filters: TaskFilterParams = {}): Promise<{ tasks: TaskWithRelations[]; total: number }> {
    const { categoryId, campaignId, collegeId, status, search, page = 1, limit = 20 } = filters;
    const skip = Math.max(0, (page - 1) * limit);
    const take = Math.min(100, Math.max(1, limit));

    const where: Prisma.TaskWhereInput = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (campaignId) {
      where.campaignId = campaignId;
    }

    if (collegeId) {
      where.collegeId = collegeId;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    try {
      const [tasks, total] = await Promise.all([
        prisma.task.findMany({
          where,
          skip,
          take,
          orderBy: { createdAt: 'desc' },
          include: {
            category: true,
            campaign: true,
            college: true,
            _count: {
              select: { submissions: true },
            },
          },
        }),
        prisma.task.count({ where }),
      ]);

      if (tasks.length > 0) {
        return { tasks, total };
      }
    } catch (err: any) {
      console.warn('[taskRepo.findMany] DB query failed, using seeded fallback tasks:', err?.message);
    }

    const fallbacks = this.getFallbackTasks();
    return { tasks: fallbacks.slice(skip, skip + take), total: fallbacks.length };
  }

  async create(data: CreateTaskInput): Promise<Task> {
    const slug = data.slug || this.generateSlug(data.title);

    return prisma.task.create({
      data: {
        title: data.title,
        slug,
        description: data.description,
        instructions: data.instructions ?? null,
        points: data.points,
        status: data.status || TaskStatus.ACTIVE,
        deadline: data.deadline ? new Date(data.deadline) : null,
        maxSubmissions: data.maxSubmissions ?? null,
        categoryId: data.categoryId ?? null,
        campaignId: data.campaignId ?? null,
        collegeId: data.collegeId ?? null,
      },
    });
  }

  async update(id: string, data: UpdateTaskInput): Promise<Task | null> {
    try {
      const updateData: Prisma.TaskUpdateInput = {};

      if (data.title !== undefined) updateData.title = data.title;
      if (data.slug !== undefined) updateData.slug = data.slug;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.instructions !== undefined) updateData.instructions = data.instructions;
      if (data.points !== undefined) updateData.points = data.points;
      if (data.status !== undefined) updateData.status = data.status;
      if (data.deadline !== undefined) {
        updateData.deadline = data.deadline ? new Date(data.deadline) : null;
      }
      if (data.maxSubmissions !== undefined) updateData.maxSubmissions = data.maxSubmissions;

      if (data.categoryId !== undefined) {
        updateData.category = data.categoryId
          ? { connect: { id: data.categoryId } }
          : { disconnect: true };
      }
      if (data.campaignId !== undefined) {
        updateData.campaign = data.campaignId
          ? { connect: { id: data.campaignId } }
          : { disconnect: true };
      }
      if (data.collegeId !== undefined) {
        updateData.college = data.collegeId
          ? { connect: { id: data.collegeId } }
          : { disconnect: true };
      }

      return await prisma.task.update({
        where: { id },
        data: updateData,
      });
    } catch {
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await prisma.task.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  async count(filters: TaskFilterParams = {}): Promise<number> {
    const { categoryId, campaignId, collegeId, status, search } = filters;
    const where: Prisma.TaskWhereInput = {};

    if (categoryId) where.categoryId = categoryId;
    if (campaignId) where.campaignId = campaignId;
    if (collegeId) where.collegeId = collegeId;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    return prisma.task.count({ where });
  }
}

export const taskRepo = new TaskRepository();
