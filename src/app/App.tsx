import { useLayoutEffect, useState } from 'react';
import { Container } from 'react-bootstrap';
import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigationType,
  useParams,
} from 'react-router';
import {
  getHomepage,
  getPublishedPage,
  useGetHomepage,
  useGetPublishedPage,
} from '../api/generated';
import { ContactCta } from '../features/call-to-action/ContactCta';
import { PageContent } from '../features/content/PageContent';
import { SiteLayout } from '../features/content/SiteLayout';
import { Statistics } from '../features/portfolio/Portfolio';
import { ApiError, readQuery } from '../shared/lib/api-response';
import { isLocale, labels, pagePath } from '../shared/lib/locale';
import type { Locale } from '../shared/lib/locale';
import { scrollToContent } from '../shared/lib/navigation';
import { DataLoadingPlaceholder } from '../shared/components/DataLoadingPlaceholder';
import { storedTheme } from '../shared/lib/theme';
import type { Theme } from '../shared/lib/theme';

type NotFoundProps = {
  locale: Locale;
};

function NotFound({ locale }: NotFoundProps) {
  const copy = labels[locale];
  useLayoutEffect(() => {
    document.title = '404 | bogumil.dev';
    document.documentElement.lang = locale;
  }, [locale]);
  return (
    <main className="container">
      <div className="row min-vh-100 align-items-center justify-content-center">
        <div className="col-md-8 col-lg-6 text-center">
          <div className="display-1 text-accent">404</div>
          <h1 className="mb-3">{locale === 'pl' ? 'Nie znaleziono strony' : 'Not Found'}</h1>
          <p className="mb-4">{copy.notFound}</p>
          <Link to={pagePath(locale)} className="btn btn-secondary">
            {copy.back}
          </Link>
        </div>
      </div>
    </main>
  );
}

type LocalizedPageProps = {
  locale: Locale;
  slug?: string;
  theme: Theme;
  toggleTheme: () => void;
};

function LocalizedPage({ locale, slug, theme, toggleTheme }: LocalizedPageProps) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const encodedSlug = encodeURIComponent(slug ?? '');
  const home = useGetHomepage(locale, {
    query: { ...readQuery((options) => getHomepage(locale, options)), enabled: !slug },
  });
  const published = useGetPublishedPage(locale, encodedSlug, {
    query: {
      ...readQuery((options) => getPublishedPage(locale, encodedSlug, options)),
      enabled: Boolean(slug),
    },
  });
  const query = slug ? published : home;
  const page = query.data?.data;
  const missing = query.error instanceof ApiError && query.error.status === 404;
  const title = page?.menuTitle || page?.title;

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.title = missing
      ? '404 | bogumil.dev'
      : title
        ? `${title} | bogumil.dev`
        : 'bogumil.dev';
  }, [locale, missing, title]);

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

type PageRouteProps = {
  theme: Theme;
  toggleTheme: () => void;
};

function PageRoute({ theme, toggleTheme }: PageRouteProps) {
  const { locale, slug, '*': rest } = useParams();
  if (!isLocale(locale)) return <NotFound locale="en" />;
  if (rest) return <NotFound locale={locale} />;
  return <LocalizedPage locale={locale} slug={slug} theme={theme} toggleTheme={toggleTheme} />;
}

export default function App() {
  const [theme, setTheme] = useState(storedTheme);

  useLayoutEffect(() => {
    document.documentElement.dataset.bsTheme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // The current theme still works when storage is disabled.
    }
  }, [theme]);

  const page = (
    <PageRoute
      theme={theme}
      toggleTheme={() => setTheme((value) => (value === 'dark' ? 'light' : 'dark'))}
    />
  );

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/en" replace />} />
      <Route path="/:locale/:slug?" element={page} />
      <Route path="/:locale/*" element={page} />
    </Routes>
  );
}
