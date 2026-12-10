import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Col, Container, Dropdown, Nav, Navbar, Row } from 'react-bootstrap';
import { Link } from 'react-router';
import { getLayout, listNavigation, useGetLayout, useListNavigation } from '../../api/generated';
import { contentNavigation } from '../../shared/lib/navigation';
import logo from '../../assets/logo-eye.svg';
import { readQuery } from '../../shared/lib/api-response';
import { Icon } from '../../shared/components/Icon';
import { aboutSlug, contactSlug, pagePath } from '../../shared/lib/locale';
import type { Locale } from '../../shared/lib/locale';
import { DataLoadingPlaceholder } from '../../shared/components/DataLoadingPlaceholder';
import { ThemedImage } from '../../shared/components/ThemedImage';
import type { Theme } from '../../shared/lib/theme';

type SiteLayoutProps = {
  locale: Locale;
  activeSlug?: string;
  pageTitle?: string;
  theme: Theme;
  toggleTheme: () => void;
  children: React.ReactNode;
};

export function SiteLayout({
  locale,
  activeSlug,
  pageTitle,
  theme,
  toggleTheme,
  children,
}: SiteLayoutProps) {
  const { t } = useTranslation('translation', { lng: locale });
  const layout = useGetLayout(locale, {
    query: readQuery((options) => getLayout(locale, options)),
  });
  const navigation = useListNavigation(locale, {
    query: readQuery((options) => listNavigation(locale, options)),
  });
  const header = layout.data?.data.header;
  const footer = layout.data?.data.footer;
  const documentTitle =
    [pageTitle, header?.siteName].filter(Boolean).join(' | ') || t('layout.home');
  const nav = useRef<HTMLElement>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);

  useEffect(() => {
    const updateScroll = () => setCanScrollUp(window.scrollY >= 250);
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  useEffect(() => {
    const element = nav.current;
    if (!element) return;
    const update = () =>
      document.documentElement.style.setProperty(
        '--navigation-height',
        `${element.offsetHeight}px`,
      );
    const observer = new ResizeObserver(update);
    observer.observe(element);
    update();
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <title>{documentTitle}</title>
      <header className="position-relative overflow-hidden d-flex align-items-center py-5">
        <div className="bg-overlay" />
        <Container className="position-relative z-2 py-4">
          {header ? (
            <Row className="align-items-center gy-4">
              <Col xs={12} md={7} className="order-2 order-md-1 text-center text-md-start">
                <span className="text-uppercase tracking-wider text-accent mb-2 d-block">
                  {header.siteName}
                </span>
                <h1 className="display-4 text-uppercase">{header.title}</h1>
                <h2 className="h4 text-muted-custom text-uppercase mb-4">{header.subtitle}</h2>
                <p className="mb-4 max-w-500 fs-5">{header.about}</p>
                <div className="d-flex flex-wrap gap-3 justify-content-center justify-content-md-start">
                  <Link
                    className="btn btn-epic text-uppercase px-4"
                    to={pagePath(locale, aboutSlug[locale])}
                    state={contentNavigation}
                  >
                    <span>{t('layout.about')}</span>
                  </Link>
                  <Link
                    className="btn btn-epic text-uppercase px-4"
                    to={pagePath(locale, contactSlug[locale])}
                    state={contentNavigation}
                  >
                    <span>{t('layout.contact')}</span>
                  </Link>
                </div>
              </Col>
              <Col xs={12} md={5} className="order-1 order-md-2 text-center">
                <ThemedImage {...header.image} theme={theme} />
              </Col>
            </Row>
          ) : (
            <DataLoadingPlaceholder locale={locale} query={layout} />
          )}
        </Container>
      </header>
      <div className="theme-switcher">
        <button
          type="button"
          className="rounded-circle"
          aria-label={t('layout.theme')}
          aria-pressed={theme === 'light'}
          onClick={toggleTheme}
        >
          <Icon name={theme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun'} />
        </button>
      </div>
      <Dropdown align="end" className="locale-switcher">
        <Dropdown.Toggle
          as="button"
          type="button"
          className="rounded-circle"
          aria-label={t('layout.language')}
        >
          {locale.toUpperCase()}
        </Dropdown.Toggle>
        <Dropdown.Menu as="ul">
          <li>
            <Dropdown.Item as={Link} to="/en" lang="en" active={locale === 'en'}>
              {t('layout.languages.en')}
            </Dropdown.Item>
          </li>
          <li>
            <Dropdown.Item as={Link} to="/pl" lang="pl" active={locale === 'pl'}>
              {t('layout.languages.pl')}
            </Dropdown.Item>
          </li>
        </Dropdown.Menu>
      </Dropdown>
      <Navbar
        as="nav"
        ref={nav}
        sticky="top"
        expand="md"
        className="py-3"
        aria-label={t('layout.navigation')}
      >
        <Container className="justify-content-center">
          {navigation.data ? (
            <Nav
              as="ul"
              className="flex-row flex-wrap gap-2 text-uppercase justify-content-center w-100"
            >
              {navigation.data.data.items?.map(
                ({ slug, menuTitle }) =>
                  slug && (
                    <Nav.Item as="li" key={slug}>
                      <Link
                        to={pagePath(locale, slug)}
                        state={contentNavigation}
                        aria-current={slug === activeSlug ? 'page' : undefined}
                        className={`nav-link px-3 py-2${slug === activeSlug ? ' active' : ''}`}
                      >
                        {menuTitle}
                      </Link>
                    </Nav.Item>
                  ),
              )}
            </Nav>
          ) : (
            <DataLoadingPlaceholder locale={locale} query={navigation} />
          )}
        </Container>
      </Navbar>
      {children}
      <footer className="position-relative overflow-hidden py-5 bg-black">
        <div className="bg-overlay" />
        <Container className="position-relative z-2">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
            <Link to={pagePath(locale)} className="text-accent fs-4" aria-label={t('layout.home')}>
              <span className="logo" style={{ maskImage: `url("${logo}")` }} />
            </Link>
            <div className="text-center text-muted-custom small text-uppercase tracking-wider">
              {footer?.copyright}
            </div>
            <div />
          </div>
        </Container>
      </footer>
      <div className="go-top">
        <button
          type="button"
          className={canScrollUp ? 'active rounded-circle' : 'rounded-circle'}
          aria-label={t('layout.scrollToTop')}
          tabIndex={canScrollUp ? 0 : -1}
          aria-hidden={!canScrollUp}
          onClick={() => window.scrollTo({ top: 0 })}
        >
          <Icon name="fa-solid fa-chevron-up" />
        </button>
      </div>
    </>
  );
}
