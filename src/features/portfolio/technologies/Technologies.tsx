import { useState } from 'react';
import { Button, Collapse, Container } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { listTechnologies, useListTechnologies } from '../../../api/generated';
import { DataLoadingPlaceholder } from '../../../shared/components/DataLoadingPlaceholder';
import { Icon } from '../../../shared/components/Icon';
import { readQuery } from '../../../shared/lib/api-response';
import type { Locale } from '../../../shared/lib/locale';
import { TechnologyGroup } from './TechnologyGroup';

type TechnologiesProps = {
  locale: Locale;
  other: boolean;
  title?: string;
};

export function Technologies({ locale, other, title }: TechnologiesProps) {
  const { t } = useTranslation('translation', { lng: locale });
  const query = useListTechnologies(locale, {
    query: readQuery((options) => listTechnologies(locale, options)),
  });

  const [expanded, setExpanded] = useState(false);

  const groups = other ? query.data?.data.other : query.data?.data.highlighted;
  const content = groups?.length ? (
    <Container className="technologies mt-4">
      {groups.map((group, index) => (
        <TechnologyGroup key={`${group.name}-${index}`} group={group} />
      ))}
    </Container>
  ) : (
    <DataLoadingPlaceholder locale={locale} query={query} />
  );

  if (!other)
    return (
      <>
        {title && <h3 className="mt-5 mb-2">{title}</h3>}
        {content}
      </>
    );

  return (
    <>
      <div className="d-flex flex-wrap mt-5 mb-2">
        {title && <h3>{title}</h3>}
        <Button
          variant="link"
          size="sm"
          className="text-muted-custom p-0 ms-1"
          aria-controls="other-technologies"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <Icon
            name={expanded ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down'}
            className="me-1"
          />
          {expanded ? t('portfolio.showLess') : t('portfolio.showMore')}
        </Button>
      </div>
      <Collapse in={expanded}>
        <div id="other-technologies" className="mt-3">
          {content}
        </div>
      </Collapse>
    </>
  );
}
