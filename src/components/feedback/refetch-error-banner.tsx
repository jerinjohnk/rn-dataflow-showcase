// Shown when a background refresh failed but the old data is still on screen.
// The data stays, the banner says how old it is and when the app tries again on its own,
// and "Retry now" is there for anyone who doesn't want to wait.
import type { QueryKey } from '@tanstack/react-query';
import { Pressable, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useNow } from '@/hooks/use-now';
import { formatAgo, formatIn } from '@/lib/format';
import { useNextAutoRetry } from '@/queries/auto-retry';
import { duration, easeOut } from '@/theme/motion';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type RefetchableQuery = {
  isRefetchError: boolean;
  isFetching: boolean;
  dataUpdatedAt: number;
  refetch: () => unknown;
};

type Props = { query: RefetchableQuery; queryKey: QueryKey };

// #region c1:refetch-banner-copy
const bannerCopy = (dataUpdatedAt: number, nextRetryAt: number | undefined, now: number) =>
  nextRetryAt
    ? `Couldn’t refresh · data from ${formatAgo(dataUpdatedAt, now)} · trying again ${formatIn(nextRetryAt, now)}`
    : `Couldn’t refresh · data from ${formatAgo(dataUpdatedAt, now)}`;
// #endregion c1:refetch-banner-copy

const RefetchErrorBanner = ({ query, queryKey }: Props) => {
  const theme = useTheme();
  const nextRetryAt = useNextAutoRetry(queryKey);
  const isVisible = query.isRefetchError && !query.isFetching;
  const now = useNow(1000, isVisible);
  if (!isVisible) return null;

  return (
    <Animated.View
      entering={FadeInUp.duration(duration.base).easing(easeOut)}
      exiting={FadeOutUp.duration(duration.fast)}
      accessibilityRole="alert"
      style={{
        marginHorizontal: space.xl,
        marginBottom: space.md,
        padding: space.md,
        borderRadius: radius.md,
        backgroundColor: theme.warningSoft,
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
      }}
    >
      <Icon name="warning" size={size.icon.md} color={theme.warning} />
      <View style={{ flex: 1 }}>
        <Text variant="caption">{bannerCopy(query.dataUpdatedAt, nextRetryAt, now)}</Text>
      </View>
      <Pressable
        testID="refetch-retry-now"
        hitSlop={size.hitSlop.lg}
        onPress={() => query.refetch()}
        accessibilityRole="button"
        accessibilityLabel="Retry now"
      >
        <Text variant="caption" style={{ color: theme.warning, fontWeight: '700' }}>
          Retry now
        </Text>
      </Pressable>
    </Animated.View>
  );
};

export { bannerCopy, RefetchErrorBanner };
