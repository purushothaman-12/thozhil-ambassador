'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Trophy,
  Medal,
  Award,
  Crown,
  Search,
  Globe,
  Building2,
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { RevealText } from '@/components/ui/RevealText';

interface RankingEntry {
  rank: number;
  userId: string;
  name: string;
  avatarUrl?: string | null;
  collegeName?: string | null;
  departmentName?: string | null;
  totalPoints: number;
  badgesCount?: number;
}

export default function LeaderboardPage() {
  const [scope, setScope] = React.useState<'global' | 'college'>('global');
  const [rankings, setRankings] = React.useState<RankingEntry[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [lastUpdated, setLastUpdated] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function fetchLeaderboard() {
      try {
        setLoading(true);
        const res = await fetch(`/api/leaderboard?scope=${scope}&limit=100`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.rankings)) {
            setRankings(data.rankings);
            if (data.updatedAt) {
              setLastUpdated(new Date(data.updatedAt).toLocaleTimeString());
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, [scope]);

  // Filter by search
  const filtered = rankings.filter((r) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      (r.name && r.name.toLowerCase().includes(q)) ||
      (r.collegeName && r.collegeName.toLowerCase().includes(q))
    );
  });

  const top3 = rankings.slice(0, 3);

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO HEADER */}
      <section className="bg-gradient-to-b from-[#E6F4FB]/60 via-white to-white py-16 md:py-20 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <RevealText
            text="Ambassador Leadership Leaderboard"
            as="h1"
            className="font-display text-4xl sm:text-5xl font-bold text-[#0B3C5D] max-w-3xl mx-auto tracking-tight leading-tight"
          />
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Real-time merit rankings tracking points earned through verified campus workshops, developer quests,
            and collegiate chapter organizing.
          </p>

          {/* Scope Selector Switch */}
          <div className="mt-8 inline-flex p-1.5 rounded-xl bg-slate-100 border border-slate-200 shadow-inner">
            <button
              onClick={() => setScope('global')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                scope === 'global'
                  ? 'bg-white text-[#0B3C5D] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Globe className="w-4 h-4 text-[#1A9BD7]" />
              Global Standings
            </button>
            <button
              onClick={() => setScope('college')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                scope === 'college'
                  ? 'bg-white text-[#0B3C5D] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="w-4 h-4 text-[#F5B700]" />
              College / Institutional
            </button>
          </div>
        </div>
      </section>

      {/* 2. PODIUM TOP 3 (if present) */}
      {!loading && top3.length >= 3 && (
        <section className="py-12 bg-slate-50/50 border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
              {/* 2nd Place */}
              <div className="order-2 md:order-1 flex flex-col items-center">
                <Card hoverEffect className="w-full text-center p-6 bg-white border-slate-200 shadow-sm relative">
                  <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-lg mx-auto mb-3 shadow-inner">
                    🥈 2
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B3C5D]">{top3[1]?.name || 'Leader'}</h3>
                  <div className="text-xs text-slate-500 truncate mb-3">{top3[1]?.collegeName || 'University'}</div>
                  <div className="font-mono text-xl font-bold text-[#0A5C8F]">
                    {top3[1]?.totalPoints.toLocaleString()} <span className="text-xs text-slate-400">pts</span>
                  </div>
                </Card>
              </div>

              {/* 1st Place (Center elevated) */}
              <div className="order-1 md:order-2 flex flex-col items-center">
                <Card hoverEffect className="w-full text-center p-8 bg-gradient-to-b from-amber-50 to-white border-2 border-[#F5B700] shadow-md relative -translate-y-2">
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#F5B700] text-slate-950 text-[10px] font-extrabold px-3 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
                    <Crown className="w-3.5 h-3.5" /> Rank #1
                  </div>
                  <div className="w-16 h-16 rounded-full bg-[#F5B700] text-slate-950 font-bold flex items-center justify-center text-2xl mx-auto mb-3 shadow-md">
                    👑
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0B3C5D]">{top3[0]?.name || 'Champion'}</h3>
                  <div className="text-xs text-slate-500 truncate mb-4">{top3[0]?.collegeName || 'University'}</div>
                  <div className="font-mono text-2xl font-bold text-[#0B3C5D]">
                    {top3[0]?.totalPoints.toLocaleString()} <span className="text-xs text-slate-400">pts</span>
                  </div>
                </Card>
              </div>

              {/* 3rd Place */}
              <div className="order-3 flex flex-col items-center">
                <Card hoverEffect className="w-full text-center p-6 bg-white border-slate-200 shadow-sm relative">
                  <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-lg mx-auto mb-3 shadow-inner">
                    🥉 3
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B3C5D]">{top3[2]?.name || 'Leader'}</h3>
                  <div className="text-xs text-slate-500 truncate mb-3">{top3[2]?.collegeName || 'University'}</div>
                  <div className="font-mono text-xl font-bold text-[#0A5C8F]">
                    {top3[2]?.totalPoints.toLocaleString()} <span className="text-xs text-slate-400">pts</span>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. FULL LEADERBOARD TABLE */}
      <section className="py-12 bg-white flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search ambassador or college..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
              />
            </div>
            {lastUpdated && (
              <span className="text-xs text-slate-400">
                Live sync updated at {lastUpdated}
              </span>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm bg-white">
            {loading ? (
              <div className="p-16 text-center text-slate-500 flex flex-col items-center justify-center">
                <div className="w-8 h-8 border-3 border-[#1A9BD7] border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-sm">Calculating rankings and verified proof balances...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-16 text-center text-slate-500">
                <Trophy className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="font-display text-lg font-bold text-slate-700">
                  {search ? 'No Ambassadors Found' : 'The Season Leaderboard is Initializing'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {search
                    ? 'Try adjusting your search query or switch leaderboard scope.'
                    : 'Verified ambassador rankings will appear here as campus missions and quests are completed.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-700">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200 uppercase tracking-wider">
                    <tr>
                      <th className="py-3.5 px-6 w-20">Rank</th>
                      <th className="py-3.5 px-6">Ambassador Name</th>
                      <th className="py-3.5 px-6 hidden sm:table-cell">Institution</th>
                      <th className="py-3.5 px-6 text-center hidden md:table-cell">Badges</th>
                      <th className="py-3.5 px-6 text-right">Verified Points</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((entry, index) => {
                      const rank = entry.rank || index + 1;
                      const isTop3 = rank <= 3;
                      const badgeBg =
                        rank === 1
                          ? 'bg-[#F5B700] text-slate-950 font-bold'
                          : rank === 2
                          ? 'bg-slate-300 text-slate-900 font-bold'
                          : rank === 3
                          ? 'bg-amber-600 text-white font-bold'
                          : 'bg-slate-100 text-slate-700';

                      return (
                        <tr key={entry.userId || index} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-4 px-6 font-medium">
                            <span
                              className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${badgeBg}`}
                            >
                              {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-[#E6F4FB] text-[#0A5C8F] font-bold flex items-center justify-center text-xs shrink-0">
                                {entry.name ? entry.name.slice(0, 2).toUpperCase() : 'AM'}
                              </div>
                              <div>
                                <div className="font-semibold text-slate-900">{entry.name || 'Anonymous Leader'}</div>
                                <div className="text-xs text-slate-500 sm:hidden">{entry.collegeName || 'College'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-slate-600 hidden sm:table-cell">
                            {entry.collegeName || 'Collegiate Partner'}
                          </td>
                          <td className="py-4 px-6 text-center hidden md:table-cell">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                              <Award className="w-3.5 h-3.5 text-[#F5B700]" />
                              {entry.badgesCount || 0}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <span className="font-mono font-bold text-[#0B3C5D] text-base">
                              {entry.totalPoints.toLocaleString()}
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

      {/* 4. EARN POINTS BANNER */}
      <section className="py-14 bg-slate-50 border-t border-slate-200 text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
            Want to See Your Name on the Podium?
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto">
            Complete high-point missions, host campus orientation drives, and submit proof through your ambassador dashboard.
          </p>
          <div className="pt-2">
            <Link href="/login">
              <Button size="md" className="bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white">
                Log In & View Available Quests
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
