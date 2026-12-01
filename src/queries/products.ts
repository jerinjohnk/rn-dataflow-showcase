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

const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (category: string) => [...productKeys.lists(), category] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: number) => [...productKeys.details(), id] as const,
  searches: () => [...productKeys.all, 'search'] as const,
  search: (term: string) => [...productKeys.searches(), term] as const,
};

const categoryKeys = { all: ['categories'] as const };

const orderKeys = { detail: (id: number) => ['orders', id] as const };

const mutationKeys = {
  review: ['products', 'review'] as const,
  checkout: ['checkout'] as const,
};

const ALL = 'all';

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
    initialPageParam: { source: 0, skip: 0 } as PageCursor,
    getNextPageParam: (last: ProductPage, _pages, cursor): PageCursor | undefined => {
      if (last.skip + last.limit < last.total) return { ...cursor, skip: last.skip + last.limit };
      if (cursor.source + 1 < sourcesFor(category).length)
        return { source: cursor.source + 1, skip: 0 };
      return undefined;
    },
    ...(category === ALL ? persisted : {}),
  });

const productOptions = (id: number) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: ({ signal }) => fetchProduct(id, signal),
    retry: (count, error) => !isNotFound(error) && count < 2,
    ...persisted,
  });

const searchOptions = (term: string) =>
  queryOptions({
    queryKey: productKeys.search(term),
    queryFn: ({ signal }) => searchProducts(term, signal),
    enabled: term.length >= 2,
    staleTime: 60_000,
  });

const categoriesOptions = () =>
  queryOptions({
    queryKey: categoryKeys.all,
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: 60 * 60_000,
    ...persisted,
  });

const orderOptions = (id: number) =>
  queryOptions<Order>({
    queryKey: orderKeys.detail(id),
    queryFn: skipToken,
  });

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

type ReviewVariables = { productId: number; review: Review };

const sameReview = (a: Review, b: Review) => a.date === b.date && a.reviewerName === b.reviewerName;

const withReview = (product: Product | undefined, review: Review) =>
  product && !product.reviews.some((r) => sameReview(r, review))
    ? { ...product, reviews: [review, ...product.reviews] }
    : product;

const withoutReview = (product: Product | undefined, review: Review) =>
  product && { ...product, reviews: product.reviews.filter((r) => !sameReview(r, review)) };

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
  onSuccess: ({ reviews, rating }, { productId }, _result, { client }) => {
    client.setQueryData(productOptions(productId).queryKey, (product) =>
      product ? { ...product, reviews, rating } : product,
    );
  },
  onSettled: (_data, _error, { productId }, _result, { client }) => {
    const sameProduct = client.isMutating({
      mutationKey: mutationKeys.review,
      predicate: (m) => (m.state.variables as ReviewVariables | undefined)?.productId === productId,
    });
    if (sameProduct > 1) return;
    client.invalidateQueries({ queryKey: productKeys.detail(productId) });
  },
});

type CheckoutVariables = { lines: { id: number; quantity: number }[]; originKey: string };

const checkoutMutation = mutationOptions({
  mutationKey: mutationKeys.checkout,
  mutationFn: ({ lines }: CheckoutVariables) => placeOrder(lines),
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
  onError: (_error, { originKey }) => {
    if (isScreenFocused(originKey)) return;
    getSessionState().notices.actions.posted({
      tone: 'danger',
      title: 'Order not placed',
      body: 'Nothing was charged. Your cart is unchanged.',
    });
  },
});

const registerMutationDefaults = (client: QueryClient) => {
  client.setMutationDefaults(mutationKeys.review, reviewMutation);
};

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
  registerMutationDefaults,
  reviewMutation,
  sameReview,
  searchOptions,
};
export type { CheckoutVariables, ReviewVariables };
