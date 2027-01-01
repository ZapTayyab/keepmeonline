import type { Route } from '@/lib/router';
import { PageLayout } from '@/components/layout/PageLayout';
import { AppLink } from '@/components/AppLink';
import { siteConfig } from '@/config/site';
import { openConsentBanner } from '@/lib/consent';

export function PrivacyPage({ navigate }: { navigate: (route: Route) => void }) {
  const email = siteConfig.contactEmail;

  return (
    <PageLayout
      title="Privacy Policy"
      description="How Keep Me Online handles your data, cookies, Google Analytics, and Google AdSense."
      navigate={navigate}
    >
      <section>
        <h2 className="text-xl font-semibold text-navy-900">1. Overview</h2>
        <p className="mt-2 text-navy-600">
          Keep Me Online respects your privacy. This policy explains what stays on your device, what optional third-party services we use, and how you control consent.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-navy-900">2. No Account &amp; Browser-Side Calculations</h2>
        <p className="mt-2 text-navy-600">
          Keep Me Online does not require an account or registration. All calculations, battery sizing, device wattages, and runtime estimates run entirely inside your web browser. We do not send the values you enter to our server.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-navy-900">3. Local Storage</h2>
        <p className="mt-2 text-navy-600">
          Your saved equipment list and calculator settings are stored locally in your browser&rsquo;s Local Storage so your setup persists across reloads. Your cookie consent choice is also stored locally. You can clear saved calculator settings at any time with the &ldquo;Clear saved settings&rdquo; button or through your browser settings.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-navy-900">4. Cookie Consent &amp; Opt-In Controls</h2>
        <p className="mt-2 text-navy-600">
          Non-essential tracking scripts for Google Analytics and Google AdSense are <strong>not loaded</strong> until you choose &ldquo;Accept All&rdquo; in our cookie consent banner. If you choose &ldquo;Decline Non-Essential,&rdquo; those scripts remain blocked and the calculator works in full.
        </p>
        <p className="mt-2 text-navy-600">
          You can review or change your choice at any time:{' '}
          <button
            type="button"
            onClick={openConsentBanner}
            className="font-medium text-teal-600 underline hover:text-teal-700"
          >
            Open cookie settings
          </button>.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-navy-900">5. Google Analytics</h2>
        <p className="mt-2 text-navy-600">
          If you opt in, we use Google Analytics 4 (measurement ID <code className="rounded bg-cream-100 px-1 py-0.5 text-xs">{siteConfig.gaMeasurementId}</code>) to understand overall traffic and which pages are most helpful. Google Analytics uses cookies and collects usage data such as pages visited, approximate region, device/browser type, and referral source. We configure IP anonymization where supported. You can learn more about Google&rsquo;s practices at{' '}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-600 underline hover:text-teal-700"
          >
            policies.google.com/privacy
          </a>{' '}
          or install the{' '}
          <a
            href="https://tools.google.com/dlpage/gaoptout"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-600 underline hover:text-teal-700"
          >
            Google Analytics Opt-out Browser Add-on
          </a>.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-navy-900">6. Google AdSense &amp; Advertising</h2>
        <p className="mt-2 text-navy-600">
          To keep Keep Me Online free, we may display advertisements through <strong>Google AdSense</strong> when advertising is enabled and you have opted in via the consent banner. Google uses cookies to serve ads based on your prior visits to this and other websites. You may manage or opt out of personalized advertising via{' '}
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-600 underline hover:text-teal-700"
          >
            Google Ads Settings
          </a>{' '}
          or{' '}
          <a
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-600 underline hover:text-teal-700"
          >
            aboutads.info/choices
          </a>.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-navy-900">7. Hosting &amp; Server Logs</h2>
        <p className="mt-2 text-navy-600">
          Like other static websites, our hosting provider automatically records standard HTTP request logs (such as IP address, browser user-agent, timestamp, and referring URL) for security, reliability, and abuse prevention.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-navy-900">8. Your Privacy Rights</h2>
        <p className="mt-2 text-navy-600">
          Depending on where you live (including the United States, Canada, the United Kingdom, the European Economic Area, and Australia), you may have rights under applicable privacy laws such as CCPA/CPRA, PIPEDA, UK GDPR, EU GDPR, or the Australian Privacy Principles. Because we do not maintain user accounts or collect names, emails, or calculator entries on our server, you can exercise control directly through our cookie settings, browser controls, and the Google opt-out links above.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-navy-900">9. Contact</h2>
        <p className="mt-2 text-navy-600">
          Questions about this Privacy Policy can be sent to{' '}
          <a
            href={`mailto:${email}`}
            className="font-medium text-teal-600 underline hover:text-teal-700"
          >
            {email}
          </a>{' '}
          or through our{' '}
          <AppLink
            to="/contact"
            navigate={navigate}
            className="font-medium text-teal-600 underline hover:text-teal-700"
          >
            Contact page
          </AppLink>.
        </p>
      </section>
    </PageLayout>
  );
}
