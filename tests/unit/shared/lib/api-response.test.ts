import { describe, expect, it, vi } from 'vitest';
import { ApiError, expectStatus, readQuery } from '../../../../src/shared/lib/api-response';

describe('public API responses', () => {
  it('accepts 204 without a response body', () => {
    const response = { status: 204 as const, data: undefined, headers: new Headers() };
    expect(expectStatus(response, 204)).toBe(response);
  });

  it('preserves the status, validation problem and headers on error', () => {
    const data = { status: 429, type: 'about:blank', title: 'Too many requests' };
    const headers = new Headers({ 'Retry-After': '60' });
    const response = { status: 429 as const, data, headers };
    expect(() => expectStatus(response, 204)).toThrow(ApiError);
    expect(() => expectStatus(response, 204)).toThrow(
      expect.objectContaining({ status: 429, problem: data, headers }),
    );
  });

  it('forwards cancellation and surfaces typed HTTP errors to TanStack Query', async () => {
    const request = vi.fn(async () => ({ status: 404 as const, data: {}, headers: new Headers() }));
    const { signal } = new AbortController();
    await expect(readQuery(request).queryFn({ signal })).rejects.toMatchObject({ status: 404 });
    expect(request).toHaveBeenCalledWith({ signal, headers: { Accept: 'application/json' } });
  });
});

it('validates selected data and prefers the API error detail, then title, then HTTP status', async () => {
  const headers = new Headers();
  const response = { status: 200 as const, data: { title: 'Home' }, headers };
  const query = readQuery(async () => response);
  const { signal } = new AbortController();
  expect(query.select(response)).toBe(response);
  await expect(query.queryFn({ signal })).resolves.toBe(response);
  expect(
    new ApiError({ status: 500, data: { detail: 'Details', title: 'Title' }, headers }).message,
  ).toBe('Details');
  expect(new ApiError({ status: 500, data: { title: 'Title' }, headers }).message).toBe('Title');
  expect(new ApiError({ status: 500, data: undefined, headers }).message).toBe('HTTP 500');
});
