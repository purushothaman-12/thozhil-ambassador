import { eventRepo, EventRecord, CreateEventInput, UpdateEventInput } from '../repositories/eventRepo';
import { notificationService } from './notificationService';
import { Event, EventRegistration, EventStatus, EventType, NotificationType } from '@prisma/client';

export interface EventFilterCriteria {
  type?: EventType;
  status?: EventStatus;
  collegeId?: string;
  upcomingOnly?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface IEventService {
  getEvents(filters?: EventFilterCriteria): Promise<{ events: EventRecord[]; total: number }>;
  getUpcomingEvents(limit?: number, collegeId?: string): Promise<EventRecord[]>;
  getEventById(id: string): Promise<EventRecord | null>;
  getEventBySlug(slug: string): Promise<EventRecord | null>;
  registerForEvent(userId: string, eventId: string): Promise<EventRegistration>;
  getUserRegisteredEvents(userId: string): Promise<Array<EventRegistration & { event: Event }>>;
  createEvent(data: CreateEventInput): Promise<Event>;
  updateEvent(id: string, data: UpdateEventInput): Promise<Event>;
  deleteEvent(id: string): Promise<Event>;
}

export class EventService implements IEventService {
  async getEvents(filters: EventFilterCriteria = {}): Promise<{ events: EventRecord[]; total: number }> {
    if (filters.upcomingOnly) {
      const events = await eventRepo.listUpcomingEvents(filters.limit, filters.collegeId);
      return { events, total: events.length };
    }

    return eventRepo.list({
      type: filters.type,
      status: filters.status,
      collegeId: filters.collegeId,
      search: filters.search,
      limit: filters.limit,
      offset: filters.offset,
    });
  }

  async getUpcomingEvents(limit = 20, collegeId?: string): Promise<EventRecord[]> {
    return eventRepo.listUpcomingEvents(limit, collegeId);
  }

  async getEventById(id: string): Promise<EventRecord | null> {
    return eventRepo.findById(id);
  }

  async getEventBySlug(slug: string): Promise<EventRecord | null> {
    return eventRepo.findBySlug(slug);
  }

  async registerForEvent(userId: string, eventId: string): Promise<EventRegistration> {
    const event = await eventRepo.findById(eventId);
    if (!event) {
      throw new Error('Event not found');
    }

    if (event.status === EventStatus.CANCELLED) {
      throw new Error('Cannot register for a cancelled event');
    }

    if (event.maxSeats && (event._count?.registrations ?? 0) >= event.maxSeats) {
      throw new Error('Event registration is full');
    }

    const existingRegistration = await eventRepo.checkRegistration(eventId, userId);
    if (existingRegistration) {
      throw new Error('Already registered for this event');
    }

    const registration = await eventRepo.registerUser(eventId, userId);

    // Send confirmation notification
    try {
      await notificationService.createNotification(
        userId,
        'Event Registration Confirmed',
        `You have successfully registered for "${event.title}". Date: ${event.startDate.toLocaleDateString()}.`,
        NotificationType.EVENT_REMINDER,
        `/events`
      );
    } catch (err) {
      console.warn(`[eventService] Failed to dispatch registration notification:`, err);
    }

    return registration;
  }

  async getUserRegisteredEvents(userId: string): Promise<Array<EventRegistration & { event: Event }>> {
    return eventRepo.getUserRegistrations(userId);
  }

  async createEvent(data: CreateEventInput): Promise<Event> {
    return eventRepo.create(data);
  }

  async updateEvent(id: string, data: UpdateEventInput): Promise<Event> {
    return eventRepo.update(id, data);
  }

  async deleteEvent(id: string): Promise<Event> {
    return eventRepo.delete(id);
  }
}

export const eventService = new EventService();
