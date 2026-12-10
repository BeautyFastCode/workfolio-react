import { afterEach, expect, it, vi } from 'vitest';
import { contactSlug, isLocale, pagePath } from './locale';
import { imageForTheme, localImageUrl } from './theme';

afterEach(() => vi.unstubAllEnvs());

it('builds localized home and content URLs', () => {
  expect(isLocale('fr')).toBe(false);
  expect(isLocale('pl')).toBe(true);
  expect(pagePath('pl')).toBe('/pl');
  expect(pagePath('pl', contactSlug.pl)).toBe('/pl/kontakt');
  expect(pagePath('en', 'with a space')).toBe('/en/with%20a%20space');
});

it('chooses the requested image variant and falls back to the available one', () => {
  expect(imageForTheme('light', '/dark.webp', '/light.webp')).toBe('/light.webp');
  expect(imageForTheme('dark', null, '/light.webp')).toBe('/light.webp');
  expect(imageForTheme('light', null, '')).toBeNull();
});

it('routes only uploads from the configured backend through the development proxy', () => {
  vi.stubEnv('DEV', true);
  vi.stubEnv('VITE_BACKEND_URL', 'https://workfolio.test:8443');
  const image = 'https://workfolio.test:8443/uploads/images/example.webp?v=2';

  expect(localImageUrl(image)).toBe('/uploads/images/example.webp?v=2');
  expect(localImageUrl('https://workfolio.test/uploads/images/example.webp')).toBe(
    'https://workfolio.test/uploads/images/example.webp',
  );
  expect(localImageUrl('https://workfolio.test:8443/static/example.webp')).toBe(
    'https://workfolio.test:8443/static/example.webp',
  );

  vi.stubEnv('DEV', false);
  expect(localImageUrl(image)).toBe(image);
});
