'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ShieldCheck,
  Award,
  Users,
  Briefcase,
  GraduationCap,
  Sparkles,
  Trophy,
  ChevronRight,
  CheckCircle2,
  TrendingUp,
  Globe2,
  Building2,
  Medal,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RevealText } from '@/components/ui/RevealText';
import { ThozhilEmblem3D } from '@/components/3d/ThozhilEmblem3D';

interface LeaderboardUser {
  rank: number;
  userId: string;
  name: string;
  collegeName?: string | null;
  totalPoints: number;
  badgesCount?: number;
}

export default function LandingPage() {
  const [leaderboard, setLeaderboard] = React.useState<LeaderboardUser[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = React.useState(true);

  React.useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const res = await fetch('/api/leaderboard?scope=global&limit=5');
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.rankings)) {
            setLeaderboard(data.rankings.slice(0, 5));
          }
        }
      } catch (err) {
        console.error('Failed to fetch leaderboard preview:', err);
      } finally {
        setLoadingLeaderboard(false);
      }
    }
    fetchLeaderboard();
  }, []);

  const metrics = [
    { label: 'Colleges Represented', value: '180+', icon: Building2, desc: 'Partner universities & institutions' },
    { label: 'Active Tasks & Quests', value: '450+', icon: Briefcase, desc: 'Industry-backed campus missions' },
    { label: 'Points Distributed', value: '1.2M+', icon: Award, desc: 'Merit tokens awarded to leaders' },
    { label: 'Certified Ambassadors', value: '3,800+', icon: ShieldCheck, desc: 'Cryptographically verified credentials' },
  ];

  const pillars = [
    {
      title: 'Global Mentorship',
      tag: 'Executive Access',
      description:
        'Connect weekly with senior tech leaders, venture founders, and engineering managers from world-class organizations. Receive structured 1-on-1 career guidance.',
      icon: Users,
      color: '#1A9BD7',
      bgLight: '#E6F4FB',
    },
    {
      title: 'Verified Micro-Credentials',
      tag: 'Tamper-Proof',
      description:
        'Every mission, hackathon, and milestone is permanently signed with cryptographic SHA-256 hashes. Showcase verifiable certificates on LinkedIn, GitHub, and resumes.',
      icon: ShieldCheck,
      color: '#F5B700',
      bgLight: '#FEF9C3',
    },
    {
      title: 'Career Acceleration',
      tag: 'Direct Hiring',
      description:
        'Skip the standard recruitment queue. Top performing campus ambassadors unlock direct fast-track interviews with hiring partners and enterprise internship pipelines.',
      icon: TrendingUp,
      color: '#0B3C5D',
      bgLight: '#E0F2FE',
    },
    {
      title: 'College Leadership',
      tag: 'Campus Impact',
      description:
        'Spearhead developer workshops, lead tech clubs, host campus hackathons, and represent Thozhil as an authoritative voice at your institution.',
      icon: GraduationCap,
      color: '#0A5C8F',
      bgLight: '#E6F4FB',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#E6F4FB]/50 via-white to-white pt-12 pb-20 md:pt-20 md:pb-28 border-b border-slate-100">
        <div className="absolute inset-0 bg-[radial-gradient(#1A9BD7_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6F4FB] border border-[#1A9BD7]/30 text-[#0A5C8F] text-xs font-semibold uppercase tracking-wider shadow-sm"
              >
                <Sparkles className="w-4 h-4 text-[#F5B700]" />
                Official Campus Ambassador Program 2026
              </motion.div>

              <div className="space-y-4">
                <RevealText
                  text="Empowering Next-Gen Leaders Through Real-World Ambassadorship"
                  as="h1"
                  className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#0B3C5D] leading-[1.15]"
                />

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal"
                >
                  Join thousands of collegiate student leaders gaining executive industry mentorship,
                  cryptographically verified micro-credentials, exclusive masterclasses, and fast-track
                  internship pipelines with Thozhil.
                </motion.p>
              </div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
              >
                <Link href="/login" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto text-base px-8 py-3.5 bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white font-medium shadow-md shadow-[#1A9BD7]/25"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Apply as Ambassador
                  </Button>
                </Link>
                <Link href="/program" className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto text-base px-8 py-3.5 border-slate-300 text-[#0B3C5D] hover:bg-[#E6F4FB]"
                  >
                    Explore Program Tiers
                  </Button>
                </Link>
              </motion.div>

              {/* Trust badges */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="pt-6 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-500"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1B7F4B]" />
                  <span>Free & Merit-Based</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1B7F4B]" />
                  <span>Verified Digital Certificates</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1B7F4B]" />
                  <span>Direct Stipends & Perks</span>
                </div>
              </motion.div>
            </div>

            {/* Right Centerpiece: 3D Sculpture */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="lg:col-span-5 flex justify-center"
            >
              <div className="relative w-full max-w-[480px] aspect-square rounded-2xl bg-gradient-to-tr from-[#0B3C5D] via-[#0A5C8F] to-[#1A9BD7] p-1 shadow-2xl overflow-hidden">
                <div className="w-full h-full rounded-2xl bg-slate-950 overflow-hidden relative">
                  <ThozhilEmblem3D className="w-full h-full min-h-[380px]" interactive={true} />
                  <div className="absolute bottom-3 left-3 right-3 text-center pointer-events-none">
                    <span className="inline-block px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[11px] text-sky-200 border border-sky-400/20">
                      Interactive 3D Emblem • Drag to Rotate
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. IMPACT METRICS SECTION */}
      <section className="py-14 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
            {metrics.map((metric, idx) => {
              const Icon = metric.icon;
              return (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="flex flex-col items-center text-center p-5 rounded-xl bg-slate-50/60 border border-slate-100 hover:border-slate-200 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#E6F4FB] text-[#0A5C8F] flex items-center justify-center mb-3">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="font-display text-3xl sm:text-4xl font-bold text-[#0B3C5D]">
                    {metric.value}
                  </span>
                  <span className="text-sm font-semibold text-slate-900 mt-1">{metric.label}</span>
                  <span className="text-xs text-slate-500 mt-0.5">{metric.desc}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. PROGRAM PILLARS SECTION */}
      <section className="py-20 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <Badge variant="primary" size="md">Core Value Pillars</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3C5D]">
              Everything You Need to Propel Your Career
            </h2>
            <p className="text-base sm:text-lg text-slate-600">
              The Thozhil Ambassador program delivers direct industry exposure, structured learning,
              and verifiable proof-of-work designed for high-ambition undergraduates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                >
                  <Card hoverEffect className="h-full flex flex-col justify-between border-slate-200 shadow-sm bg-white">
                    <div className="p-6">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                        style={{ backgroundColor: pillar.bgLight, color: pillar.color }}
                      >
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="inline-block text-[11px] font-bold tracking-wider text-slate-500 uppercase mb-1">
                        {pillar.tag}
                      </span>
                      <h3 className="font-display text-xl font-bold text-[#0B3C5D] mb-3">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. LIVE LEADERBOARD PREVIEW SECTION */}
      <section className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F5B700] uppercase tracking-wider">
                <Trophy className="w-4 h-4 text-[#F5B700]" />
                Live Standings
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3C5D]">
                Campus Champions Leaderboard
              </h2>
              <p className="text-base text-slate-600 max-w-xl">
                Ambassadors earn verified points by leading campus outreach, completing developer quests,
                and organizing technical workshops.
              </p>
            </div>
            <Link href="/leaderboard">
              <Button variant="outline" rightIcon={<ChevronRight className="w-4 h-4" />}>
                View Full Standings
              </Button>
            </Link>
          </div>

          <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm bg-white">
            {loadingLeaderboard ? (
              <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center">
                <div className="w-8 h-8 border-3 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-sm">Fetching live standings...</p>
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <Trophy className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="font-medium text-slate-700">The Season Leaderboard is Initializing</p>
                <p className="text-xs text-slate-500 mt-1">Be the first to claim the top podium spot!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-700">
                  <thead className="bg-slate-50/80 text-xs font-semibold text-slate-600 border-b border-slate-200 uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-6 w-20">Rank</th>
                      <th className="py-3.5 px-6">Ambassador</th>
                      <th className="py-3.5 px-6 hidden sm:table-cell">Institution</th>
                      <th className="py-3.5 px-6 text-right">Points Earned</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaderboard.map((item, index) => {
                      const rank = item.rank || index + 1;
                      const isTop3 = rank <= 3;
                      const badgeColors =
                        rank === 1
                          ? 'bg-[#F5B700] text-slate-950 font-bold'
                          : rank === 2
                          ? 'bg-slate-300 text-slate-900 font-bold'
                          : rank === 3
                          ? 'bg-amber-600 text-white font-bold'
                          : 'bg-slate-100 text-slate-700';

                      return (
                        <tr key={item.userId || index} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-4 px-6">
                            <span
                              className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${badgeColors}`}
                            >
                              {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank}
                            </span>
                          </td>
                          <td className="py-4 px-6 font-medium text-slate-900">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-[#E6F4FB] text-[#0A5C8F] font-bold flex items-center justify-center text-xs">
                                {item.name ? item.name.slice(0, 2).toUpperCase() : 'AM'}
                              </div>
                              <div>
                                <div className="font-semibold text-slate-900">{item.name || 'Anonymous Leader'}</div>
                                <div className="text-xs text-slate-500 sm:hidden">{item.collegeName || 'Verified College'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-slate-600 hidden sm:table-cell">
                            {item.collegeName || 'Affiliated Institution'}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <span className="font-mono font-bold text-[#0B3C5D]">
                              {item.totalPoints.toLocaleString()}
                            </span>
                            <span className="text-xs text-slate-400 ml-1">pts</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION BANNER */}
      <section className="py-20 bg-gradient-to-r from-[#0B3C5D] via-[#0A5C8F] to-[#0B3C5D] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#1A9BD7_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
          <Badge variant="accent" size="md">Join The 2026 Ambassador Network</Badge>

          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Ready to Lead Your Campus and Launch Your Career?
          </h2>

          <p className="text-lg text-sky-100 max-w-2xl mx-auto font-normal leading-relaxed">
            Apply today with your university email or phone number. Get instant verification code,
            join orientation, and start earning micro-credentials immediately.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/login" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full sm:w-auto text-base px-10 py-4 bg-[#F5B700] hover:bg-[#dfa700] text-slate-950 font-bold shadow-xl shadow-black/20"
                rightIcon={<ArrowRight className="w-5 h-5" />}
              >
                Become an Ambassador Now
              </Button>
            </Link>
            <Link href="/faq" className="w-full sm:w-auto">
              <Button
                variant="ghost"
                size="lg"
                className="w-full sm:w-auto text-base text-white hover:text-white hover:bg-white/10"
              >
                Read Program FAQs
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
