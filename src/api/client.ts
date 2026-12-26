// The one function every request goes through: fetch, check the status, parse with zod.
// Parsing here, at the edge, means the rest of the app only ever sees data of the right
// shape. The Network Lab's latency, failures and offline switch are applied here too.
import type { z } from 'zod';

import { getAppState } from '@/store/app-store';
import { getSessionState } from '@/store/session-store';

const BASE_URL = 'https://dummyjson.com';

// "Service unavailable": a failure the auto-retry treats as one that can clear up.
const LAB_FAILURE_STATUS = 503;

// #region Errors
class HttpError extends Error {
  status: number;

  constructor(status: number, message?: string) {
    super(message ?? `Request failed with ${status}`);
    this.name = 'HttpError';
    this.status = status;
  }
}

class OfflineError extends Error {
  constructor() {
    super('You are offline');
    this.name = 'OfflineError';
  }
}

const isNotFound = (error: unknown) => error instanceof HttpError && error.status === 404;

const isAbort = (error: unknown) => error instanceof Error && error.name === 'AbortError';

const abortError = () => {
  const error = new Error('Aborted');
  error.name = 'AbortError';
  return error;
};
// #endregion

// #region Network Lab latency
// Stops early when the query is cancelled, so a search the user has typed past
// shows up as "cancelled" in the request log instead of finishing its delay.
const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (!ms) {
      resolve();
      return;
    }
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
// #endregion

// #region Request
let requestSeq = 0;

type RequestOptions<T extends z.ZodType> = {
  schema: T;
  method?: 'GET' | 'POST' | 'PUT';
  body?: unknown;
  signal?: AbortSignal;
  // Sent as the Idempotency-Key header: a server that already applied this key answers
  // with the first result instead of applying the write again.
  idempotencyKey?: string;
};

const request = async <T extends z.ZodType>(
  path: string,
  { schema, method = 'GET', body, signal, idempotencyKey }: RequestOptions<T>,
): Promise<z.infer<T>> => {
  requestSeq += 1;
  const id = requestSeq;
  const { netlog } = getSessionState();
  const startedAt = Date.now();
  netlog.actions.started({ id, method, path, state: 'pending' });

  try {
    if (getAppState().lab.offline) throw new OfflineError();
    await wait(getAppState().lab.latencyMs, signal);
    // Read the Lab again after the wait: a "fail next" tapped during it should count.
    const lab = getAppState().lab;
    if (lab.failAll || lab.failNext > 0) {
      lab.actions.failNextConsumed();
      throw new HttpError(LAB_FAILURE_STATUS, 'Server is having a bad day (Network Lab)');
    }

    // #region c1:request-core
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      signal,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw new HttpError(response.status);

    const data = schema.parse(await response.json());
    // #endregion c1:request-core
    netlog.actions.finished(id, {
      state: 'ok',
      status: response.status,
      ms: Date.now() - startedAt,
    });
    return data;
  } catch (error) {
    netlog.actions.finished(id, {
      state: isAbort(error) ? 'cancelled' : 'error',
      status: error instanceof HttpError ? error.status : undefined,
      ms: Date.now() - startedAt,
    });
    throw error;
  }
};
// #endregion

export { HttpError, isNotFound, OfflineError, request };
