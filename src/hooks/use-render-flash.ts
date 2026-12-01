import { useEffect } from 'react';
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useRenderFlash as useRenderFlashEnabled } from '@/store/hooks';
import { duration } from '@/theme/motion';

const FLASH = '#FFB020';

const useRenderFlash = () => {
  const enabled = useRenderFlashEnabled();
  const flash = useSharedValue(0);

  useEffect(() => {
    if (!enabled) return;
    flash.set(
      withSequence(withTiming(1, { duration: 60 }), withTiming(0, { duration: duration.flash })),
    );
  });

  return useAnimatedStyle(() => ({
    borderWidth: enabled ? 2 : 0,
    borderColor: interpolateColor(flash.get(), [0, 1], ['transparent', FLASH]),
  }));
};

export { useRenderFlash };
