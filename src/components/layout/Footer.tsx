import { Mail } from 'lucide-react';
import type { Route } from '@/lib/router';
import { AppLink } from '@/components/AppLink';
import { LogoMark } from '@/components/layout/LogoMark';
import { siteConfig } from '@/config/site';
import { openConsentBanner } from '@/lib/consent';

interface FooterProps {
  navigate: (route: Route, blogSlug?: string) => void;
}

export function Footer({ navigate }: FooterProps) {
  const year = 2026;
  const email = siteConfig.contactEmail;

  return (
    <footer className="no-print border-t border-navy-900/10 bg-white/80">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-sm text-navy-600">
            <LogoMark className="h-6 w-6 shrink-0" />
            <span>{siteConfig.name} — a free power outage backup planner.</span>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <li><AppLink to="/portable-power-station-calculator" navigate={navigate} className="text-navy-600 hover:text-teal-700">Power Station</AppLink></li>
              <li><AppLink to="/blog" navigate={navigate} className="text-navy-600 hover:text-teal-700">Blog</AppLink></li>
              <li><AppLink to="/about" navigate={navigate} className="text-navy-600 hover:text-teal-700">About</AppLink></li>
              <li><AppLink to="/privacy" navigate={navigate} className="text-navy-600 hover:text-teal-700">Privacy</AppLink></li>
              <li><AppLink to="/terms" navigate={navigate} className="text-navy-600 hover:text-teal-700">Terms</AppLink></li>
              <li><AppLink to="/contact" navigate={navigate} className="text-navy-600 hover:text-teal-700">Contact</AppLink></li>
              <li>
                <button
                  type="button"
                  onClick={openConsentBanner}
                  className="text-navy-600 hover:text-teal-700"
                >
                  Cookie settings
                </button>
              </li>
            </ul>
          </nav>
        </div>
        <div className="mt-4 flex flex-col gap-2 border-t border-navy-900/5 pt-4 text-xs text-navy-600/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Planning estimate only. Actual runtime varies with battery condition, temperature, discharge rate, and equipment limits.
          </p>
          <div className="flex shrink-0 items-center gap-1">
            <span>Contact:</span>
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-1 font-medium text-teal-700 underline hover:text-teal-800"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {email}
            </a>
          </div>
        </div>
        <p className="mt-2 text-xs text-navy-600/60">© {year} {siteConfig.name}.</p>
      </div>
    </footer>
  );
}
