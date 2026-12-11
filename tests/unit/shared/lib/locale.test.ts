import { expect, it } from 'vitest';
import { contactSlug, isLocale, pagePath } from '../../../../src/shared/lib/locale';

it('builds localized home and content URLs', () => {
  expect(isLocale('fr')).toBe(false);
  expect(isLocale('pl')).toBe(true);
  expect(pagePath('pl')).toBe('/pl');
  expect(pagePath('pl', contactSlug.pl)).toBe('/pl/kontakt');
  expect(pagePath('en', 'with a space')).toBe('/en/with%20a%20space');
});
