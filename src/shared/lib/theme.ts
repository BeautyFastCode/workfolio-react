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
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  if (!import.meta.env.DEV || !backendUrl || !URL.canParse(url)) return url;

  const parsed = new URL(url);
  return parsed.origin === new URL(backendUrl).origin &&
    parsed.pathname.startsWith('/uploads/images/')
    ? parsed.pathname + parsed.search
    : url;
}
