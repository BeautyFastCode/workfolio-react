import { Container } from 'react-bootstrap';
import { Link } from 'react-router';
import { getRandomCta, useGetRandomCta } from '../../api/generated';
import { contentNavigation } from '../../shared/navigation';
import { readQuery } from '../../shared/api-response';
import { contactSlug, labels, pagePath } from '../../shared/locale';
import type { Locale } from '../../shared/locale';

const defaultMessage = { en: 'Please feel free to contact me.', pl: 'Zapraszam do kontaktu.' };

export function ContactCta({ locale }: { locale: Locale }) {
  const query = useGetRandomCta(locale, {
    query: {
      ...readQuery((options) => getRandomCta(locale, options)),
      refetchInterval: 5000,
      refetchIntervalInBackground: false,
      retry: false,
    },
  });

  return (
    <section className="contact-cta py-5 text-center">
      <Container className="py-4">
        <p className="fst-italic fs-2 text-accent mb-0">
          {query.data?.data.message || defaultMessage[locale]}
        </p>
        <Link
          to={pagePath(locale, contactSlug[locale])}
          state={contentNavigation}
          className="btn btn-epic text-uppercase px-4 mt-3"
        >
          <span>{labels[locale].contact}</span>
        </Link>
      </Container>
    </section>
  );
}
