import { useLayoutEffect } from 'react';
import { Container } from 'react-bootstrap';
import { useLocation, useNavigationType } from 'react-router';
import { ContactCta } from '../../features/call-to-action/ContactCta';
import { PageContent } from '../../features/content/PageContent';
import { usePublishedPage } from '../../features/content/usePublishedPage';
import { Statistics } from '../../features/portfolio/statistics/Statistics';
import { DataLoadingPlaceholder } from '../../shared/components/DataLoadingPlaceholder';
import { ApiError } from '../../shared/lib/api-response';
import type { Locale } from '../../shared/lib/locale';
import { scrollToContent } from '../../shared/lib/navigation';
import type { Theme } from '../../shared/lib/theme';
import { SiteLayout } from '../layout/SiteLayout';
import { NotFound } from './NotFound';

type LocalizedPageProps = {
  locale: Locale;
  slug?: string;
  theme: Theme;
  toggleTheme: () => void;
};

export function LocalizedPage({ locale, slug, theme, toggleTheme }: LocalizedPageProps) {
  const location = useLocation();
  const navigationType = useNavigationType();

  const query = usePublishedPage(locale, slug);

  const page = query.data?.data;
  const missing = query.error instanceof ApiError && query.error.status === 404;

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useLayoutEffect(() => {
    if (navigationType === 'POP') return;
    if (location.state?.scrollToContent && !missing) scrollToContent();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.key, location.state, navigationType, missing]);

  if (missing) return <NotFound locale={locale} />;

  return (
    <SiteLayout
      locale={locale}
      activeSlug={slug ?? page?.slug}
      pageTitle={page?.menuTitle || page?.title}
      theme={theme}
      toggleTheme={toggleTheme}
    >
      <main id="main" tabIndex={-1}>
        {page ? (
          <PageContent key={`${locale}/${page.slug}`} page={page} locale={locale} theme={theme} />
        ) : (
          <Container className="py-5 max-w-800">
            <DataLoadingPlaceholder locale={locale} query={query} />
          </Container>
        )}
        <Statistics locale={locale} />
        <ContactCta locale={locale} />
      </main>
    </SiteLayout>
  );
}
