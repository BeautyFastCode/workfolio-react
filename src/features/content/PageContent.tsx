import { Container } from 'react-bootstrap';
import type { PublishedPageResource } from '../../api/models';
import { ContactForm } from '../contact/ContactForm';
import { ContactLinks } from '../contact/ContactLinks';
import { Tasks } from '../portfolio/tasks/Tasks';
import { Technologies } from '../portfolio/technologies/Technologies';
import type { Locale } from '../../shared/lib/locale';
import type { Theme } from '../../shared/lib/theme';
import './PageContent.css';

type PageContentProps = {
  page: PublishedPageResource;
  locale: Locale;
  theme: Theme;
};

export function PageContent({ page, locale, theme }: PageContentProps) {
  const blocks = page.blocks ?? [];

  return (
    <article className="page-content py-5">
      <Container className="py-4 text-center max-w-800">
        <h2 className="display-6 text-uppercase mb-4">{page.title}</h2>
        <div className="text-start mt-3">
          {blocks.map((block, index) => {
            const key = `${block.name}-${index}`;
            if (!block.content) return null;
            if (block.type === 'html') {
              return <div key={key} dangerouslySetInnerHTML={{ __html: block.content }} />;
            }
            if (block.type === 'section') {
              switch (block.content) {
                case 'tasks':
                  return <Tasks key={key} locale={locale} theme={theme} />;
                case 'contactLinks':
                  return <ContactLinks key={key} locale={locale} />;
                case 'contactForm':
                  return <ContactForm key={key} locale={locale} />;
                case 'highlightedTechnologies':
                case 'otherTechnologies': {
                  const previous = blocks[index - 1];
                  const title =
                    previous?.type === 'text' ? (previous.content ?? undefined) : undefined;
                  return (
                    <Technologies
                      key={key}
                      locale={locale}
                      other={block.content === 'otherTechnologies'}
                      title={title}
                    />
                  );
                }
                default:
                  return null;
              }
            }
            if (block.type === 'text') {
              const next = blocks[index + 1];
              if (
                next?.type === 'section' &&
                (next.content === 'highlightedTechnologies' || next.content === 'otherTechnologies')
              )
                return null;
              return <p key={key}>{block.content}</p>;
            }
            return null;
          })}
        </div>
      </Container>
    </article>
  );
}
