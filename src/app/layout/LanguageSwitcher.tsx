import { Dropdown } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import type { Locale } from '../../shared/lib/locale';
import './LanguageSwitcher.css';

type LanguageSwitcherProps = {
  locale: Locale;
};

export function LanguageSwitcher({ locale }: LanguageSwitcherProps) {
  const { t } = useTranslation('translation', { lng: locale });
  return (
    <Dropdown align="end" className="language-switcher">
      <Dropdown.Toggle
        as="button"
        type="button"
        className="rounded-circle"
        aria-label={t('layout.language')}
      >
        {locale.toUpperCase()}
      </Dropdown.Toggle>
      <Dropdown.Menu as="ul">
        <li>
          <Dropdown.Item as={Link} to="/en" lang="en" active={locale === 'en'}>
            {t('layout.languages.en')}
          </Dropdown.Item>
        </li>
        <li>
          <Dropdown.Item as={Link} to="/pl" lang="pl" active={locale === 'pl'}>
            {t('layout.languages.pl')}
          </Dropdown.Item>
        </li>
      </Dropdown.Menu>
    </Dropdown>
  );
}
