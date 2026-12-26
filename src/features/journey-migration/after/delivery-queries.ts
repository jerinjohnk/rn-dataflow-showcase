// The "after": the journey's server data as TanStack Query options. One key factory rooted
// at the feature, so a single call can invalidate or clear the whole journey.
import { queryOptions, skipToken } from '@tanstack/react-query';

import { fetchCustomer, fetchOrder } from '../api';
import { legacyCustomerSeed, legacyOrderSeed } from './seed';
import { legacyStore } from '../before/legacy-store';


// #region Keys
const deliveryKeys = {
  all: ['delivery'] as const,
  order: (id: number) => [...deliveryKeys.all, 'order', id] as const,
  customer: (userId: number) => [...deliveryKeys.all, 'customer', userId] as const,
};
// #endregion

// #region c4:query-options
const legacyDelivery = () => legacyStore.getState().delivery;

const orderOptions = (id: number) =>
  queryOptions({
    queryKey: deliveryKeys.order(id),
    queryFn: ({ signal }) => fetchOrder(id, signal),
    // Read once, when this key's cache entry is created. Deleted with the old slice.
    initialData: () => legacyOrderSeed(legacyDelivery(), id)?.data,
    initialDataUpdatedAt: () => legacyOrderSeed(legacyDelivery(), id)?.updatedAt,
  });
// #endregion c4:query-options

// Waits for the order: the customer id comes from it.
const customerOptions = (userId: number | null) =>
  queryOptions({
    queryKey: deliveryKeys.customer(userId ?? 0),
    queryFn: userId === null ? skipToken : ({ signal }) => fetchCustomer(userId, signal),
    initialData: () =>
      userId === null ? undefined : legacyCustomerSeed(legacyDelivery(), userId)?.data,
    initialDataUpdatedAt: () =>
      userId === null ? undefined : legacyCustomerSeed(legacyDelivery(), userId)?.updatedAt,
  });

export { customerOptions, deliveryKeys, orderOptions };
