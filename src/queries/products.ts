// Everything the app asks the server for, in one file: query keys, query options and
// mutations. Screens never write a key or a queryFn by hand; they spread these options,
// so a key can't be misspelt and a cache entry always has one owner.
import {
  infiniteQueryOptions,
  mutationOptions,
  queryOptions,
  skipToken,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';
import { router, type Href } from 'expo-router';

import { isNotFound } from '@/api/client';
import {
  fetchCategories,
  fetchProduct,
  fetchProductPage,
  placeOrder,
  STORE_CATEGORIES,
  searchProducts,
  submitReview,
} from '@/api/products';
import type { Order, Product, ProductPage, ProductSummary, Review } from '@/api/schemas';
import { isScreenFocused } from '@/lib/focused-screens';
import { getAppState } from '@/store/app-store';
import { getSessionState } from '@/store/session-store';

import { persisted } from './cache-time';

// #region Keys
// Keys nest like folders: invalidating productKeys.lists() reaches every category's list.
// #region c1:query-keys
const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (category: string) => [...productKeys.lists(), category] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: number) => [...productKeys.details(), id] as const,
  searches: () => [...productKeys.all, 'search'] as const,
  search: (term: string) => [...productKeys.searches(), term] as const,
};
// #endregion c1:query-keys

const categoryKeys = { all: ['categories'] as const };

const orderKeys = { detail: (id: number) => ['orders', id] as const };

const mutationKeys = {
  review: ['products', 'review'] as const,
  checkout: ['checkout'] as const,
};
// #endregion

// #region Queries
const ALL = 'all';

const MIN_SEARCH_LENGTH = 2;
const SEARCH_STALE_MS = 60_000;
const CATEGORIES_STALE_MS = 60 * 60_000;

// The "all" list walks the store categories one after another; the cursor says which
// category it is on and how far into it.
type PageCursor = { source: number; skip: number };

const sourcesFor = (category: string) => (category === ALL ? STORE_CATEGORIES : [category]);

const productListOptions = (category: string = ALL) =>
  infiniteQueryOptions({
    queryKey: productKeys.list(category),
    queryFn: ({ pageParam, signal }) =>
      fetchProductPage({
        category: sourcesFor(category)[pageParam.source],
        skip: pageParam.skip,
        signal,
      }),
    // #region c1:list-cursor
    initialPageParam: { source: 0, skip: 0 } as PageCursor,
    getNextPageParam: (last: ProductPage, _pages, cursor): PageCursor | undefined => {
      if (last.skip + last.limit < last.total) return { ...cursor, skip: last.skip + last.limit };
      if (cursor.source + 1 < sourcesFor(category).length)
        return { source: cursor.source + 1, skip: 0 };
      return undefined;
    },
    // #endregion c1:list-cursor
    // Only the shop's home feed is saved for a cold start.
    ...(category === ALL ? persisted : {}),
  });

// #region c1:product-options
const productOptions = (id: number) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => fetchProduct(id, signal),
    // #region c1:no-retry-404
    retry: (count, error) => !isNotFound(error) && count < 2,
    // #endregion c1:no-retry-404
    ...persisted,
  });
// #endregion c1:product-options

const searchOptions = (term: string) =>
  queryOptions({
    queryKey: productKeys.search(term),
    queryFn: ({ signal }) => searchProducts(term, signal),
    enabled: term.length >= MIN_SEARCH_LENGTH,
    staleTime: SEARCH_STALE_MS,
  });

const categoriesOptions = () =>
  queryOptions({
    queryKey: categoryKeys.all,
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: CATEGORIES_STALE_MS,
    ...persisted,
  });

// Never fetched: checkout writes the order into the cache, and the order screen reads it.
const orderOptions = (id: number) =>
  queryOptions<Order>({
    queryKey: orderKeys.detail(id),
    queryFn: skipToken,
  });
// #endregion

// #region Placeholder from the list cache
// The list already has the title, image and price, so a product page can paint those at
// once and fill in the rest when the detail request lands.
const findSummary = (client: QueryClient, id: number): ProductSummary | undefined => {
  for (const [, data] of client.getQueriesData<InfiniteData<ProductPage>>({
    queryKey: productKeys.lists(),
  })) {
    const hit = data?.pages.flatMap((p) => p.products).find((p) => p.id === id);
    if (hit) return hit;
  }
  for (const [, data] of client.getQueriesData<ProductSummary[]>({
    queryKey: productKeys.searches(),
  })) {
    const hit = data?.find((p) => p.id === id);
    if (hit) return hit;
  }
  return undefined;
};

const placeholderProduct = (client: QueryClient, id: number): Product | undefined => {
  const summary = findSummary(client, id);
  return summary
    ? { ...summary, description: '', images: [summary.thumbnail], tags: [], reviews: [] }
    : undefined;
};
// #endregion

// #region Review mutation
type ReviewVariables = { productId: number; review: Review };

// A review written here carries the id it was given on the device; seed reviews have none,
// so they fall back to author and time.
// #region c1:review-helpers
const reviewKey = (review: Review) => review.id ?? `${review.reviewerName}-${review.date}`;
const sameReview = (a: Review, b: Review) => reviewKey(a) === reviewKey(b);

const withReview = (product: Product | undefined, review: Review) =>
  product && !product.reviews.some((r) => sameReview(r, review))
    ? { ...product, reviews: [review, ...product.reviews] }
    : product;

const withoutReview = (product: Product | undefined, review: Review) =>
  product && { ...product, reviews: product.reviews.filter((r) => !sameReview(r, review)) };
// #endregion c1:review-helpers

// Only the last review to settle refetches; an earlier refetch would briefly drop the
// reviews still sending.
const reviewsSending = (client: QueryClient, productId: number) =>
  client.isMutating({
    mutationKey: mutationKeys.review,
    predicate: (m) => (m.state.variables as ReviewVariables | undefined)?.productId === productId,
  });

// #region c1:review-optimistic
const reviewMutation = mutationOptions({
  mutationKey: mutationKeys.review,
  mutationFn: submitReview,
  networkMode: 'online',
  meta: { persist: true },
  onMutate: async ({ productId, review }: ReviewVariables, { client }) => {
    const key = productOptions(productId).queryKey;
    await client.cancelQueries({ queryKey: key });
    client.setQueryData(key, (product) => withReview(product, review));
  },
  // #endregion c1:review-optimistic
  // #region c1:review-rollback
  onError: (_error, { productId, review }, _result, { client }) => {
    client.setQueryData(productOptions(productId).queryKey, (product) =>
      withoutReview(product, review),
    );
    getSessionState().notices.actions.posted({
      tone: 'danger',
      title: 'Review not posted',
      body: 'We put the list back the way it was. Try again.',
    });
  },
  // #endregion c1:review-rollback
  onSuccess: ({ reviews, rating }, { productId }, _result, { client }) => {
    client.setQueryData(productOptions(productId).queryKey, (product) =>
      product ? { ...product, reviews, rating } : product,
    );
  },
  // #region c1:review-settled
  onSettled: (_data, _error, { productId }, _result, { client }) => {
    if (reviewsSending(client, productId) > 1) return;
    client.invalidateQueries({ queryKey: productKeys.detail(productId) });
  },
  // #endregion c1:review-settled
});
// #endregion

// #region Checkout mutation
// originKey is the checkout screen that started the order (src/lib/focused-screens.ts).
// orderKey names this attempt, so "Try again" can't place the same order twice.
type CheckoutVariables = {
  lines: { id: number; quantity: number }[];
  originKey: string;
  orderKey: string;
};

const checkoutMutation = mutationOptions({
  mutationKey: mutationKeys.checkout,
  mutationFn: ({ lines, orderKey }: CheckoutVariables) => placeOrder(lines, orderKey),
  // #region c1:checkout-success
  onSuccess: (order, { lines, originKey }, _result, { client }) => {
    client.setQueryData(orderOptions(order.id).queryKey, order);
    const { cart } = getAppState();
    const { notices } = getSessionState();
    cart.actions.ordered(lines);
    const href: Href = { pathname: '/order/[id]', params: { id: String(order.id) } };
    if (isScreenFocused(originKey)) {
      router.replace(href);
      return;
    }
    notices.actions.posted({
      tone: 'success',
      title: `Order #${order.id} placed`,
      body: 'It finished while you were browsing.',
      action: { label: 'View', href },
    });
  },
  // #endregion c1:checkout-success
  // The checkout screen shows its own error; a notice is only for someone who left it.
  onError: (_error, { originKey }) => {
    if (isScreenFocused(originKey)) return;
    getSessionState().notices.actions.posted({
      tone: 'danger',
      title: 'Order not placed',
      body: 'Nothing was charged. Your cart is unchanged.',
    });
  },
});
// #endregion

// #region Defaults
// A review queued offline can outlive the screen and even the app. After a restart the
// persisted mutation has no component to give it a mutationFn, so it is registered here.
// #region c1:mutation-defaults
const registerMutationDefaults = (client: QueryClient) => {
  client.setMutationDefaults(mutationKeys.review, reviewMutation);
};
// #endregion c1:mutation-defaults
// #endregion

export {
  ALL,
  categoriesOptions,
  checkoutMutation,
  mutationKeys,
  orderOptions,
  placeholderProduct,
  productKeys,
  productListOptions,
  productOptions,
  MIN_SEARCH_LENGTH,
  registerMutationDefaults,
  reviewMutation,
  reviewKey,
  sameReview,
  searchOptions,
  withoutReview,
  withReview,
};
export type { PageCursor, ReviewVariables };
