import type { Metadata, Viewport } from 'next';
import { Baloo_2 } from 'next/font/google';
import './globals.css';
import ServiceWorkerRegister from '@/components/pwa/ServiceWorkerRegister';

const baloo = Baloo_2({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-baloo',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://thozhil.org';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Thozhil Ambassador Platform | Empowering Next-Gen Leaders',
    template: '%s | Thozhil Ambassador',
  },
  description:
    'Join the Thozhil Campus Ambassador Program. Develop leadership skills, organize tech events, earn rewards, and connect with industry leaders across Tamil Nadu and India.',
  keywords: [
    'Thozhil',
    'Campus Ambassador',
    'Student Leadership',
    'Internships',
    'Skill Development',
    'Tech Events',
    'Tamil Nadu',
    'Career Growth',
  ],
  authors: [{ name: 'Thozhil Platform Team', url: siteUrl }],
  creator: 'Thozhil',
  publisher: 'Thozhil Organization',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/icons/icon.svg',
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Thozhil Ambassador',
    title: 'Thozhil Ambassador Platform | Empowering Next-Gen Leaders',
    description:
      'Join the Thozhil Campus Ambassador Program. Develop leadership skills, organize tech events, earn rewards, and connect with industry leaders.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Thozhil Ambassador Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Thozhil Ambassador Platform | Empowering Next-Gen Leaders',
    description:
      'Join the Thozhil Campus Ambassador Program. Develop leadership skills, organize tech events, earn rewards, and connect with industry leaders.',
    creator: '@ThozhilOrg',
    images: ['/og-image.png'],
  },
  appleWebApp: {
    capable: true,
    title: 'Thozhil Ambassador',
    statusBarStyle: 'default',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#1A9BD7',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${baloo.variable} ${baloo.className}`}>
      <head>
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-icon.png" />
      </head>
      <body className={`${baloo.variable} ${baloo.className} min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-cyan-500 selection:text-white`}>
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
