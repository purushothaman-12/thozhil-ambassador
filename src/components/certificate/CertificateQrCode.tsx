'use client';

import * as React from 'react';
import QRCode from 'qrcode';

interface CertificateQrCodeProps {
  url: string;
  size?: number;
  className?: string;
  darkColor?: string;
  lightColor?: string;
}

export function CertificateQrCode({
  url,
  size = 110,
  className = '',
  darkColor = '#0B3C5D',
  lightColor = '#FFFFFF',
}: CertificateQrCodeProps) {
  const [dataUrl, setDataUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    let isMounted = true;

    async function generate() {
      try {
        const generated = await QRCode.toDataURL(url, {
          width: size * 2, // 2x for sharp retina rendering
          margin: 1,
          color: {
            dark: darkColor,
            light: lightColor,
          },
          errorCorrectionLevel: 'M',
        });
        if (isMounted) {
          setDataUrl(generated);
        }
      } catch (err) {
        console.error('Failed to generate certificate QR code:', err);
      }
    }

    generate();

    return () => {
      isMounted = false;
    };
  }, [url, size, darkColor, lightColor]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200 animate-pulse ${className}`}
      >
        <span className="text-[9px] font-mono text-slate-400">QR Code</span>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center p-1.5 bg-white rounded-xl border-2 border-[#F5B700]/70 shadow-sm ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={dataUrl}
        alt="Cryptographic Verification QR Code"
        width={size}
        height={size}
        className="rounded object-contain"
      />
      <span className="text-[8px] font-mono font-bold tracking-wider text-[#0B3C5D] uppercase mt-1">
        Scan to Verify
      </span>
    </div>
  );
}
