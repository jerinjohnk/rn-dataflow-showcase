import { MutationObserver, QueryClient } from '@tanstack/react-query';

import { HttpError } from '@/api/client';
import { STORE_CATEGORIES } from '@/api/products';
import type { ProductPage } from '@/api/schemas';

import {
  productKeys,
  productListOptions,
  productOptions,
  reviewMutation,
  withoutReview,
  withReview,
  type PageCursor,
  type ReviewVariables,
} from './products';
import { page, product, review } from '../../test/fixtures';

jest.mock('@/api/products', () => ({
  ...jest.requireActual('@/api/products'),
  submitReview: jest.fn(),
}));

const { submitReview } = jest.requireMock('@/api/products') as { submitReview: jest.Mock };

describe('productKeys', () => {
  it('nests every key under its parent, so invalidating a parent reaches its children', () => {
    expect(productKeys.list('laptops').slice(0, 2)).toEqual(productKeys.lists());
    expect(productKeys.detail(5).slice(0, 2)).toEqual(productKeys.details());
    expect(productKeys.search('pho').slice(0, 2)).toEqual(productKeys.searches());
    expect(productKeys.detail(5)[0]).toBe(productKeys.all[0]);
  });

  it('builds the same key for the same input and a different one for another', () => {
    expect(productOptions(5).queryKey).toEqual(['products', 'detail', 5]);
    expect(productOptions(5).queryKey).not.toEqual(productOptions(6).queryKey);
  });
});

describe('productOptions retry', () => {
  const retry = productOptions(1).retry as (count: number, error: unknown) => boolean;

  it('never retries a 404', () => {
    expect(retry(0, new HttpError(404))).toBe(false);
  });

  it('retries other failures twice', () => {
    expect(retry(0, new HttpError(503))).toBe(true);
    expect(retry(1, new HttpError(503))).toBe(true);
    expect(retry(2, new HttpError(503))).toBe(false);
  });
});

describe('the infinite-list cursor', () => {
  const next = (category: string, last: ProductPage, cursor: PageCursor) =>
    productListOptions(category).getNextPageParam(last, [last], cursor, [cursor]);

  it('starts at the first source, first page', () => {
    expect(productListOptions().initialPageParam).toEqual({ source: 0, skip: 0 });
  });

  it('moves through the current category first', () => {
    expect(next('all', page({ skip: 0, limit: 12, total: 30 }), { source: 2, skip: 0 })).toEqual({
      source: 2,
      skip: 12,
    });
  });

  it('then moves to the next category from the top', () => {
    expect(next('all', page({ skip: 24, limit: 12, total: 30 }), { source: 2, skip: 24 })).toEqual({
      source: 3,
      skip: 0,
    });
  });

  it('stops after the last page of the last category', () => {
    const last = { source: STORE_CATEGORIES.length - 1, skip: 24 };
    expect(next('all', page({ skip: 24, limit: 12, total: 30 }), last)).toBeUndefined();
  });

  it('a single category has one source and stops at its end', () => {
    expect(next('laptops', page({ skip: 0, limit: 12, total: 12 }), { source: 0, skip: 0 })).toBe(
      undefined,
    );
  });

  it('only the "all" feed is saved to disk', () => {
    expect(productListOptions('all').meta).toEqual({ persist: true });
    expect(productListOptions('laptops').meta).toBeUndefined();
  });
});

describe('withReview / withoutReview', () => {
  const a = review({ reviewerName: 'A', date: '2026-12-01T10:00:00.000Z' });
  const b = review({ reviewerName: 'B', date: '2026-12-01T10:00:05.000Z' });

  it('adds a review to the top once', () => {
    const once = withReview(product({ reviews: [a] }), b);
    expect(once?.reviews).toEqual([b, a]);
    expect(withReview(once, b)).toBe(once);
  });

  it('removes only the given review', () => {
    expect(withoutReview(product({ reviews: [b, a] }), b)?.reviews).toEqual([a]);
  });

  it('matches a review written here by its id, not its author and time', () => {
    const sent = review({ id: 'r-1', reviewerName: 'You', date: '2026-12-01T10:00:00.000Z' });
    const echoed = { ...sent, date: '2026-12-01T10:00:09.000Z' };
    const twin = { ...sent, id: 'r-2' };
    const cached = product({ reviews: [echoed] });
    expect(withReview(cached, sent)).toBe(cached);
    expect(withReview(cached, twin)?.reviews).toEqual([twin, echoed]);
    expect(withoutReview(cached, sent)?.reviews).toEqual([]);
  });

  it('leaves an empty cache entry empty', () => {
    expect(withReview(undefined, a)).toBeUndefined();
    expect(withoutReview(undefined, a)).toBeUndefined();
  });
});

describe('reviewMutation with two writes in flight', () => {
  const id = 1;
  const a = review({ reviewerName: 'A', date: '2026-12-01T10:00:00.000Z' });
  const b = review({ reviewerName: 'B', date: '2026-12-01T10:00:05.000Z' });
  const server = review({ reviewerName: 'Server', date: '2026-11-01T10:00:00.000Z' });

  const setup = () => {
    const client = new QueryClient({
      defaultOptions: {
        queries: { retry: false, staleTime: Infinity, gcTime: Infinity },
        mutations: { gcTime: Infinity },
      },
    });
    client.setQueryData(productOptions(id).queryKey, product({ id, reviews: [server] }));
    const send = (variables: ReviewVariables) =>
      new MutationObserver(client, reviewMutation).mutate(variables).catch(() => undefined);
    const reviews = () =>
      client.getQueryData(productOptions(id).queryKey)?.reviews.map((r) => r.reviewerName);
    return { client, send, reviews };
  };

  it('a failed write removes only its own review, not the one still sending', async () => {
    let failA!: (error: Error) => void;
    submitReview
      .mockImplementationOnce(() => new Promise((_resolve, reject) => (failA = reject)))
      .mockImplementationOnce(() => new Promise(() => undefined));
    const { send, reviews } = setup();

    const sentA = send({ productId: id, review: a });
    send({ productId: id, review: b });
    await new Promise<void>((resolve) => setImmediate(() => resolve()));
    expect(reviews()).toEqual(['B', 'A', 'Server']);

    failA(new HttpError(503));
    await sentA;
    expect(reviews()).toEqual(['B', 'Server']);
  });

  it('only the last write to settle refetches the product', async () => {
    const resolvers: (() => void)[] = [];
    submitReview.mockImplementation(
      () =>
        new Promise((resolve) => resolvers.push(() => resolve({ reviews: [server], rating: 4 }))),
    );
    const { client, send } = setup();
    const invalidate = jest.spyOn(client, 'invalidateQueries').mockResolvedValue();

    const first = send({ productId: id, review: a });
    const second = send({ productId: id, review: b });
    await new Promise<void>((resolve) => setImmediate(() => resolve()));

    resolvers[0]();
    await first;
    expect(invalidate).not.toHaveBeenCalled();

    resolvers[1]();
    await second;
    expect(invalidate).toHaveBeenCalledTimes(1);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: productKeys.detail(id) });
  });
});
