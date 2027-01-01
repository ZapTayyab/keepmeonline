import { BLOG_POSTS } from '@/data/blogPosts';
import { canonicalUrl, ogImageUrl, siteConfig } from '@/config/site';
import { routeToPath, type RouteState } from '@/lib/router';

export interface PageSeoMeta {
  title: string;
  description: string;
  canonical: string | null;
  ogType: 'website' | 'article';
  ogImage: string;
  robots: string;
  publishedTime?: string;
  jsonLd: Array<Record<string, unknown>>;
}

const HOME_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: 'Is my data sent to a server?',
    answer:
      "No. All your inputs stay in your browser. Settings are saved to your device's local storage. Share links encode your settings in the link itself, not on a server.",
  },
  {
    question: 'What is the usable battery percentage?',
    answer:
      "It models how much of the battery's total (nominal) energy you can actually use before hitting the manufacturer's discharge limit. The default 80% is an editable example, not a recommendation.",
  },
  {
    question: 'Why is my runtime shorter than I expected?',
    answer:
      'Inverter conversion losses, inverter idle draw, and the planning reserve all reduce the energy available to your devices. A 500 Wh battery with 80% usable and 10% reserve only delivers 360 Wh to spend.',
  },
  {
    question: 'Should I use AC or DC for my device?',
    answer:
      'If your device plugs into a wall outlet through the inverter, choose AC. If it connects directly to the battery (such as a 12 V device on a DC port), choose DC. DC avoids inverter losses.',
  },
  {
    question: 'What does "duty percentage" mean?',
    answer:
      'It is the share of time a device draws the entered wattage. A laptop at 50% duty draws its rated power half the time and nothing the other half. Leave at 100% if unsure.',
  },
  {
    question: 'Can I share my setup with someone?',
    answer:
      'Yes. Use "Share link" to put a link on your clipboard. The link contains your settings encoded in the URL fragment. Anyone who opens it can read your configuration.',
  },
];

export const PORTABLE_STATION_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: 'How do I pick the right portable power station size in Wh?',
    answer:
      'Add up the wattage of everything you want to run, adjust for inverter or DC efficiency and any standby draw, multiply by your target outage hours, and divide by your usable battery share and safety buffer. Always round up to the next common capacity bracket.',
  },
  {
    question: 'Why does the calculator recommend more Wh than my devices use?',
    answer:
      'Real batteries rarely deliver 100% of their label rating during an outage. AC inverter conversion losses, inverter standby draw, battery usable limits, and a planning buffer all require extra stored energy up front.',
  },
  {
    question: 'What is the difference between Wh capacity and W inverter rating?',
    answer:
      'Watt-hours (Wh) tell you how long a power station can run your gear. Watts (W) tell you how much AC power it can supply at the same moment. Make sure both numbers cover your planned devices.',
  },
  {
    question: 'When should I raise the AC inverter headroom multiplier?',
    answer:
      'Leave it at 1.0× for steady electronics like routers, modems, laptops, and LED lights. Increase it (for example to 1.5× or 2.0×) if you want extra margin for devices with brief startup surges.',
  },
  {
    question: 'Are the default percentages manufacturer specifications?',
    answer:
      'No. The default 80% usable share, 10% safety buffer, 85% AC efficiency, and 95% DC efficiency are editable example assumptions. Replace them with figures from your power station manual when available.',
  },
];

export { HOME_FAQS };

export function getSeoForRoute(state: RouteState): PageSeoMeta {
  const image = ogImageUrl();
  const baseUrl = canonicalUrl('/');

  if (state.route === '/') {
    return {
      title: 'Wi-Fi Router UPS & Battery Backup Calculator | Keep Me Online',
      description:
        'Estimate battery backup runtime for Wi-Fi routers, fiber modems/ONTs, laptops, and home office gear during a power outage using Wh, V×Ah, and efficiency.',
      canonical: baseUrl,
      ogType: 'website',
      ogImage: image,
      robots: 'index, follow',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Keep Me Online - Router UPS & Battery Backup Calculator',
          url: baseUrl,
          description:
            'Free browser-based calculator to estimate UPS, mini UPS, and portable power station battery runtime for Wi-Fi routers, fiber modems/ONTs, and laptops during a power outage.',
          applicationCategory: 'UtilityApplication',
          operatingSystem: 'All',
          browserRequirements: 'Requires JavaScript for interactive calculation.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          featureList: [
            'Wi-Fi router and home office battery runtime estimation',
            'Watt-hour (Wh) and Volts × Amp-hours (V × Ah) input modes',
            'Usable capacity, reserve, AC/DC efficiency, and idle draw modeling',
            'Essential-only and device switch-off scenario comparisons',
          ],
          author: {
            '@type': 'Organization',
            name: siteConfig.name,
            url: baseUrl,
            email: siteConfig.contactEmail,
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: HOME_FAQS.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        },
      ],
    };
  }

  if (state.route === '/portable-power-station-calculator') {
    const url = canonicalUrl('/portable-power-station-calculator');
    return {
      title: 'Portable Power Station Size Calculator (Wh & W) | Keep Me Online',
      description:
        'Calculate what size portable power station (Wh and AC inverter watts) you need for a power outage, with editable assumptions, exact formula, worked examples, and FAQ.',
      canonical: url,
      ogType: 'website',
      ogImage: image,
      robots: 'index, follow',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Keep Me Online - Portable Power Station Size Calculator',
          url,
          description:
            'Free browser-based calculator to estimate the portable power station capacity (Wh) and AC inverter wattage needed for your devices during a power outage.',
          applicationCategory: 'UtilityApplication',
          operatingSystem: 'All',
          browserRequirements: 'Requires JavaScript for interactive calculation.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          featureList: [
            'Minimum portable power station Wh calculation',
            'Common capacity bracket recommendation with estimated runtime',
            'Editable usable capacity, safety buffer, AC/DC efficiency, and standby draw',
            'Live step-by-step formula breakdown',
          ],
          author: {
            '@type': 'Organization',
            name: siteConfig.name,
            url: baseUrl,
            email: siteConfig.contactEmail,
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: PORTABLE_STATION_FAQS.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        },
      ],
    };
  }

  if (state.route === '/blog') {
    const url = canonicalUrl('/blog');
    return {
      title: 'Power Outage Backup Guides & Blog | Keep Me Online',
      description:
        'Practical guides on router UPS sizing, Wh vs Ah battery ratings, inverter efficiency, and keeping your internet online during a power outage.',
      canonical: url,
      ogType: 'website',
      ogImage: image,
      robots: 'index, follow',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Keep Me Online Blog',
          url,
          description:
            'Practical guides on battery backup, inverters, and keeping your internet online during a power outage.',
        },
      ],
    };
  }

  if (state.route === '/blog/post' && state.blogSlug) {
    const post = BLOG_POSTS.find((p) => p.slug === state.blogSlug);
    if (post) {
      const url = canonicalUrl(routeToPath('/blog/post', post.slug));
      return {
        title: post.seoTitle,
        description: post.seoDescription,
        canonical: url,
        ogType: 'article',
        ogImage: image,
        robots: 'index, follow',
        publishedTime: post.date,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title,
            description: post.seoDescription,
            datePublished: post.date,
            dateModified: post.date,
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': url,
            },
            image,
            author: {
              '@type': 'Organization',
              name: siteConfig.name,
              url: baseUrl,
            },
            publisher: {
              '@type': 'Organization',
              name: siteConfig.name,
              url: baseUrl,
            },
          },
        ],
      };
    }
  }

  if (state.route === '/about') {
    const url = canonicalUrl('/about');
    return {
      title: 'About Keep Me Online – Battery Backup Runtime Planner',
      description:
        'Learn how Keep Me Online models battery backup runtime for Wi-Fi routers and remote work gear during power outages, plus model assumptions and limitations.',
      canonical: url,
      ogType: 'website',
      ogImage: image,
      robots: 'index, follow',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'AboutPage',
          name: 'About Keep Me Online',
          url,
        },
      ],
    };
  }

  if (state.route === '/privacy') {
    const url = canonicalUrl('/privacy');
    return {
      title: 'Privacy Policy | Keep Me Online',
      description:
        'How Keep Me Online handles browser-side calculations, local storage, cookie consent, Google Analytics, and Google AdSense.',
      canonical: url,
      ogType: 'website',
      ogImage: image,
      robots: 'index, follow',
      jsonLd: [],
    };
  }

  if (state.route === '/terms') {
    const url = canonicalUrl('/terms');
    return {
      title: 'Terms of Service | Keep Me Online',
      description:
        'Terms of service and planning-estimate disclaimer for using the Keep Me Online battery backup runtime calculator and guides.',
      canonical: url,
      ogType: 'website',
      ogImage: image,
      robots: 'index, follow',
      jsonLd: [],
    };
  }

  if (state.route === '/contact') {
    const url = canonicalUrl('/contact');
    return {
      title: 'Contact | Keep Me Online',
      description:
        'Get in touch with Keep Me Online for questions, corrections, or feedback about the battery backup runtime calculator.',
      canonical: url,
      ogType: 'website',
      ogImage: image,
      robots: 'index, follow',
      jsonLd: [],
    };
  }

  return {
    title: 'Page Not Found (404) | Keep Me Online',
    description:
      'The page you requested could not be found on Keep Me Online. Return to the battery backup calculator or browse our power outage guides.',
    canonical: null,
    ogType: 'website',
    ogImage: image,
    robots: 'noindex, follow',
    jsonLd: [],
  };
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderSeoHeadTags(meta: PageSeoMeta): string {
  const lines: string[] = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="robots" content="${escapeAttr(meta.robots)}" />`,
    `<meta name="author" content="${escapeAttr(siteConfig.name)}" />`,
    `<meta name="theme-color" content="#0b7b69" />`,
  ];

  if (meta.canonical) {
    lines.push(`<link rel="canonical" href="${escapeAttr(meta.canonical)}" />`);
  }

  lines.push(
    `<meta property="og:site_name" content="${escapeAttr(siteConfig.name)}" />`,
    `<meta property="og:type" content="${escapeAttr(meta.ogType)}" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:image" content="${escapeAttr(meta.ogImage)}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="${siteConfig.ogImageWidth}" />`,
    `<meta property="og:image:height" content="${siteConfig.ogImageHeight}" />`,
    `<meta property="og:image:alt" content="Keep Me Online battery backup and Wi-Fi router UPS runtime calculator" />`
  );

  if (meta.canonical) {
    lines.push(`<meta property="og:url" content="${escapeAttr(meta.canonical)}" />`);
  }

  if (meta.publishedTime) {
    lines.push(`<meta property="article:published_time" content="${escapeAttr(meta.publishedTime)}" />`);
  }

  lines.push(
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(meta.ogImage)}" />`
  );

  if (meta.canonical) {
    lines.push(`<meta name="twitter:url" content="${escapeAttr(meta.canonical)}" />`);
  }

  for (const schema of meta.jsonLd) {
    const safeJson = JSON.stringify(schema).replace(/</g, '\\u003c');
    lines.push(`<script type="application/ld+json" data-kmo-seo="true">${safeJson}</script>`);
  }

  return lines.join('\n    ');
}

function upsertMeta(selector: string, attrs: Record<string, string>, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeIfExists(selector: string): void {
  document.head.querySelector(selector)?.remove();
}

export function applyPageSeo(meta: PageSeoMeta): void {
  if (typeof document === 'undefined') return;

  document.title = meta.title;
  upsertMeta('meta[name="description"]', { name: 'description' }, meta.description);
  upsertMeta('meta[name="robots"]', { name: 'robots' }, meta.robots);

  const canonicalEl = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (meta.canonical) {
    if (canonicalEl) {
      canonicalEl.setAttribute('href', meta.canonical);
    } else {
      const link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      link.setAttribute('href', meta.canonical);
      document.head.appendChild(link);
    }
  } else {
    canonicalEl?.remove();
  }

  upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name' }, siteConfig.name);
  upsertMeta('meta[property="og:type"]', { property: 'og:type' }, meta.ogType);
  upsertMeta('meta[property="og:title"]', { property: 'og:title' }, meta.title);
  upsertMeta('meta[property="og:description"]', { property: 'og:description' }, meta.description);
  upsertMeta('meta[property="og:image"]', { property: 'og:image' }, meta.ogImage);

  if (meta.canonical) {
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, meta.canonical);
    upsertMeta('meta[name="twitter:url"]', { name: 'twitter:url' }, meta.canonical);
  } else {
    removeIfExists('meta[property="og:url"]');
    removeIfExists('meta[name="twitter:url"]');
  }

  if (meta.publishedTime) {
    upsertMeta('meta[property="article:published_time"]', { property: 'article:published_time' }, meta.publishedTime);
  } else {
    removeIfExists('meta[property="article:published_time"]');
  }

  upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card' }, 'summary_large_image');
  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, meta.title);
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, meta.description);
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, meta.ogImage);

  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((node) => node.remove());
  for (const schema of meta.jsonLd) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-kmo-seo', 'true');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}
