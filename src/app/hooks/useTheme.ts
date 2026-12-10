import { useLayoutEffect, useState } from 'react';
import { storedTheme } from '../../shared/lib/theme';

export function useTheme() {
  const [theme, setTheme] = useState(storedTheme);

  useLayoutEffect(() => {
    document.documentElement.dataset.bsTheme = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // The current theme still works when storage is disabled.
    }
  }, [theme]);

  function toggleTheme() {
    setTheme((value) => (value === 'dark' ? 'light' : 'dark'));
  }

  return { theme, toggleTheme };
}
