// The "before" view hook: selectors into the old slice, and an effect that dispatches the
// thunk whenever the selected order changes.
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { addressLine } from '../api';
import type { JourneyViewModel } from '../journey-view';
import {
  leaveAtDoorToggled,
  orderPicked,
  orderRequested,
  slotPicked,
  type LegacyRootState,
  type LegacyStore,
} from './legacy-store';

const useLegacy = useSelector.withTypes<LegacyRootState>();

const useBeforeJourney = (): JourneyViewModel => {
  const dispatch = useDispatch<LegacyStore['dispatch']>();
  const delivery = useLegacy((s) => s.delivery);
  const order = delivery.ordersById[delivery.selectedOrderId];
  const customer = order ? delivery.customersById[order.userId] : undefined;

  // The thunk skips while another order is loading, so a pick made during that load asks
  // again once it ends. A failed load waits for Retry instead of looping.
  const isWaitingForTurn = !order && delivery.orderStatus === 'succeeded';
  useEffect(() => {
    dispatch(orderRequested(delivery.selectedOrderId));
  }, [dispatch, delivery.selectedOrderId, isWaitingForTurn]);

  const phase = order ? 'ready' : delivery.orderStatus === 'failed' ? 'error' : 'loading';
  return {
    orderId: delivery.selectedOrderId,
    phase,
    errorMessage: delivery.errorMessage ?? '',
    isRefreshing: Boolean(order) && delivery.orderStatus === 'loading',
    itemCount: delivery.itemCount,
    totalLabel: delivery.totalLabel,
    address: customer ? addressLine(customer) : null,
    slot: delivery.deliverySlot,
    leaveAtDoor: delivery.leaveAtDoor,
    showSlotHint: !delivery.hasSeenSlotHint,
    orderPicked: (id) => dispatch(orderPicked(id)),
    slotPicked: (slot) => dispatch(slotPicked(slot)),
    leaveAtDoorToggled: () => dispatch(leaveAtDoorToggled()),
    retried: () => dispatch(orderRequested(delivery.selectedOrderId)),
  };
};

export { useBeforeJourney };
