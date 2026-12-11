import { afterEach, expect, it, vi } from 'vitest';
import { imageForTheme, localImageUrl } from '../../../../src/shared/lib/theme';

afterEach(() => vi.unstubAllEnvs());

it('chooses the requested image variant and falls back to the available one', () => {
  expect(imageForTheme('light', '/dark.webp', '/light.webp')).toBe('/light.webp');
  expect(imageForTheme('dark', null, '/light.webp')).toBe('/light.webp');
  expect(imageForTheme('light', null, '')).toBeNull();
});

it('routes only uploads from the configured backend through the development proxy', () => {
  vi.stubEnv('DEV', true);
  vi.stubEnv('VITE_BACKEND_URL', 'https://workfolio.test:8443');
  const image = 'https://workfolio.test:8443/uploads/images/example.webp?v=2';

  expect(localImageUrl(image)).toBe('/uploads/images/example.webp?v=2');
  expect(localImageUrl('https://workfolio.test/uploads/images/example.webp')).toBe(
    'https://workfolio.test/uploads/images/example.webp',
  );
  expect(localImageUrl('https://workfolio.test:8443/static/example.webp')).toBe(
    'https://workfolio.test:8443/static/example.webp',
  );

  vi.stubEnv('DEV', false);
  expect(localImageUrl(image)).toBe(image);
});

it('keeps relative URLs and URLs without a configured proxy unchanged', () => {
  vi.stubEnv('DEV', true);
  vi.stubEnv('VITE_BACKEND_URL', '');
  expect(localImageUrl('https://workfolio.test/uploads/images/example.webp')).toBe(
    'https://workfolio.test/uploads/images/example.webp',
  );
  vi.stubEnv('VITE_BACKEND_URL', 'https://workfolio.test');
  expect(localImageUrl('/uploads/images/example.webp')).toBe('/uploads/images/example.webp');
});
