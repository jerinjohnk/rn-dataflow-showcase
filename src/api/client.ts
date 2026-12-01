import type { z } from 'zod';

import { getAppState } from '@/store/app-store';
import { getSessionState } from '@/store/session-store';

const BASE_URL = 'https://dummyjson.com';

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

let requestSeq = 0;

type RequestOptions<T extends z.ZodType> = {
  schema: T;
  method?: 'GET' | 'POST' | 'PUT';
  body?: unknown;
  signal?: AbortSignal;
};

const request = async <T extends z.ZodType>(
  path: string,
  { schema, method = 'GET', body, signal }: RequestOptions<T>,
): Promise<z.infer<T>> => {
  requestSeq += 1;
  const id = requestSeq;
  const { lab } = getAppState();
  const { netlog } = getSessionState();
  const startedAt = Date.now();
  netlog.actions.started({ id, method, path, state: 'pending' });

  try {
    if (lab.offline) throw new OfflineError();
    await wait(lab.latencyMs, signal);
    const labNow = getAppState().lab;
    if (labNow.failAll || labNow.failNext > 0) {
      labNow.actions.failNextConsumed();
      throw new HttpError(503, 'Server is having a bad day (Network Lab)');
    }

    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw new HttpError(response.status);

    const data = schema.parse(await response.json());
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

export { HttpError, isAbort, isNotFound, OfflineError, request };
