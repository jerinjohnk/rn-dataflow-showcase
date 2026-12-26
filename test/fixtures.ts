import type { Product, ProductPage, Review } from '@/api/schemas';

const review = (overrides: Partial<Review> = {}): Review => ({
  rating: 5,
  comment: 'Does what it says.',
  date: '2026-12-01T10:00:00.000Z',
  reviewerName: 'Asha',
  ...overrides,
});

const product = (overrides: Partial<Product> = {}): Product => ({
  id: 1,
  title: 'Phone',
  price: 100,
  discountPercentage: 10,
  rating: 4.5,
  stock: 8,
  brand: 'Acme',
  category: 'smartphones',
  thumbnail: 'https://example.test/1.png',
  description: 'A phone.',
  images: ['https://example.test/1.png'],
  tags: [],
  reviews: [],
  ...overrides,
});

const page = (overrides: Partial<ProductPage> = {}): ProductPage => ({
  products: [],
  total: 30,
  skip: 0,
  limit: 12,
  ...overrides,
});

export { page, product, review };
