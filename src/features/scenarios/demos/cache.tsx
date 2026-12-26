// Demos about the cache itself: what is saved to disk for a cold start, and how
// structural sharing lets only the changed product re-render.
import { useQueryClient, type Query } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Switch, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { changeServerPrices } from '@/features/lab/server-actions';
import { useNow } from '@/hooks/use-now';
import { formatAgo } from '@/lib/format';
import { ALL, productKeys } from '@/queries/products';
import { useLabActions, useRenderFlash } from '@/store/hooks';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { ButtonRow } from './demo-ui';

// #region Saved cache
const MAX_ROWS = 12;
const AGE_TICK_MS = 5_000;

// The same test the persister uses (src/queries/query-client.ts, shouldDehydrateQuery).
const isPersisted = (query: Query) =>
  Boolean(query.meta?.persist) && query.state.status === 'success';

const PersistDemo = () => {
  const queryClient = useQueryClient();
  const now = useNow(AGE_TICK_MS);
  // A snapshot, refreshed by hand: the cache changes too often to list live.
  const [snapshot, setSnapshot] = useState(() =>
    queryClient.getQueryCache().findAll({ predicate: isPersisted }),
  );
  return (
    <>
      <Text variant="bodyStrong">{snapshot.length} queries are saved to disk</Text>
      {snapshot.slice(0, MAX_ROWS).map((query) => (
        <View
          key={query.queryHash}
          style={{ flexDirection: 'row', justifyContent: 'space-between', gap: space.sm }}
        >
          <Text variant="mono" numberOfLines={1} style={{ flex: 1 }}>
            {query.queryHash}
          </Text>
          <Text variant="mono" tone="inkMuted">
            {formatAgo(query.state.dataUpdatedAt, now)}
          </Text>
        </View>
      ))}
      <ButtonRow>
        <Button
          label="Refresh list"
          size="sm"
          variant="secondary"
          onPress={() =>
            setSnapshot(queryClient.getQueryCache().findAll({ predicate: isPersisted }))
          }
        />
      </ButtonRow>
    </>
  );
};
// #endregion

// #region Render flashes
const RenderFlashDemo = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const enabled = useRenderFlash();
  const { renderFlashToggled } = useLabActions();
  const [changed, setChanged] = useState(false);
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="bodyStrong">Render flashes</Text>
        <Switch
          testID="demo-render-flash"
          accessibilityLabel="Render flashes"
          value={enabled}
          onValueChange={renderFlashToggled}
          trackColor={{ true: theme.accent, false: theme.surfaceAlt }}
        />
      </View>
      <ButtonRow>
        <Button
          testID="demo-change-one"
          label="Change one price"
          size="sm"
          variant="secondary"
          onPress={() => setChanged(changeServerPrices(queryClient, 1) > 0)}
        />
        <Button
          testID="demo-refetch-shop"
          label="Refetch shop"
          icon="refresh"
          size="sm"
          onPress={() => queryClient.refetchQueries({ queryKey: productKeys.list(ALL) })}
        />
        <Button label="Open Shop" size="sm" variant="ghost" onPress={() => router.navigate('/')} />
      </ButtonRow>
      {changed ? (
        <Text variant="caption" tone="inkMuted">
          One product changed on the server. Refetch, then look for the single flashing card.
        </Text>
      ) : null}
    </>
  );
};
// #endregion

export { PersistDemo, RenderFlashDemo };
