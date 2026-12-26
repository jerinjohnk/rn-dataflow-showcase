// Badges that spell out a query's raw flags (status, fetchStatus, stale, failures).
// Used in the Lab so you can watch TanStack Query's state machine as it moves.
import { View } from 'react-native';

import { Badge, type Tone } from '@/components/ui/badge';
import { space } from '@/theme/tokens';

type QueryFlags = {
  status: 'pending' | 'error' | 'success';
  fetchStatus: 'fetching' | 'paused' | 'idle';
  isStale: boolean;
  isPlaceholderData?: boolean;
  failureCount: number;
};

const statusTone: Record<QueryFlags['status'], Tone> = {
  pending: 'info',
  error: 'danger',
  success: 'success',
};
const fetchTone: Record<QueryFlags['fetchStatus'], Tone> = {
  fetching: 'info',
  paused: 'warning',
  idle: 'neutral',
};

const QueryStateStrip = ({ query }: { query: QueryFlags }) => {
  const { status, fetchStatus, isStale, isPlaceholderData, failureCount } = query;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.xs }}>
      <Badge label={`status: ${status}`} tone={statusTone[status]} />
      <Badge label={`fetch: ${fetchStatus}`} tone={fetchTone[fetchStatus]} />
      <Badge label={isStale ? 'stale' : 'fresh'} tone={isStale ? 'warning' : 'success'} />
      {isPlaceholderData ? <Badge label="placeholder" tone="accent" /> : null}
      {failureCount > 0 ? <Badge label={`failures: ${failureCount}`} tone="danger" /> : null}
    </View>
  );
};

export { QueryStateStrip };
