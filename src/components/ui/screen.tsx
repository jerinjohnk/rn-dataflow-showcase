import { useIsFocused } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SharedTransitionBoundary } from 'react-native-reanimated';

import { useTheme } from '@/theme/use-theme';

const Screen = ({ children }: { children: ReactNode }) => {
  const theme = useTheme();
  const isFocused = useIsFocused();
  return (
    <SharedTransitionBoundary isActive={isFocused}>
      <View style={{ flex: 1, backgroundColor: theme.background }}>{children}</View>
    </SharedTransitionBoundary>
  );
};

export { Screen };
