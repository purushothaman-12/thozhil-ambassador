'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Award,
  Sparkles,
  Lock,
  CheckCircle2,
  Trophy,
  ArrowRight,
  Shield,
  Zap,
  Star,
  Users,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useStudentPortal } from '../layout';

interface BadgeDefinition {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconUrl?: string;
  pointsRequirement: number;
  criteria: string;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
}

const DEFAULT_MILESTONE_BADGES: BadgeDefinition[] = [
  {
    id: 'first-steps',
    name: 'First Steps',
    slug: 'first-steps',
    description: 'Awarded upon completing your first verified task submission on the platform.',
    pointsRequirement: 50,
    criteria: '1 approved task submission',
    tier: 'BRONZE',
  },
  {
    id: 'campus-trailblazer',
    name: 'Campus Trailblazer',
    slug: 'campus-trailblazer',
    description: 'Awarded to student leaders who actively mobilize their campus peer group.',
    pointsRequirement: 250,
    criteria: '250 points and 5 approved tasks',
    tier: 'SILVER',
  },
  {
    id: 'tech-vanguard',
    name: 'Tech Vanguard',
    slug: 'tech-vanguard',
    description: 'Recognizes excellence in high-impact engineering and innovation tasks.',
    pointsRequirement: 500,
    criteria: '500 platform points achieved',
    tier: 'GOLD',
  },
  {
    id: 'community-pillar',
    name: 'Community Pillar',
    slug: 'community-pillar',
    description: 'Demonstrated outstanding campus leadership and community mentorship.',
    pointsRequirement: 1000,
    criteria: '1,000 points & mentorship leadership',
    tier: 'GOLD',
  },
  {
    id: 'statewide-fellow',
    name: 'Statewide Fellow',
    slug: 'statewide-fellow',
    description: 'The highest ambassador honor awarded to senior leaders representing Tamil Nadu.',
    pointsRequirement: 2500,
    criteria: '2,500 points & masterclass completion',
    tier: 'PLATINUM',
  },
];

export default function StudentBadgesPage() {
  const { points: livePoints } = useStudentPortal();

  const [earnedBadges, setEarnedBadges] = React.useState<Record<string, any>>({});
  const [currentPoints, setCurrentPoints] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadBadgesData() {
      try {
        setIsLoading(true);
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.metrics) {
            setCurrentPoints(data.metrics.points ?? 0);
            const map: Record<string, any> = {};
            if (Array.isArray(data.metrics.badges?.recent)) {
              data.metrics.badges.recent.forEach((ub: any) => {
                if (ub.badge?.slug) map[ub.badge.slug] = ub;
                if (ub.badge?.name) map[ub.badge.name.toLowerCase()] = ub;
              });
            }
            setEarnedBadges(map);
          }
        }
      } catch (err) {
        console.error('Error loading badges:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadBadgesData();
  }, []);

  const effectivePoints = Math.max(livePoints, currentPoints);

  const getTierColors = (tier: string) => {
    switch (tier) {
      case 'PLATINUM':
        return {
          bg: 'bg-gradient-to-br from-indigo-100 to-purple-100',
          border: 'border-indigo-300',
          badgeText: 'text-indigo-900',
          ring: 'ring-indigo-400',
        };
      case 'GOLD':
        return {
          bg: 'bg-gradient-to-br from-amber-100 to-yellow-100',
          border: 'border-amber-300',
          badgeText: 'text-amber-900',
          ring: 'ring-[#F5B700]',
        };
      case 'SILVER':
        return {
          bg: 'bg-gradient-to-br from-slate-100 to-slate-200',
          border: 'border-slate-300',
          badgeText: 'text-slate-800',
          ring: 'ring-slate-400',
        };
      default:
        return {
          bg: 'bg-gradient-to-br from-amber-50 to-orange-100',
          border: 'border-orange-200',
          badgeText: 'text-orange-900',
          ring: 'ring-orange-400',
        };
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in-50 duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
              Milestone Badges & Honors
            </h1>
            <Badge variant="accent" size="sm">
              Gamified Milestones
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Unlock distinguished achievement badges as you complete tasks and lead initiatives.
          </p>
        </div>

        {/* Current Points Badge */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-xs self-start sm:self-auto">
          <Sparkles className="h-4 w-4 text-[#F5B700] fill-current" />
          <span className="text-xs text-slate-500 font-medium">Your Balance:</span>
          <span className="font-display font-extrabold text-sm text-[#0B3C5D]">
            {effectivePoints.toLocaleString()} PTS
          </span>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {DEFAULT_MILESTONE_BADGES.map((badge) => {
          const isEarned =
            Boolean(earnedBadges[badge.slug]) ||
            Boolean(earnedBadges[badge.name.toLowerCase()]) ||
            effectivePoints >= badge.pointsRequirement;

          const progressPercent = Math.min(
            100,
            Math.round((effectivePoints / badge.pointsRequirement) * 100)
          );

          const tierTheme = getTierColors(badge.tier);

          return (
            <Card
              key={badge.id}
              hoverEffect
              className={`p-6 flex flex-col justify-between transition-all ${
                isEarned
                  ? 'bg-white border-slate-200 shadow-sm'
                  : 'bg-slate-50/70 border-slate-200/80 opacity-90'
              }`}
            >
              <div className="space-y-4">
                {/* Top Badge Icon & Status Pill */}
                <div className="flex items-start justify-between">
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center p-3 shadow-inner border transition-transform hover:scale-105 ${
                      isEarned
                        ? `${tierTheme.bg} ${tierTheme.border} ${tierTheme.ring} ring-2`
                        : 'bg-slate-200/60 border-slate-300 text-slate-400'
                    }`}
                  >
                    {isEarned ? (
                      <Trophy className="h-8 w-8 text-[#B26A00]" />
                    ) : (
                      <Lock className="h-7 w-7 text-slate-400" />
                    )}
                  </div>

                  {isEarned ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#1B7F4B] border border-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      UNLOCKED
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-600">
                      <Lock className="h-3 w-3" />
                      LOCKED
                    </span>
                  )}
                </div>

                {/* Badge Title & Tier */}
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-[#0B3C5D]">
                      {badge.name}
                    </h3>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {badge.tier}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {badge.description}
                  </p>
                </div>

                {/* Criteria Box */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                    Unlock Criteria
                  </span>
                  <p className="font-medium text-slate-700">{badge.criteria}</p>
                </div>
              </div>

              {/* Progress Bar & Requirement */}
              <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-500">Progress</span>
                  <span className={isEarned ? 'text-emerald-700' : 'text-[#0B3C5D]'}>
                    {effectivePoints.toLocaleString()} / {badge.pointsRequirement.toLocaleString()} PTS ({progressPercent}%)
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isEarned ? 'bg-emerald-500' : 'bg-[#1A9BD7]'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Motivational Callout */}
      <Card className="p-6 bg-gradient-to-r from-[#0B3C5D] to-[#0A5C8F] text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-display text-lg font-bold">
            Ready to unlock your next milestone?
          </h3>
          <p className="text-xs text-white/80 max-w-xl">
            Choose from active campus challenges, workshops, and social outreach tasks to earn points faster.
          </p>
        </div>
        <Link href="/tasks" className="shrink-0">
          <Button variant="accent" size="md" className="font-bold">
            Explore Active Tasks &rarr;
          </Button>
        </Link>
      </Card>
    </div>
  );
}
