'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Menu,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Compass,
  Trophy,
  Calendar,
  BookOpen,
  HelpCircle,
  Mail,
} from 'lucide-react';
import { ThozhilLogo } from '@/components/ui/ThozhilLogo';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'About', href: '/about', icon: Compass },
  { label: 'Program', href: '/program', icon: Sparkles },
  { label: 'Events', href: '/events', icon: Calendar },
  { label: 'Leaderboard', href: '/leaderboard', icon: Trophy },
  { label: 'Resources', href: '/resources', icon: BookOpen },
  { label: 'FAQ', href: '/faq', icon: HelpCircle },
  { label: 'Contact', href: '/contact', icon: Mail },
];

const DESKTOP_NAV_LINKS = NAV_LINKS.filter((item) => item.href !== '/');

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const pathname = usePathname();

  // Track scroll position for subtle elevation shadow
  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer on route change
  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-200 border-b',
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-slate-200'
          : 'bg-white/90 backdrop-blur-sm border-slate-200/60'
      )}
    >
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
        <div className="flex items-center justify-between h-22 lg:h-24">
          {/* Brand Logo */}
          <div className="flex items-center">
            <ThozhilLogo href="/" size="md" />
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-2 xl:gap-3 2xl:gap-4">
            {/* Dedicated Home Button */}
            <Link
              href="/"
              className={cn(
                'rounded-xl px-4 py-2 text-sm font-semibold inline-flex items-center gap-2 transition-all border shadow-xs',
                pathname === '/'
                  ? 'bg-[#1A9BD7] text-white border-[#1A9BD7] shadow-sm hover:bg-[#0A5C8F]'
                  : 'border-slate-200 bg-slate-50 text-[#0B3C5D] hover:bg-[#E6F4FB] hover:text-[#0A5C8F] hover:border-[#1A9BD7]/40'
              )}
            >
              <Home className={cn('h-4 w-4', pathname === '/' ? 'text-white' : 'text-[#1A9BD7]')} />
              <span>Home</span>
            </Link>

            {DESKTOP_NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'relative px-3 xl:px-3.5 2xl:px-4 py-2 text-sm xl:text-[15px] font-medium rounded-xl transition-colors duration-150',
                    isActive
                      ? 'text-[#0B3C5D] font-semibold bg-[#E6F4FB]'
                      : 'text-slate-600 hover:text-[#0B3C5D] hover:bg-slate-100/70'
                  )}
                >
                  {item.label}
                  {isActive && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute bottom-0 left-3 right-3 xl:left-3.5 xl:right-3.5 2xl:left-4 2xl:right-4 h-0.5 bg-[#1A9BD7] rounded-full"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action CTAs */}
          <div className="hidden sm:flex items-center gap-3 xl:gap-4">
            <Link href="/verify/certificate/sample" className="hidden xl:inline-flex">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs xl:text-sm text-slate-600 hover:text-[#0B3C5D] px-3 py-2"
                leftIcon={<ShieldCheck className="h-4 w-4 text-[#1A9BD7]" />}
              >
                Verify Certificate
              </Button>
            </Link>

            <Link href="/login">
              <Button variant="outline" size="sm" className="px-4 py-2 text-sm font-medium">
                Login
              </Button>
            </Link>

            <Link href="/login">
              <Button
                variant="primary"
                size="sm"
                className="px-4.5 py-2 text-sm font-semibold shadow-xs"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Apply as Ambassador
              </Button>
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex lg:hidden items-center space-x-2">
            <Link href="/login" className="sm:hidden">
              <Button variant="primary" size="sm">
                Apply
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1A9BD7]"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-slate-200 bg-white shadow-xl overflow-hidden"
          >
            <div className="px-4 pt-3 pb-6 space-y-2">
              <div className="grid grid-cols-1 gap-1">
                {NAV_LINKS.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-[#E6F4FB] text-[#0A5C8F] font-semibold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B3C5D]'
                      )}
                    >
                      <Icon className={cn('h-4 w-4', isActive ? 'text-[#1A9BD7]' : 'text-slate-400')} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
                <Link href="/login" className="w-full">
                  <Button variant="outline" className="w-full justify-center">
                    Sign In to Portal
                  </Button>
                </Link>
                <Link href="/login" className="w-full">
                  <Button variant="primary" className="w-full justify-center" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Apply as Ambassador
                  </Button>
                </Link>
                <Link href="/verify/certificate/sample" className="w-full text-center">
                  <span className="text-xs text-slate-500 hover:text-[#0B3C5D] underline inline-flex items-center gap-1 justify-center py-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#1A9BD7]" />
                    Verify a Certificate
                  </span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
