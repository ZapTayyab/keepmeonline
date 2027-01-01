import { useEffect, useState } from 'react';
import type { Route } from '@/lib/router';
import { AppLink } from '@/components/AppLink';
import {
  getStoredConsent,
  setStoredConsent,
  subscribeOpenConsentBanner,
} from '@/lib/consent';
import { applyTrackingConsent } from '@/lib/tracking';

interface CookieConsentBannerProps {
  navigate: (route: Route) => void;
}

export function CookieConsentBanner({ navigate }: CookieConsentBannerProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const existing = getStoredConsent();
    if (!existing) {
      setShow(true);
    } else {
      applyTrackingConsent(existing);
    }
    return subscribeOpenConsentBanner(() => setShow(true));
  }, []);

  const handleAccept = () => {
    setStoredConsent('accepted');
    applyTrackingConsent('accepted');
    setShow(false);
  };

  const handleDecline = () => {
    setStoredConsent('declined');
    applyTrackingConsent('declined');
    setShow(false);
  };

  if (!show) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent banner"
      className="no-print fixed bottom-0 left-0 right-0 z-50 border-t border-navy-900/15 bg-white/95 p-4 shadow-xl backdrop-blur-md sm:p-5"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-xs text-navy-700 sm:text-sm">
          We keep analytics and advertising scripts off until you opt in. Accept to allow Google Analytics (and Google AdSense when enabled) to use cookies. See our{' '}
          <AppLink
            to="/privacy"
            navigate={navigate}
            className="font-medium text-teal-700 underline hover:text-teal-800"
          >
            Privacy Policy
          </AppLink>{' '}
          and{' '}
          <AppLink
            to="/terms"
            navigate={navigate}
            className="font-medium text-teal-700 underline hover:text-teal-800"
          >
            Terms of Service
          </AppLink>.
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleDecline}
            className="rounded-md border border-navy-900/20 px-3 py-1.5 text-xs font-medium text-navy-700 transition-colors hover:bg-cream-100"
          >
            Decline Non-Essential
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="rounded-md bg-teal-600 px-4 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-teal-700"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
