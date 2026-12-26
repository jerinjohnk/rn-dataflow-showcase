// A small pill that says how fresh the data on screen is: Fresh, Stale, Refreshing,
// Refresh failed or Offline, with its age. Everything comes from the query's own flags;
// nothing is stored, so it can't disagree with the cache.
import { useIsFocused } from 'expo-router';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from 'react-native-reanimated';

import { Text } from '@/components/ui/text';
import { useNow } from '@/hooks/use-now';
import { formatAgo } from '@/lib/format';
import { duration } from '@/theme/motion';
import { radius, size, space, type Palette } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// #region State
const AGE_TICK_MS = 1000;

type QueryLike = {
  dataUpdatedAt: number;
  isFetching: boolean;
  isStale: boolean;
  isError: boolean;
  fetchStatus: 'fetching' | 'paused' | 'idle';
};

type PillState = { key: string; label: string; dot: string };

// Checked in this order: paused wins over fetching, which wins over an old error.
const pillState = (query: QueryLike, age: string, theme: Palette): PillState => {
  const hasData = query.dataUpdatedAt > 0;
  if (query.fetchStatus === 'paused') {
    return {
      key: 'paused',
      label: hasData ? `Offline · saved ${age}` : 'Offline · waiting',
      dot: theme.inkFaint,
    };
  }
  if (query.isFetching) {
    return { key: 'fetching', label: hasData ? 'Refreshing…' : 'Loading…', dot: theme.info };
  }
  if (query.isError) {
    return {
      key: 'error',
      label: hasData ? `Refresh failed · ${age}` : 'Couldn’t load',
      dot: theme.danger,
    };
  }
  if (query.isStale) return { key: 'stale', label: `Stale · ${age}`, dot: theme.warning };
  return { key: 'fresh', label: `Fresh · ${age}`, dot: theme.success };
};
// #endregion

// #region View
const FreshnessPill = ({ query }: { query: QueryLike }) => {
  const theme = useTheme();
  const now = useNow(AGE_TICK_MS, useIsFocused());
  const state = pillState(query, formatAgo(query.dataUpdatedAt, now), theme);

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={state.label}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.xsPlus,
        alignSelf: 'flex-start',
        paddingHorizontal: space.md,
        height: size.control.pill,
        borderRadius: radius.pill,
        backgroundColor: theme.surface,
        borderWidth: size.hairline,
        borderColor: theme.line,
      }}
    >
      <View
        style={{
          width: size.dot,
          height: size.dot,
          borderRadius: radius.pill,
          backgroundColor: state.dot,
        }}
      />
      {/* Keyed by state, not label: it fades when the state changes, not as the age ticks.
          No fade on first mount. */}
      <LayoutAnimationConfig skipEntering>
        <Animated.View
          key={state.key}
          entering={FadeIn.duration(duration.fast)}
          exiting={FadeOut.duration(duration.instant)}
        >
          <Text variant="caption" tone="inkMuted" style={{ fontVariant: ['tabular-nums'] }}>
            {state.label}
          </Text>
        </Animated.View>
      </LayoutAnimationConfig>
    </View>
  );
};
// #endregion

export { FreshnessPill };
