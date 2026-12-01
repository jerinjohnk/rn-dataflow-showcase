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

const SUMMARY_FIELDS = 'title,price,discountPercentage,rating,stock,brand,category,thumbnail';

const PAGE_SIZE = 12;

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

const SEARCH_LIMIT = 60;

const inStore = (product: ProductSummary) => STORE_CATEGORIES.includes(product.category);

const withServerPatch = <T extends ProductSummary>(product: T): T => {
  const patch = getAppState().server.patches[product.id];
  return patch ? { ...product, ...patch } : product;
};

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

const fetchCategories = async (signal?: AbortSignal) => {
  const categories = await request('/products/categories', { schema: categoriesSchema, signal });
  return STORE_CATEGORIES.flatMap((slug) => categories.filter((c) => c.slug === slug));
};

const remember = (id: number, patch: ServerPatch) =>
  getAppState().server.actions.patched(id, patch);

const submitReview = async ({ productId, review }: { productId: number; review: Review }) => {
  const product = await fetchProduct(productId);
  const reviews = [review, ...product.reviews];
  const rating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await request(`/products/${product.id}`, {
    method: 'PUT',
    body: { reviews, rating },
    schema: z.object({ id: z.number() }),
  });
  remember(product.id, { reviews, rating });
  return { reviews, rating };
};

const placeOrder = (lines: { id: number; quantity: number }[]) =>
  request('/carts/add', {
    method: 'POST',
    body: { userId: 1, products: lines },
    schema: orderSchema,
  });

export {
  fetchCategories,
  fetchProduct,
  fetchProductPage,
  PAGE_SIZE,
  STORE_CATEGORIES,
  placeOrder,
  remember,
  searchProducts,
  submitReview,
};
