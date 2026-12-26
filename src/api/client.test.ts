import { z } from 'zod';

import { getAppState, useAppStore } from '@/store/app-store';
import { getSessionState } from '@/store/session-store';

import { HttpError, OfflineError, request } from './client';

const initial = getAppState();
const schema = z.object({ id: z.number() });

const respond = (status: number, body: unknown) =>
  jest.mocked(globalThis.fetch).mockResolvedValueOnce(
    new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  );

beforeEach(() => useAppStore.setState(initial, true));

describe('request', () => {
  it('parses a good response and logs it as ok', async () => {
    respond(200, { id: 7, extra: 'ignored' });
    await expect(request('/products/7', { schema })).resolves.toEqual({ id: 7 });
    expect(getSessionState().netlog.entries[0]).toMatchObject({ path: '/products/7', state: 'ok' });
  });

  it('turns a non-2xx status into an HttpError so Query retries and reaches isError', async () => {
    respond(503, {});
    const error = await request('/products/7', { schema }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(503);
  });

  it('treats a 200 with the wrong shape as an error, not data', async () => {
    respond(200, { id: 'seven' });
    await expect(request('/products/7', { schema })).rejects.toBeInstanceOf(z.ZodError);
  });

  it('fails at once when the Lab is offline, without calling fetch', async () => {
    getAppState().lab.actions.offlineToggled();
    await expect(request('/products/7', { schema })).rejects.toBeInstanceOf(OfflineError);
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('"fail next" fails exactly one request', async () => {
    getAppState().lab.actions.failNextQueued(1);
    await expect(request('/products/7', { schema })).rejects.toMatchObject({ status: 503 });
    expect(getAppState().lab.failNext).toBe(0);
    respond(200, { id: 7 });
    await expect(request('/products/7', { schema })).resolves.toEqual({ id: 7 });
  });

  it('sends Idempotency-Key only when the caller names the write', async () => {
    respond(200, { id: 7 });
    await request('/carts/add', { schema, method: 'POST', body: {}, idempotencyKey: 'order-1' });
    respond(200, { id: 7 });
    await request('/products/7', { schema });
    const [[, write], [, read]] = jest.mocked(globalThis.fetch).mock.calls;
    expect(write?.headers).toEqual({
      'Content-Type': 'application/json',
      'Idempotency-Key': 'order-1',
    });
    expect(read?.headers).toEqual({});
  });
});
