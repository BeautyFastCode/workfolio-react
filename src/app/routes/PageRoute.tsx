import { useParams } from 'react-router';
import { isLocale } from '../../shared/lib/locale';
import type { Theme } from '../../shared/lib/theme';
import { LocalizedPage } from './LocalizedPage';
import { NotFound } from './NotFound';

type PageRouteProps = {
  theme: Theme;
  toggleTheme: () => void;
};

export function PageRoute({ theme, toggleTheme }: PageRouteProps) {
  const { locale, slug, '*': rest } = useParams();

  if (!isLocale(locale)) return <NotFound locale="en" />;
  if (rest) return <NotFound locale={locale} />;

  return <LocalizedPage locale={locale} slug={slug} theme={theme} toggleTheme={toggleTheme} />;
}
