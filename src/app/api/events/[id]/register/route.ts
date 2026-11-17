import { NextRequest, NextResponse } from 'next/server';
import { eventService } from '@/server/services/eventService';
import { getSessionUser } from '@/lib/authSession';
import { assertPermission, Permissions, UnauthorizedError, ForbiddenError } from '@/lib/permissions';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    assertPermission(user.role, Permissions.EVENTS_REGISTER);

    const eventId = params.id;
    if (!eventId) {
      return NextResponse.json({ success: false, error: 'Event ID is required' }, { status: 400 });
    }

    const registration = await eventService.registerForEvent(user.id, eventId);

    return NextResponse.json({
      success: true,
      message: 'Successfully registered for event',
      registration,
    });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 401 });
    }
    if (error instanceof ForbiddenError) {
      return NextResponse.json({ success: false, error: error.message }, { status: 403 });
    }
    console.error(`[API /api/events/${params.id}/register POST] Error:`, error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to register for event' },
      { status: 400 }
    );
  }
}
