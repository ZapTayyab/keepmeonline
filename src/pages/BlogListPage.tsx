import { ArrowRight } from 'lucide-react';
import type { Route } from '@/lib/router';
import { BLOG_POSTS } from '@/data/blogPosts';
import { AdSlot } from '@/components/AdSlot';
import { AppLink } from '@/components/AppLink';

interface BlogListPageProps {
  navigate: (route: Route, blogSlug?: string) => void;
}

export function BlogListPage({ navigate }: BlogListPageProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28">
      <AppLink
        to="/"
        navigate={navigate}
        className="text-sm font-medium text-teal-600 hover:text-teal-700"
      >
        ← Back to calculator
      </AppLink>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy-900">Power outage backup blog</h1>
      <p className="mt-3 text-lg text-navy-600">
        Practical guides on battery backup, inverters, and keeping your internet online during a power outage.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BLOG_POSTS.map((post) => {
          const Icon = post.icon;
          return (
            <article key={post.id} className="card group p-5 transition hover:border-teal-300 hover:shadow-soft">
              <AppLink
                to="/blog/post"
                blogSlug={post.slug}
                navigate={navigate}
                className="block h-full"
                aria-label={`Read article: ${post.title}`}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs text-navy-600/70">
                  <span className="rounded-full bg-cream-100 px-2 py-0.5 font-medium text-navy-700">
                    {post.category}
                  </span>
                  <span>{post.readTime}</span>
                </div>
                <h2 className="mt-2 text-base font-semibold text-navy-900 transition group-hover:text-teal-700">
                  {post.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm text-navy-600">{post.excerpt}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-teal-600 group-hover:text-teal-700">
                  Read article
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </AppLink>
            </article>
          );
        })}
      </div>

      <div className="mt-12">
        <AdSlot slotId="blog-list-bottom" format="leaderboard" className="min-h-[90px]" />
      </div>
    </main>
  );
}
