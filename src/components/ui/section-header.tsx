import { Pressable, View } from 'react-native';

import { space } from '@/theme/tokens';

import { Text } from './text';

type Props = {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  right?: React.ReactNode;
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
      <Pressable hitSlop={8} onPress={onAction} accessibilityRole="button">
        <Text variant="caption" tone="inkMuted">
          {actionLabel}
        </Text>
      </Pressable>
    ) : null}
  </View>
);

export { SectionHeader };
