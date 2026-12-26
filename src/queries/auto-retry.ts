// Automatic recovery after a failed fetch while the device is online.
// Offline is handled elsewhere: queries pause and resume on reconnect (query-client.ts).
// Here the network is up but the server or the route to it is not, so we keep the
// data on screen and try again on our own, slower each time, with jitter so a fleet
// of phones doesn't hit a recovering server at the same second.
import type { QueryKey, QueryState } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { ZodError } from 'zod';

import { HttpError } from '@/api/client';

// #region c1:auto-retry-delay
const FIRST_RETRY_MS = 15_000;
const MAX_RETRY_MS = 5 * 60_000;

// 15 s, 30 s, 1 min, 2 min, 4 min, 5 min… each one somewhere between half and all of
// its ceiling ("equal jitter").
const retryDelay = (streak: number, random: () => number = Math.random) => {
  const ceiling = Math.min(FIRST_RETRY_MS * 2 ** (streak - 1), MAX_RETRY_MS);
  return Math.round(ceiling / 2 + (random() * ceiling) / 2);
};

// A 404 won't come back by itself, a 400 fails the same way again, and a response in
// the wrong shape needs an app or server fix. Server errors, timeouts, rate limits and
// network failures can clear up on their own.
const canRecover = (error: unknown) => {
  if (error instanceof ZodError) return false;
  if (!(error instanceof HttpError)) return true;
  return error.status >= 500 || error.status === 408 || error.status === 429;
};
// #endregion c1:auto-retry-delay

// #region Retry plan per query
type RetryPlan = { failedAt: number; streak: number; retryAt: number };

// Any query, whatever its data type: only its state is read.
type QueryLike = { state: Pick<QueryState, 'status' | 'error' | 'errorUpdatedAt'> };

// One plan per query, kept until the query succeeds. A WeakMap lets a garbage-collected
// query take its plan with it.
const plans = new WeakMap<QueryLike, RetryPlan>();

// Called on every render (refetchInterval is re-read each time), so it must return the
// same plan until a new failure arrives: the jitter is rolled once per failure.
const retryPlan = (query: QueryLike): RetryPlan | undefined => {
  const { status, error, errorUpdatedAt } = query.state;
  // errorUpdatedAt 0 is a query that was reset (or never failed): its streak starts over.
  if (status === 'success' || errorUpdatedAt === 0 || (status === 'error' && !canRecover(error))) {
    plans.delete(query);
    return undefined;
  }
  // 'pending' is a query with no data trying again: TanStack Query clears its error for the
  // try, but the streak must survive it or the waits would never grow.
  if (status !== 'error') return undefined;
  const previous = plans.get(query);
  if (previous?.failedAt === errorUpdatedAt) return previous;

  const streak = (previous?.streak ?? 0) + 1;
  const plan = { failedAt: errorUpdatedAt, streak, retryAt: errorUpdatedAt + retryDelay(streak) };
  plans.set(query, plan);
  return plan;
};
// #endregion

// #region c1:auto-retry-interval
// Used as the default `refetchInterval`. TanStack Query only runs it while a screen
// observes the query and the app is in the foreground, and an offline query pauses
// instead of fetching, so this never retries in the background or without a network.
const autoRetryInterval = (query: QueryLike) => {
  const plan = retryPlan(query);
  return plan ? plan.retryAt - plan.failedAt : false;
};
// #endregion c1:auto-retry-interval

// #region c1:next-auto-retry
// When the next automatic try is due, for the banner to show. The plan lives outside
// React, so read it through useSyncExternalStore: a plain read in render is cached by
// React Compiler (same queryKey, same result) and never sees the new failure.
const useNextAutoRetry = (queryKey: QueryKey) => {
  const cache = useQueryClient().getQueryCache();
  return useSyncExternalStore(
    (onChange) => cache.subscribe(onChange),
    () => {
      const query = cache.find({ queryKey, exact: true });
      return query ? retryPlan(query)?.retryAt : undefined;
    },
  );
};
// #endregion c1:next-auto-retry

export { autoRetryInterval, canRecover, retryDelay, retryPlan, useNextAutoRetry };
