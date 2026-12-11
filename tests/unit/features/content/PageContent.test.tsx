// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import { PageContent } from '../../../../src/features/content/PageContent';
import { fetchApi, json, renderPage } from '../../render';

const section = (content?: string) => ({ type: 'section', content });
const text = (content?: string) => ({ type: 'text', content });

it('renders supported blocks and turns the preceding text into a technology heading', async () => {
  fetchApi.mockImplementation(async (url) => {
    switch (String(url).split('/').at(-1)) {
      case 'technologies':
        return json({
          highlighted: [
            { name: 'Frontend', items: [{ name: 'React', icon: 'fa-brands fa-react' }] },
          ],
          other: [{ name: 'Databases', items: [{ name: 'PostgreSQL' }] }, { name: 'Empty group' }],
        });
      case 'tasks':
        return json({ items: [{ name: 'Migration', tools: 'Node', impact: 'Faster builds' }] });
      case 'contact-links':
        return json({
          items: [
            { href: 'mailto:team@example.com', name: 'Email' },
            { href: 'tel:1234', name: 'Phone' },
            { href: 'HTTPS://example.org', name: 'Website' },
            { href: 'ftp://example.org', name: 'Unsupported protocol' },
            { name: 'Missing URL' },
          ],
        });
      default:
        throw new Error(`Unexpected request: ${url}`);
    }
  });
  renderPage(
    <PageContent
      locale="en"
      theme="dark"
      page={{
        title: 'Portfolio',
        blocks: [
          text('Introduction'),
          section('unknown'),
          section(),
          { type: 'unknown', content: 'Unsupported block' },
          text('Highlights'),
          section('highlightedTechnologies'),
          text('Other tools'),
          section('otherTechnologies'),
          section('tasks'),
          section('contactLinks'),
          section('contactForm'),
          text('Closing paragraph'),
        ],
      }}
    />,
  );
  expect(screen.getByText('Introduction').tagName).toBe('P');
  expect(screen.getByText('Closing paragraph').tagName).toBe('P');
  expect(screen.queryByText('Unsupported block')).toBeNull();
  expect(screen.getAllByText('Highlights')).toHaveLength(1);
  expect(screen.getByRole('heading', { name: 'Highlights' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Other tools' })).toBeTruthy();
  expect(await screen.findByText('React')).toBeTruthy();
  expect(await screen.findByRole('heading', { name: 'Migration' })).toBeTruthy();
  expect(screen.getByText('Faster builds', { exact: false })).toBeTruthy();
  expect(await screen.findByRole('link', { name: 'Email' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Phone' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Website' })).toBeTruthy();
  expect(screen.queryByText('Unsupported protocol')).toBeNull();
  expect(screen.queryByText('Missing URL')).toBeNull();
  expect(screen.getByLabelText('Message')).toBeTruthy();
  const more = screen.getByRole('button', { name: 'Show more' });
  expect(more.getAttribute('aria-expanded')).toBe('false');
  fireEvent.click(more);
  expect(screen.getByText('PostgreSQL')).toBeTruthy();
  const less = screen.getByRole('button', { name: 'Show less' });
  expect(less.getAttribute('aria-expanded')).toBe('true');
  fireEvent.click(less);
  expect(more.getAttribute('aria-expanded')).toBe('false');
});

it('renders empty sections and allows absent technology headings', async () => {
  fetchApi.mockImplementation(async (url) =>
    String(url).endsWith('/contact-links') ? json({ items: [] }) : json({}),
  );
  renderPage(
    <PageContent
      locale="en"
      theme="dark"
      page={{
        blocks: [
          section('otherTechnologies'),
          text(),
          section('highlightedTechnologies'),
          section('tasks'),
          section('contactLinks'),
        ],
      }}
    />,
  );
  await waitFor(() => expect(screen.getAllByText('No content available.')).toHaveLength(4));
  expect(screen.queryByRole('heading', { level: 3 })).toBeNull();
});
