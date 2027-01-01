import { useEffect } from 'react';
import { routeToPath, useRouter, type RouteState } from '@/lib/router';
import { useCalculatorState } from '@/lib/useCalculatorState';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HomePage } from '@/pages/HomePage';
import { PortablePowerStationPage } from '@/pages/PortablePowerStationPage';
import { AboutPage } from '@/pages/AboutPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { TermsPage } from '@/pages/TermsPage';
import { ContactPage } from '@/pages/ContactPage';
import { BlogListPage } from '@/pages/BlogListPage';
import { BlogPostPage } from '@/pages/BlogPostPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { BLOG_POSTS } from '@/data/blogPosts';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { applyPageSeo, getSeoForRoute } from '@/lib/seo';
import { trackPageView } from '@/lib/tracking';

interface AppProps {
  initialRoute?: RouteState;
}

function App({ initialRoute }: AppProps) {
  const [routeState, navigate] = useRouter(initialRoute);
  const state = useCalculatorState();

  const { route, blogSlug } = routeState;

  const currentPost =
    route === '/blog/post' && blogSlug
      ? BLOG_POSTS.find((p) => p.slug === blogSlug) ?? null
      : null;

  useEffect(() => {
    const effectiveState: RouteState =
      route === '/blog/post' && !currentPost
        ? { route: '/404', blogSlug: null }
        : routeState;
    const seo = getSeoForRoute(effectiveState);
    applyPageSeo(seo);
    trackPageView(routeToPath(effectiveState.route, effectiveState.blogSlug), seo.title);
  }, [routeState, route, currentPost]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header currentRoute={route} navigate={navigate} />
      <div className="flex-1">
        {route === '/' && <HomePage state={state} navigate={navigate} />}
        {route === '/portable-power-station-calculator' && (
          <PortablePowerStationPage navigate={navigate} />
        )}
        {route === '/blog' && <BlogListPage navigate={navigate} />}
        {route === '/blog/post' && currentPost && (
          <BlogPostPage post={currentPost} navigate={navigate} />
        )}
        {route === '/about' && <AboutPage navigate={navigate} />}
        {route === '/privacy' && <PrivacyPage navigate={navigate} />}
        {route === '/terms' && <TermsPage navigate={navigate} />}
        {route === '/contact' && <ContactPage navigate={navigate} />}
        {(route === '/404' || (route === '/blog/post' && !currentPost)) && (
          <NotFoundPage navigate={navigate} />
        )}
      </div>
      <Footer navigate={navigate} />
      <CookieConsentBanner navigate={navigate} />
    </div>
  );
}

export default App;
