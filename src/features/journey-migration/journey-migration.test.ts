import { QueryClient } from '@tanstack/react-query';

import { customerOptions, orderOptions } from './after/delivery-queries';
import { INITIAL_CHOICES, useJourneyStore } from './after/delivery-store';
import { legacyCustomerSeed, legacyOrderSeed } from './after/seed';
import type { Customer, JourneyOrder } from './api';
import {
  createLegacyStore,
  deliverySlice,
  isFresh,
  LEGACY_CACHE_MS,
  legacyStore,
  orderPicked,
  orderRequested,
  type LegacyDeliveryState,
} from './before/legacy-store';
import { destinationOf, LEGACY_FIELDS, sortFields } from './field-sort';

jest.mock('./api', () => ({
  ...jest.requireActual('./api'),
  fetchOrder: jest.fn(),
  fetchCustomer: jest.fn(),
}));

const { fetchOrder, fetchCustomer } = jest.requireMock('./api') as {
  fetchOrder: jest.Mock;
  fetchCustomer: jest.Mock;
};

// #region Fixtures
const order = (id: number, userId: number): JourneyOrder => ({
  id,
  userId,
  total: 120,
  discountedTotal: 99.5,
  totalProducts: 2,
  totalQuantity: 3,
  products: [{ id: 7, title: 'Phone case', price: 40, quantity: 3, thumbnail: 'x.webp' }],
});

const customer = (id: number): Customer => ({
  id,
  firstName: 'Ana',
  lastName: 'Lee',
  address: { address: '1 Main St', city: 'Denver', postalCode: '80202' },
});

const fulfilled = (id: number, userId: number, fetchedAt: number) =>
  orderRequested.fulfilled(
    { order: order(id, userId), customer: customer(userId), fetchedAt },
    'req',
    id,
  );

const loadedState = (fetchedAt: number): LegacyDeliveryState =>
  deliverySlice.reducer(undefined, fulfilled(2, 9, fetchedAt));
// #endregion

beforeEach(() => {
  fetchOrder.mockReset();
  fetchCustomer.mockReset();
});

describe('the field sort', () => {
  it('sends only server reads to Query and only user choices to Zustand', () => {
    expect(destinationOf('server-read')).toBe('query');
    expect(destinationOf('user-choice')).toBe('zustand');
    for (const kind of ['status-flag', 'derived', 'cache-bookkeeping', 'one-screen'] as const)
      expect(destinationOf(kind)).toBe('deleted');
  });

  it('sorts the old slice into 2 queries, 3 slice fields and 7 deletions, losing none', () => {
    const sorted = sortFields(LEGACY_FIELDS);
    expect(sorted.query.map((f) => f.name)).toEqual(['ordersById', 'customersById']);
    expect(sorted.zustand.map((f) => f.name)).toEqual([
      'selectedOrderId',
      'deliverySlot',
      'leaveAtDoor',
    ]);
    expect(sorted.deleted).toHaveLength(7);
  });

  it('lists every field the legacy slice actually has, and nothing else', () => {
    const sliceFields = Object.keys(deliverySlice.getInitialState()).sort();
    expect(LEGACY_FIELDS.map((f) => f.name).sort()).toEqual(sliceFields);
  });
});

describe('the legacy slice', () => {
  it('stores the order, its timestamp and the labels computed from it', () => {
    const state = deliverySlice.reducer(
      deliverySlice.reducer(undefined, orderPicked(2)),
      fulfilled(2, 9, 1_000),
    );
    expect(state.ordersById[2]?.userId).toBe(9);
    expect(state.customersById[9]?.firstName).toBe('Ana');
    expect(state.fetchedAt[2]).toBe(1_000);
    expect(state.itemCount).toBe(3);
    expect(state.totalLabel).toBe('$99.50');
    expect(state.orderStatus).toBe('succeeded');
  });

  it('treats an order as cached only inside its window', () => {
    const state = loadedState(1_000);
    expect(isFresh(state, 2, 1_000 + LEGACY_CACHE_MS - 1)).toBe(true);
    expect(isFresh(state, 2, 1_000 + LEGACY_CACHE_MS)).toBe(false);
    expect(isFresh(state, 3, 1_000)).toBe(false);
  });

  it('skips the request when the store already has a fresh copy', async () => {
    const store = createLegacyStore();
    store.dispatch(fulfilled(2, 9, Date.now()));
    await store.dispatch(orderRequested(2));
    expect(fetchOrder).not.toHaveBeenCalled();
  });

  it('fetches the order, then its customer, when the store has nothing', async () => {
    fetchOrder.mockResolvedValue(order(4, 11));
    fetchCustomer.mockResolvedValue(customer(11));
    const store = createLegacyStore();
    await store.dispatch(orderRequested(4));
    expect(fetchCustomer).toHaveBeenCalledWith(11);
    expect(store.getState().delivery.customersById[11]?.id).toBe(11);
  });
});

describe('the seed from the old store', () => {
  it('hands over the order with the time the old store fetched it', () => {
    expect(legacyOrderSeed(loadedState(5_000), 2)).toEqual({ data: order(2, 9), updatedAt: 5_000 });
    expect(legacyCustomerSeed(loadedState(5_000), 9)).toEqual({
      data: customer(9),
      updatedAt: 5_000,
    });
  });

  it('seeds nothing the old store never loaded', () => {
    expect(legacyOrderSeed(loadedState(5_000), 3)).toBeUndefined();
    expect(legacyCustomerSeed(loadedState(5_000), 10)).toBeUndefined();
  });

  it('lets a new query start from the old store without a request', async () => {
    legacyStore.dispatch(fulfilled(1, 5, Date.now()));
    const client = new QueryClient({
      defaultOptions: { queries: { staleTime: 30_000, retry: false } },
    });
    await expect(client.ensureQueryData(orderOptions(1))).resolves.toEqual(order(1, 5));
    await expect(client.ensureQueryData(customerOptions(5))).resolves.toEqual(customer(5));
    expect(fetchOrder).not.toHaveBeenCalled();
    expect(fetchCustomer).not.toHaveBeenCalled();
    client.clear();
  });

  it('fetches as usual for an order the old store never had', async () => {
    fetchOrder.mockResolvedValue(order(3, 6));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await client.fetchQuery(orderOptions(3));
    expect(fetchOrder).toHaveBeenCalledWith(3, expect.anything());
    client.clear();
  });
});

describe('the Zustand slice', () => {
  beforeEach(() => useJourneyStore.getState().delivery.actions.journeyReset());

  it('keeps the same slice when a choice does not change, so nothing re-renders', () => {
    const before = useJourneyStore.getState().delivery;
    before.actions.slotPicked(INITIAL_CHOICES.slot);
    before.actions.orderPicked(INITIAL_CHOICES.orderId);
    expect(useJourneyStore.getState().delivery).toBe(before);
  });

  it('records the choices and resets them when the journey ends', () => {
    const { actions } = useJourneyStore.getState().delivery;
    actions.orderPicked(3);
    actions.slotPicked('evening');
    actions.leaveAtDoorToggled();
    expect(useJourneyStore.getState().delivery).toMatchObject({
      orderId: 3,
      slot: 'evening',
      leaveAtDoor: true,
    });
    actions.journeyReset();
    expect(useJourneyStore.getState().delivery).toMatchObject(INITIAL_CHOICES);
    expect(useJourneyStore.getState().delivery.actions).toBe(actions);
  });
});
