'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Search,
  Filter,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Video,
  Building,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RevealText } from '@/components/ui/RevealText';

interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  type: string;
  status: string;
  bannerUrl?: string | null;
  location?: string | null;
  meetingLink?: string | null;
  isVirtual: boolean;
  startDate: string;
  endDate: string;
  maxSeats?: number | null;
  college?: { name: string } | null;
  _count?: { registrations: number };
}

export default function EventsPage() {
  const [events, setEvents] = React.useState<EventItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedType, setSelectedType] = React.useState<string>('ALL');

  React.useEffect(() => {
    async function loadEvents() {
      try {
        setLoading(true);
        const url = new URL('/api/events', window.location.origin);
        url.searchParams.set('upcomingOnly', 'true');
        url.searchParams.set('limit', '50');
        if (selectedType !== 'ALL') {
          url.searchParams.set('type', selectedType);
        }
        if (searchQuery.trim()) {
          url.searchParams.set('search', searchQuery.trim());
        }

        const res = await fetch(url.toString());
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.events)) {
            setEvents(data.events);
          }
        }
      } catch (err) {
        console.error('Failed to load events:', err);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      loadEvents();
    }, 200);

    return () => clearTimeout(timer);
  }, [selectedType, searchQuery]);

  const eventTypes = [
    { label: 'All Sessions', value: 'ALL' },
    { label: 'Workshops', value: 'WORKSHOP' },
    { label: 'Webinars & Masterclasses', value: 'WEBINAR' },
    { label: 'Hackathons', value: 'HACKATHON' },
    { label: 'Bootcamps', value: 'BOOTCAMP' },
    { label: 'Campus Meetups', value: 'MEETUP' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO HEADER */}
      <section className="bg-gradient-to-b from-[#E6F4FB]/60 via-white to-white py-16 md:py-20 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="primary" size="md" className="mb-4">
            Masterclasses & Assemblies
          </Badge>
          <RevealText
            text="Upcoming Ambassador Events & Workshops"
            as="h1"
            className="font-display text-4xl sm:text-5xl font-bold text-[#0B3C5D] max-w-3xl mx-auto tracking-tight leading-tight"
          />
          <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Participate in high-impact masterclasses led by technology leaders, orientation sessions,
            and regional hackathons designed to elevate your skills and build your network.
          </p>
        </div>
      </section>

      {/* 2. FILTER & SEARCH TOOLBAR */}
      <section className="py-6 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search workshops, speakers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] focus:border-[#1A9BD7]"
              />
            </div>

            {/* Type Filters */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {eventTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setSelectedType(type.value)}
                  className={`text-xs px-3.5 py-1.5 rounded-full font-medium transition-all ${
                    selectedType === type.value
                      ? 'bg-[#0B3C5D] text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. EVENT CARDS GRID */}
      <section className="py-14 bg-white flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="p-16 text-center text-slate-500 flex flex-col items-center justify-center">
              <div className="w-8 h-8 border-3 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-sm">Fetching scheduled sessions...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-xl mx-auto">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-slate-800">No Events Found</h3>
              <p className="text-sm text-slate-500 mt-1 mb-6">
                No scheduled sessions currently match your filter criteria. Check back soon or view all event categories.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedType('ALL');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((evt) => {
                const startDate = new Date(evt.startDate);
                const dateFormatted = startDate.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });
                const timeFormatted = startDate.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <motion.div
                    key={evt.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card hoverEffect className="h-full flex flex-col justify-between border-slate-200 bg-white shadow-sm overflow-hidden">
                      <div className="p-6">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <Badge variant="primary" size="sm">
                            {evt.type.replace('_', ' ')}
                          </Badge>
                          <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                            {evt.isVirtual ? (
                              <>
                                <Video className="w-3.5 h-3.5 text-[#1A9BD7]" /> Virtual
                              </>
                            ) : (
                              <>
                                <MapPin className="w-3.5 h-3.5 text-amber-600" /> On-Campus
                              </>
                            )}
                          </span>
                        </div>

                        <h3 className="font-display text-xl font-bold text-[#0B3C5D] mb-2 line-clamp-2">
                          {evt.title}
                        </h3>

                        <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-3">
                          {evt.description}
                        </p>

                        <div className="space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-[#1A9BD7]" />
                            <span className="font-medium text-slate-700">{dateFormatted}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#1A9BD7]" />
                            <span>{timeFormatted}</span>
                          </div>
                          {evt.college?.name && (
                            <div className="flex items-center gap-2">
                              <Building className="w-4 h-4 text-slate-400" />
                              <span className="truncate">{evt.college.name}</span>
                            </div>
                          )}
                          {evt.maxSeats && (
                            <div className="flex items-center gap-2">
                              <Users className="w-4 h-4 text-slate-400" />
                              <span>
                                {evt._count?.registrations || 0} / {evt.maxSeats} Registered
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="p-6 pt-0 border-t border-slate-100 mt-4 flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#1B7F4B] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Free for Ambassadors
                        </span>
                        <Link href="/login">
                          <Button size="sm" className="bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white">
                            Register Now
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. EVENT HOSTING CALLOUT */}
      <section className="py-14 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <Badge variant="secondary" size="md">Host on Your Campus</Badge>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
            Want to Host a Thozhil Masterclass at Your College?
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
            Senior ambassadors can request sponsored speakers, workshop materials, and certificates for their collegiate club or department.
          </p>
          <div className="pt-2">
            <Link href="/contact">
              <Button variant="outline" className="border-[#0B3C5D] text-[#0B3C5D]">
                Request Campus Workshop Sponsorship
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
