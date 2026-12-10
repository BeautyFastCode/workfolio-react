import { expect, it } from 'vitest';
import { contactSlug, isLocale, pagePath } from './locale';
import { imageForTheme } from './theme';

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
