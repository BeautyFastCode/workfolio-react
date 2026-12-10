import { Container } from 'react-bootstrap';
import { Link } from 'react-router';
import { getRandomCta, useGetRandomCta } from '../../api/generated';
import { contentNavigation } from '../../shared/lib/navigation';
import { readQuery } from '../../shared/lib/api-response';
import { contactSlug, labels, pagePath } from '../../shared/lib/locale';
import type { Locale } from '../../shared/lib/locale';

const defaultMessage = { en: 'Please feel free to contact me.', pl: 'Zapraszam do kontaktu.' };

type ContactCtaProps = {
  locale: Locale;
};

export function ContactCta({ locale }: ContactCtaProps) {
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
