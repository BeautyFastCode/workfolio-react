import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../shared/components/Icon';
import type { Locale } from '../../shared/lib/locale';
import './ScrollToTop.css';

type ScrollToTopProps = {
  locale: Locale;
};

export function ScrollToTop({ locale }: ScrollToTopProps) {
  const { t } = useTranslation('translation', { lng: locale });
  const [canScrollUp, setCanScrollUp] = useState(false);

  useEffect(() => {
    const updateScroll = () => setCanScrollUp(window.scrollY >= 250);
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  return (
    <div className="scroll-to-top">
      <button
        type="button"
        className={canScrollUp ? 'active rounded-circle' : 'rounded-circle'}
        aria-label={t('layout.scrollToTop')}
        tabIndex={canScrollUp ? 0 : -1}
        aria-hidden={!canScrollUp}
        onClick={() => window.scrollTo({ top: 0 })}
      >
        <Icon name="fa-solid fa-chevron-up" />
      </button>
    </div>
  );
}
