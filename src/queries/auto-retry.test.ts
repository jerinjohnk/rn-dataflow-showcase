import { ZodError } from 'zod';

import { HttpError } from '@/api/client';

import { autoRetryInterval, canRecover, retryDelay, retryPlan } from './auto-retry';

type State = { status: 'pending' | 'error' | 'success'; error: Error | null; errorUpdatedAt: number };

const queryWith = (state: State) => ({ state });

const failed = (at: number, error: Error = new Error('Network request failed')): State => ({
  status: 'error',
  error,
  errorUpdatedAt: at,
});

describe('retryDelay', () => {
  it('doubles from 15 s and stops at 5 min', () => {
    const top = () => 1;
    expect([1, 2, 3, 4, 5, 6, 9].map((streak) => retryDelay(streak, top))).toEqual([
      15_000, 30_000, 60_000, 120_000, 240_000, 300_000, 300_000,
    ]);
  });

  it('jitters between half and all of the ceiling', () => {
    expect(retryDelay(2, () => 0)).toBe(15_000);
    expect(retryDelay(2, () => 0.5)).toBe(22_500);
  });
});

describe('canRecover', () => {
  it.each([500, 503, 408, 429])('retries a %i', (status) => {
    expect(canRecover(new HttpError(status))).toBe(true);
  });

  it.each([400, 401, 404])('gives up on a %i', (status) => {
    expect(canRecover(new HttpError(status))).toBe(false);
  });

  it('gives up on a response in the wrong shape', () => {
    expect(canRecover(new ZodError([]))).toBe(false);
  });

  it('retries a network failure', () => {
    expect(canRecover(new TypeError('Network request failed'))).toBe(true);
  });
});

describe('retryPlan', () => {
  beforeEach(() => jest.spyOn(Math, 'random').mockReturnValue(1));
  afterEach(() => jest.restoreAllMocks());

  it('returns the same plan on every render until a new failure', () => {
    const query = queryWith(failed(1_000));
    const first = retryPlan(query);
    jest.spyOn(Math, 'random').mockReturnValue(0);
    expect(retryPlan(query)).toBe(first);
    expect(first).toEqual({ failedAt: 1_000, streak: 1, retryAt: 16_000 });
  });

  it('backs off further on each failure in a row', () => {
    const query = queryWith(failed(1_000));
    retryPlan(query);
    query.state = failed(20_000);
    expect(retryPlan(query)).toEqual({ failedAt: 20_000, streak: 2, retryAt: 50_000 });
  });

  it('keeps the streak through a retry of a query that has no data yet', () => {
    const query = queryWith({ status: 'error', error: new Error('down'), errorUpdatedAt: 1_000 });
    retryPlan(query);
    query.state = { status: 'pending', error: null, errorUpdatedAt: 1_000 };
    expect(retryPlan(query)).toBeUndefined();
    query.state = { status: 'error', error: new Error('down'), errorUpdatedAt: 20_000 };
    expect(retryPlan(query)?.streak).toBe(2);
  });

  it('starts again from 15 s after the query is reset', () => {
    const query = queryWith({ status: 'error', error: new Error('down'), errorUpdatedAt: 1_000 });
    retryPlan(query);
    query.state = { status: 'pending', error: null, errorUpdatedAt: 0 };
    retryPlan(query);
    query.state = { status: 'error', error: new Error('down'), errorUpdatedAt: 20_000 };
    expect(retryPlan(query)?.streak).toBe(1);
  });

  it('starts again from 15 s after a success', () => {
    const query = queryWith(failed(1_000));
    retryPlan(query);
    query.state = { status: 'success', error: null, errorUpdatedAt: 1_000 };
    expect(retryPlan(query)).toBeUndefined();
    query.state = failed(90_000);
    expect(retryPlan(query)?.streak).toBe(1);
  });
});

describe('autoRetryInterval', () => {
  beforeEach(() => jest.spyOn(Math, 'random').mockReturnValue(1));
  afterEach(() => jest.restoreAllMocks());

  it('waits the planned delay after a failure', () => {
    expect(autoRetryInterval(queryWith(failed(5_000)))).toBe(15_000);
  });

  it('does not poll a healthy query', () => {
    expect(
      autoRetryInterval(queryWith({ status: 'success', error: null, errorUpdatedAt: 0 })),
    ).toBe(false);
  });

  it('does not retry a 404', () => {
    expect(autoRetryInterval(queryWith(failed(5_000, new HttpError(404))))).toBe(false);
  });
});
