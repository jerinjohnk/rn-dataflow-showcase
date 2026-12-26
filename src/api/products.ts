// The DummyJSON endpoints the shop uses, each a plain async function. TanStack Query
// lives one layer up (src/queries); nothing here knows about caching.
import { z } from 'zod';

import { getAppState, type ServerPatch } from '@/store/app-store';

import { request } from './client';
import {
  categoriesSchema,
  orderSchema,
  productPageSchema,
  productSchema,
  type ProductSummary,
  type Review,
} from './schemas';

// #region Constants
// Asking only for the fields a card shows keeps list responses small.
const SUMMARY_FIELDS = 'title,price,discountPercentage,rating,stock,brand,category,thumbnail';

const PAGE_SIZE = 12;

const SEARCH_LIMIT = 60;

// DummyJSON's catalogue also has groceries, perfume and cars; the shop keeps to these.
const STORE_CATEGORIES = [
  'mobile-accessories',
  'smartphones',
  'laptops',
  'tablets',
  'sports-accessories',
  'home-decoration',
  'furniture',
  'kitchen-accessories',
];

// DummyJSON accepts any user id for a cart; it has no sign-in.
const DEMO_USER_ID = 1;
// #endregion

// #region Fake server state
// DummyJSON answers writes but doesn't keep them. To let a price change or a new review
// survive a refetch, the app remembers them (src/store, `server` slice) and lays them
// over every response, as if the server had saved them.
const withServerPatch = <T extends ProductSummary>(product: T): T => {
  const patch = getAppState().server.patches[product.id];
  return patch ? { ...product, ...patch } : product;
};

const rememberOnServer = (id: number, patch: ServerPatch) =>
  getAppState().server.actions.patched(id, patch);
// #endregion

// #region Reads
const inStore = (product: ProductSummary) => STORE_CATEGORIES.includes(product.category);

const fetchProductPage = async ({
  skip,
  category,
  signal,
}: {
  skip: number;
  category: string;
  signal?: AbortSignal;
}) => {
  const page = await request(
    `/products/category/${category}?limit=${PAGE_SIZE}&skip=${skip}&select=${SUMMARY_FIELDS}`,
    { schema: productPageSchema, signal },
  );
  return { ...page, products: page.products.map(withServerPatch) };
};

const searchProducts = async (query: string, signal?: AbortSignal) => {
  const page = await request(
    `/products/search?q=${encodeURIComponent(query)}&limit=${SEARCH_LIMIT}&select=${SUMMARY_FIELDS}`,
    { schema: productPageSchema, signal },
  );
  return page.products.filter(inStore).map(withServerPatch);
};

const fetchProduct = async (id: number, signal?: AbortSignal) =>
  withServerPatch(await request(`/products/${id}`, { schema: productSchema, signal }));

// In STORE_CATEGORIES order, so the chips always read the same way.
const fetchCategories = async (signal?: AbortSignal) => {
  const categories = await request('/products/categories', { schema: categoriesSchema, signal });
  return STORE_CATEGORIES.flatMap((slug) => categories.filter((c) => c.slug === slug));
};
// #endregion

// #region Writes
// DummyJSON ignores Idempotency-Key, so this function also plays the server's part: a review
// it already has (the first send landed but its answer was lost, or a queued copy replayed
// after a restart) is not added twice.
// #region c1:idempotent-review
const submitReview = async ({ productId, review }: { productId: number; review: Review }) => {
  const product = await fetchProduct(productId);
  if (review.id && product.reviews.some((r) => r.id === review.id)) {
    return { reviews: product.reviews, rating: product.rating };
  }
  const reviews = [review, ...product.reviews];
  const rating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await request(`/products/${product.id}`, {
    method: 'PUT',
    body: { reviews, rating },
    schema: z.object({ id: z.number() }),
    idempotencyKey: review.id,
  });
  rememberOnServer(product.id, { reviews, rating });
  return { reviews, rating };
};
// #endregion c1:idempotent-review

const placeOrder = (lines: { id: number; quantity: number }[], idempotencyKey: string) =>
  request('/carts/add', {
    method: 'POST',
    body: { userId: DEMO_USER_ID, products: lines },
    schema: orderSchema,
    idempotencyKey,
  });
// #endregion

export {
  fetchCategories,
  fetchProduct,
  fetchProductPage,
  placeOrder,
  searchProducts,
  STORE_CATEGORIES,
  submitReview,
};
