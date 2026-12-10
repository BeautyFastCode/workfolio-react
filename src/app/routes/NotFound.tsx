import { useLayoutEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { pagePath } from '../../shared/lib/locale';
import type { Locale } from '../../shared/lib/locale';

type NotFoundProps = {
  locale: Locale;
};

export function NotFound({ locale }: NotFoundProps) {
  const { t } = useTranslation('translation', { lng: locale });
  const heading = t('notFound.heading');

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <main className="container">
      <title>{`404 | ${heading}`}</title>
      <div className="row min-vh-100 align-items-center justify-content-center">
        <div className="col-md-8 col-lg-6 text-center">
          <div className="display-1 text-accent">404</div>
          <h1 className="mb-3">{heading}</h1>
          <p className="mb-4">{t('notFound.description')}</p>
          <Link to={pagePath(locale)} className="btn btn-secondary">
            {t('notFound.back')}
          </Link>
        </div>
      </div>
    </main>
  );
}
