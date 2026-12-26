// The shape of every DummyJSON response, written once as zod schemas. The types the
// app uses are inferred from them, so a type and its runtime check can't disagree.
// `.catch()` gives a field a safe default when the server leaves it out or sends junk.
import { z } from 'zod';

// #region Schemas
const reviewSchema = z.object({
  // Made on the device when the review is written (src/lib/new-id.ts). Reviews from the
  // seed data have none.
  id: z.string().optional(),
  rating: z.number(),
  comment: z.string(),
  date: z.string(),
  reviewerName: z.string(),
});

const productSummarySchema = z.object({
  id: z.number(),
  title: z.string(),
  price: z.number(),
  discountPercentage: z.number().catch(0),
  rating: z.number().catch(0),
  stock: z.number().catch(0),
  brand: z.string().optional(),
  category: z.string(),
  thumbnail: z.string(),
});

const productSchema = productSummarySchema.extend({
  description: z.string(),
  images: z.array(z.string()),
  tags: z.array(z.string()).catch([]),
  reviews: z.array(reviewSchema).catch([]),
  shippingInformation: z.string().optional(),
  warrantyInformation: z.string().optional(),
  returnPolicy: z.string().optional(),
  availabilityStatus: z.string().optional(),
});

const productPageSchema = z.object({
  products: z.array(productSummarySchema),
  total: z.number(),
  skip: z.number(),
  limit: z.number(),
});

const categoriesSchema = z.array(z.object({ slug: z.string(), name: z.string() }));

const orderSchema = z.object({
  id: z.number(),
  total: z.number(),
  discountedTotal: z.number(),
  totalProducts: z.number(),
  totalQuantity: z.number(),
  products: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      price: z.number(),
      quantity: z.number(),
      thumbnail: z.string(),
    }),
  ),
});
// #endregion

// #region Types
type Review = z.infer<typeof reviewSchema>;
type ProductSummary = z.infer<typeof productSummarySchema>;
type Product = z.infer<typeof productSchema>;
type ProductPage = z.infer<typeof productPageSchema>;
type Order = z.infer<typeof orderSchema>;
// #endregion

export { categoriesSchema, orderSchema, productPageSchema, productSchema };
export type { Order, Product, ProductPage, ProductSummary, Review };
