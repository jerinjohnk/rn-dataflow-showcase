import { Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp, LayoutAnimationConfig } from 'react-native-reanimated';

import { duration } from '@/theme/motion';
import { radius, space, type as typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Icon } from './icon';

type Props = {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  testID?: string;
};

const QuantityStepper = ({ value, onChange, max = 99, testID }: Props) => {
  const theme = useTheme();
  const step = (delta: number) => onChange(Math.min(max, Math.max(0, value + delta)));
  return (
    <View
      testID={testID}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.surfaceAlt,
        borderRadius: radius.pill,
        padding: 3,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        onPress={() => step(-1)}
        hitSlop={6}
        style={{
          width: 30,
          height: 30,
          borderRadius: 15,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.surface,
        }}
      >
        <Icon name={value === 1 ? 'trash' : 'minus'} size={14} />
      </Pressable>
      <LayoutAnimationConfig skipEntering>
        <View
          style={{
            minWidth: 34,
            alignItems: 'center',
            overflow: 'hidden',
            marginHorizontal: space.xs,
          }}
        >
          <Animated.Text
            key={value}
            entering={FadeInDown.duration(duration.fast)}
            exiting={FadeOutUp.duration(duration.instant)}
            style={[typeScale.bodyStrong, { color: theme.ink, fontVariant: ['tabular-nums'] }]}
          >
            {value}
          </Animated.Text>
        </View>
      </LayoutAnimationConfig>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        disabled={value >= max}
        onPress={() => step(1)}
        hitSlop={6}
        style={{
          width: 30,
          height: 30,
          borderRadius: 15,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.surface,
          opacity: value >= max ? 0.4 : 1,
        }}
      >
        <Icon name="plus" size={14} />
      </Pressable>
    </View>
  );
};

export { QuantityStepper };
