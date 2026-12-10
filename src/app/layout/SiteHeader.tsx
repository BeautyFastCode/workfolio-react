import { Col, Container, Row } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { LayoutHeader } from '../../api/models';
import { ThemedImage } from '../../shared/components/ThemedImage';
import { aboutSlug, contactSlug, pagePath } from '../../shared/lib/locale';
import type { Locale } from '../../shared/lib/locale';
import { contentNavigation } from '../../shared/lib/navigation';
import type { Theme } from '../../shared/lib/theme';
import './SiteHeader.css';

type SiteHeaderProps = {
  locale: Locale;
  header?: LayoutHeader;
  theme: Theme;
  fallback: React.ReactNode;
};

export function SiteHeader({ locale, header, theme, fallback }: SiteHeaderProps) {
  const { t } = useTranslation('translation', { lng: locale });
  return (
    <header className="site-header position-relative overflow-hidden d-flex align-items-center py-5">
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
          fallback
        )}
      </Container>
    </header>
  );
}
