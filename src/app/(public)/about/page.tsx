'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Compass,
  Target,
  Eye,
  Award,
  Users,
  GraduationCap,
  Globe2,
  Building2,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  Linkedin,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RevealText } from '@/components/ui/RevealText';

export default function AboutPage() {
  const leadership = [
    {
      name: 'Dr. R. Sundararajan',
      role: 'Founding Director & Academic Dean',
      bio: 'Former university vice-chancellor with 28+ years steering higher education pedagogy, technical accreditations, and industry-academic linkages across South Asia.',
      initials: 'RS',
    },
    {
      name: 'Aravind Venkataraman',
      role: 'Chief Executive Officer',
      bio: 'Ex-VP of Product at tier-1 enterprise software firms. Passionate about decentralizing campus talent access and democratizing high-growth technology internships.',
      initials: 'AV',
    },
    {
      name: 'Kavitha Natarajan',
      role: 'Head of Global Mentorship & Talent',
      bio: 'Over 14 years architecting talent pipelines and leadership bootcamps for global enterprises, connecting ambitious students directly with executive mentors.',
      initials: 'KN',
    },
    {
      name: 'Dr. Michael Chen',
      role: 'Advisor, Global University Alliances',
      bio: 'Faculty advisor on international student exchange and credentials interoperability, building partnerships across over 40 cross-border universities.',
      initials: 'MC',
    },
  ];

  const networkStats = [
    { number: '180+', label: 'Colleges & Universities', sub: 'Across 14 states and global chapters' },
    { number: '15,000+', label: 'Students Impacted', sub: 'Through workshops, hackathons & quests' },
    { number: '350+', label: 'Executive Mentors', sub: 'From Fortune 500 & high-growth startups' },
    { number: '94%', label: 'Placement Success Rate', sub: 'Of senior ambassador fellows in internships' },
  ];

  const partnerColleges = [
    'Indian Institute of Technology (IIT) Madras Chapter',
    'National Institute of Technology (NIT) Tiruchirappalli',
    'College of Engineering, Guindy (Anna University)',
    'PSG College of Technology, Coimbatore',
    'Vellore Institute of Technology (VIT)',
    'SRM Institute of Science and Technology',
    'SSN College of Engineering',
    'Thiagarajar College of Engineering, Madurai',
    'Amrita Vishwa Vidyapeetham',
    'Government College of Technology, Coimbatore',
    'Kumaraguru College of Technology',
    'Coimbatore Institute of Technology (CIT)',
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO HEADER */}
      <section className="bg-gradient-to-b from-[#E6F4FB]/60 via-white to-white py-16 md:py-24 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="primary" size="md" className="mb-4">
            Our Purpose & Heritage
          </Badge>
          <RevealText
            text="Democratizing Industry Readiness for the Next Generation"
            as="h1"
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#0B3C5D] max-w-4xl mx-auto tracking-tight leading-tight"
          />
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Thozhil bridges the critical gap between academic curriculum and dynamic enterprise expectations
            by turning campus leadership into verified, career-defining proof-of-work.
          </p>
        </div>
      </section>

      {/* 2. MISSION & VISION */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {/* Mission */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <Card className="h-full border-slate-200 p-8 shadow-sm bg-gradient-to-br from-white to-[#E6F4FB]/30">
                <div className="w-14 h-14 rounded-2xl bg-[#1A9BD7] text-white flex items-center justify-center mb-6 shadow-md shadow-[#1A9BD7]/20">
                  <Target className="w-7 h-7" />
                </div>
                <Badge variant="primary" size="sm" className="mb-2">Our Mission</Badge>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D] mb-4">
                  Transforming Potential into Tangible Proof
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  We believe traditional resumes fail to capture the grit, creativity, and community leadership of modern students. Our mission is to provide an open, transparent platform where every university student can execute industry quests, demonstrate verified capability, and earn cryptographic micro-credentials.
                </p>
                <p className="text-slate-600 leading-relaxed">
                  Through structured mentorship and real-world campus advocacy, we empower ambassadors to become the tech and organizational captains of tomorrow.
                </p>
              </Card>
            </motion.div>

            {/* Vision */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <Card className="h-full border-slate-200 p-8 shadow-sm bg-gradient-to-br from-white to-amber-50/30">
                <div className="w-14 h-14 rounded-2xl bg-[#0B3C5D] text-white flex items-center justify-center mb-6 shadow-md shadow-[#0B3C5D]/20">
                  <Eye className="w-7 h-7" />
                </div>
                <Badge variant="accent" size="sm" className="mb-2">Our Vision</Badge>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D] mb-4">
                  The Premier Global Collegiate Talent Network
                </h2>
                <p className="text-slate-600 leading-relaxed mb-4">
                  We envision a world where hiring is 100% merit-based, borderless, and verified. A world where an undergraduate from any regional college has equal access to Silicon Valley CTOs, Fortune 500 corporate internships, and venture-backed accelerator programs.
                </p>
                <p className="text-slate-600 leading-relaxed">
                  Thozhil aspires to be the global benchmark for authenticated student credentials and campus innovation leadership.
                </p>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. CORE PRINCIPLES */}
      <section className="py-20 bg-slate-50/60 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <Badge variant="secondary" size="md">Guiding Tenets</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3C5D]">
              Our Operating Values
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              The fundamental standards that govern every ambassador program, task evaluation, and certificate issuance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card hoverEffect className="p-6 bg-white border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#1A9BD7] flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0B3C5D] mb-2">Cryptographic Meritocracy</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                No vanity metrics or empty endorsements. Points and tiers are awarded strictly upon verified proof-of-work, validated by senior mentors and recorded immutably.
              </p>
            </Card>

            <Card hoverEffect className="p-6 bg-white border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-[#F5B700] flex items-center justify-center mb-4">
                <Globe2 className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0B3C5D] mb-2">Inclusive Access</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Democratizing opportunity beyond premier metro hubs. We proactively build student chapters across tier-2 and tier-3 colleges, unlocking latent potential everywhere.
              </p>
            </Card>

            <Card hoverEffect className="p-6 bg-white border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#1B7F4B] flex items-center justify-center mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#0B3C5D] mb-2">Community Multiplier</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                True leaders lift others. Ambassadors grow by mentoring fellow peers, sharing technical resources, and fostering collaborative learning clubs on campus.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* 4. UNIVERSITY NETWORK */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <Badge variant="primary" size="md">Collegiate Alliances</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3C5D]">
              Our University Chapter Network
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              Thozhil ambassadors actively lead student innovation cells across top technical universities and affiliated institutions.
            </p>
          </div>

          {/* Network Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {networkStats.map((stat, i) => (
              <div key={i} className="p-6 rounded-xl bg-[#E6F4FB]/50 border border-[#1A9BD7]/20 text-center">
                <div className="font-display text-3xl sm:text-4xl font-bold text-[#0A5C8F]">{stat.number}</div>
                <div className="text-sm font-semibold text-slate-800 mt-1">{stat.label}</div>
                <div className="text-xs text-slate-500 mt-1">{stat.sub}</div>
              </div>
            ))}
          </div>

          {/* Partner Badges Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {partnerColleges.map((college, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 hover:border-slate-300 transition-colors"
              >
                <Building2 className="w-4 h-4 text-[#1A9BD7] shrink-0" />
                <span>{college}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. LEADERSHIP TEAM */}
      <section className="py-20 bg-slate-50/60 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <Badge variant="secondary" size="md">Executive Governance</Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B3C5D]">
              Leadership & Academic Council
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              Guided by distinguished educators, industry executives, and student talent advocates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {leadership.map((member, i) => (
              <Card key={i} hoverEffect className="p-6 bg-white border-slate-200 text-center flex flex-col items-center">
                <div className="w-20 h-20 rounded-full bg-[#0B3C5D] text-white flex items-center justify-center font-display text-2xl font-bold mb-4 shadow-md">
                  {member.initials}
                </div>
                <h3 className="font-display text-lg font-bold text-[#0B3C5D]">{member.name}</h3>
                <div className="text-xs font-semibold text-[#1A9BD7] mb-3">{member.role}</div>
                <p className="text-xs text-slate-600 leading-relaxed flex-1">
                  {member.bio}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 6. JOIN CTA */}
      <section className="py-16 bg-[#0B3C5D] text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Bring Thozhil to Your University Campus
          </h2>
          <p className="text-base text-sky-100 max-w-2xl mx-auto leading-relaxed">
            Whether you are a student aspiring to lead your college chapter or a faculty coordinator seeking institutional partnership, we are ready to collaborate.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link href="/login">
              <Button size="lg" className="bg-[#1A9BD7] hover:bg-[#0A5C8F] text-white">
                Apply as Campus Ambassador
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline" size="lg" className="border-sky-400 text-white hover:bg-white/10">
                Institutional Partnership Enquiry
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
