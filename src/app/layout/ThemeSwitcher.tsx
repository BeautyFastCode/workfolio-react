import { useTranslation } from 'react-i18next';
import { Icon } from '../../shared/components/Icon';
import type { Locale } from '../../shared/lib/locale';
import type { Theme } from '../../shared/lib/theme';
import './ThemeSwitcher.css';

type ThemeSwitcherProps = {
  locale: Locale;
  theme: Theme;
  toggleTheme: () => void;
};

export function ThemeSwitcher({ locale, theme, toggleTheme }: ThemeSwitcherProps) {
  const { t } = useTranslation('translation', { lng: locale });
  return (
    <div className="theme-switcher">
      <button
        type="button"
        className="rounded-circle"
        aria-label={t('layout.theme')}
        aria-pressed={theme === 'light'}
        onClick={toggleTheme}
      >
        <Icon name={theme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun'} />
      </button>
    </div>
  );
}
