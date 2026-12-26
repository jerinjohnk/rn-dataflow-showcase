// A section title with an optional "See all"-style action on the right.
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { size, space } from '@/theme/tokens';

import { Text } from './text';

type Props = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  right?: ReactNode;
};

const SectionHeader = ({ title, actionLabel, onAction, right }: Props) => (
  <View
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.xl,
      marginBottom: space.md,
      gap: space.md,
    }}
  >
    <Text variant="heading" style={{ flexShrink: 1 }}>
      {title}
    </Text>
    {right}
    {actionLabel ? (
      <Pressable
        hitSlop={size.hitSlop.lg}
        onPress={onAction}
        accessibilityRole="button"
        accessibilityLabel={`${actionLabel}, ${title}`}
      >
        <Text variant="caption" tone="inkMuted">
          {actionLabel}
        </Text>
      </Pressable>
    ) : null}
  </View>
);

export { SectionHeader };
