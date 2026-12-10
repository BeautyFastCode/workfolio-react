import { Col, Row } from 'react-bootstrap';
import { listContactLinks, useListContactLinks } from '../../api/generated';
import { DataLoadingPlaceholder } from '../../shared/components/DataLoadingPlaceholder';
import { Icon } from '../../shared/components/Icon';
import { readQuery } from '../../shared/lib/api-response';
import type { Locale } from '../../shared/lib/locale';
import './ContactLinks.css';

type ContactLinksProps = {
  locale: Locale;
};

export function ContactLinks({ locale }: ContactLinksProps) {
  const query = useListContactLinks(locale, {
    query: readQuery((options) => listContactLinks(locale, options)),
  });
  const items = query.data?.data.items?.filter(
    ({ href }) => href && /^(https?:\/\/|mailto:|tel:)/i.test(href),
  );
  if (!items?.length) return <DataLoadingPlaceholder locale={locale} query={query} />;

  return (
    <Row className="contact-links g-2 mt-3 text-center">
      {items.map(({ name, href, icon }, index) => (
        <Col md={4} key={`${href}-${index}`}>
          <a href={href} target="_blank" rel="noopener noreferrer">
            <Icon name={icon} className="text-accent" />
            <span className="fs-5">{name}</span>
          </a>
        </Col>
      ))}
    </Row>
  );
}
