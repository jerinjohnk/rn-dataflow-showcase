// The large title at the top of each tab, below the safe area, with an optional eyebrow line.
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@/theme/tokens';

import { Text } from './text';

type Props = { eyebrow?: string; title: string; right?: ReactNode; children?: ReactNode };

const TabHeader = ({ eyebrow, title, right, children }: Props) => {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: insets.top + space.md,
        paddingHorizontal: space.xl,
        paddingBottom: space.lg,
        gap: space.md,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: space.md,
        }}
      >
        <View style={{ flexShrink: 1 }}>
          {eyebrow ? (
            <Text variant="caption" tone="inkMuted">
              {eyebrow}
            </Text>
          ) : null}
          <Text variant="display" accessibilityRole="header">
            {title}
          </Text>
        </View>
        {right}
      </View>
      {children}
    </View>
  );
};

export { TabHeader };
