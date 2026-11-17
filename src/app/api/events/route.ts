import { NextRequest, NextResponse } from 'next/server';
import { eventService } from '@/server/services/eventService';
import { auditService } from '@/server/services/auditService';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';
import { createEventSchema } from '@/lib/validators';
import { EventStatus, EventType } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type') as EventType | null;
    const status = searchParams.get('status') as EventStatus | null;
    const collegeId = searchParams.get('collegeId') || undefined;
    const search = searchParams.get('search') || undefined;
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : 20;
    const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!, 10) : 0;
    const upcomingOnly = searchParams.get('upcomingOnly') !== 'false';

    const result = await eventService.getEvents({
      type: type || undefined,
      status: status || undefined,
      collegeId,
      search,
      limit,
      offset,
      upcomingOnly,
    });

    return NextResponse.json({
      success: true,
      events: result.events,
      total: result.total,
    });
  } catch (error: any) {
    console.error('[API /api/events GET] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    // Must have EVENTS_MANAGE or EVENTS_MANAGE_COLLEGE
    try {
      assertPermission(user.role, Permissions.EVENTS_MANAGE);
    } catch {
      assertPermission(user.role, Permissions.EVENTS_MANAGE_COLLEGE);
    }

    const body = await req.json();
    const validatedData = createEventSchema.parse(body);

    // If college admin, scope to their college
    let targetCollegeId = validatedData.collegeId;
    if (user.role === 'COLLEGE_ADMIN') {
      targetCollegeId = user.collegeId;
    }

    const event = await eventService.createEvent({
      ...validatedData,
      collegeId: targetCollegeId,
    });

    const ipAddress = req.headers.get('x-forwarded-for') || req.ip || null;
    const userAgent = req.headers.get('user-agent') || null;

    await auditService.logAction(
      user.id,
      'EVENT_CREATED',
      'Event',
      event.id,
      null,
      { title: event.title, startDate: event.startDate, collegeId: event.collegeId },
      ipAddress,
      userAgent
    );

    return NextResponse.json({ success: true, event }, { status: 201 });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    if (error.name === 'ZodError') {
      return NextResponse.json({ success: false, error: 'Validation failed', details: error.errors }, { status: 400 });
    }
    console.error('[API /api/events POST] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create event' },
      { status: 500 }
    );
  }
}
