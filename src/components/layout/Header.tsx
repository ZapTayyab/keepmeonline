import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { Route } from '@/lib/router';
import { AppLink } from '@/components/AppLink';
import { LogoMark } from '@/components/layout/LogoMark';

interface HeaderProps {
  currentRoute: string;
  navigate: (route: Route, blogSlug?: string) => void;
}

const NAV_ITEMS: Array<{ route: Route; label: string }> = [
  { route: '/', label: 'Calculator' },
  { route: '/portable-power-station-calculator', label: 'Power Station' },
  { route: '/blog', label: 'Blog' },
  { route: '/about', label: 'About' },
  { route: '/privacy', label: 'Privacy' },
  { route: '/terms', label: 'Terms' },
  { route: '/contact', label: 'Contact' },
];

export function Header({ currentRoute, navigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="no-print fixed top-3 left-0 right-0 z-40 mx-auto max-w-6xl px-4 pointer-events-none sm:px-6">
      <div className="relative pointer-events-auto rounded-2xl border border-white/80 bg-white/90 px-4 py-2.5 shadow-soft backdrop-blur-xl ring-1 ring-navy-900/5 transition-all duration-200 hover:bg-white/95 sm:px-6 sm:py-3">
        <div className="flex items-center justify-between gap-6">
          <AppLink
            to="/"
            navigate={navigate}
            onClick={closeMenu}
            className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap font-semibold text-navy-900 transition"
            aria-label="Keep Me Online home"
          >
            <LogoMark className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-105" />
            <span className="text-[17px] font-bold tracking-tight text-navy-900">
              Keep Me Online
            </span>
          </AppLink>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-0.5 lg:gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.route === currentRoute ||
                  (item.route === '/blog' && currentRoute === '/blog/post');
                return (
                  <li key={item.route}>
                    <AppLink
                      to={item.route}
                      navigate={navigate}
                      className={`relative block whitespace-nowrap shrink-0 rounded-xl px-2.5 py-1.5 text-sm font-medium transition-all duration-150 lg:px-3.5 ${
                        isActive
                          ? 'bg-teal-100/80 text-teal-800 font-semibold'
                          : 'text-navy-700 hover:bg-teal-50 hover:text-teal-800'
                      }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      {item.label}
                    </AppLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl p-2 text-navy-700 hover:bg-navy-900/5 hover:text-navy-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu with matching Glassmorphism */}
        {mobileMenuOpen && (
          <div className="mt-3 border-t border-navy-900/10 pt-3 md:hidden animate-fade-in">
            <div className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.route === currentRoute ||
                  (item.route === '/blog' && currentRoute === '/blog/post');
                return (
                  <AppLink
                    key={item.route}
                    to={item.route}
                    navigate={navigate}
                    onClick={closeMenu}
                    className={`block w-full rounded-xl px-3.5 py-2.5 text-left text-base font-medium transition ${
                      isActive
                        ? 'bg-teal-600/10 text-teal-800 font-semibold'
                        : 'text-navy-700 hover:bg-navy-900/5'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {item.label}
                  </AppLink>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
