import { Mail } from 'lucide-react';
import type { Route } from '@/lib/router';
import { PageLayout } from '@/components/layout/PageLayout';
import { siteConfig } from '@/config/site';

export function ContactPage({ navigate }: { navigate: (route: Route) => void }) {
  const email = siteConfig.contactEmail;

  return (
    <PageLayout
      title="Contact"
      description="Questions, feedback, or corrections for Keep Me Online."
      navigate={navigate}
    >
      <section>
        <h2 className="text-xl font-semibold text-navy-900">Email</h2>
        <p className="mt-2">
          For questions about the calculator, bug reports, formula feedback, or business inquiries, email us at{' '}
          <a
            href={`mailto:${email}`}
            className="inline-flex items-center gap-1 font-medium text-teal-600 hover:text-teal-700"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            {email}
          </a>.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-navy-900">What to include</h2>
        <p className="mt-2 text-navy-600">
          If you are reporting a calculation issue, feel free to paste a link from the calculator&rsquo;s &ldquo;Share link&rdquo; button or include your battery Wh/V/Ah values, efficiency settings, and device list so we can reproduce the result.
        </p>
      </section>
    </PageLayout>
  );
}
