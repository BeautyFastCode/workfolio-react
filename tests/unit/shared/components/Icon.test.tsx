// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { Icon } from '../../../../src/shared/components/Icon';
import { renderPage } from '../../render';

it('resolves known aliases and omits missing and unknown icons', () => {
  const { container, rerender } = renderPage(<Icon name=" fa-solid   fa-tachometer-alt " />);
  expect(container.querySelector('svg')?.getAttribute('data-icon')).toBe('gauge-high');
  rerender(<Icon name="fa-solid fa-missing" />);
  expect(container.querySelector('svg')).toBeNull();
  rerender(<Icon />);
  expect(container.querySelector('svg')).toBeNull();
});
