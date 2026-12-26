// A number that shows it changed: the new value rolls in, and the background flashes green or red
// depending on whether the change is good news. Used for every price and stock count, so a
// background refetch that changes data is visible instead of silent.
import { useEffect, useState } from 'react';
import { View, type TextStyle } from 'react-native';
import Animated, {
  FadeInDown,
  FadeOutUp,
  interpolateColor,
  LayoutAnimationConfig,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { duration } from '@/theme/motion';
import { type as typeScale, radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// The tint lingers long enough to notice after the number has settled.
const FLASH_FADE_MS = duration.slow * 3;

type Props = {
  value: number;
  format: (value: number) => string;
  variant?: keyof typeof typeScale;
  higherIsGood?: boolean;
  style?: TextStyle;
};

const LiveValue = ({ value, format, variant = 'heading', higherIsGood = false, style }: Props) => {
  // #region Change tracking
  const theme = useTheme();
  const [previous, setPrevious] = useState(value);
  const [trend, setTrend] = useState<'up' | 'down' | null>(null);
  const flash = useSharedValue(0);

  // Adjusting state while rendering (not in an effect) is React's pattern for "react to a prop change".
  if (value !== previous) {
    setPrevious(value);
    setTrend(value > previous ? 'up' : 'down');
  }

  // The tint says "this changed" without moving anything, so it stays on under Reduce Motion.
  useEffect(() => {
    if (trend === null) return;
    flash.set(
      withSequence(
        withTiming(1, { duration: duration.fast, reduceMotion: ReduceMotion.Never }),
        withTiming(0, { duration: FLASH_FADE_MS, reduceMotion: ReduceMotion.Never }),
      ),
    );
  }, [flash, previous, trend]);

  const isGoodChange = trend === null ? true : (trend === 'up') === higherIsGood;
  const flashColor = isGoodChange ? theme.successSoft : theme.dangerSoft;

  const highlight = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(flash.get(), [0, 1], ['transparent', flashColor]),
  }));
  // #endregion Change tracking

  return (
    <Animated.View
      style={[
        { borderRadius: radius.sm, paddingHorizontal: space.xs, marginHorizontal: -space.xs },
        highlight,
      ]}
    >
      {/* Keyed by value: each new value enters from below while the old one leaves upward. */}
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
