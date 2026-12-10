import { Container } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import logo from '../../assets/logo-eye.svg';
import { pagePath } from '../../shared/lib/locale';
import type { Locale } from '../../shared/lib/locale';

type SiteFooterProps = {
  locale: Locale;
  copyright?: string | null;
};

export function SiteFooter({ locale, copyright }: SiteFooterProps) {
  const { t } = useTranslation('translation', { lng: locale });
  return (
    <footer className="position-relative overflow-hidden py-5 bg-black">
      <div className="bg-overlay" />
      <Container className="position-relative z-2">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
          <Link to={pagePath(locale)} className="text-accent fs-4" aria-label={t('layout.home')}>
            <span className="logo" style={{ maskImage: `url("${logo}")` }} />
          </Link>
          <div className="text-center text-muted-custom small text-uppercase tracking-wider">
            {copyright}
          </div>
          <div />
        </div>
      </Container>
    </footer>
  );
}
