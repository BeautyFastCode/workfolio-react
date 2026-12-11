// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { SiteNavigation } from '../../../../src/app/layout/SiteNavigation';
import { fetchApi, json, observe, renderPage } from '../../render';

// Simulate a navbar implementation that does not expose a DOM ref.
vi.mock('react-bootstrap', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-bootstrap')>()),
  Navbar: ({ children }: { children?: ReactNode }) => <nav>{children}</nav>,
}));

it('renders navigation without observing a missing DOM element', async () => {
  fetchApi.mockImplementationOnce(async () =>
    json({ items: [{ slug: 'about', menuTitle: 'About' }] }),
  );
  renderPage(<SiteNavigation locale="en" />);
  expect((await screen.findByRole('link', { name: 'About' })).getAttribute('href')).toBe(
    '/en/about',
  );
  expect(observe).not.toHaveBeenCalled();
});
