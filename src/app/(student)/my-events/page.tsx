'use client';

import * as React from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  Users,
  CheckCircle2,
  Sparkles,
  Search,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useStudentPortal } from '../layout';

interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  type: 'WORKSHOP' | 'WEBINAR' | 'HACKATHON' | 'BOOTCAMP' | 'MEETUP' | 'OTHER' | string;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED' | string;
  startDate: string;
  endDate: string;
  isVirtual: boolean;
  location?: string | null;
  meetingLink?: string | null;
  maxSeats?: number | null;
  speakerName?: string | null;
  speakerRole?: string | null;
  _count?: {
    registrations: number;
  };
}

const EVENT_TYPE_TABS = [
  { id: 'ALL', label: 'All Sessions' },
  { id: 'WEBINAR', label: 'Webinars' },
  { id: 'WORKSHOP', label: 'Workshops' },
  { id: 'HACKATHON', label: 'Hackathons' },
  { id: 'BOOTCAMP', label: 'Bootcamps' },
];

export default function StudentEventsPage() {
  const { refreshUser } = useStudentPortal();

  const [events, setEvents] = React.useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Filters
  const [selectedType, setSelectedType] = React.useState('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');

  // Registration state: tracks which event is loading or registered
  const [registeringId, setRegisteringId] = React.useState<string | null>(null);
  const [registeredIds, setRegisteredIds] = React.useState<Record<string, boolean>>({});
  const [feedbackMessages, setFeedbackMessages] = React.useState<Record<string, { type: 'success' | 'error'; text: string }>>({});

  const fetchEvents = React.useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch('/api/events?upcomingOnly=false&limit=50');
      if (!res.ok) {
        throw new Error('Failed to retrieve upcoming events');
      }

      const data = await res.json();
      if (data.success && Array.isArray(data.events)) {
        setEvents(data.events);
      } else {
        throw new Error(data.error || 'Failed to parse events');
      }
    } catch (err: any) {
      console.error('Error fetching events:', err);
      setError(err.message || 'Unable to load events.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  // One-click Register Handler
  const handleRegister = async (eventId: string) => {
    try {
      setRegisteringId(eventId);
      setFeedbackMessages((prev) => {
        const next = { ...prev };
        delete next[eventId];
        return next;
      });

      const res = await fetch(`/api/events/${eventId}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setRegisteredIds((prev) => ({ ...prev, [eventId]: true }));
        setFeedbackMessages((prev) => ({
          ...prev,
          [eventId]: { type: 'success', text: 'You are registered for this event!' },
        }));
      } else {
        // If already registered
        if (data.error && data.error.toLowerCase().includes('already')) {
          setRegisteredIds((prev) => ({ ...prev, [eventId]: true }));
          setFeedbackMessages((prev) => ({
            ...prev,
            [eventId]: { type: 'success', text: 'Already registered!' },
          }));
        } else {
          setFeedbackMessages((prev) => ({
            ...prev,
            [eventId]: { type: 'error', text: data.error || 'Registration failed' },
          }));
        }
      }
    } catch (err: any) {
      console.error('Registration error:', err);
      setFeedbackMessages((prev) => ({
        ...prev,
        [eventId]: { type: 'error', text: 'Network error. Please try again.' },
      }));
    } finally {
      setRegisteringId(null);
    }
  };

  const filteredEvents = React.useMemo(() => {
    return events.filter((ev) => {
      const matchType = selectedType === 'ALL' || ev.type === selectedType;
      const matchSearch =
        !searchQuery.trim() ||
        ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ev.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (ev.location && ev.location.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchType && matchSearch;
    });
  }, [events, selectedType, searchQuery]);

  return (
    <div className="space-y-6 animate-in fade-in-50 duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
              Ambassador Masterclasses & Events
            </h1>
            <Badge variant="accent" size="sm">
              Exclusive Sessions
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Join statewide leadership conclaves, technical workshops, and hackathons to expand your network.
          </p>
        </div>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Type Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {EVENT_TYPE_TABS.map((tab) => {
            const isSelected = selectedType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedType(tab.id)}
                className={`text-xs font-semibold px-3.5 py-2 rounded-xl whitespace-nowrap transition-all select-none ${
                  isSelected
                    ? 'bg-[#0B3C5D] text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative min-w-[260px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search sessions or speakers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
          />
        </div>
      </div>

      {/* Events Grid */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-500">
          <div className="w-8 h-8 border-4 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-medium">Loading upcoming events...</p>
        </div>
      ) : error ? (
        <div className="p-8 bg-red-50/60 rounded-2xl border border-red-200 text-center max-w-md mx-auto my-8">
          <AlertCircle className="h-8 w-8 text-[#B42318] mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-900">{error}</p>
          <Button size="sm" className="mt-4" onClick={() => fetchEvents()}>
            Try Again
          </Button>
        </div>
      ) : filteredEvents.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-display text-lg font-bold text-slate-800">
            No events scheduled
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? `No sessions matched "${searchQuery}".`
              : 'There are currently no sessions scheduled in this category. Check back soon!'}
          </p>
          {(searchQuery || selectedType !== 'ALL') && (
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSearchQuery('');
                setSelectedType('ALL');
              }}
            >
              Clear Filters
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const isRegistered = Boolean(registeredIds[event.id]);
            const isRegistering = registeringId === event.id;
            const feedback = feedbackMessages[event.id];

            const startDate = new Date(event.startDate);
            const endDate = new Date(event.endDate);
            const isSingleDay = startDate.toDateString() === endDate.toDateString();

            const registrationsCount = event._count?.registrations ?? 0;
            const maxSeats = event.maxSeats ?? 500;
            const seatsRemaining = Math.max(0, maxSeats - registrationsCount);
            const percentFilled = Math.min(100, Math.round((registrationsCount / maxSeats) * 100));

            return (
              <Card
                key={event.id}
                hoverEffect
                className="flex flex-col justify-between p-5 bg-white border border-slate-200/90 shadow-sm"
              >
                <div className="space-y-4">
                  {/* Event Type and Virtual/Campus badges */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0B3C5D] text-white">
                      {event.type}
                    </span>

                    {event.isVirtual ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0A5C8F] bg-[#E6F4FB] px-2 py-0.5 rounded-full">
                        <Video className="h-3 w-3" /> Virtual
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <MapPin className="h-3 w-3" /> In-Person
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B3C5D] leading-snug line-clamp-2">
                      {event.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                      {event.description}
                    </p>
                  </div>

                  {/* Date & Time and Location Info */}
                  <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#1A9BD7] shrink-0" />
                      <span className="font-medium">
                        {startDate.toLocaleDateString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span>
                        {startDate.toLocaleTimeString(undefined, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        -{' '}
                        {endDate.toLocaleTimeString(undefined, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {event.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Capacity indicator */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        Capacity
                      </span>
                      <span>
                        {seatsRemaining > 0
                          ? `${seatsRemaining} seats left`
                          : 'Fully Booked'}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          percentFilled > 85 ? 'bg-amber-500' : 'bg-[#1A9BD7]'
                        }`}
                        style={{ width: `${percentFilled}%` }}
                      />
                    </div>
                  </div>

                  {/* Feedback Message */}
                  {feedback && (
                    <div
                      className={`p-2.5 rounded-lg text-xs flex items-center gap-1.5 animate-in fade-in-50 duration-150 ${
                        feedback.type === 'success'
                          ? 'bg-emerald-50 text-[#1B7F4B] border border-emerald-200'
                          : 'bg-red-50 text-[#B42318] border border-red-200'
                      }`}
                    >
                      {feedback.type === 'success' ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 shrink-0" />
                      )}
                      <span>{feedback.text}</span>
                    </div>
                  )}
                </div>

                {/* Footer Action */}
                <div className="pt-4 mt-4 border-t border-slate-100">
                  {isRegistered ? (
                    <div className="flex items-center justify-between gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled
                        className="w-full bg-emerald-600 hover:bg-emerald-600 text-white cursor-default"
                        leftIcon={<CheckCircle2 className="h-4 w-4" />}
                      >
                        ✓ Registered
                      </Button>
                      {event.isVirtual && event.meetingLink && (
                        <a
                          href={event.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0"
                        >
                          <Button size="sm" variant="outline" title="Join Meeting">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                    </div>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full font-bold shadow-xs"
                      isLoading={isRegistering}
                      loadingText="Registering..."
                      onClick={() => handleRegister(event.id)}
                    >
                      One-Click Register
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
