// Lab tool: when "Render flashes" is on, a card's border blinks each time it renders, so you can
// see which rows a store or cache update actually touched.
import { useEffect } from 'react';
import {
  interpolateColor,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useRenderFlash as useRenderFlashEnabled } from '@/store/hooks';
import { duration } from '@/theme/motion';
import { size } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// A colour flash carries information and doesn't move anything, so it ignores Reduce Motion.
const noMotion = { reduceMotion: ReduceMotion.Never };

const useRenderFlash = () => {
  const theme = useTheme();
  const enabled = useRenderFlashEnabled();
  const flash = useSharedValue(0);

  // No dependency list on purpose: the effect must run after every render.
  useEffect(() => {
    if (!enabled) return;
    flash.set(
      withSequence(
        withTiming(1, { duration: duration.flashIn, ...noMotion }),
        withTiming(0, { duration: duration.flash, ...noMotion }),
      ),
    );
  });

  return useAnimatedStyle(() => ({
    borderWidth: enabled ? size.focusRing : 0,
    borderColor: interpolateColor(flash.get(), [0, 1], ['transparent', theme.flash]),
  }));
};

export { useRenderFlash };
