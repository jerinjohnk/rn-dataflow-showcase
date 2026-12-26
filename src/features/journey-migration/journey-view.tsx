// One screen, drawn the same way for both versions. Each version only has to produce a
// JourneyViewModel; comparing the two view hooks is the whole point of the chapter.
import { Switch, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Panel } from '@/components/ui/panel';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { ORDER_IDS } from './api';
import { SLOT_LABELS, SLOTS, type Slot } from './slots';

// #region Types
type JourneyViewModel = {
  orderId: number;
  phase: 'loading' | 'error' | 'ready';
  errorMessage: string;
  isRefreshing: boolean;
  itemCount: number;
  totalLabel: string;
  address: string | null;
  slot: Slot;
  leaveAtDoor: boolean;
  showSlotHint: boolean;
  orderPicked: (id: number) => void;
  slotPicked: (slot: Slot) => void;
  leaveAtDoorToggled: () => void;
  retried: () => void;
};
// #endregion

// #region Order summary
const OrderSummary = ({ view }: { view: JourneyViewModel }) => {
  if (view.phase === 'loading')
    return (
      <View style={{ gap: space.sm }}>
        <Skeleton height={size.skeleton.price} width="40%" />
        <Skeleton height={size.skeleton.text} />
      </View>
    );
  if (view.phase === 'error')
    return (
      <View style={{ gap: space.sm }}>
        <Text tone="danger">{view.errorMessage}</Text>
        <Button
          label="Try again"
          icon="refresh"
          size="sm"
          variant="secondary"
          onPress={view.retried}
        />
      </View>
    );
  return (
    <View style={{ gap: space.xs }}>
      <Text variant="heading">{`${view.totalLabel} · ${view.itemCount} items`}</Text>
      <Text tone="inkMuted">{view.address ?? 'Loading the address…'}</Text>
      {view.isRefreshing ? (
        <Text variant="caption" tone="info">
          Checking the server in the background…
        </Text>
      ) : null}
    </View>
  );
};
// #endregion

// #region Screen
const JourneyView = ({ view, testPrefix }: { view: JourneyViewModel; testPrefix: string }) => {
  const theme = useTheme();
  return (
    <View style={{ gap: space.lg }}>
      <Panel title="Your order">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {ORDER_IDS.map((id) => (
            <Chip
              key={id}
              testID={`${testPrefix}-order-${id}`}
              label={`Order #${id}`}
              selected={view.orderId === id}
              onPress={() => view.orderPicked(id)}
            />
          ))}
        </View>
        <OrderSummary view={view} />
      </Panel>

      <Panel
        title="Delivery slot"
        caption={view.showSlotHint ? 'Pick when you will be home' : undefined}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {SLOTS.map((slot) => (
            <Chip
              key={slot}
              testID={`${testPrefix}-slot-${slot}`}
              label={SLOT_LABELS[slot]}
              selected={view.slot === slot}
              onPress={() => view.slotPicked(slot)}
            />
          ))}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Text variant="bodyStrong" style={{ flex: 1 }}>
            Leave at the door
          </Text>
          <Switch
            testID={`${testPrefix}-leave-at-door`}
            accessibilityLabel="Leave at the door"
            value={view.leaveAtDoor}
            onValueChange={view.leaveAtDoorToggled}
            trackColor={{ true: theme.accent, false: theme.surfaceAlt }}
          />
        </View>
      </Panel>
    </View>
  );
};
// #endregion

export { JourneyView };
export type { JourneyViewModel };
