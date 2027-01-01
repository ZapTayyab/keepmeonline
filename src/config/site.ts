export interface SiteConfig {
  name: string;
  productionUrl: string;
  contactEmail: string;
  gaMeasurementId: string;
  adSenseClientId: string;
  ogImagePath: string;
  ogImageWidth: number;
  ogImageHeight: number;
  adsEnabled: boolean;
}

function readAdsEnabled(): boolean {
  try {
    return (import.meta.env?.VITE_ADS_ENABLED ?? '') === 'true';
  } catch {
    return false;
  }
}

export const siteConfig: SiteConfig = {
  name: 'Keep Me Online',
  productionUrl: 'https://keepmeonline.site',
  contactEmail: 'zammer.productions01@gmail.com',
  gaMeasurementId: 'G-2QMPWMSTBT',
  adSenseClientId: 'ca-pub-3573180936971186',
  ogImagePath: '/og-image.jpg',
  ogImageWidth: 1376,
  ogImageHeight: 768,
  adsEnabled: readAdsEnabled(),
};

export function canonicalUrl(path: string): string {
  const base = siteConfig.productionUrl.replace(/\/$/, '');
  if (!path || path === '/') return `${base}/`;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized.replace(/\/+$/, '')}`;
}

export function ogImageUrl(): string {
  return `${siteConfig.productionUrl.replace(/\/$/, '')}${siteConfig.ogImagePath}`;
}
