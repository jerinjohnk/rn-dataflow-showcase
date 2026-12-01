import { useIsFocused } from 'expo-router';
import { View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { Text } from '@/components/ui/text';
import { useRequestLog } from '@/store/hooks';
import type { RequestLogEntry } from '@/store/session-store';
import { duration } from '@/theme/motion';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const RequestLogRow = ({ entry }: { entry: RequestLogEntry }) => {
  const theme = useTheme();
  const color = {
    pending: theme.info,
    ok: theme.success,
    error: theme.danger,
    cancelled: theme.inkFaint,
  }[entry.state];
  const result =
    entry.state === 'pending'
      ? '…'
      : entry.state === 'cancelled'
        ? 'cancel'
        : `${entry.status ?? 'ERR'} ${entry.ms}ms`;

  return (
    <Animated.View
      entering={FadeIn.duration(duration.fast)}
      layout={LinearTransition.duration(duration.fast)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}
    >
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }} />
      <Text variant="mono" tone="inkMuted" style={{ width: 34 }}>
        {entry.method}
      </Text>
      <Text variant="mono" numberOfLines={1} style={{ flex: 1 }}>
        {entry.path.split('&select=')[0]}
      </Text>
      <Text variant="mono" style={{ color }}>
        {result}
      </Text>
    </Animated.View>
  );
};

const RequestLog = ({ limit = 10 }: { limit?: number }) => {
  const entries = useRequestLog(useIsFocused()).slice(0, limit);

  if (entries.length === 0) {
    return (
      <Text variant="caption" tone="inkFaint">
        No requests yet.
      </Text>
    );
  }

  return (
    <View style={{ gap: 6 }}>
      {entries.map((entry) => (
        <RequestLogRow key={entry.id} entry={entry} />
      ))}
    </View>
  );
};

export { RequestLog };
