export type Locale = 'en' | 'pl';

export function isLocale(value?: string): value is Locale {
  return value === 'en' || value === 'pl';
}

export function pagePath(locale: Locale, slug?: string) {
  return slug ? `/${locale}/${encodeURIComponent(slug)}` : `/${locale}`;
}

export const aboutSlug = { en: 'about', pl: 'o-mnie' };
export const contactSlug = { en: 'contact', pl: 'kontakt' };
