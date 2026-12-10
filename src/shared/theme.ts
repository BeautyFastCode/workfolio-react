export type Theme = 'dark' | 'light';

export function storedTheme(): Theme {
  try {
    return localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function imageForTheme(theme: Theme, darkUrl?: string | null, lightUrl?: string | null) {
  return theme === 'dark' ? darkUrl || lightUrl : lightUrl || darkUrl;
}

export function localImageUrl(url: string) {
  if (!import.meta.env.DEV) return url;
  const parsed = URL.canParse(url) ? new URL(url) : undefined;
  return parsed?.origin === 'https://localhost' && parsed.pathname.startsWith('/uploads/images/')
    ? parsed.pathname + parsed.search
    : url;
}
