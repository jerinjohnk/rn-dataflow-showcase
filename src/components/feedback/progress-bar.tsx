import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/theme/use-theme';

const SWEEP_MS = 900;

const ProgressBar = ({ active }: { active: boolean }) => {
  const theme = useTheme();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(active ? withRepeat(withTiming(1, { duration: SWEEP_MS }), -1, false) : 0);
  }, [active, progress]);

  const barStyle = useAnimatedStyle(() => ({
    left: `${progress.get() * 100 - 40}%`,
    opacity: active ? 1 : 0,
  }));

  return (
    <View style={{ height: 2, overflow: 'hidden' }} accessibilityElementsHidden>
      <Animated.View
        style={[
          { position: 'absolute', top: 0, bottom: 0, width: '40%', backgroundColor: theme.accent },
          barStyle,
        ]}
      />
    </View>
  );
};

export { ProgressBar };
