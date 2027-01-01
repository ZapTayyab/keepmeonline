import { ArrowDown, CheckCircle2, Lock, ShieldCheck, Zap } from 'lucide-react';
import { HeroIllustration } from '@/components/hero/HeroIllustration';

interface HeroProps {
  onCalculate: () => void;
}

export function Hero({ onCalculate }: HeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-navy-900/10 bg-gradient-to-br from-[#f8fcfb] via-[#eff9f6] to-[#d9f0ea]">
      {/* Soft curved glacial-mint atmospheric waves inspired by reference */}
      <svg
        viewBox="0 0 1440 520"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M0 360C280 280 560 440 880 350C1140 278 1310 210 1440 190V520H0V360Z"
          fill="#c9ebe3"
          fillOpacity="0.45"
        />
        <path
          d="M0 430C320 350 610 490 960 395C1190 332 1340 290 1440 280V520H0V430Z"
          fill="#b4e4da"
          fillOpacity="0.32"
        />
        <path
          d="M680 0C860 110 1090 180 1440 120V0H680Z"
          fill="#e0f4ef"
          fillOpacity="0.7"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28 sm:pb-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700">
              <Zap className="h-4 w-4 text-teal-600" aria-hidden="true" />
              Power outage backup planner
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12] [text-wrap:balance]">
              Wi-Fi Router UPS &amp; Battery Backup Runtime Calculator
            </h1>
            <p className="mt-4 max-w-xl text-base text-navy-600 sm:text-lg leading-relaxed">
              <span className="block font-semibold text-navy-800">
                Will your backup power keep you online?
              </span>
              Estimate how long your router, laptop, and essentials can run&mdash;and discover what to switch off to last longer.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onCalculate}
                className="btn-primary text-base shadow-soft"
              >
                Calculate my backup
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-navy-700 sm:text-sm">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600" aria-hidden="true" />
                Free
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-teal-600" aria-hidden="true" />
                No signup
              </li>
              <li className="inline-flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-teal-600" aria-hidden="true" />
                Runs locally in your browser
              </li>
            </ul>
          </div>

          <figure className="relative lg:col-span-6">
            <div className="mx-auto max-w-xl">
              <HeroIllustration />
            </div>
            <figcaption className="mt-1 text-center text-xs font-medium text-navy-600/75 lg:pr-2 lg:text-right">
              Steady-load planning diagram · AC &amp; DC paths
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
