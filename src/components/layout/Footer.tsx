'use client';

import * as React from 'react';
import Link from 'next/link';
import { ThozhilLogo } from '@/components/ui/ThozhilLogo';
import {
  ShieldCheck,
  Globe,
  ExternalLink,
  Heart,
  Linkedin,
  Twitter,
  Github,
  Youtube,
  Instagram,
  Mail,
  CheckCircle2,
} from 'lucide-react';

const FOOTER_COLUMNS = [
  {
    title: 'Program',
    links: [
      { label: 'About Thozhil', href: '/about' },
      { label: 'Ambassador Tiers', href: '/program' },
      { label: 'Events & Masterclasses', href: '/events' },
      { label: 'Global Leaderboard', href: '/leaderboard' },
      { label: 'Apply as Ambassador', href: '/login' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Ambassador Playbook', href: '/resources' },
      { label: 'Brand & Media Kit', href: '/resources' },
      { label: 'Campus Outreach Templates', href: '/resources' },
      { label: 'Frequently Asked Questions', href: '/faq' },
      { label: 'Verify Certificate', href: '/verify/certificate/sample' },
    ],
  },
  {
    title: 'Legal & Privacy',
    links: [
      { label: 'Terms of Service', href: '/legal#terms' },
      { label: 'Privacy Policy', href: '/legal#privacy' },
      { label: 'Cookie Policy', href: '/legal#cookies' },
      { label: 'Code of Conduct', href: '/legal#conduct' },
      { label: 'Data Protection & GDPR', href: '/legal#gdpr' },
    ],
  },
  {
    title: 'Connect',
    links: [
      { label: 'Contact Campus Coordinators', href: '/contact' },
      { label: 'University Partnerships', href: '/contact' },
      { label: 'Industry Mentors Network', href: '/about' },
      { label: 'Support & Help Desk', href: '/faq' },
    ],
  },
];

const SOCIAL_LINKS = [
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: Linkedin },
  { label: 'Twitter / X', href: 'https://twitter.com', icon: Twitter },
  { label: 'GitHub', href: 'https://github.com', icon: Github },
  { label: 'YouTube', href: 'https://youtube.com', icon: Youtube },
  { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
];

export function Footer() {
  return (
    <footer className="bg-[#0B3C5D] text-slate-300 border-t border-slate-800">
      {/* Top Banner / Mission Highlight */}
      <div className="border-b border-white/10 bg-slate-950/20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1A9BD7]/20 border border-[#1A9BD7]/40 flex items-center justify-center text-[#F5B700]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-display text-white font-semibold text-base">
                Verifiable Cryptographic Micro-Credentials
              </h4>
              <p className="text-xs text-slate-300">
                Every certificate issued on Thozhil is SHA-256 anchored and publicly verifiable.
              </p>
            </div>
          </div>
          <Link
            href="/verify/certificate/sample"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#F5B700] hover:text-white transition-colors bg-white/10 px-4 py-2 rounded-lg border border-white/15"
          >
            <span>Verify Any Credential</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          {/* Brand Info (2 cols on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <ThozhilLogo variant="white" size="lg" />
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              The flagship student leadership and career acceleration platform.
              Bridging academic brilliance with global mentorship, practical campaigns,
              and verifiable industry recognition.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span>All Systems Operational &bull; 99.98% Uptime</span>
            </div>
          </div>

          {/* Navigation Columns */}
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="space-y-3">
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
                {col.title}
              </h4>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-slate-300 hover:text-white hover:underline transition-colors block py-0.5"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar: Copyright & Socials */}
      <div className="border-t border-white/10 bg-slate-950/40 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-400 text-center sm:text-left">
            <p>&copy; {new Date().getFullYear()} Thozhil Ambassador Platform. All rights reserved.</p>
            <p className="mt-1 text-[11px] text-slate-500">
              Engineered with excellence for university leaders worldwide.
            </p>
          </div>

          {/* Social Icons */}
          <div className="flex items-center space-x-3">
            {SOCIAL_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-white/10"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
