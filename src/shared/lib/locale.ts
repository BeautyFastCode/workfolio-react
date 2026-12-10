export type Locale = 'en' | 'pl';

export function isLocale(value?: string): value is Locale {
  return value === 'en' || value === 'pl';
}

export function pagePath(locale: Locale, slug?: string) {
  return slug ? `/${locale}/${encodeURIComponent(slug)}` : `/${locale}`;
}

export const aboutSlug = { en: 'about', pl: 'o-mnie' };
export const contactSlug = { en: 'contact', pl: 'kontakt' };

export const labels = {
  en: {
    about: 'About me',
    contact: 'Contact',
    home: 'Home page',
    navigation: 'Main navigation',
    theme: 'Switch light/dark theme',
    language: 'Switch site language',
    top: 'Scroll to top',
    loading: 'Loading…',
    empty: 'No content available.',
    error: 'Could not load content.',
    retry: 'Try again',
    notFound: 'The requested page could not be located.',
    back: 'Return to the homepage',
  },
  pl: {
    about: 'O mnie',
    contact: 'Kontakt',
    home: 'Strona główna',
    navigation: 'Nawigacja główna',
    theme: 'Przełącz motyw jasny/ciemny',
    language: 'Przełącz język strony',
    top: 'Przewiń do góry',
    loading: 'Ładowanie…',
    empty: 'Brak treści.',
    error: 'Nie udało się wczytać treści.',
    retry: 'Spróbuj ponownie',
    notFound: 'Nie można znaleźć żądanej strony.',
    back: 'Wróć do strony głównej',
  },
};
