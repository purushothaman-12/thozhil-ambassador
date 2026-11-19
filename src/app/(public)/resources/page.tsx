'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Download,
  FileText,
  Palette,
  Share2,
  BookOpen,
  Presentation,
  CheckCircle,
  ExternalLink,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  FileCode,
  Image,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { RevealText } from '@/components/ui/RevealText';

export default function ResourcesPage() {
  const [downloadSuccess, setDownloadSuccess] = React.useState<string | null>(null);

  const handleDownload = (resourceTitle: string, filename: string) => {
    // Generate simulated download blob for resources
    const blob = new Blob(
      [
        `THOZHIL AMBASSADOR ASSET PACK: ${resourceTitle}\n\n` +
          `Official Brand Assets & Documentation for Collegiate Ambassadors.\n` +
          `Version: 2026.1\n` +
          `Brand Palette: Primary #1A9BD7, PrimaryStrong #0A5C8F, Secondary #0B3C5D, Accent #F5B700.\n` +
          `Typography: Serif (Times New Roman / Liberation Serif) paired with Clean Sans.\n\n` +
          `Usage Guidelines: All assets are strictly reserved for official campus outreach, student workshops, and certified Thozhil community programs.\n` +
          `Downloaded at: ${new Date().toISOString()}\n`
      ],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloadSuccess(resourceTitle);
    setTimeout(() => setDownloadSuccess(null), 3500);
  };

  const brandAssets = [
    {
      title: 'Vector Logo & Emblem Pack',
      format: 'ZIP (SVG, PNG, EPS)',
      size: '14.2 MB',
      description:
        'Official high-resolution vector logos, magnifying glass and executive tie mark, monochrome, and white inversions.',
      filename: 'thozhil-brand-logos-2026.txt',
    },
    {
      title: 'Brand Style & Typography Guide',
      format: 'PDF Guide',
      size: '3.8 MB',
      description:
        'Comprehensive brand book outlining exact HEX color codes (#1A9BD7, #0B3C5D, #F5B700), font rules, and spacing guidelines.',
      filename: 'thozhil-brand-guidelines.txt',
    },
    {
      title: 'Official Keynote & Pitch Deck',
      format: 'PPTX / Keynote',
      size: '22.5 MB',
      description:
        'Ready-to-present slide deck tailored for student orientations, club meetings, and department faculty briefings.',
      filename: 'thozhil-campus-pitch-deck.txt',
    },
  ];

  const socialTemplates = [
    {
      title: 'LinkedIn Announcement Banners',
      format: 'Figma & PNG',
      size: '8.4 MB',
      description:
        'Professionally designed banners for announcing your appointment as Thozhil Campus Ambassador on LinkedIn.',
      filename: 'thozhil-linkedin-kit.txt',
    },
    {
      title: 'Instagram & WhatsApp Story Pack',
      format: 'PSD / Canva Kit',
      size: '18.1 MB',
      description:
        'High-converting vertical 9:16 templates for promoting upcoming workshops, hackathons, and registration drives.',
      filename: 'thozhil-story-templates.txt',
    },
    {
      title: 'Campus Poster & Print Kit',
      format: 'Print PDF (A3 / A4)',
      size: '31.0 MB',
      description:
        'High-DPI print-ready notice board posters with QR codes for campus notice boards and student union walls.',
      filename: 'thozhil-print-posters.txt',
    },
  ];

  const playbooks = [
    {
      title: 'Campus Ambassador Handbook 2026',
      badge: 'Core Guide',
      format: 'PDF (42 Pages)',
      description:
        'The complete manual covering task submissions, scoring rubrics, evidence rules, stipend schedules, and tier promotions.',
      filename: 'thozhil-ambassador-handbook-2026.txt',
    },
    {
      title: 'How to Host a 100-Student Hackathon',
      badge: 'Event Playbook',
      format: 'PDF & Budget Sheet',
      description:
        'Step-by-step checklist to organize, sponsor, and execute a collegiate coding hackathon on your university campus.',
      filename: 'thozhil-hackathon-playbook.txt',
    },
    {
      title: 'Faculty & Placement Cell Permission Letter',
      badge: 'Template',
      format: 'DOCX / PDF',
      description:
        'Formal institutional letter template to seek official college approval and lab space for Thozhil activities.',
      filename: 'thozhil-faculty-permission-letter.txt',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. HERO HEADER */}
      <section className="bg-gradient-to-b from-[#E6F4FB]/60 via-white to-white py-16 md:py-20 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="primary" size="md" className="mb-4">
            Toolkit & Assets
          </Badge>
          <RevealText
            text="Ambassador Resources & Media Kit"
            as="h1"
            className="font-display text-4xl sm:text-5xl font-bold text-[#0B3C5D] max-w-3xl mx-auto tracking-tight leading-tight"
          />
          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Download official Thozhil vector logos, social media promotion kits, campus outreach playbooks,
            and presentation templates to accelerate your leadership on campus.
          </p>

          {downloadSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-[#1B7F4B] text-xs font-semibold"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Downloaded: {downloadSuccess}</span>
            </motion.div>
          )}
        </div>
      </section>

      {/* 2. BRAND & MEDIA ASSETS */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-[#E6F4FB] text-[#0A5C8F] flex items-center justify-center">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
                Official Brand & Visual Assets
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Logos, vector emblems, typography guidelines, and slide decks.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {brandAssets.map((asset, i) => (
              <Card key={i} hoverEffect className="p-6 border-slate-200 flex flex-col justify-between bg-slate-50/40">
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-3">
                    <span className="font-bold text-[#1A9BD7]">{asset.format}</span>
                    <span>{asset.size}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B3C5D] mb-2">{asset.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-6">{asset.description}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full text-xs font-medium border-slate-300"
                  leftIcon={<Download className="w-4 h-4 text-[#1A9BD7]" />}
                  onClick={() => handleDownload(asset.title, asset.filename)}
                >
                  Download Asset Package
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SOCIAL MEDIA & OUTREACH TEMPLATES */}
      <section className="py-16 bg-slate-50/60 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
              <Share2 className="w-5 h-5 text-[#F5B700]" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
                Social & Campus Outreach Templates
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Pre-configured graphics for LinkedIn, Instagram stories, and campus print boards.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {socialTemplates.map((template, i) => (
              <Card key={i} hoverEffect className="p-6 border-slate-200 flex flex-col justify-between bg-white">
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-3">
                    <span className="font-bold text-[#F5B700]">{template.format}</span>
                    <span>{template.size}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B3C5D] mb-2">{template.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-6">{template.description}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full text-xs font-medium border-slate-300"
                  leftIcon={<Download className="w-4 h-4 text-[#F5B700]" />}
                  onClick={() => handleDownload(template.title, template.filename)}
                >
                  Download Design Kit
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PLAYBOOKS & ADMINISTRATIVE TEMPLATES */}
      <section className="py-16 bg-white flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#1B7F4B] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B3C5D]">
                Ambassador Playbooks & Guides
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Official operational handbooks and faculty liaison letters.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {playbooks.map((book, i) => (
              <Card key={i} hoverEffect className="p-6 border-slate-200 flex flex-col justify-between bg-slate-50/40">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant="primary" size="sm">{book.badge}</Badge>
                    <span className="text-xs font-mono text-slate-400">{book.format}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B3C5D] mb-2">{book.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-6">{book.description}</p>
                </div>
                <Button
                  size="sm"
                  className="w-full text-xs font-medium bg-[#0B3C5D] hover:bg-[#082a42] text-white"
                  leftIcon={<Download className="w-4 h-4" />}
                  onClick={() => handleDownload(book.title, book.filename)}
                >
                  Download Guide
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BRAND INTEGRITY POLICY */}
      <section className="py-12 bg-slate-50 border-t border-slate-200 text-center">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h3 className="font-display text-xl font-bold text-[#0B3C5D]">Brand Usage Guidelines</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            All Thozhil visual marks, logos, and collateral remain the exclusive trademark of Thozhil. Active ambassadors are granted a non-exclusive license to utilize these marks solely in connection with authorized university club activities, orientation drives, and technical workshops.
          </p>
        </div>
      </section>
    </div>
  );
}
