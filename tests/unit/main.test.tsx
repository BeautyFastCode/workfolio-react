// @vitest-environment jsdom
import type { QueryClient } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

const { createRoot, render } = vi.hoisted(() => {
  const render = vi.fn<
    (
      element: ReactElement<{
        children: ReactElement<{
          client: QueryClient;
          children: [ReactElement, ReactElement | false];
        }>;
      }>,
    ) => void
  >();
  return { createRoot: vi.fn(() => ({ render })), render };
});
vi.mock('react-dom/client', () => ({ createRoot }));
vi.mock('@tanstack/react-query-devtools', () => ({ ReactQueryDevtools: () => null }));

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

it.each([true, false])(
  'mounts the application with DEV=%s and applies the query retry policy',
  async (dev) => {
    vi.resetModules();
    vi.stubEnv('DEV', dev);
    const root = document.createElement('div');
    root.id = 'root';
    document.body.append(root);
    await import('../../src/main');
    const { ApiError } = await import('../../src/shared/lib/api-response');

    expect(createRoot).toHaveBeenCalledWith(root);
    expect(render).toHaveBeenCalledTimes(1);
    const provider = render.mock.calls[0][0].props.children;
    expect(Boolean(provider.props.children[1])).toBe(dev);
    const defaults = provider.props.client.getDefaultOptions().queries;
    expect(defaults?.staleTime).toBe(60_000);
    const retry = defaults?.retry;
    if (typeof retry !== 'function') throw new Error('Expected a retry policy');
    const error = (status: number) =>
      new ApiError({ status, data: undefined, headers: new Headers() });
    expect(retry(0, new Error('Network failed'))).toBe(true);
    expect(retry(0, error(503))).toBe(true);
    expect(retry(0, error(404))).toBe(false);
    expect(retry(1, error(503))).toBe(false);
  },
);
