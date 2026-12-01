import { useIsFocused } from 'expo-router';
import { View } from 'react-native';
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from 'react-native-reanimated';

import { Text } from '@/components/ui/text';
import { useNow } from '@/hooks/use-now';
import { formatAgo } from '@/lib/format';
import { duration } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type QueryLike = {
  dataUpdatedAt: number;
  isFetching: boolean;
  isStale: boolean;
  isError: boolean;
  fetchStatus: 'fetching' | 'paused' | 'idle';
};

const FreshnessPill = ({ query }: { query: QueryLike }) => {
  const theme = useTheme();
  const now = useNow(1000, useIsFocused());
  const age = formatAgo(query.dataUpdatedAt, now);

  const hasData = query.dataUpdatedAt > 0;

  const state =
    query.fetchStatus === 'paused'
      ? {
          key: 'paused',
          label: hasData ? `Offline · saved ${age}` : 'Offline · waiting',
          dot: theme.inkFaint,
        }
      : query.isFetching
        ? { key: 'fetching', label: hasData ? 'Refreshing…' : 'Loading…', dot: theme.info }
        : query.isError
          ? {
              key: 'error',
              label: hasData ? `Refresh failed · ${age}` : 'Couldn’t load',
              dot: theme.danger,
            }
          : query.isStale
            ? { key: 'stale', label: `Stale · ${age}`, dot: theme.warning }
            : { key: 'fresh', label: `Fresh · ${age}`, dot: theme.success };

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={state.label}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        paddingHorizontal: space.md,
        height: 26,
        borderRadius: radius.pill,
        backgroundColor: theme.surface,
        borderWidth: 1,
        borderColor: theme.line,
      }}
    >
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: state.dot }} />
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

export { FreshnessPill };
