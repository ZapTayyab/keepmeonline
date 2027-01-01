import { renderToString } from 'react-dom/server';
import App from './App';
import { BLOG_POSTS } from './data/blogPosts';
import type { RouteState } from './lib/router';
import { getSeoForRoute, renderSeoHeadTags } from './lib/seo';

export interface PrerenderTarget {
  outFile: string;
  routeState: RouteState;
}

export function getPrerenderTargets(): PrerenderTarget[] {
  const staticTargets: PrerenderTarget[] = [
    { outFile: 'index.html', routeState: { route: '/', blogSlug: null } },
    {
      outFile: 'portable-power-station-calculator/index.html',
      routeState: { route: '/portable-power-station-calculator', blogSlug: null },
    },
    { outFile: 'blog/index.html', routeState: { route: '/blog', blogSlug: null } },
    { outFile: 'about/index.html', routeState: { route: '/about', blogSlug: null } },
    { outFile: 'privacy/index.html', routeState: { route: '/privacy', blogSlug: null } },
    { outFile: 'terms/index.html', routeState: { route: '/terms', blogSlug: null } },
    { outFile: 'contact/index.html', routeState: { route: '/contact', blogSlug: null } },
    { outFile: '404.html', routeState: { route: '/404', blogSlug: null } },
  ];

  const blogTargets: PrerenderTarget[] = BLOG_POSTS.map((post) => ({
    outFile: `blog/${post.slug}/index.html`,
    routeState: { route: '/blog/post', blogSlug: post.slug },
  }));

  return [...staticTargets, ...blogTargets];
}

export function renderRoute(routeState: RouteState): { html: string; headTags: string } {
  const html = renderToString(<App initialRoute={routeState} />);
  const headTags = renderSeoHeadTags(getSeoForRoute(routeState));
  return { html, headTags };
}
