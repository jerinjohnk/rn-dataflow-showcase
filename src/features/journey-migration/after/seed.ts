// The transition seam. While the old store still loads orders elsewhere in the app, the new
// queries start from its copy instead of asking the server again. Pure functions over the
// legacy state, so the seam is easy to test and easy to delete with the old slice.
import type { LegacyDeliveryState } from '../before/legacy-store';

// #region c4:seed
const legacyOrderSeed = (legacy: LegacyDeliveryState, id: number) => {
  const order = legacy.ordersById[id];
  const fetchedAt = legacy.fetchedAt[id];
  if (!order || fetchedAt === undefined) return undefined;
  return { data: order, updatedAt: fetchedAt };
};

const legacyCustomerSeed = (legacy: LegacyDeliveryState, userId: number) => {
  const customer = legacy.customersById[userId];
  const loadedWith = Object.values(legacy.ordersById).find((order) => order.userId === userId);
  const fetchedAt = loadedWith ? legacy.fetchedAt[loadedWith.id] : undefined;
  if (!customer || fetchedAt === undefined) return undefined;
  return { data: customer, updatedAt: fetchedAt };
};
// #endregion c4:seed

export { legacyCustomerSeed, legacyOrderSeed };
