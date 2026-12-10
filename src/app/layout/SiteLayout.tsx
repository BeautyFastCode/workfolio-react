import { useTranslation } from 'react-i18next';
import { getLayout, useGetLayout } from '../../api/generated';
import { DataLoadingPlaceholder } from '../../shared/components/DataLoadingPlaceholder';
import { readQuery } from '../../shared/lib/api-response';
import type { Locale } from '../../shared/lib/locale';
import type { Theme } from '../../shared/lib/theme';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ScrollToTop } from './ScrollToTop';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { SiteNavigation } from './SiteNavigation';
import { ThemeSwitcher } from './ThemeSwitcher';

type SiteLayoutProps = {
  locale: Locale;
  activeSlug?: string;
  pageTitle?: string;
  theme: Theme;
  toggleTheme: () => void;
  children: React.ReactNode;
};

export function SiteLayout({
  locale,
  activeSlug,
  pageTitle,
  theme,
  toggleTheme,
  children,
}: SiteLayoutProps) {
  const { t } = useTranslation('translation', { lng: locale });
  const layout = useGetLayout(locale, {
    query: readQuery((options) => getLayout(locale, options)),
  });

  const header = layout.data?.data.header;
  const footer = layout.data?.data.footer;
  const documentTitle =
    [pageTitle, header?.siteName].filter(Boolean).join(' | ') || t('layout.home');

  return (
    <>
      <title>{documentTitle}</title>
      <SiteHeader
        locale={locale}
        header={header}
        theme={theme}
        fallback={<DataLoadingPlaceholder locale={locale} query={layout} />}
      />
      <ThemeSwitcher locale={locale} theme={theme} toggleTheme={toggleTheme} />
      <LanguageSwitcher locale={locale} />
      <SiteNavigation locale={locale} activeSlug={activeSlug} />
      {children}
      <SiteFooter locale={locale} copyright={footer?.copyright} />
      <ScrollToTop locale={locale} />
    </>
  );
}
