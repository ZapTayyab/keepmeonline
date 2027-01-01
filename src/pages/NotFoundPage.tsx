import type { Route } from '@/lib/router';
import { AppLink } from '@/components/AppLink';

interface NotFoundPageProps {
  navigate: (route: Route, blogSlug?: string) => void;
}

export function NotFoundPage({ navigate }: NotFoundPageProps) {
  return (
    <main className="mx-auto max-w-3xl px-4 pt-28 pb-16 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-700">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">Page not found</h1>
      <p className="mt-3 text-navy-600">
        The page or article you are looking for does not exist. It may have been moved or removed.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <AppLink to="/" navigate={navigate} className="btn-primary">
          Go to calculator
        </AppLink>
        <AppLink to="/blog" navigate={navigate} className="btn-secondary">
          Browse guides
        </AppLink>
      </div>
    </main>
  );
}
