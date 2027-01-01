import { ArrowLeft, Clock, Calendar } from 'lucide-react';
import type { BlogPost } from '@/data/blogPosts';
import { BLOG_POSTS } from '@/data/blogPosts';
import { AdSlot } from '@/components/AdSlot';
import type { Route } from '@/lib/router';
import { AppLink } from '@/components/AppLink';

interface BlogPostPageProps {
  post: BlogPost;
  navigate: (route: Route, blogSlug?: string) => void;
}

function formatIsoDateUtc(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function BlogPostPage({ post, navigate }: BlogPostPageProps) {
  const Icon = post.icon;
  const related = post.relatedSlugs
    ? post.relatedSlugs
        .map((slug) => BLOG_POSTS.find((p) => p.slug === slug))
        .filter((p): p is BlogPost => Boolean(p))
    : BLOG_POSTS.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <article className="mx-auto max-w-3xl px-4 pt-24 pb-12 sm:px-6 sm:pt-28">
      <AppLink
        to="/blog"
        navigate={navigate}
        className="inline-flex items-center gap-1 text-sm font-medium text-teal-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to blog
      </AppLink>

      <div className="mt-6 flex items-center gap-2 text-xs text-navy-600/70">
        <span className="rounded-full bg-cream-100 px-2 py-0.5 font-medium text-navy-700">
          {post.category}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {post.readTime}
        </span>
        <time dateTime={post.date} className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          {formatIsoDateUtc(post.date)}
        </time>
      </div>

      <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy-900">{post.title}</h1>
      <p className="mt-3 text-lg text-navy-600">{post.excerpt}</p>

      <div className="mt-8 space-y-8">
        {post.content.map((section, index) => (
          <section key={index}>
            <h2 className="text-xl font-semibold text-navy-900">{section.heading}</h2>
            {section.paragraphs.map((para, pIndex) => (
              <p key={pIndex} className="mt-2 leading-relaxed text-navy-700">
                {para}
              </p>
            ))}
            {section.links && section.links.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {section.links.map((link) => (
                  <li key={`${link.route}-${link.blogSlug ?? ''}-${link.label}`}>
                    <AppLink
                      to={link.route}
                      blogSlug={link.blogSlug}
                      navigate={navigate}
                      className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 underline underline-offset-2 hover:text-teal-800"
                    >
                      {link.label}
                    </AppLink>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <div className="my-8">
        <AdSlot slotId="blog-in-article" className="min-h-[120px]" />
      </div>

      {related.length > 0 && (
        <section className="mt-12 border-t border-navy-900/10 pt-8">
          <h2 className="text-lg font-semibold text-navy-900">Related articles</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {related.map((rel) => {
              const RelIcon = rel.icon;
              return (
                <AppLink
                  key={rel.id}
                  to="/blog/post"
                  blogSlug={rel.slug}
                  navigate={navigate}
                  className="card group block p-4 text-left transition hover:border-teal-300"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                    <RelIcon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-navy-900 group-hover:text-teal-700">
                    {rel.title}
                  </h3>
                </AppLink>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
