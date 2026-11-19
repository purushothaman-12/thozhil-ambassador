'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HelpCircle,
  Search,
  ChevronDown,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  DollarSign,
  FileCheck,
  CheckCircle2,
  Mail,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RevealText } from '@/components/ui/RevealText';

interface FaqItem {
  id: string;
  category: 'application' | 'tasks' | 'points' | 'stipends' | 'certificates';
  question: string;
  answer: string;
}

export default function FaqPage() {
  const [search, setSearch] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');
  const [openItems, setOpenItems] = React.useState<Record<string, boolean>>({
    'app-1': true,
  });

  const toggleItem = (id: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const faqData: FaqItem[] = [
    // Application & Eligibility
    {
      id: 'app-1',
      category: 'application',
      question: 'Who is eligible to apply as a Thozhil Campus Ambassador?',
      answer:
        'Any currently enrolled undergraduate or postgraduate student across engineering, arts, science, and business faculties is eligible to apply. There are no minimum GPA requirements—selection is based purely on initiative, enthusiasm, and willingness to organize campus activities.',
    },
    {
      id: 'app-2',
      category: 'application',
      question: 'Is there any application fee or registration charge?',
      answer:
        'No. The Thozhil Ambassador program is completely free of charge. We believe career readiness and meritocratic credentials should be universally accessible to every aspiring student leader.',
    },
    {
      id: 'app-3',
      category: 'application',
      question: 'Can multiple students from the same college apply?',
      answer:
        'Yes! We encourage a collaborative ambassador cell in every institution. Large campuses often have 3 to 6 ambassadors who divide responsibilities between technical workshops, social outreach, and department coordination.',
    },

    // Tasks & Proof of Work
    {
      id: 'task-1',
      category: 'tasks',
      question: 'What types of tasks will I be working on as an ambassador?',
      answer:
        'Missions include hosting technical coding workshops, inviting peers to masterclasses, sharing curated tech news, organizing collegiate hackathons, collaborating with student developer clubs, and gathering student feedback on industry tools.',
    },
    {
      id: 'task-2',
      category: 'tasks',
      question: 'How do I submit proof for completed tasks?',
      answer:
        'In your student dashboard, each quest has a "Submit Evidence" modal. You can provide public links (e.g. LinkedIn posts, GitHub repositories, Google Drive photos of campus gatherings) or upload file documents. Mentors review submissions within 24–48 hours.',
    },
    {
      id: 'task-3',
      category: 'tasks',
      question: 'What happens if my task submission is rejected or needs revision?',
      answer:
        'If a mentor requests revisions, you will receive an immediate notification explaining what additional proof is needed (e.g. clearer photo evidence or verified attendance sheet). You can update your submission without any penalty.',
    },

    // Points & Leaderboard
    {
      id: 'points-1',
      category: 'points',
      question: 'How are ambassador points calculated and awarded?',
      answer:
        'Each quest has an assigned point value (ranging from 50 to 500+ points depending on complexity and impact). Once your submitted proof is reviewed and approved by a verified mentor or administrator, points are atomically credited to your balance.',
    },
    {
      id: 'points-2',
      category: 'points',
      question: 'How often does the public leaderboard update?',
      answer:
        'The global and college leaderboards update in real-time as submissions are approved. You can monitor your personal ranking, college standing, and milestone progress directly from the leaderboard screen.',
    },

    // Stipends & Perks
    {
      id: 'stipend-1',
      category: 'stipends',
      question: 'When and how are ambassador performance stipends disbursed?',
      answer:
        'Ambassadors who reach the Senior Campus Lead tier (1,000+ points) and complete designated monthly priority campaigns become eligible for performance stipends. Disbursements are processed via direct bank transfer or UPI upon monthly verification.',
    },
    {
      id: 'stipend-2',
      category: 'stipends',
      question: 'What physical merchandise and swag do ambassadors receive?',
      answer:
        'Senior Leads and Global Fellows receive official welcome packs including premium hoodies, laptop sleeves, metallic lapel pins, branded notebooks, and ambassador stickers for distribution during campus events.',
    },

    // Certificate Validity & Cryptography
    {
      id: 'cert-1',
      category: 'certificates',
      question: 'How does cryptographic certificate verification work?',
      answer:
        'Every issued certificate is stamped with a unique alphanumeric identifier (e.g. THZ-2026-XXXX) and an immutable SHA-256 cryptographic digest. Recruiters, universities, and third parties can verify authenticity instantly at thozhil.org/verify/certificate/[id].',
    },
    {
      id: 'cert-2',
      category: 'certificates',
      question: 'Can I add my Thozhil credential to LinkedIn and my resume?',
      answer:
        'Yes. Each certificate includes a "Add to LinkedIn" button and a persistent public verification URL that can be directly pasted into the Certifications & Licenses section of your LinkedIn profile and resume.',
    },
  ];

  const categories = [
    { label: 'All Questions', value: 'all' },
    { label: 'Application & Eligibility', value: 'application' },
    { label: 'Tasks & Evidence', value: 'tasks' },
    { label: 'Points & Rankings', value: 'points' },
    { label: 'Stipends & Rewards', value: 'stipends' },
    { label: 'Verification & Certificates', value: 'certificates' },
  ];

  const filtered = faqData.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO HEADER */}
      <section className="bg-gradient-to-b from-[#E6F4FB]/60 via-white to-white py-16 md:py-20 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="primary" size="md" className="mb-4">
            Knowledge Center
          </Badge>
          <RevealText
            text="Frequently Asked Questions"
            as="h1"
            className="font-display text-4xl sm:text-5xl font-bold text-[#0B3C5D] max-w-3xl mx-auto tracking-tight leading-tight"
          />
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Everything you need to know about joining the ambassador cohort, completing verified missions,
            unlocking performance stipends, and cryptographic credential validation.
          </p>

          {/* Search bar */}
          <div className="mt-8 max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search questions (e.g. stipends, verification, proof)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 text-sm sm:text-base rounded-xl border border-slate-300 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] focus:border-[#1A9BD7]"
            />
          </div>
        </div>
      </section>

      {/* 2. CATEGORY PILLS */}
      <section className="py-4 bg-slate-50 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                className={`text-xs sm:text-sm px-4 py-1.5 rounded-full font-medium transition-all ${
                  selectedCategory === cat.value
                    ? 'bg-[#0B3C5D] text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ACCORDION LIST */}
      <section className="py-14 bg-white flex-1">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="text-center py-16 px-4 bg-slate-50 rounded-2xl border border-slate-200">
              <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-display text-lg font-bold text-slate-800">No Matching Questions</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                We couldn&apos;t find any answer matching &quot;{search}&quot;. Try different keywords or contact our team directly.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('all');
                }}
              >
                Clear Search
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((item) => {
                const isOpen = Boolean(openItems[item.id]);

                return (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-xl overflow-hidden transition-all bg-white hover:border-slate-300 shadow-sm"
                  >
                    <button
                      onClick={() => toggleItem(item.id)}
                      className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 focus:outline-none"
                    >
                      <span className="font-display text-base sm:text-lg font-bold text-[#0B3C5D]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#1A9BD7]' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="px-5 sm:px-6 pb-6 pt-1 text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-100">
                            {item.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. STILL HAVE QUESTIONS CARD */}
      <section className="py-14 bg-slate-50 border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#E6F4FB] text-[#0A5C8F] flex items-center justify-center mx-auto">
            <Mail className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#0B3C5D]">Still Have Questions?</h2>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Our campus coordination team is always available to answer queries regarding institutional MoUs,
            chapter onboarding, or task evaluation guidelines.
          </p>
          <div className="pt-2">
            <Link href="/contact">
              <Button size="md" className="bg-[#0B3C5D] hover:bg-[#082a42] text-white">
                Contact Campus Support Desk
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
