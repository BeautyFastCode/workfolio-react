import { Alert, Button, Spinner } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import type { Locale } from '../lib/locale';

type DataLoadingPlaceholderProps = {
  locale: Locale;
  query: { isPending: boolean; isError: boolean; refetch: () => unknown };
};

export function DataLoadingPlaceholder({ locale, query }: DataLoadingPlaceholderProps) {
  const { t } = useTranslation('translation', { lng: locale });
  if (query.isPending) {
    return (
      <p role="status">
        <Spinner as="span" size="sm" animation="border" /> {t('data.loading')}
      </p>
    );
  }
  if (query.isError) {
    return (
      <Alert variant="danger">
        {t('data.error')}{' '}
        <Button size="sm" variant="outline-danger" onClick={() => void query.refetch()}>
          {t('data.retry')}
        </Button>
      </Alert>
    );
  }
  return <p>{t('data.empty')}</p>;
}
