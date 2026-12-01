import { Pressable, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { formatClock } from '@/lib/format';
import { duration, easeOut } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = { visible: boolean; dataUpdatedAt: number; onRetry: () => void };

const RefetchErrorBanner = ({ visible, dataUpdatedAt, onRetry }: Props) => {
  const theme = useTheme();
  if (!visible) return null;
  return (
    <Animated.View
      entering={FadeInUp.duration(duration.base).easing(easeOut)}
      exiting={FadeOutUp.duration(duration.fast)}
      style={{
        marginHorizontal: space.xl,
        marginBottom: space.md,
        padding: space.md,
        borderRadius: radius.md,
        backgroundColor: theme.warningSoft,
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
      }}
    >
      <Icon name="warning" size={16} color={theme.warning} />
      <View style={{ flex: 1 }}>
        <Text variant="caption">
          Couldn’t refresh · showing data from {formatClock(dataUpdatedAt)}
        </Text>
      </View>
      <Pressable hitSlop={8} onPress={onRetry} accessibilityRole="button">
        <Text variant="caption" style={{ color: theme.warning, fontWeight: '700' }}>
          Retry
        </Text>
      </Pressable>
    </Animated.View>
  );
};

export { RefetchErrorBanner };
