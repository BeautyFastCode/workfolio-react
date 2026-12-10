import type { WorkfolioProblem } from '../../api/models';

export class ApiError extends Error {
  readonly status: number;
  readonly problem?: WorkfolioProblem;
  readonly headers: Headers;

  constructor(response: { status: number; data: unknown; headers: Headers }) {
    const problem = response.data as WorkfolioProblem | undefined;
    super(problem?.detail || problem?.title || `HTTP ${response.status}`);
    this.status = response.status;
    this.problem = problem;
    this.headers = response.headers;
  }
}

export function expectStatus<
  T extends { status: number; data: unknown; headers: Headers },
  S extends number,
>(response: T, status: S) {
  if (response.status !== status) throw new ApiError(response);
  return response as Extract<T, { status: S }>;
}

export function readQuery<T extends { status: number; data: unknown; headers: Headers }>(
  request: (options: RequestInit) => Promise<T>,
) {
  return {
    select: (response: T) => expectStatus(response, 200),
    queryFn: async ({ signal }: { signal: AbortSignal }) =>
      expectStatus(await request({ signal, headers: { Accept: 'application/json' } }), 200),
  };
}
