// The "after" for what the user chose: a namespaced Zustand slice with its actions created
// once. In a production app this is one more slice of the app's single store (see
// src/store/app-store.ts); the chapter keeps it next to the journey so before and after sit
// side by side.
import { create } from 'zustand';

import type { Slot } from '../slots';

// #region c4:zustand-slice
type DeliverySlice = {
  orderId: number;
  slot: Slot;
  leaveAtDoor: boolean;
  actions: {
    orderPicked: (orderId: number) => void;
    slotPicked: (slot: Slot) => void;
    leaveAtDoorToggled: () => void;
    journeyReset: () => void;
  };
};

const INITIAL_CHOICES = { orderId: 1, slot: 'morning', leaveAtDoor: false } as const;

const useJourneyStore = create<{ delivery: DeliverySlice }>()((set) => {
  // Returning the slice unchanged skips the update, so a no-op re-renders nothing.
  const update = (fn: (slice: DeliverySlice) => DeliverySlice) =>
    set((state) => {
      const next = fn(state.delivery);
      return next === state.delivery ? state : { delivery: next };
    });
  return {
    delivery: {
      ...INITIAL_CHOICES,
      actions: {
        orderPicked: (orderId) => update((s) => (s.orderId === orderId ? s : { ...s, orderId })),
        slotPicked: (slot) => update((s) => (s.slot === slot ? s : { ...s, slot })),
        leaveAtDoorToggled: () => update((s) => ({ ...s, leaveAtDoor: !s.leaveAtDoor })),
        journeyReset: () => update((s) => ({ ...s, ...INITIAL_CHOICES })),
      },
    },
  };
});
// #endregion c4:zustand-slice

// #region Atomic hooks
const useDeliveryOrderId = () => useJourneyStore((s) => s.delivery.orderId);
const useDeliverySlot = () => useJourneyStore((s) => s.delivery.slot);
const useLeaveAtDoor = () => useJourneyStore((s) => s.delivery.leaveAtDoor);
const useDeliveryActions = () => useJourneyStore((s) => s.delivery.actions);
// #endregion

export {
  INITIAL_CHOICES,
  useDeliveryActions,
  useDeliveryOrderId,
  useDeliverySlot,
  useJourneyStore,
  useLeaveAtDoor,
};
