import { Fragment, useState } from 'react';
import { Button, Col, Collapse, Container, Row } from 'react-bootstrap';
import {
  listStatistics,
  listTasks,
  listTechnologies,
  useListStatistics,
  useListTasks,
  useListTechnologies,
} from '../../api/generated';
import type { PublicTechnologyGroup } from '../../api/models';
import { readQuery } from '../../shared/lib/api-response';
import { Icon } from '../../shared/components/Icon';
import type { Locale } from '../../shared/lib/locale';
import { DataLoadingPlaceholder } from '../../shared/components/DataLoadingPlaceholder';
import { ThemedImage } from '../../shared/components/ThemedImage';
import type { Theme } from '../../shared/lib/theme';

const labels = {
  en: {
    statistics: 'Statistics',
    tools: 'Tools',
    impact: 'Measurable Impact',
    more: 'Show more',
    less: 'Show less',
  },
  pl: {
    statistics: 'Statystyki',
    tools: 'Narzędzia',
    impact: 'Mierzalny wpływ',
    more: 'Pokaż więcej',
    less: 'Pokaż mniej',
  },
};

type StatisticsProps = {
  locale: Locale;
};

export function Statistics({ locale }: StatisticsProps) {
  const query = useListStatistics(locale, {
    query: readQuery((options) => listStatistics(locale, options)),
  });
  const groups = query.data?.data.groups;
  return (
    <section className="statistics py-5 bg-tinted-section position-relative">
      <Container className="py-4 max-w-800">
        <div className="text-center">
          <h2 className="display-6 text-uppercase mb-1">{labels[locale].statistics}</h2>
        </div>
        {groups?.length ? (
          groups.map((group, index) => (
            <div className="mt-5" key={`${group.name}-${index}`}>
              <div className="text-center mb-4">
                <p className="text-uppercase tracking-widest text-accent fs-6">{group.name}</p>
              </div>
              <Row xs={1} sm={2} lg={4} className="g-4 justify-content-center">
                {group.items?.map((item, index) => (
                  <Col key={`${item.name}-${index}`}>
                    <div className="statistics-card p-4 text-center h-100">
                      <div className="d-flex gap-2 mb-1 justify-content-center align-items-center">
                        <Icon name={item.icon} className="text-accent mb-0" />
                        <p className="value h2 fw-bold mb-0">{item.value}</p>
                      </div>
                      <p className="label text-uppercase tracking-wider mb-0">{item.name}</p>
                    </div>
                  </Col>
                ))}
              </Row>
            </div>
          ))
        ) : (
          <DataLoadingPlaceholder locale={locale} query={query} />
        )}
      </Container>
    </section>
  );
}

type TasksProps = {
  locale: Locale;
  theme: Theme;
};

export function Tasks({ locale, theme }: TasksProps) {
  const query = useListTasks(locale, { query: readQuery((options) => listTasks(locale, options)) });
  const items = query.data?.data.items;
  const copy = labels[locale];
  if (!items?.length) return <DataLoadingPlaceholder locale={locale} query={query} />;
  return (
    <Row className="g-4 align-items-start mt-4 mb-5">
      {items.map((task, index) => (
        <Fragment key={`${task.name}-${index}`}>
          <Col md={3}>
            <ThemedImage
              theme={theme}
              darkUrl={task.darkUrl}
              lightUrl={task.lightUrl}
              alt={task.name}
            />
          </Col>
          <Col md={9}>
            <h3 className="mb-3">{task.name}</h3>
            <p className="mb-2">{task.description}</p>
            <p className="mb-2">
              <strong className="text-accent">{copy.tools}:</strong> {task.tools}
            </p>
            <p className="mb-0">
              <strong className="text-accent">{copy.impact}:</strong> {task.impact}
            </p>
          </Col>
        </Fragment>
      ))}
    </Row>
  );
}

type TechnologyGroupsProps = {
  groups: PublicTechnologyGroup[];
};

function TechnologyGroups({ groups }: TechnologyGroupsProps) {
  return (
    <Container className="technologies mt-4">
      {groups.map((group, index) => (
        <Fragment key={`${group.name}-${index}`}>
          <h4 className="h5 fw-light mt-4 mb-3 text-muted-custom">{group.name}</h4>
          <Row className="g-3">
            {group.items?.map((item, index) => (
              <Col xs={6} md={4} lg={3} key={`${item.name}-${index}`}>
                <div className="technologies-card text-center h-100">
                  <Icon name={item.icon} className="text-accent" />
                  <span>{item.name}</span>
                </div>
              </Col>
            ))}
          </Row>
        </Fragment>
      ))}
    </Container>
  );
}

type TechnologiesProps = {
  locale: Locale;
  other: boolean;
  title?: string;
};

export function Technologies({ locale, other, title }: TechnologiesProps) {
  const query = useListTechnologies(locale, {
    query: readQuery((options) => listTechnologies(locale, options)),
  });
  const [expanded, setExpanded] = useState(false);
  const groups = other ? query.data?.data.other : query.data?.data.highlighted;
  const content = groups?.length ? (
    <TechnologyGroups groups={groups} />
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
          {expanded ? labels[locale].less : labels[locale].more}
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
