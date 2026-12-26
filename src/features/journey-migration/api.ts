// The two DummyJSON reads the delivery journey needs: an order (a cart) and the customer it
// belongs to. Both the "before" and the "after" version call these same functions, so the
// only thing that differs between them is where the answer is kept.
import { z } from 'zod';

import { request } from '@/api/client';
import { orderSchema } from '@/api/schemas';
import { formatPrice } from '@/lib/format';

// #region Schemas
const journeyOrderSchema = orderSchema.extend({ userId: z.number() });

const customerSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  address: z.object({ address: z.string(), city: z.string(), postalCode: z.string() }),
});

type JourneyOrder = z.infer<typeof journeyOrderSchema>;
type Customer = z.infer<typeof customerSchema>;
// #endregion

// #region Reads
const ORDER_IDS = [1, 2, 3, 4];

const fetchOrder = (id: number, signal?: AbortSignal) =>
  request(`/carts/${id}`, { schema: journeyOrderSchema, signal });

const fetchCustomer = (userId: number, signal?: AbortSignal) =>
  request(`/users/${userId}?select=firstName,lastName,address`, { schema: customerSchema, signal });
// #endregion

// #region Display helpers
// The old store saved these two labels next to the order; the new code computes them.
const summarizeOrder = (order: JourneyOrder) => ({
  itemCount: order.totalQuantity,
  totalLabel: formatPrice(order.discountedTotal),
});

const addressLine = (customer: Customer) =>
  `${customer.firstName} ${customer.lastName}, ${customer.address.address}, ${customer.address.city} ${customer.address.postalCode}`;
// #endregion

export { addressLine, fetchCustomer, fetchOrder, ORDER_IDS, summarizeOrder };
export type { Customer, JourneyOrder };
