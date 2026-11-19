'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Award,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Gift,
  FileCheck,
  Briefcase,
  Star,
  Zap,
  Crown,
  Compass,
  DollarSign,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RevealText } from '@/components/ui/RevealText';

export default function ProgramPage() {
  const tiers = [
    {
      level: 'Tier 1',
      name: 'Campus Ambassador',
      points: '0 – 999 Points',
      badgeVariant: 'primary' as const,
      color: '#1A9BD7',
      bgLight: '#E6F4FB',
      icon: Star,
      popular: false,
      summary: 'The entry point for passionate undergraduates eager to represent Thozhil on campus.',
      benefits: [
        'Official Thozhil Ambassador Digital Badge',
        'Access to the Private Ambassador Community & Slack/Discord',
        'Free entry to all Thozhil technical masterclasses',
        'Ambassador Toolkit & Social Media Templates',
        'Verification of ambassador appointment letter',
      ],
      responsibilities: [
        'Introduce Thozhil initiatives to student clubs and batches',
        'Share verified task and workshop announcements',
        'Submit photographic and link evidence of campus advocacy',
      ],
    },
    {
      level: 'Tier 2',
      name: 'Senior Campus Lead',
      points: '1,000 – 3,499 Points',
      badgeVariant: 'accent' as const,
      color: '#F5B700',
      bgLight: '#FEF9C3',
      icon: Zap,
      popular: true,
      summary: 'Proven collegiate organizers managing active campus chapters and mentoring incoming peers.',
      benefits: [
        'Monthly task-based performance stipends & cash prizes',
        '1-on-1 career mentorship sessions with industry tech leads',
        'Verified Certificate of Leadership Excellence with SHA-256 seal',
        'Official Thozhil branded merchandise kit (Hoodie, Notebook, Pen, Stickers)',
        'Exclusive Letter of Recommendation (LOR) for higher studies or jobs',
      ],
      responsibilities: [
        'Lead campus hackathons and coding challenge groups',
        'Coordinate with college faculty and department placement cells',
        'Onboard and guide junior campus ambassadors',
      ],
    },
    {
      level: 'Tier 3',
      name: 'Global Fellow',
      points: '3,500+ Points',
      badgeVariant: 'secondary' as const,
      color: '#0B3C5D',
      bgLight: '#E0F2FE',
      icon: Crown,
      popular: false,
      summary: 'The elite top 2% of ambassadors globally who represent Thozhil at conferences and enterprise hiring pipelines.',
      benefits: [
        'Direct fast-track interview pipeline with tier-1 enterprise partners',
        'Fully sponsored travel and passes to national tech summits',
        'Lifetime Global Fellow micro-credential and verified public registry entry',
        'Seat on the Thozhil Student Advisory Council',
        'Featured profile in Thozhil Annual Talent Directory distributed to 200+ recruiters',
      ],
      responsibilities: [
        'Deliver keynote presentations at multi-college summits',
        'Contribute to open curriculum design and task evaluation criteria',
        'Represent student interests in quarterly advisory board meetings',
      ],
    },
  ];

  const roadmapSteps = [
    {
      step: '01',
      title: 'Apply & Verify',
      desc: 'Enter your university email or phone, receive instant OTP, and complete your basic student profile in under 2 minutes.',
    },
    {
      step: '02',
      title: 'Orientation & Kit',
      desc: 'Attend a 30-minute virtual onboarding session and download the official brand kit and ambassador playbook.',
    },
    {
      step: '03',
      title: 'Execute Quests',
      desc: 'Pick active tasks from the portal: host workshops, drive contest participation, share developer news, or organize clubs.',
    },
    {
      step: '04',
      title: 'Submit Proof & Earn',
      desc: 'Upload proof links, repository commits, or photos. Mentors evaluate submissions and award points to your balance.',
    },
    {
      step: '05',
      title: 'Level Up & Get Hired',
      desc: 'Unlock milestone badges, climb the college and global leaderboards, earn stipends, and fast-track into elite internships.',
    },
  ];

  const rewards = [
    {
      title: 'Performance Stipends',
      desc: 'Earn merit-based monetary grants upon reaching verified task milestones.',
      icon: DollarSign,
    },
    {
      title: 'Verified Digital Credentials',
      desc: 'Cryptographic SHA-256 certificates shareable directly to LinkedIn and resumes.',
      icon: ShieldCheck,
    },
    {
      title: 'Executive Letters of Rec',
      desc: 'Personalized endorsements signed by academic deans and industry directors.',
      icon: FileCheck,
    },
    {
      title: 'Exclusive Swag & Gear',
      desc: 'High-quality branded ambassador apparel, tech accessories, and desk kits.',
      icon: Gift,
    },
    {
      title: 'Corporate Hiring Fast-Track',
      desc: 'Skip generic resume screeners. Get direct interview loops with partner tech companies.',
      icon: Briefcase,
    },
    {
      title: 'Elite Mentor Network',
      desc: 'Direct access to engineering directors, product heads, and venture partners.',
      icon: Sparkles,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO HEADER */}
      <section className="bg-gradient-to-b from-[#E6F4FB]/60 via-white to-white py-16 md:py-24 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="primary" size="md" className="mb-4">
            Structured Career Progression
          </Badge>
          <RevealText
            text="The Thozhil Ambassador Framework"
            as="h1"
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#0B3C5D] max-w-4xl mx-auto tracking-tight leading-tight"
          />
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Gain executive mentorship, lead campus tech culture, accumulate verified proof-of-work points,
            and graduate into high-impact internships with three distinct progression tiers.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/login">
              <Button size="lg" className="bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Apply for Next Cohort
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. THE THREE TIERS */}
      <section className="py-20 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <Badge variant="secondary" size="md">Progression Hierarchy</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3C5D]">
              Three Tiers of Ambassadorship
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              Every point you earn advances your tier and unlocks higher responsibility, larger stipends, and greater career dividends.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {tiers.map((tier) => {
              const Icon = tier.icon;
              return (
                <motion.div
                  key={tier.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="flex"
                >
                  <Card
                    hoverEffect
                    className={`w-full flex flex-col justify-between border-2 bg-white relative ${
                      tier.popular ? 'border-[#F5B700] shadow-lg ring-1 ring-[#F5B700]/30' : 'border-slate-200'
                    }`}
                  >
                    {tier.popular && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#F5B700] text-slate-950 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                        Most Popular Tier
                      </div>
                    )}

                    <div className="p-8">
                      {/* Top Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: tier.bgLight, color: tier.color }}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                        <Badge variant={tier.badgeVariant} size="sm">
                          {tier.level}
                        </Badge>
                      </div>

                      <h3 className="font-display text-2xl font-bold text-[#0B3C5D] mb-1">
                        {tier.name}
                      </h3>
                      <div className="text-sm font-semibold text-slate-500 mb-4 font-mono">
                        {tier.points}
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed mb-6">
                        {tier.summary}
                      </p>

                      <div className="border-t border-slate-100 pt-6 space-y-4">
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-700">
                          Key Benefits & Rewards:
                        </div>
                        <ul className="space-y-2.5">
                          {tier.benefits.map((b, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-xs text-slate-600 leading-normal">
                              <CheckCircle2 className="w-4 h-4 text-[#1B7F4B] shrink-0 mt-0.5" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="text-xs font-bold uppercase tracking-wider text-slate-700 pt-4">
                          Expectations & Missions:
                        </div>
                        <ul className="space-y-2.5">
                          {tier.responsibilities.map((r, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-xs text-slate-600 leading-normal">
                              <TrendingUp className="w-4 h-4 text-[#1A9BD7] shrink-0 mt-0.5" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="p-8 pt-0 mt-4">
                      <Link href="/login" className="w-full block">
                        <Button
                          variant={tier.popular ? 'accent' : 'outline'}
                          className="w-full text-sm font-semibold py-2.5"
                        >
                          Start at {tier.level}
                        </Button>
                      </Link>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. REWARDS & INCENTIVES MATRIX */}
      <section className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <Badge variant="primary" size="md">Tangible Dividends</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3C5D]">
              Rewards Earned Along Your Journey
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              We reward every milestone transparently with verified credentials, financial stipends, and executive career sponsorship.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rewards.map((reward, i) => {
              const Icon = reward.icon;
              return (
                <Card key={i} hoverEffect className="p-6 bg-slate-50/50 border-slate-200">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 text-[#0A5C8F] flex items-center justify-center mb-4 shadow-sm">
                    <Icon className="w-6 h-6 text-[#1A9BD7]" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0B3C5D] mb-2">{reward.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{reward.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. 5-STEP ROADMAP */}
      <section className="py-20 bg-slate-50/60 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <Badge variant="secondary" size="md">The Journey</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3C5D]">
              5 Steps to Ambassador Excellence
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              How the lifecycle unfolds from application day to graduation into high-growth industry roles.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {roadmapSteps.map((step, idx) => (
              <div key={idx} className="relative flex flex-col p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
                <div className="font-mono text-3xl font-extrabold text-[#1A9BD7]/40 mb-3">{step.step}</div>
                <h3 className="font-display text-lg font-bold text-[#0B3C5D] mb-2">{step.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CTA */}
      <section className="py-16 bg-[#0B3C5D] text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Take Your First Step into Campus Leadership
          </h2>
          <p className="text-base text-sky-100 max-w-2xl mx-auto leading-relaxed">
            Join the 2026 cohort today. Verification is immediate, and you can begin completing tasks within minutes of signing in.
          </p>
          <div className="pt-2">
            <Link href="/login">
              <Button size="lg" className="bg-[#F5B700] hover:bg-[#dfa700] text-slate-950 font-bold px-8">
                Apply as Ambassador Today
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
