// The "before": the delivery journey the way a large Redux app tends to grow it. A thunk
// fetches, the slice keeps the answer, its loading flags, a hand-rolled cache timestamp and
// two labels computed from the answer. Nothing here is wrong on its own; it's just a second
// cache the app has to keep correct by hand.
import {
  configureStore,
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';

import {
  fetchCustomer,
  fetchOrder,
  summarizeOrder,
  type Customer,
  type JourneyOrder,
} from '../api';
import type { Slot } from '../slots';

// #region c4:legacy-slice
type LegacyDeliveryState = {
  ordersById: Record<number, JourneyOrder>;
  customersById: Record<number, Customer>;
  fetchedAt: Record<number, number>;
  orderStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  customerLoading: boolean;
  errorMessage: string | null;
  itemCount: number;
  totalLabel: string;
  selectedOrderId: number;
  deliverySlot: Slot;
  leaveAtDoor: boolean;
  hasSeenSlotHint: boolean;
};
// #endregion c4:legacy-slice

// How long the hand-rolled cache trusts an order: the same 30 s as the query client's staleTime.
const LEGACY_CACHE_MS = 30_000;

const initialState: LegacyDeliveryState = {
  ordersById: {},
  customersById: {},
  fetchedAt: {},
  orderStatus: 'idle',
  customerLoading: false,
  errorMessage: null,
  itemCount: 0,
  totalLabel: '',
  selectedOrderId: 1,
  deliverySlot: 'morning',
  leaveAtDoor: false,
  hasSeenSlotHint: false,
};

const isFresh = (state: LegacyDeliveryState, id: number, now: number) => {
  const fetchedAt = state.fetchedAt[id];
  return fetchedAt !== undefined && now - fetchedAt < LEGACY_CACHE_MS;
};

// #region c4:legacy-thunk
const orderRequested = createAsyncThunk(
  'delivery/orderRequested',
  async (id: number) => {
    const order = await fetchOrder(id);
    const customer = await fetchCustomer(order.userId);
    return { order, customer, fetchedAt: Date.now() };
  },
  {
    // The store is the cache, so the thunk has to decide by hand when not to fetch.
    condition: (id, { getState }) => {
      const { delivery } = getState() as { delivery: LegacyDeliveryState };
      return delivery.orderStatus !== 'loading' && !isFresh(delivery, id, Date.now());
    },
  },
);
// #endregion c4:legacy-thunk

const deliverySlice = createSlice({
  name: 'delivery',
  initialState,
  reducers: {
    orderPicked: (state, action: PayloadAction<number>) => {
      state.selectedOrderId = action.payload;
      const cached = state.ordersById[action.payload];
      state.itemCount = cached ? summarizeOrder(cached).itemCount : 0;
      state.totalLabel = cached ? summarizeOrder(cached).totalLabel : '';
    },
    slotPicked: (state, action: PayloadAction<Slot>) => {
      state.deliverySlot = action.payload;
      state.hasSeenSlotHint = true;
    },
    leaveAtDoorToggled: (state) => {
      state.leaveAtDoor = !state.leaveAtDoor;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(orderRequested.pending, (state) => {
        state.orderStatus = 'loading';
        state.customerLoading = true;
        state.errorMessage = null;
      })
      .addCase(orderRequested.fulfilled, (state, { payload }) => {
        const { order, customer, fetchedAt } = payload;
        state.ordersById[order.id] = order;
        state.customersById[customer.id] = customer;
        state.fetchedAt[order.id] = fetchedAt;
        state.orderStatus = 'succeeded';
        state.customerLoading = false;
        if (order.id === state.selectedOrderId) {
          state.itemCount = summarizeOrder(order).itemCount;
          state.totalLabel = summarizeOrder(order).totalLabel;
        }
      })
      .addCase(orderRequested.rejected, (state, action) => {
        state.orderStatus = 'failed';
        state.customerLoading = false;
        state.errorMessage = action.error.message ?? 'Something went wrong';
      });
  },
});

const createLegacyStore = () => configureStore({ reducer: { delivery: deliverySlice.reducer } });

type LegacyStore = ReturnType<typeof createLegacyStore>;
type LegacyRootState = ReturnType<LegacyStore['getState']>;

// One store for the app's lifetime, like the real one: the "after" version reads it to seed.
const legacyStore = createLegacyStore();

const { leaveAtDoorToggled, orderPicked, slotPicked } = deliverySlice.actions;

export {
  createLegacyStore,
  deliverySlice,
  isFresh,
  LEGACY_CACHE_MS,
  leaveAtDoorToggled,
  legacyStore,
  orderPicked,
  orderRequested,
  slotPicked,
};
export type { LegacyDeliveryState, LegacyRootState, LegacyStore };
