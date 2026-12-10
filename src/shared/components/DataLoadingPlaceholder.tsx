import { Alert, Button, Spinner } from 'react-bootstrap';
import { labels } from '../lib/locale';
import type { Locale } from '../lib/locale';

type DataLoadingPlaceholderProps = {
  locale: Locale;
  query: { isPending: boolean; isError: boolean; refetch: () => unknown };
};

export function DataLoadingPlaceholder({ locale, query }: DataLoadingPlaceholderProps) {
  const copy = labels[locale];
  if (query.isPending) {
    return (
      <p role="status">
        <Spinner as="span" size="sm" animation="border" /> {copy.loading}
      </p>
    );
  }
  if (query.isError) {
    return (
      <Alert variant="danger">
        {copy.error}{' '}
        <Button size="sm" variant="outline-danger" onClick={() => void query.refetch()}>
          {copy.retry}
        </Button>
      </Alert>
    );
  }
  return <p>{copy.empty}</p>;
}
