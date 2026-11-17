import { prisma } from '@/lib/prisma';
import { Event, EventRegistration, EventType, EventStatus, Prisma } from '@prisma/client';

export type EventRecord = Event & {
  college?: { id: string; name: string; code: string | null } | null;
  _count?: { registrations: number };
};

export interface CreateEventInput {
  title: string;
  slug?: string;
  description: string;
  type?: EventType;
  status?: EventStatus;
  bannerUrl?: string | null;
  location?: string | null;
  meetingLink?: string | null;
  isVirtual?: boolean;
  startDate: Date;
  endDate: Date;
  maxSeats?: number | null;
  collegeId?: string | null;
}

export interface UpdateEventInput {
  title?: string;
  slug?: string;
  description?: string;
  type?: EventType;
  status?: EventStatus;
  bannerUrl?: string | null;
  location?: string | null;
  meetingLink?: string | null;
  isVirtual?: boolean;
  startDate?: Date;
  endDate?: Date;
  maxSeats?: number | null;
  collegeId?: string | null;
}

export interface EventFilterOptions {
  type?: EventType;
  status?: EventStatus;
  collegeId?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface IEventRepository {
  listUpcomingEvents(limit?: number, collegeId?: string): Promise<EventRecord[]>;
  findById(id: string): Promise<EventRecord | null>;
  findBySlug(slug: string): Promise<EventRecord | null>;
  registerUser(eventId: string, userId: string): Promise<EventRegistration>;
  checkRegistration(eventId: string, userId: string): Promise<EventRegistration | null>;
  getUserRegistrations(userId: string): Promise<Array<EventRegistration & { event: Event }>>;
  create(data: CreateEventInput): Promise<Event>;
  update(id: string, data: UpdateEventInput): Promise<Event>;
  delete(id: string): Promise<Event>;
  list(filter?: EventFilterOptions): Promise<{ events: EventRecord[]; total: number }>;
}

export class EventRepository implements IEventRepository {
  async listUpcomingEvents(limit = 20, collegeId?: string): Promise<EventRecord[]> {
    return prisma.event.findMany({
      where: {
        status: { in: [EventStatus.UPCOMING, EventStatus.ONGOING] },
        ...(collegeId
          ? {
              OR: [{ collegeId }, { collegeId: null }],
            }
          : {}),
      },
      orderBy: { startDate: 'asc' },
      take: limit,
      include: {
        college: {
          select: { id: true, name: true, code: true },
        },
        _count: {
          select: { registrations: true },
        },
      },
    });
  }

  async findById(id: string): Promise<EventRecord | null> {
    return prisma.event.findUnique({
      where: { id },
      include: {
        college: {
          select: { id: true, name: true, code: true },
        },
        _count: {
          select: { registrations: true },
        },
      },
    });
  }

  async findBySlug(slug: string): Promise<EventRecord | null> {
    return prisma.event.findUnique({
      where: { slug },
      include: {
        college: {
          select: { id: true, name: true, code: true },
        },
        _count: {
          select: { registrations: true },
        },
      },
    });
  }

  async registerUser(eventId: string, userId: string): Promise<EventRegistration> {
    return prisma.eventRegistration.create({
      data: {
        eventId,
        userId,
      },
    });
  }

  async checkRegistration(eventId: string, userId: string): Promise<EventRegistration | null> {
    return prisma.eventRegistration.findUnique({
      where: {
        eventId_userId: {
          eventId,
          userId,
        },
      },
    });
  }

  async getUserRegistrations(userId: string): Promise<Array<EventRegistration & { event: Event }>> {
    return prisma.eventRegistration.findMany({
      where: { userId },
      include: {
        event: true,
      },
      orderBy: { registeredAt: 'desc' },
    });
  }

  async create(data: CreateEventInput): Promise<Event> {
    const slug =
      data.slug ||
      data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
        '-' +
        Math.random().toString(36).substring(2, 6);

    return prisma.event.create({
      data: {
        title: data.title,
        slug,
        description: data.description,
        type: data.type ?? EventType.WORKSHOP,
        status: data.status ?? EventStatus.UPCOMING,
        bannerUrl: data.bannerUrl,
        location: data.location,
        meetingLink: data.meetingLink,
        isVirtual: data.isVirtual ?? true,
        startDate: data.startDate,
        endDate: data.endDate,
        maxSeats: data.maxSeats,
        collegeId: data.collegeId,
      },
    });
  }

  async update(id: string, data: UpdateEventInput): Promise<Event> {
    return prisma.event.update({
      where: { id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.slug !== undefined ? { slug: data.slug } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.type !== undefined ? { type: data.type } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
        ...(data.bannerUrl !== undefined ? { bannerUrl: data.bannerUrl } : {}),
        ...(data.location !== undefined ? { location: data.location } : {}),
        ...(data.meetingLink !== undefined ? { meetingLink: data.meetingLink } : {}),
        ...(data.isVirtual !== undefined ? { isVirtual: data.isVirtual } : {}),
        ...(data.startDate !== undefined ? { startDate: data.startDate } : {}),
        ...(data.endDate !== undefined ? { endDate: data.endDate } : {}),
        ...(data.maxSeats !== undefined ? { maxSeats: data.maxSeats } : {}),
        ...(data.collegeId !== undefined ? { collegeId: data.collegeId } : {}),
      },
    });
  }

  async delete(id: string): Promise<Event> {
    return prisma.event.delete({
      where: { id },
    });
  }

  async list(filter: EventFilterOptions = {}): Promise<{ events: EventRecord[]; total: number }> {
    const where: Prisma.EventWhereInput = {
      ...(filter.type ? { type: filter.type } : {}),
      ...(filter.status ? { status: filter.status } : {}),
      ...(filter.collegeId ? { collegeId: filter.collegeId } : {}),
      ...(filter.search
        ? {
            OR: [
              { title: { contains: filter.search, mode: 'insensitive' } },
              { description: { contains: filter.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        orderBy: { startDate: 'asc' },
        take: filter.limit ?? 20,
        skip: filter.offset ?? 0,
        include: {
          college: {
            select: { id: true, name: true, code: true },
          },
          _count: {
            select: { registrations: true },
          },
        },
      }),
      prisma.event.count({ where }),
    ]);

    return { events, total };
  }
}

export const eventRepo = new EventRepository();
