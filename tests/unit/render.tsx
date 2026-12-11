import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, vi } from 'vitest';
import '../../src/shared/i18n';

export const fetchApi = vi.fn<typeof fetch>();
export const scrollTo = vi.fn();
export const scrollIntoView = vi.fn();
export const observe = vi.fn();
export const disconnect = vi.fn();

class TestResizeObserver {
  constructor(callback: ResizeObserverCallback) {
    observe.mockImplementation(() => callback([], this as unknown as ResizeObserver));
  }

  observe = observe;
  disconnect = disconnect;
}

const clients: QueryClient[] = [];

beforeEach(() => {
  fetchApi.mockReset().mockImplementation(async (url) => {
    throw new Error(`Unexpected request: ${url}`);
  });
  vi.stubGlobal('fetch', fetchApi);
  vi.stubGlobal('scrollTo', scrollTo);
  vi.stubGlobal('ResizeObserver', TestResizeObserver);
  Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => {
  cleanup();
  clients.splice(0).forEach((client) => client.clear());
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  vi.useRealTimers();
});

export function renderPage(children: ReactNode, path = '/en') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  clients.push(client);
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
    </QueryClientProvider>,
  );
}

export function json(data: unknown, status = 200, headers?: HeadersInit) {
  return new Response(JSON.stringify(data), { status, headers });
}
