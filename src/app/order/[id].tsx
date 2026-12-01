import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { StateView } from '@/components/feedback/state-view';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { formatPrice } from '@/lib/format';
import { orderOptions } from '@/queries/products';
import { duration, spring } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const STAGGER_MS = 60;

const OrderScreen = () => {
  const theme = useTheme();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { data: order } = useQuery(orderOptions(id));

  if (!order) {
    return (
      <Screen>
        <StateView
          icon="info"
          title="Order details are gone"
          body="They were kept in memory only. Orders are not persisted in this demo."
          actionLabel="Back to shop"
          onAction={() => router.dismissTo('/')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: space.xl, gap: space.lg }}
      >
        <Animated.View
          entering={ZoomIn.springify().damping(spring.pop.damping)}
          style={{
            alignSelf: 'center',
            width: 84,
            height: 84,
            borderRadius: 42,
            backgroundColor: theme.success,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="check" size={40} color={theme.onAccent} weight="bold" />
        </Animated.View>
        <View style={{ alignItems: 'center', gap: space.xs }}>
          <Text variant="title">Order #{order.id}</Text>
          <Text tone="inkMuted" style={{ textAlign: 'center' }}>
            The server sent the whole order back, so this screen painted from the cache without a
            request.
          </Text>
        </View>
        <View
          style={{
            backgroundColor: theme.surface,
            borderRadius: radius.lg,
            padding: space.lg,
            gap: space.md,
          }}
        >
          {order.products.map((line, index) => (
            <Animated.View
              key={line.id}
              entering={FadeInDown.delay(index * STAGGER_MS).duration(duration.base)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}
            >
              <Image
                source={{ uri: line.thumbnail }}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: radius.sm,
                  backgroundColor: theme.imageBg,
                }}
              />
              <Text style={{ flex: 1 }} numberOfLines={1}>
                {line.quantity} × {line.title}
              </Text>
              <Text variant="bodyStrong">{formatPrice(line.price * line.quantity)}</Text>
            </Animated.View>
          ))}
          <View style={{ height: 1, backgroundColor: theme.line }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="heading">Paid</Text>
            <Text variant="title">{formatPrice(order.discountedTotal)}</Text>
          </View>
          <Text variant="caption" tone="inkFaint">
            Charged amount as calculated by the server. It wins over the app’s estimate.
          </Text>
        </View>
        <Button testID="order-done" label="Back to shop" onPress={() => router.dismissTo('/')} />
      </ScrollView>
    </Screen>
  );
};

export default OrderScreen;
