import { useCallback, useEffect, useState } from 'react';
import { AppProvider, useApp } from './contexts/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { PricingPage } from './pages/PricingPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { BlogPage } from './pages/BlogPage';
import { ContactPage, RequestQuotePage } from './pages/ContactQuotePages';
import {
  CookiePolicyPage,
  NotFoundPage,
  PrivacyPolicyPage,
  RefundPolicyPage,
  TermsPage,
} from './pages/LegalAndNotFoundPages';
import { AdminDashboard } from './pages/AdminDashboard';

const SERVICE_SLUGS = new Set([
  'it-support',
  'managed-it',
  'remote-support',
  'onsite-support',
  'network-infrastructure',
  'server-management',
  'cybersecurity',
  'microsoft-365',
  'cloud-solutions',
  'website-development',
  'custom-software',
  'digital-marketing',
  'it-amc-maintenance',
]);

function RouterView() {
  const { trackEvent } = useApp();
  const [fullPath, setFullPath] = useState<string>(
    () => window.location.pathname + window.location.search,
  );

  useEffect(() => {
    const onPopState = () => {
      setFullPath(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    window.history.pushState({}, '', nextPath);
    setFullPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const pathname = fullPath.split('?')[0].replace(/\/+$/, '') || '/';

  useEffect(() => {
    if (!pathname.startsWith('/admin')) {
      trackEvent(pathname, document.title || 'Anprish Technology', 'page_view');
    }
  }, [pathname, trackEvent]);

  if (pathname === '/admin') {
    return <AdminDashboard navigate={navigate} />;
  }

  let pageNode = <NotFoundPage navigate={navigate} />;

  if (pathname === '/') {
    pageNode = <HomePage navigate={navigate} />;
  } else if (pathname === '/about') {
    pageNode = <AboutPage navigate={navigate} />;
  } else if (pathname.startsWith('/services/')) {
    const slug = pathname.replace('/services/', '');
    if (SERVICE_SLUGS.has(slug)) {
      pageNode = <ServiceDetailPage slug={slug} navigate={navigate} />;
    }
  } else if (pathname === '/pricing') {
    pageNode = <PricingPage navigate={navigate} />;
  } else if (pathname === '/projects') {
    pageNode = <ProjectsPage navigate={navigate} />;
  } else if (pathname === '/blog') {
    pageNode = <BlogPage navigate={navigate} />;
  } else if (pathname.startsWith('/blog/')) {
    const slug = pathname.replace('/blog/', '');
    pageNode = <BlogPage articleSlug={slug} navigate={navigate} />;
  } else if (pathname === '/contact') {
    pageNode = <ContactPage />;
  } else if (pathname === '/request-quote') {
    pageNode = <RequestQuotePage />;
  } else if (pathname === '/privacy-policy') {
    pageNode = <PrivacyPolicyPage />;
  } else if (pathname === '/terms-and-conditions') {
    pageNode = <TermsPage />;
  } else if (pathname === '/cookie-policy') {
    pageNode = <CookiePolicyPage />;
  } else if (pathname === '/refund-policy') {
    pageNode = <RefundPolicyPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header currentPath={pathname} navigate={navigate} />
      <main className="flex-1">{pageNode}</main>
      <Footer navigate={navigate} />
      <WhatsAppButton />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <RouterView />
      </AppProvider>
    </ErrorBoundary>
  );
}
