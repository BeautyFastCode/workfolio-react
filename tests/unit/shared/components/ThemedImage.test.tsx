// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ThemedImage } from '../../../../src/shared/components/ThemedImage';
import { renderPage } from '../../render';

it.each(['dark', 'light'] as const)(
  'falls back after both %s-theme image variants fail',
  (theme) => {
    const view = renderPage(
      <ThemedImage theme={theme} darkUrl="/dark.webp" lightUrl="/light.webp" alt="Portrait" />,
    );
    const preferred = screen.getByRole('img', { name: 'Portrait' });
    expect(preferred.getAttribute('src')).toBe(`/${theme}.webp`);
    fireEvent.error(preferred);
    const remaining = screen.getByRole('img', { name: 'Portrait' });
    expect(remaining.getAttribute('src')).toBe(theme === 'dark' ? '/light.webp' : '/dark.webp');
    fireEvent.error(remaining);
    const placeholder = screen.getByRole('img', { name: 'Portrait' });
    expect(placeholder.tagName).toBe('DIV');
    expect(within(placeholder).queryByRole('img')).toBeNull();
    view.rerender(<ThemedImage theme={theme} />);
    expect(screen.queryByRole('img')).toBeNull();
  },
);

it('uses an empty alt attribute for decorative images', () => {
  renderPage(<ThemedImage theme="dark" darkUrl="/decorative.webp" />);
  expect(screen.getByAltText('').getAttribute('src')).toBe('/decorative.webp');
});
