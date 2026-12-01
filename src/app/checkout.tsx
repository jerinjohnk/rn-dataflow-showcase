import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Button, type ButtonState } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { useCartView } from '@/features/cart/use-cart-view';
import { useIsOnline } from '@/hooks/use-is-online';
import { describeError } from '@/lib/describe-error';
import { useScreenKey } from '@/lib/focused-screens';
import { formatPrice } from '@/lib/format';
import { checkoutMutation } from '@/queries/products';
import { useLatency } from '@/store/hooks';
import { duration } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const CheckoutScreen = () => {
  const theme = useTheme();
  const online = useIsOnline();
  const latency = useLatency();
  const originKey = useScreenKey('checkout');
  const { lines, totals, priced, ordering } = useCartView();
  const { mutate, status, error } = useMutation(checkoutMutation);

  const elsewhere = ordering && status !== 'pending';
  const buttonState: ButtonState = elsewhere ? 'pending' : status === 'idle' ? 'idle' : status;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: space.xl, gap: space.lg }}>
        <Text variant="title">Checkout</Text>
        <View
          style={{
            backgroundColor: theme.surface,
            borderRadius: radius.lg,
            padding: space.lg,
            gap: space.md,
          }}
        >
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
          <View style={{ height: 1, backgroundColor: theme.line }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="heading">Total</Text>
            <Text variant="title">{formatPrice(totals.total)}</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'flex-start' }}>
          <Icon name="info" size={18} color={theme.inkMuted} />
          <Text variant="caption" tone="inkMuted" style={{ flex: 1 }}>
            {latency >= 1500
              ? 'Slow network is on. Place the order, then swipe this sheet down: the result arrives as a notice instead of yanking you back.'
              : 'Placing an order never retries and never queues offline: the user must see the result.'}
          </Text>
        </View>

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
          label={
            !online
              ? 'Offline · can’t pay now'
              : !priced
                ? 'Loading prices…'
                : status === 'error'
                  ? `Try again · ${formatPrice(totals.total)}`
                  : `Pay ${formatPrice(totals.total)}`
          }
          pendingLabel={elsewhere ? 'Order in progress…' : 'Placing order…'}
          successLabel="Order placed"
          icon="bolt"
          state={buttonState}
          disabled={!online || !priced || totals.count === 0}
          onPress={() => mutate({ lines, originKey })}
        />
        <Button label="Keep shopping" variant="ghost" onPress={() => router.back()} />
      </ScrollView>
    </Screen>
  );
};

export default CheckoutScreen;
