import { getAppState, useAppStore } from '@/store/app-store';

import { submitReview } from './products';
import { product, review } from '../../test/fixtures';

const initial = getAppState();

const respond = (body: unknown) =>
  jest.mocked(globalThis.fetch).mockResolvedValueOnce(
    new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );

beforeEach(() => useAppStore.setState(initial, true));

describe('submitReview', () => {
  const sent = review({ id: 'r-1', rating: 4 });

  it('adds a new review once and names the write', async () => {
    respond(product({ id: 41, reviews: [] }));
    respond({ id: 41 });
    const result = await submitReview({ productId: 41, review: sent });
    expect(result.reviews).toEqual([sent]);
    const put = jest.mocked(globalThis.fetch).mock.calls[1]?.[1];
    expect(put?.method).toBe('PUT');
    expect(put?.headers).toMatchObject({ 'Idempotency-Key': 'r-1' });
  });

  it('does not add a replayed review the server already has', async () => {
    respond(product({ id: 42, reviews: [] }));
    respond({ id: 42 });
    await submitReview({ productId: 42, review: sent });
    respond(product({ id: 42, reviews: [] }));
    const replay = await submitReview({ productId: 42, review: sent });
    expect(replay.reviews).toEqual([sent]);
    expect(globalThis.fetch).toHaveBeenCalledTimes(3);
  });
});
