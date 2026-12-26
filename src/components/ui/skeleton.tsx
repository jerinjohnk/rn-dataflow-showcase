// A grey block that stands in for content still loading. The shimmer stops under Reduce Motion.
import { useEffect } from 'react';
import type { DimensionValue, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { duration } from '@/theme/motion';
import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = {
  width?: DimensionValue;
  height?: DimensionValue;
  rounded?: number;
  style?: StyleProp<ViewStyle>;
};

const Skeleton = ({ width = '100%', height, rounded = radius.sm, style }: Props) => {
  const theme = useTheme();
  const isReducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (isReducedMotion) return;
    progress.set(withRepeat(withTiming(1, { duration: duration.shimmer }), -1, true));
  }, [progress, isReducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.get(),
      [0, 1],
      [theme.skeleton, theme.skeletonHighlight],
    ),
  }));

  return <Animated.View style={[{ width, height, borderRadius: rounded }, animatedStyle, style]} />;
};

export { Skeleton };
