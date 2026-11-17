import * as React from 'react';
import { Navbar, Footer, CookieConsentBanner } from '@/components/layout';
import { AiAssistantWidget } from '@/components/ai/AiAssistantWidget';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-[#1A9BD7]/20 selection:text-[#0B3C5D]">
      <Navbar />
      <main className="flex-1 w-full">{children}</main>
      <Footer />
      <CookieConsentBanner />
      <AiAssistantWidget />
    </div>
  );
}
