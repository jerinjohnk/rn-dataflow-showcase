// The "after" view hook: server data from two queries, choices from the Zustand slice, and
// the one-screen hint in useState. No loading flag, timestamp or label is stored anywhere.
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { describeError } from '@/lib/describe-error';

import { addressLine, summarizeOrder, type JourneyOrder } from '../api';
import type { JourneyViewModel } from '../journey-view';
import { customerOptions, orderOptions } from './delivery-queries';
import {
  useDeliveryActions,
  useDeliveryOrderId,
  useDeliverySlot,
  useLeaveAtDoor,
} from './delivery-store';

const toOrderView = (order: JourneyOrder) => ({ ...summarizeOrder(order), userId: order.userId });

// #region c4:after-hook
const useAfterJourney = (): JourneyViewModel => {
  const orderId = useDeliveryOrderId();
  const slot = useDeliverySlot();
  const leaveAtDoor = useLeaveAtDoor();
  const actions = useDeliveryActions();
  const [hasSeenSlotHint, setHasSeenSlotHint] = useState(false);

  const order = useQuery({ ...orderOptions(orderId), select: toOrderView });
  const address = useQuery({ ...customerOptions(order.data?.userId ?? null), select: addressLine });
  // #endregion c4:after-hook

  return {
    orderId,
    phase: order.data ? 'ready' : order.isError ? 'error' : 'loading',
    errorMessage: order.error ? describeError(order.error).title : '',
    isRefreshing: order.isFetching && Boolean(order.data),
    itemCount: order.data?.itemCount ?? 0,
    totalLabel: order.data?.totalLabel ?? '',
    address: address.data ?? null,
    slot,
    leaveAtDoor,
    showSlotHint: !hasSeenSlotHint,
    orderPicked: actions.orderPicked,
    slotPicked: (next) => {
      setHasSeenSlotHint(true);
      actions.slotPicked(next);
    },
    leaveAtDoorToggled: actions.leaveAtDoorToggled,
    retried: () => order.refetch(),
  };
};

export { useAfterJourney };
