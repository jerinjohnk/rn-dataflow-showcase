// The checkout sheet. Placing an order is the one write that never retries and never queues
// offline: the user must see the result. The mutation's status drives the button directly.
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Button, type ButtonState } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { Icon } from '@/components/ui/icon';
import { Panel } from '@/components/ui/panel';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { useCartView } from '@/features/cart/use-cart-view';
import { useIsOnline } from '@/hooks/use-is-online';
import { describeError } from '@/lib/describe-error';
import { useScreenKey } from '@/lib/focused-screens';
import { formatPrice } from '@/lib/format';
import { newId } from '@/lib/new-id';
import { checkoutMutation } from '@/queries/products';
import { useLatency } from '@/store/hooks';
import { duration } from '@/theme/motion';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// The Lab's "1.5 s" latency and above: slow enough to swipe the sheet away mid-order.
const SLOW_NETWORK_MS = 1500;

// #region Helpers
type PayLabelInput = { isOnline: boolean; isPriced: boolean; hasFailed: boolean; total: number };

const payLabel = ({ isOnline, isPriced, hasFailed, total }: PayLabelInput) => {
  if (!isOnline) return 'Offline · can’t pay now';
  if (!isPriced) return 'Loading prices…';
  if (hasFailed) return `Try again · ${formatPrice(total)}`;
  return `Pay ${formatPrice(total)}`;
};
// #endregion Helpers

// #region Screen
const CheckoutScreen = () => {
  const theme = useTheme();
  const isOnline = useIsOnline();
  const latency = useLatency();
  const originKey = useScreenKey('checkout');
  const { lines, totals, isPriced, isOrdering } = useCartView();
  const { mutate, status, error } = useMutation(checkoutMutation);
  // One key per visit to this sheet: "Try again" resends the same order under the same key,
  // so a server that took the first try (and lost its answer) doesn't charge twice.
  const [orderKey] = useState(newId);

  // An order placed from an earlier visit to this sheet is still in flight.
  const isOrderingElsewhere = isOrdering && status !== 'pending';
  const buttonState: ButtonState = isOrderingElsewhere
    ? 'pending'
    : status === 'idle'
      ? 'idle'
      : status;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: space.xl, gap: space.lg }}>
        <Text variant="title">Checkout</Text>

        {/* #region Summary */}
        <Panel>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text tone="inkMuted">{totals.count} items</Text>
            <Text variant="bodyStrong">{formatPrice(totals.total)}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text tone="inkMuted">Delivery</Text>
            <Text variant="bodyStrong" tone="success">
              Free
            </Text>
          </View>
          <Divider />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="heading">Total</Text>
            <Text variant="title">{formatPrice(totals.total)}</Text>
          </View>
        </Panel>
        {/* #endregion Summary */}

        <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'flex-start' }}>
          <Icon name="info" size={size.icon.lg} color={theme.inkMuted} />
          <Text variant="caption" tone="inkMuted" style={{ flex: 1 }}>
            {latency >= SLOW_NETWORK_MS
              ? 'Slow network is on. Place the order, then swipe this sheet down: the result arrives as a notice instead of yanking you back.'
              : 'Placing an order never retries and never queues offline: the user must see the result.'}
          </Text>
        </View>

        {/* #region Pay */}
        {status === 'error' ? (
          <Animated.View
            entering={FadeIn.duration(duration.base)}
            style={{
              padding: space.md,
              borderRadius: radius.md,
              backgroundColor: theme.dangerSoft,
            }}
          >
            <Text variant="caption" tone="danger">
              {describeError(error).title}. Nothing was charged.
            </Text>
          </Animated.View>
        ) : null}

        <Button
          testID="place-order"
          label={payLabel({ isOnline, isPriced, hasFailed: status === 'error', total: totals.total })}
          pendingLabel={isOrderingElsewhere ? 'Order in progress…' : 'Placing order…'}
          successLabel="Order placed"
          icon="bolt"
          state={buttonState}
          disabled={!isOnline || !isPriced || totals.count === 0}
          onPress={() => mutate({ lines, originKey, orderKey })}
        />
        <Button label="Keep shopping" variant="ghost" onPress={() => router.back()} />
        {/* #endregion Pay */}
      </ScrollView>
    </Screen>
  );
};
// #endregion Screen

export default CheckoutScreen;
