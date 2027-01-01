import { describe, expect, it } from 'vitest';
import { BLOG_POSTS } from '@/data/blogPosts';
import { parseRoute, routeToPath } from '@/lib/router';
import { getSeoForRoute } from '@/lib/seo';

describe('parseRoute', () => {
  it('resolves all valid static and blog routes', () => {
    expect(parseRoute('/')).toEqual({ route: '/', blogSlug: null });
    expect(parseRoute('/portable-power-station-calculator')).toEqual({
      route: '/portable-power-station-calculator',
      blogSlug: null,
    });
    expect(parseRoute('/portable-power-station-calculator/')).toEqual({
      route: '/portable-power-station-calculator',
      blogSlug: null,
    });
    expect(parseRoute('/blog')).toEqual({ route: '/blog', blogSlug: null });
    expect(parseRoute('/blog/')).toEqual({ route: '/blog', blogSlug: null });
    expect(parseRoute('/about')).toEqual({ route: '/about', blogSlug: null });
    expect(parseRoute('/privacy')).toEqual({ route: '/privacy', blogSlug: null });
    expect(parseRoute('/terms')).toEqual({ route: '/terms', blogSlug: null });
    expect(parseRoute('/contact')).toEqual({ route: '/contact', blogSlug: null });

    for (const post of BLOG_POSTS) {
      expect(parseRoute(`/blog/${post.slug}`)).toEqual({ route: '/blog/post', blogSlug: post.slug });
    }
  });

  it('supports legacy hash routes while ignoring #config= share links', () => {
    expect(parseRoute('#/about')).toEqual({ route: '/about', blogSlug: null });
    expect(parseRoute('#/blog/inverter-efficiency-explained')).toEqual({
      route: '/blog/post',
      blogSlug: 'inverter-efficiency-explained',
    });
    expect(parseRoute('/#config=v1.abc')).toEqual({ route: '/', blogSlug: null });
  });

  it('routes unknown paths and unknown blog slugs to /404', () => {
    expect(parseRoute('/does-not-exist').route).toBe('/404');
    expect(parseRoute('/blog/unknown-article').route).toBe('/404');
  });

  it('serializes routes back to canonical paths', () => {
    expect(routeToPath('/')).toBe('/');
    expect(routeToPath('/portable-power-station-calculator')).toBe(
      '/portable-power-station-calculator'
    );
    expect(routeToPath('/blog/post', 'inverter-efficiency-explained')).toBe(
      '/blog/inverter-efficiency-explained'
    );
  });
});

describe('getSeoForRoute', () => {
  it('uses non-www https://keepmeonline.site canonicals on every indexable page and unique titles/descriptions', () => {
    const states = [
      { route: '/' as const, blogSlug: null },
      { route: '/portable-power-station-calculator' as const, blogSlug: null },
      { route: '/blog' as const, blogSlug: null },
      { route: '/about' as const, blogSlug: null },
      { route: '/privacy' as const, blogSlug: null },
      { route: '/terms' as const, blogSlug: null },
      { route: '/contact' as const, blogSlug: null },
      ...BLOG_POSTS.map((p) => ({ route: '/blog/post' as const, blogSlug: p.slug })),
    ];

    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const canonicals = new Set<string>();

    for (const state of states) {
      const meta = getSeoForRoute(state);
      expect(meta.canonical).toMatch(/^https:\/\/keepmeonline\.site\//);
      expect(meta.canonical).not.toContain('www.');
      expect(meta.ogImage).toBe('https://keepmeonline.site/og-image.jpg');
      expect(meta.robots).toBe('index, follow');
      expect(meta.title.toLowerCase()).not.toContain('load shedding');
      expect(meta.description.toLowerCase()).not.toContain('load shedding');
      titles.add(meta.title);
      descriptions.add(meta.description);
      canonicals.add(meta.canonical!);
    }

    expect(titles.size).toBe(states.length);
    expect(descriptions.size).toBe(states.length);
    expect(canonicals.size).toBe(states.length);
  });

  it('includes WebApplication and FAQPage schema on /portable-power-station-calculator', () => {
    const meta = getSeoForRoute({ route: '/portable-power-station-calculator', blogSlug: null });
    const types = meta.jsonLd.map((s) => s['@type']);
    expect(types).toContain('WebApplication');
    expect(types).toContain('FAQPage');
  });

  it('marks 404 pages as noindex with no canonical pointing to home', () => {
    const meta = getSeoForRoute({ route: '/404', blogSlug: null });
    expect(meta.robots).toBe('noindex, follow');
    expect(meta.canonical).toBeNull();
  });
});
