import { useEffect, useState } from 'react';
import { BLOG_POSTS } from '@/data/blogPosts';

export type Route =
  | '/'
  | '/portable-power-station-calculator'
  | '/about'
  | '/privacy'
  | '/terms'
  | '/contact'
  | '/blog'
  | '/blog/post'
  | '/404';

export interface RouteState {
  route: Route;
  blogSlug: string | null;
}

const VALID_BLOG_SLUGS = new Set(BLOG_POSTS.map((post) => post.slug));

export function routeToPath(route: Route, blogSlug?: string | null): string {
  if (route === '/blog/post' && blogSlug) return `/blog/${blogSlug}`;
  if (route === '/404') return '/404';
  return route;
}

export function parseRoute(pathOrHash?: string): RouteState {
  let target = pathOrHash;
  if (target === undefined && typeof window !== 'undefined') {
    if (window.location.hash && window.location.hash.startsWith('#/')) {
      target = window.location.hash.replace(/^#/, '');
    } else {
      target = window.location.pathname;
    }
  }

  const raw = (target ?? '/').replace(/^#/, '').split('?')[0].split('#')[0];
  const cleanPath = raw.replace(/\/+$/, '') || '/';

  if (cleanPath === '/') return { route: '/', blogSlug: null };
  if (cleanPath === '/portable-power-station-calculator') {
    return { route: '/portable-power-station-calculator', blogSlug: null };
  }
  if (cleanPath === '/about') return { route: '/about', blogSlug: null };
  if (cleanPath === '/privacy') return { route: '/privacy', blogSlug: null };
  if (cleanPath === '/terms') return { route: '/terms', blogSlug: null };
  if (cleanPath === '/contact') return { route: '/contact', blogSlug: null };
  if (cleanPath === '/blog') return { route: '/blog', blogSlug: null };
  if (cleanPath.startsWith('/blog/')) {
    const slug = cleanPath.slice('/blog/'.length);
    if (slug && VALID_BLOG_SLUGS.has(slug)) {
      return { route: '/blog/post', blogSlug: slug };
    }
    return { route: '/404', blogSlug: slug || null };
  }
  return { route: '/404', blogSlug: null };
}

export function useRouter(initialRoute?: RouteState): [RouteState, (route: Route, blogSlug?: string) => void] {
  const [state, setState] = useState<RouteState>(() => initialRoute ?? parseRoute());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Upgrade legacy hash routes (e.g. /#/blog) without breaking #config= share links
    if (window.location.hash.startsWith('#/')) {
      const legacyPath = window.location.hash.replace(/^#/, '');
      window.history.replaceState(null, '', legacyPath);
      setState(parseRoute(legacyPath));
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
    const targetPath = routeToPath(next, blogSlug);

    if (typeof window !== 'undefined') {
      if (window.location.pathname !== targetPath || window.location.hash.startsWith('#/')) {
        window.history.pushState(null, '', targetPath);
      }
      window.scrollTo(0, 0);
    }
    setState(parseRoute(targetPath));
  };

  return [state, navigate];
}
