import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import Animated, { FadeInDown, FadeOutLeft, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StateView } from '@/components/feedback/state-view';
import { Button } from '@/components/ui/button';
import { LiveValue } from '@/components/ui/live-value';
import { Screen } from '@/components/ui/screen';
import { TabHeader } from '@/components/ui/tab-header';
import { Text } from '@/components/ui/text';
import { CartRow } from '@/features/cart/cart-row';
import { useCartView } from '@/features/cart/use-cart-view';
import { useIsOnline } from '@/hooks/use-is-online';
import { formatPrice } from '@/lib/format';
import { duration } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const SummaryRow = ({
  label,
  value,
  strong,
}: {
  label: string;
  value: number;
  strong?: boolean;
}) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
    <Text variant={strong ? 'heading' : 'body'} tone={strong ? 'ink' : 'inkMuted'}>
      {label}
    </Text>
    <LiveValue value={value} format={formatPrice} variant={strong ? 'title' : 'bodyStrong'} />
  </View>
);

const CartScreen = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const online = useIsOnline();
  const { order, totals, priced, unavailable, ordering, isEmpty } = useCartView();

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}>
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
              <View style={{ height: 1, backgroundColor: theme.line }} />
              <SummaryRow label="Total" value={totals.total} strong />
            </Animated.View>
          </View>
        )}
      </ScrollView>
      {!isEmpty ? (
        <View
          style={{
            position: 'absolute',
            left: space.xl,
            right: space.xl,
            bottom: insets.bottom + space.md,
            gap: space.sm,
          }}
        >
          {!online || ordering || !priced ? (
            <Text variant="caption" tone="inkMuted" style={{ textAlign: 'center' }}>
              {!online
                ? 'Checkout needs a connection. Payments never queue offline.'
                : ordering
                  ? 'Your last order is still being placed.'
                  : unavailable
                    ? 'Remove or retry the items we couldn’t load.'
                    : 'Waiting for every price to load.'}
            </Text>
          ) : null}
          <Button
            testID="checkout-button"
            label={`Checkout · ${formatPrice(totals.total)}`}
            icon="bagFill"
            disabled={!online || ordering || !priced}
            onPress={() => router.push('/checkout')}
          />
        </View>
      ) : null}
    </Screen>
  );
};

export default CartScreen;
