// The Lab's live list of requests: method, path, status and time, coloured by result.
// Fed by src/api/client.ts through the session store.
import { useIsFocused } from 'expo-router';
import { View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { Text } from '@/components/ui/text';
import { useRequestLog } from '@/store/hooks';
import type { RequestLogEntry } from '@/store/session-store';
import { duration } from '@/theme/motion';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// The `select=` field list is the same on every request, so the log hides it.
const shortPath = (path: string) => path.split('&select=')[0];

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
      <View
        style={{
          width: size.dot,
          height: size.dot,
          borderRadius: radius.pill,
          backgroundColor: color,
        }}
      />
      <Text variant="mono" tone="inkMuted" style={{ width: size.column.status }}>
        {entry.method}
      </Text>
      <Text variant="mono" numberOfLines={1} style={{ flex: 1 }}>
        {shortPath(entry.path)}
      </Text>
      <Text variant="mono" style={{ color }}>
        {result}
      </Text>
    </Animated.View>
  );
};

const RequestLog = ({ limit = 10 }: { limit?: number }) => {
  // Off screen the hook returns a constant empty list, so the log stops re-rendering.
  // #region c1:request-log-use
  const entries = useRequestLog(useIsFocused()).slice(0, limit);
  // #endregion c1:request-log-use

  if (entries.length === 0) {
    return (
      <Text variant="caption" tone="inkFaint">
        No requests yet.
      </Text>
    );
  }

  return (
    <View style={{ gap: space.xsPlus }}>
      {entries.map((entry) => (
        <RequestLogRow key={entry.id} entry={entry} />
      ))}
    </View>
  );
};

export { RequestLog };
