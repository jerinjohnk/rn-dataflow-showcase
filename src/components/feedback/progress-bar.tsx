// A thin indeterminate bar for "fetching in the background". With Reduce Motion on it
// shows a still, full-width bar instead of a sweep.
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { duration } from '@/theme/motion';
import { size } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// How wide the sweeping segment is, as a share of the track.
const SEGMENT_PERCENT = 40;

const ProgressBar = ({ active }: { active: boolean }) => {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    progress.set(active ? withRepeat(withTiming(1, { duration: duration.sweep }), -1, false) : 0);
  }, [active, progress, reduceMotion]);

  const barStyle = useAnimatedStyle(() =>
    reduceMotion
      ? { left: '0%', width: '100%', opacity: active ? 1 : 0 }
      : { left: `${progress.get() * 100 - SEGMENT_PERCENT}%`, opacity: active ? 1 : 0 },
  );

  return (
    <View style={{ height: size.progressBar, overflow: 'hidden' }} accessibilityElementsHidden>
      <Animated.View
        style={[
          { position: 'absolute', top: 0, bottom: 0, width: `${SEGMENT_PERCENT}%`, backgroundColor: theme.accent },
          barStyle,
        ]}
      />
    </View>
  );
};

export { ProgressBar };
