import { ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '@/data/blogPosts';
import type { Route } from '@/lib/router';
import { AppLink } from '@/components/AppLink';

interface BlogSectionProps {
  navigate: (route: Route, blogSlug?: string) => void;
}

export function BlogSection({ navigate }: BlogSectionProps) {
  return (
    <section id="blog" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="section-heading">Power outage backup guides</h2>
          <p className="mt-2 text-navy-600">
            Practical articles on battery backup, inverters, and keeping your internet online during a power outage.
          </p>
        </div>
        <AppLink
          to="/blog"
          navigate={navigate}
          className="hidden shrink-0 text-sm font-medium text-teal-600 hover:text-teal-700 sm:inline-flex sm:items-center sm:gap-1"
        >
          View all guides
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </AppLink>
      </div>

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
                <div className="mt-3 flex items-center gap-2 text-xs text-navy-600">
                  <span className="font-medium text-teal-700">{post.category}</span>
                  <span aria-hidden="true" className="text-navy-500/50">·</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-navy-900 transition group-hover:text-teal-700">
                  {post.title}
                </h3>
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
    </section>
  );
}
