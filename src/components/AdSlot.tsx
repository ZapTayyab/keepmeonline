import { useEffect, useState } from 'react';
import { siteConfig } from '@/config/site';
import { getStoredConsent, subscribeConsent, type ConsentChoice } from '@/lib/consent';

interface AdSlotProps {
  slotId: string;
  className?: string;
  format?: 'leaderboard' | 'rectangle' | 'square' | 'inline';
}

const FORMAT_DIMENSIONS: Record<string, { minHeight: string; label: string }> = {
  leaderboard: { minHeight: '90px', label: '728×90' },
  rectangle: { minHeight: '250px', label: '300×250' },
  square: { minHeight: '250px', label: '300×250' },
  inline: { minHeight: '120px', label: 'Fluid' },
};

/**
 * Reusable ad slot, AdSense-ready. Disabled by default.
 * Only renders when siteConfig.adsEnabled is true (VITE_ADS_ENABLED="true")
 * AND the user has accepted cookies in the consent banner.
 */
export function AdSlot({ slotId, className = '', format = 'leaderboard' }: AdSlotProps) {
  const [consent, setConsent] = useState<ConsentChoice | null>(null);

  useEffect(() => {
    setConsent(getStoredConsent());
    return subscribeConsent(setConsent);
  }, []);

  if (!siteConfig.adsEnabled || consent !== 'accepted') return null;

  const isDev = Boolean(import.meta.env?.DEV);
  const dims = FORMAT_DIMENSIONS[format] ?? FORMAT_DIMENSIONS.leaderboard;

  if (!isDev) {
    return (
      <div
        data-ad-slot={slotId}
        data-ad-format={format}
        data-ad-client={siteConfig.adSenseClientId}
        className={`ad-container ${className}`}
        style={{ minHeight: dims.minHeight }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-lg border border-dashed border-navy-900/20 bg-cream-100 text-center ${className}`}
      style={{ minHeight: dims.minHeight }}
      aria-label="Advertisement placeholder"
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-navy-600/50">
          Ad placeholder
        </p>
        <p className="mt-1 text-xs text-navy-600/40">
          {dims.label} · {slotId}
        </p>
      </div>
    </div>
  );
}
