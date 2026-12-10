import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import pl from './pl.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: typeof en };
  }
}

void i18next.use(initReactI18next).init({
  resources: { en: { translation: en }, pl: { translation: pl satisfies typeof en } },
  lng: 'en',
  fallbackLng: 'en',
  supportedLngs: ['en', 'pl'],
  initAsync: false,
  interpolation: { escapeValue: false },
});
