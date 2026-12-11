// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import App from '../../../src/app/App';
import {
  disconnect,
  fetchApi,
  json,
  observe,
  renderPage,
  scrollIntoView,
  scrollTo,
} from '../render';

const home = {
  slug: 'about',
  title: 'Biography',
  menuTitle: 'About',
  blocks: [{ type: 'html', content: '<strong>Example biography</strong>' }],
};

function mockPortfolio() {
  fetchApi.mockImplementation(async (url) => {
    const endpoint = String(url).replace(/^\/api\/v1\/(en|pl)\//, '');
    switch (endpoint) {
      case 'home':
        return json(home);
      case 'pages/contact':
        return json({ title: 'Get in touch' });
      case 'pages/with%20space':
        return json({ menuTitle: '', title: 'Encoded page' });
      case 'layout':
        return json({
          header: {
            siteName: 'Portfolio',
            title: 'Example Developer',
            image: { darkUrl: '/dark.webp', lightUrl: '/light.webp', alt: 'Portrait' },
          },
          footer: { copyright: 'Example copyright' },
        });
      case 'navigation':
        return json({
          items: [
            { slug: 'about', menuTitle: 'Biography' },
            { slug: 'contact', menuTitle: 'Get in touch' },
            { menuTitle: 'Unlinked page' },
          ],
        });
      case 'statistics':
        return json({
          groups: [
            { name: 'Projects', items: [{ name: 'APIs', value: '12' }] },
            { name: 'Empty group' },
          ],
        });
      case 'cta/random':
        return json({ message: 'A new project?' });
      default:
        return json({ title: 'Missing' }, 404);
    }
  });
}

it('redirects home, restores and persists the theme, and renders navigation and footer', async () => {
  mockPortfolio();
  localStorage.setItem('theme', 'light');
  const view = renderPage(<App />, '/');
  const title = await screen.findByText('Example biography');
  expect(title.tagName).toBe('STRONG');
  expect(document.title).toBe('About | Portfolio');
  expect(document.documentElement.lang).toBe('en');
  expect(screen.getByText('Example copyright')).toBeTruthy();
  expect(screen.getByText('A new project?')).toBeTruthy();
  expect(screen.getByText('12')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Biography' }).getAttribute('aria-current')).toBe('page');
  expect(screen.queryByText('Unlinked page')).toBeNull();
  expect(document.documentElement.dataset.bsTheme).toBe('light');
  expect(screen.getByRole('img', { name: 'Portrait' }).getAttribute('src')).toBe('/light.webp');
  const toggle = screen.getByRole('button', { name: 'Switch light/dark theme' });
  fireEvent.click(toggle);
  expect(localStorage.getItem('theme')).toBe('dark');
  expect(screen.getByRole('img', { name: 'Portrait' }).getAttribute('src')).toBe('/dark.webp');
  fireEvent.click(toggle);
  expect(toggle.getAttribute('aria-pressed')).toBe('true');
  expect(observe).toHaveBeenCalledWith(screen.getByRole('navigation'));
  expect(document.documentElement.style.getPropertyValue('--navigation-height')).toBe('0px');
  view.unmount();
  expect(disconnect).toHaveBeenCalled();
});

it('focuses content after navigation, scrolls to the top, and switches language', async () => {
  mockPortfolio();
  renderPage(<App />);
  const header = await screen.findByRole('banner');
  fireEvent.click(await within(header).findByRole('link', { name: 'Contact' }));
  await screen.findByRole('heading', { name: 'Get in touch' });
  expect(document.activeElement).toBe(screen.getByRole('main'));
  expect(scrollIntoView).toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: 'Scroll to top' })).toBeNull();
  vi.stubGlobal('scrollY', 250);
  act(() => window.dispatchEvent(new Event('scroll')));
  fireEvent.click(screen.getByRole('button', { name: 'Scroll to top' }));
  expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
  fireEvent.click(screen.getByRole('button', { name: 'Switch site language' }));
  fireEvent.click(await screen.findByRole('link', { name: 'Polski' }));
  await waitFor(() => expect(document.documentElement.lang).toBe('pl'));
  expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
});

it.each([
  ['/invalid', 'en', 'Not Found', '/en'],
  ['/pl/extra/path', 'pl', 'Nie znaleziono strony', '/pl'],
  ['/pl/unknown', 'pl', 'Nie znaleziono strony', '/pl'],
])('renders the localized 404 for %s', async (path, lang, heading, href) => {
  mockPortfolio();
  renderPage(<App />, path);
  await screen.findByRole('heading', { name: heading });
  expect(document.documentElement.lang).toBe(lang);
  expect(document.title).toBe(`404 | ${heading}`);
  expect(screen.getByRole('link').getAttribute('href')).toBe(href);
});

it('encodes the slug and falls back from an empty menu title to the page title', async () => {
  mockPortfolio();
  renderPage(<App />, '/en/with%20space');
  await screen.findByRole('heading', { name: 'Encoded page' });
  expect(fetchApi).toHaveBeenCalledWith('/api/v1/en/pages/with%20space', expect.anything());
  await waitFor(() => expect(document.title).toBe('Encoded page | Portfolio'));
});

it('renders loading, failure, retry and empty sections when API responses lack data', async () => {
  let recover = false;
  fetchApi.mockImplementation(async (url) => {
    if (String(url).endsWith('/home') && !recover) return json({}, 503);
    return json({});
  });
  renderPage(<App />);
  expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
  const retry = await screen.findByRole('button', { name: 'Try again' });
  expect(screen.getByRole('alert').textContent).toContain('Could not load content');
  expect(document.title).toBe('Home page');
  expect(screen.getByText('Please feel free to contact me.')).toBeTruthy();
  expect(screen.getAllByText('No content available.')).toHaveLength(2);
  recover = true;
  fireEvent.click(retry);
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
});

it('still toggles the theme when browser storage is disabled', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Blocked');
  });
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('Blocked');
  });
  fetchApi.mockImplementation(async () => json({}));
  renderPage(<App />);
  expect(document.documentElement.dataset.bsTheme).toBe('dark');
  fireEvent.click(screen.getByRole('button', { name: 'Switch light/dark theme' }));
  expect(document.documentElement.dataset.bsTheme).toBe('light');
  expect(write).toHaveBeenLastCalledWith('theme', 'light');
});
