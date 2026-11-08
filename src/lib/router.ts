import { useEffect, useState } from 'react';

export type Route = '/' | '/about' | '/privacy' | '/terms' | '/contact' | '/blog' | '/blog/post';

export interface RouteState {
  route: Route;
  blogSlug: string | null;
}

export function parseRoute(pathOrHash?: string): RouteState {
  let target = pathOrHash;
  if (!target && typeof window !== 'undefined') {
    // If there is a legacy hash route (e.g. #/about or #/blog/slug), prioritize and support it
    if (window.location.hash && !window.location.hash.startsWith('#config=')) {
      target = window.location.hash.replace(/^#/, '');
    } else {
      target = window.location.pathname;
    }
  }

  const cleanPath = (target || '/').replace(/^#/, '').split('?')[0].replace(/\/+$/, '') || '/';

  if (cleanPath === '/about') return { route: '/about', blogSlug: null };
  if (cleanPath === '/privacy') return { route: '/privacy', blogSlug: null };
  if (cleanPath === '/terms') return { route: '/terms', blogSlug: null };
  if (cleanPath === '/contact') return { route: '/contact', blogSlug: null };
  if (cleanPath === '/blog') return { route: '/blog', blogSlug: null };
  if (cleanPath.startsWith('/blog/')) {
    const slug = cleanPath.replace('/blog/', '');
    if (slug) return { route: '/blog/post', blogSlug: slug };
  }
  return { route: '/', blogSlug: null };
}

export function useRouter(): [RouteState, (route: Route, blogSlug?: string) => void] {
  const [state, setState] = useState<RouteState>(() => parseRoute());

  useEffect(() => {
    // If arrived via a legacy hash route (e.g. keepmeonline.site/#/blog), upgrade to clean path without reload
    if (window.location.hash && !window.location.hash.startsWith('#config=')) {
      const legacyPath = window.location.hash.replace(/^#/, '');
      if (legacyPath.startsWith('/')) {
        window.history.replaceState(null, '', legacyPath);
        setState(parseRoute(legacyPath));
      }
    }

    const onPopState = () => {
      setState(parseRoute(window.location.pathname));
    };

    const onHashChange = () => {
      if (window.location.hash.startsWith('#config=')) return;
      if (window.location.hash.startsWith('#/')) {
        const legacy = window.location.hash.replace(/^#/, '');
        window.history.replaceState(null, '', legacy);
        setState(parseRoute(legacy));
      }
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onHashChange);

    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  const navigate = (next: Route, blogSlug?: string) => {
    let targetPath = next as string;
    if (next === '/blog/post' && blogSlug) {
      targetPath = `/blog/${blogSlug}`;
    }

    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    setState(parseRoute(targetPath));
    window.scrollTo(0, 0);
  };

  return [state, navigate];
}
