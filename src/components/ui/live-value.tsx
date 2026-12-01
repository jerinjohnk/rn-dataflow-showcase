import { useEffect, useState } from 'react';
import { View, type TextStyle } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  interpolateColor,
  LayoutAnimationConfig,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { duration } from '@/theme/motion';
import { radius, type as typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = {
  value: number;
  format: (value: number) => string;
  variant?: keyof typeof typeScale;
  higherIsGood?: boolean;
  style?: TextStyle;
};

const LiveValue = ({ value, format, variant = 'heading', higherIsGood = false, style }: Props) => {
  const theme = useTheme();
  const [previous, setPrevious] = useState(value);
  const [trend, setTrend] = useState<'up' | 'down' | null>(null);
  const flash = useSharedValue(0);

  if (value !== previous) {
    setPrevious(value);
    setTrend(value > previous ? 'up' : 'down');
  }

  useEffect(() => {
    if (trend === null) return;
    flash.set(
      withSequence(
        withTiming(1, { duration: duration.fast }),
        withTiming(0, { duration: duration.slow * 3 }),
      ),
    );
  }, [flash, previous, trend]);

  const good = trend === null ? true : (trend === 'up') === higherIsGood;
  const flashColor = good ? theme.successSoft : theme.dangerSoft;

  const highlight = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(flash.get(), [0, 1], ['transparent', flashColor]),
  }));

  return (
    <Animated.View
      style={[{ borderRadius: radius.sm, paddingHorizontal: 4, marginHorizontal: -4 }, highlight]}
    >
      <LayoutAnimationConfig skipEntering skipExiting>
        <View style={{ overflow: 'hidden' }}>
          <Animated.Text
            key={value}
            entering={FadeInDown.duration(duration.base)}
            exiting={FadeOutUp.duration(duration.fast)}
            style={[typeScale[variant], { color: theme.ink, fontVariant: ['tabular-nums'] }, style]}
          >
            {format(value)}
          </Animated.Text>
        </View>
      </LayoutAnimationConfig>
    </Animated.View>
  );
};

export { LiveValue };
