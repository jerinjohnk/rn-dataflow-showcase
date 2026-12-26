// The cart tab. Lines are ids and quantities from Zustand; every price comes from the query cache,
// so totals are derived, never stored. Checkout stays locked until it can actually succeed.
import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown, FadeOutLeft, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StateView } from '@/components/feedback/state-view';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { LiveValue } from '@/components/ui/live-value';
import { Screen } from '@/components/ui/screen';
import { TabHeader } from '@/components/ui/tab-header';
import { Text } from '@/components/ui/text';
import { CartRow } from '@/features/cart/cart-row';
import { useCartView } from '@/features/cart/use-cart-view';
import { useIsOnline } from '@/hooks/use-is-online';
import { formatPrice } from '@/lib/format';
import { duration } from '@/theme/motion';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// #region Helpers
type CheckoutReadiness = {
  isOnline: boolean;
  isOrdering: boolean;
  isPriced: boolean;
  hasUnavailable: boolean;
};

// Why checkout is locked, or null when it isn't. Payments never queue offline.
const checkoutBlocker = ({ isOnline, isOrdering, isPriced, hasUnavailable }: CheckoutReadiness) => {
  if (!isOnline) return 'Checkout needs a connection. Payments never queue offline.';
  if (isOrdering) return 'Your last order is still being placed.';
  if (hasUnavailable) return 'Remove or retry the items we couldn’t load.';
  if (!isPriced) return 'Waiting for every price to load.';
  return null;
};
// #endregion Helpers

// #region Parts
const SummaryRow = ({
  label,
  value,
  isStrong = false,
}: {
  label: string;
  value: number;
  isStrong?: boolean;
}) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
    <Text variant={isStrong ? 'heading' : 'body'} tone={isStrong ? 'ink' : 'inkMuted'}>
      {label}
    </Text>
    <LiveValue value={value} format={formatPrice} variant={isStrong ? 'title' : 'bodyStrong'} />
  </View>
);
// #endregion Parts

// #region Screen
const CartScreen = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isOnline = useIsOnline();
  const { order, totals, isPriced, hasUnavailable, isOrdering, isEmpty } = useCartView();
  const blocker = checkoutBlocker({ isOnline, isOrdering, isPriced, hasUnavailable });

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + size.layout.cartFooter }}>
        <TabHeader eyebrow={isEmpty ? 'Nothing here yet' : `${totals.count} items`} title="Cart" />
        {isEmpty ? (
          <StateView
            icon="bag"
            title="Your cart is empty"
            body="The cart stores only ids and quantities. Prices always come from the server cache, so they never go stale in storage."
            actionLabel="Browse products"
            onAction={() => router.navigate('/')}
          />
        ) : (
          <View style={{ paddingHorizontal: space.xl, gap: space.sm }}>
            {/* #region c1:cart-map */}
            {order.map((id) => (
              <Animated.View
                key={id}
                entering={FadeInDown.duration(duration.base)}
                exiting={FadeOutLeft.duration(duration.base)}
                layout={LinearTransition.duration(duration.base)}
              >
                <CartRow id={id} />
              </Animated.View>
            ))}
            {/* #endregion c1:cart-map */}
            <Animated.View
              layout={LinearTransition.duration(duration.base)}
              style={{
                marginTop: space.lg,
                padding: space.lg,
                borderRadius: radius.lg,
                backgroundColor: theme.surface,
                gap: space.md,
              }}
            >
              <SummaryRow label="Subtotal" value={totals.subtotal} />
              <SummaryRow label="You save" value={totals.subtotal - totals.total} />
              <Divider />
              <SummaryRow label="Total" value={totals.total} isStrong />
            </Animated.View>
          </View>
        )}
      </ScrollView>

      {/* #region Checkout footer */}
      {isEmpty ? null : (
        <View
          style={{
            position: 'absolute',
            left: space.xl,
            right: space.xl,
            bottom: insets.bottom + space.md,
            gap: space.sm,
          }}
        >
          {blocker ? (
            <Text variant="caption" tone="inkMuted" style={{ textAlign: 'center' }}>
              {blocker}
            </Text>
          ) : null}
          <Button
            testID="checkout-button"
            label={`Checkout · ${formatPrice(totals.total)}`}
            icon="bagFill"
            disabled={blocker !== null}
            onPress={() => router.push('/checkout')}
          />
        </View>
      )}
      {/* #endregion Checkout footer */}
    </Screen>
  );
};
// #endregion Screen

export default CartScreen;
