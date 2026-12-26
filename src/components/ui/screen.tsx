// Every route's root view. It turns shared-element transitions on only for the focused screen,
// so a tag that exists on two stacked screens never animates from the wrong one.
import { useIsFocused } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SharedTransitionBoundary } from 'react-native-reanimated';

import { useTheme } from '@/theme/use-theme';

const Screen = ({ children }: { children: ReactNode }) => {
  const theme = useTheme();
  const isFocused = useIsFocused();
  return (
    // #region c1:shared-boundary
    <SharedTransitionBoundary isActive={isFocused}>
      <View style={{ flex: 1, backgroundColor: theme.background }}>{children}</View>
    </SharedTransitionBoundary>
    // #endregion c1:shared-boundary
  );
};

export { Screen };
