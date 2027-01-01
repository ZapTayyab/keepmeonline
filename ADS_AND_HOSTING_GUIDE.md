# Keep Me Online — AdSense & Hosting Guide

This guide explains how to host **keepmeonline.site** and enable **Google AdSense** (and Google Analytics) with opt-in consent.

---

## 1. Hosting & Redirects

All valid pages (`/`, `/blog`, each `/blog/<slug>`, `/about`, `/privacy`, `/terms`, `/contact`) and `/404.html` are prerendered into static HTML during `npm run build`.

- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Canonical domain**: `https://keepmeonline.site` (non-www)
- **www redirect**: `public/_redirects` redirects `www.keepmeonline.site` to `keepmeonline.site` with HTTP `301`. On Cloudflare Pages, also enable the matching DNS/Redirect Rule at the edge so it executes even before Pages routing.
- **Real HTTP 404**: Because there is no catch-all `/* /index.html 200` rewrite, unknown paths and unknown blog slugs serve `dist/404.html` with HTTP `404`.
- **Shared calculator links**: Fragment links (`https://keepmeonline.site/#config=v1...`) remain supported on `/`.

---

## 2. Enabling Google AdSense

1. Confirm your Publisher ID in `public/ads.txt`:
   ```
   google.com, pub-3573180936971186, DIRECT, f08c47fec0942fa0
   ```
2. Set `VITE_ADS_ENABLED=true` in your hosting environment variables and rebuild.
3. Both Google Analytics (`G-2QMPWMSTBT`) and Google AdSense (`ca-pub-3573180936971186`) are consent-gated in `src/lib/tracking.ts` and only load after a visitor clicks **Accept All** in the cookie consent banner.

---

## 3. Verification Checklist

- [x] `public/robots.txt` points to `https://keepmeonline.site/sitemap.xml`.
- [x] `public/sitemap.xml` lists all 12 canonical non-www URLs with `<lastmod>`.
- [x] `public/ads.txt` configured with AdSense Publisher ID.
- [x] `public/favicon.svg` and `public/og-image.jpg` present.
- [x] Per-page `<title>`, `<meta name="description">`, canonical, OG, Twitter, and JSON-LD prerendered into static HTML.
- [x] Consent-gated Google Analytics and AdSense.
- [x] Production build & prerender succeed (`npm run build`).
