import {
  CreateSubmissionWithEvidenceInput,
  SubmissionWithDetails,
  submissionRepo,
} from '../repositories/submissionRepo';
import {
  CreateTaskInput,
  TaskFilterParams,
  TaskWithRelations,
  taskRepo,
} from '../repositories/taskRepo';
import { Task, TaskStatus } from '@prisma/client';

export interface SubmitTaskDto {
  notes?: string | null;
  evidence: Array<{
    type?: 'LINK' | 'FILE' | 'IMAGE' | 'TEXT' | 'GITHUB_REPO';
    url: string;
    description?: string | null;
    fileKey?: string | null;
    fileSize?: number | null;
    mimeType?: string | null;
  }>;
}

export interface ITaskService {
  getTasks(filters?: TaskFilterParams): Promise<{
    tasks: TaskWithRelations[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;
  getTaskById(id: string): Promise<TaskWithRelations | null>;
  submitTask(
    userId: string,
    taskId: string,
    data: SubmitTaskDto
  ): Promise<SubmissionWithDetails>;
  createTask(data: CreateTaskInput): Promise<Task>;
  getAvailableTasks(userId?: string): Promise<TaskWithRelations[]>;
  getTaskDetails(taskId: string): Promise<TaskWithRelations | null>;
}

export class TaskService implements ITaskService {
  async getTasks(filters: TaskFilterParams = {}): Promise<{
    tasks: TaskWithRelations[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(100, Math.max(1, filters.limit || 20));

    // Default to ACTIVE tasks for student queries unless explicitly overridden
    const effectiveFilters: TaskFilterParams = {
      ...filters,
      status: filters.status || TaskStatus.ACTIVE,
      page,
      limit,
    };

    const { tasks, total } = await taskRepo.findMany(effectiveFilters);
    const totalPages = Math.ceil(total / limit);

    return {
      tasks,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async getTaskById(id: string): Promise<TaskWithRelations | null> {
    return taskRepo.findById(id);
  }

  async submitTask(
    userId: string,
    taskId: string,
    data: SubmitTaskDto
  ): Promise<SubmissionWithDetails> {
    const task = await taskRepo.findById(taskId);

    if (!task) {
      throw new Error('Task not found');
    }

    if (task.status !== TaskStatus.ACTIVE) {
      throw new Error(`Cannot submit to a task with status: ${task.status}`);
    }

    if (task.deadline && new Date() > new Date(task.deadline)) {
      throw new Error('Task deadline has passed');
    }

    if (task.maxSubmissions && task._count.submissions >= task.maxSubmissions) {
      throw new Error('Task has reached its maximum submissions limit');
    }

    // Check existing submissions for this user & task
    const existingSubmission = await submissionRepo.findByUserAndTask(userId, taskId);
    if (existingSubmission) {
      if (existingSubmission.status === 'PENDING') {
        throw new Error('You already have a pending submission for this task');
      }
      if (existingSubmission.status === 'APPROVED') {
        throw new Error('You have already completed and received approval for this task');
      }
    }

    if (!data.evidence || data.evidence.length === 0) {
      throw new Error('At least one evidence item is required to submit this task');
    }

    return submissionRepo.createSubmissionWithEvidence({
      taskId,
      userId,
      notes: data.notes ?? null,
      evidence: data.evidence.map((item) => ({
        type: item.type as any,
        url: item.url,
        description: item.description ?? null,
        fileKey: item.fileKey ?? null,
        fileSize: item.fileSize ?? null,
        mimeType: item.mimeType ?? null,
      })),
    });
  }

  async createTask(data: CreateTaskInput): Promise<Task> {
    return taskRepo.create(data);
  }

  async getAvailableTasks(userId?: string): Promise<TaskWithRelations[]> {
    const res = await this.getTasks({ status: TaskStatus.ACTIVE, limit: 50 });
    return res.tasks;
  }

  async getTaskDetails(taskId: string): Promise<TaskWithRelations | null> {
    return this.getTaskById(taskId);
  }
}

export const taskService = new TaskService();
