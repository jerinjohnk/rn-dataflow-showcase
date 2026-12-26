import { z } from 'zod';

import { HttpError, OfflineError } from '@/api/client';

import { describeError } from './describe-error';

const zodError = () => {
  const result = z.object({ id: z.number() }).safeParse({ id: 'nope' });
  if (result.success) throw new Error('expected a parse failure');
  return result.error;
};

describe('describeError', () => {
  it('offline: no retry button, it loads when the connection is back', () => {
    expect(describeError(new OfflineError())).toMatchObject({
      title: 'You’re offline',
      canRetry: false,
    });
  });

  it('404: not found and never retried', () => {
    expect(describeError(new HttpError(404))).toMatchObject({
      title: 'Not found',
      canRetry: false,
    });
  });

  it('a 200 with the wrong shape is an unexpected response', () => {
    expect(describeError(zodError())).toMatchObject({
      title: 'Unexpected response',
      canRetry: true,
    });
  });

  it('other HTTP errors show the status and allow a retry', () => {
    const copy = describeError(new HttpError(503));
    expect(copy.title).toBe('Something went wrong');
    expect(copy.body).toContain('503');
    expect(copy.body).toContain('keep trying');
    expect(copy.canRetry).toBe(true);
  });

  it('a 401 says nothing about trying again by itself', () => {
    expect(describeError(new HttpError(401)).body).not.toContain('keep trying');
  });

  it('anything else falls back to a generic, retryable message', () => {
    expect(describeError(new TypeError('Network request failed'))).toMatchObject({
      title: 'Couldn’t load this',
      canRetry: true,
    });
  });
});
