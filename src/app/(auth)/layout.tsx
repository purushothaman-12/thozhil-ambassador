import * as React from 'react';
import Link from 'next/link';
import { ThozhilLogo } from '@/components/ui/ThozhilLogo';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-[#E6F4FB]/40 via-white to-slate-50 relative overflow-hidden">
      {/* Subtle geometric background grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#1A9BD7_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

      {/* Top Navbar Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
        <ThozhilLogo href="/" size="md" />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0A5C8F] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Main Centered Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-md">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 border-t border-slate-100 text-center text-xs text-slate-500">
        <div className="flex items-center justify-center gap-1 mb-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[#1B7F4B]" />
          <span>Secured by Thozhil Verification Authority</span>
        </div>
        <div className="flex items-center justify-center gap-4 mt-2">
          <Link href="/legal#terms" className="hover:underline">Terms</Link>
          <span>•</span>
          <Link href="/legal#privacy" className="hover:underline">Privacy Policy</Link>
          <span>•</span>
          <Link href="/contact" className="hover:underline">Support</Link>
        </div>
      </footer>
    </div>
  );
}
