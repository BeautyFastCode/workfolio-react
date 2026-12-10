import { useEffect, useRef } from 'react';
import { Container, Nav, Navbar } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { listNavigation, useListNavigation } from '../../api/generated';
import { DataLoadingPlaceholder } from '../../shared/components/DataLoadingPlaceholder';
import { readQuery } from '../../shared/lib/api-response';
import { pagePath } from '../../shared/lib/locale';
import type { Locale } from '../../shared/lib/locale';
import { contentNavigation } from '../../shared/lib/navigation';
import './SiteNavigation.css';

type SiteNavigationProps = {
  locale: Locale;
  activeSlug?: string;
};

export function SiteNavigation({ locale, activeSlug }: SiteNavigationProps) {
  const { t } = useTranslation('translation', { lng: locale });
  const navigation = useListNavigation(locale, {
    query: readQuery((options) => listNavigation(locale, options)),
  });
  const nav = useRef<HTMLElement>(null);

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
    <Navbar
      as="nav"
      ref={nav}
      sticky="top"
      expand="md"
      className="site-navigation py-3"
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
  );
}
