import { siteConfig } from '@/config/site';
import { getStoredConsent, type ConsentChoice } from '@/lib/consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const GA_SCRIPT_ID = 'kmo-ga-script';
const ADSENSE_SCRIPT_ID = 'kmo-adsense-script';

function ensureGtagStub() {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }
}

function loadAnalytics(): void {
  if (typeof document === 'undefined' || !siteConfig.gaMeasurementId) return;
  const disableKey = `ga-disable-${siteConfig.gaMeasurementId}` as const;
  window[disableKey] = false;

  ensureGtagStub();

  if (!document.getElementById(GA_SCRIPT_ID)) {
    const script = document.createElement('script');
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(siteConfig.gaMeasurementId)}`;
    document.head.appendChild(script);

    window.gtag?.('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    });
    window.gtag?.('js', new Date());
    window.gtag?.('config', siteConfig.gaMeasurementId, {
      anonymize_ip: true,
    });
  } else {
    window.gtag?.('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
    });
  }
}

function loadAdSense(): void {
  if (
    typeof document === 'undefined' ||
    !siteConfig.adsEnabled ||
    !siteConfig.adSenseClientId ||
    document.getElementById(ADSENSE_SCRIPT_ID)
  ) {
    return;
  }

  const script = document.createElement('script');
  script.id = ADSENSE_SCRIPT_ID;
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(siteConfig.adSenseClientId)}`;
  document.head.appendChild(script);
}

function revokeTracking(): void {
  if (typeof window === 'undefined') return;
  if (siteConfig.gaMeasurementId) {
    const disableKey = `ga-disable-${siteConfig.gaMeasurementId}` as const;
    window[disableKey] = true;
  }
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  }
}

export function applyTrackingConsent(choice: ConsentChoice | null): void {
  if (typeof window === 'undefined') return;
  if (choice === 'accepted') {
    loadAnalytics();
    if (siteConfig.adsEnabled) {
      loadAdSense();
    }
  } else {
    revokeTracking();
  }
}

export function initTrackingFromStoredConsent(): void {
  applyTrackingConsent(getStoredConsent());
}

export function trackPageView(path: string, title: string): void {
  if (typeof window === 'undefined') return;
  if (getStoredConsent() !== 'accepted') return;
  if (typeof window.gtag !== 'function' || !siteConfig.gaMeasurementId) return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title,
  });
}
