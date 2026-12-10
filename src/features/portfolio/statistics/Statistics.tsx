import { Container } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { listStatistics, useListStatistics } from '../../../api/generated';
import { DataLoadingPlaceholder } from '../../../shared/components/DataLoadingPlaceholder';
import { readQuery } from '../../../shared/lib/api-response';
import type { Locale } from '../../../shared/lib/locale';
import { StatisticsGroup } from './StatisticsGroup';
import './Statistics.css';

type StatisticsProps = {
  locale: Locale;
};

export function Statistics({ locale }: StatisticsProps) {
  const { t } = useTranslation('translation', { lng: locale });
  const query = useListStatistics(locale, {
    query: readQuery((options) => listStatistics(locale, options)),
  });
  const groups = query.data?.data.groups;

  return (
    <section className="statistics py-5 bg-tinted-section position-relative">
      <Container className="py-4 max-w-800">
        <div className="text-center">
          <h2 className="display-6 text-uppercase mb-1">{t('portfolio.statistics')}</h2>
        </div>
        {groups?.length ? (
          groups.map((group, index) => (
            <StatisticsGroup key={`${group.name}-${index}`} group={group} />
          ))
        ) : (
          <DataLoadingPlaceholder locale={locale} query={query} />
        )}
      </Container>
    </section>
  );
}
