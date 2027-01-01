export type ConsentChoice = 'accepted' | 'declined';

export const CONSENT_STORAGE_KEY = 'kmo_cookie_consent_v1';

type ConsentListener = (choice: ConsentChoice | null) => void;
type BannerListener = () => void;

const consentListeners = new Set<ConsentListener>();
const bannerListeners = new Set<BannerListener>();

export function getStoredConsent(): ConsentChoice | null {
  if (typeof window === 'undefined') return null;
  try {
    const value = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (value === 'accepted' || value === 'declined') return value;
    return null;
  } catch {
    return null;
  }
}

export function setStoredConsent(choice: ConsentChoice): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Storage may be disabled; notify listeners for the current session.
    }
  }
  consentListeners.forEach((listener) => listener(choice));
}

export function subscribeConsent(listener: ConsentListener): () => void {
  consentListeners.add(listener);
  return () => {
    consentListeners.delete(listener);
  };
}

export function openConsentBanner(): void {
  bannerListeners.forEach((listener) => listener());
}

export function subscribeOpenConsentBanner(listener: BannerListener): () => void {
  bannerListeners.add(listener);
  return () => {
    bannerListeners.delete(listener);
  };
}
