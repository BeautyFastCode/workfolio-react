import {
  getHomepage,
  getPublishedPage,
  useGetHomepage,
  useGetPublishedPage,
} from '../../api/generated';
import { readQuery } from '../../shared/lib/api-response';
import type { Locale } from '../../shared/lib/locale';

export function usePublishedPage(locale: Locale, slug?: string) {
  const encodedSlug = encodeURIComponent(slug ?? '');
  const home = useGetHomepage(locale, {
    query: { ...readQuery((options) => getHomepage(locale, options)), enabled: !slug },
  });
  const published = useGetPublishedPage(locale, encodedSlug, {
    query: {
      ...readQuery((options) => getPublishedPage(locale, encodedSlug, options)),
      enabled: Boolean(slug),
    },
  });

  return slug ? published : home;
}
