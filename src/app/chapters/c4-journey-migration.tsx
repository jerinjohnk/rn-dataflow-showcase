// Chapter 4: one small journey built twice. "Before" keeps server data, loading flags and a
// hand-rolled cache in a Redux Toolkit slice; "After" uses TanStack Query for the server and
// a Zustand slice for the user's choices. "After" seeds its queries from the old store, the
// way a journey-by-journey migration runs both side by side.
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Provider } from 'react-redux';

import { Chip } from '@/components/ui/chip';
import { Panel } from '@/components/ui/panel';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { useAfterJourney } from '@/features/journey-migration/after/use-after-journey';
import { legacyStore } from '@/features/journey-migration/before/legacy-store';
import { useBeforeJourney } from '@/features/journey-migration/before/use-before-journey';
import { FieldSortView } from '@/features/journey-migration/field-sort-view';
import { JourneyView } from '@/features/journey-migration/journey-view';
import { RequestLog } from '@/features/lab/request-log';
import { useBottomSpacing } from '@/hooks/use-bottom-spacing';
import { space } from '@/theme/tokens';

// #region Versions
type Version = 'before' | 'after' | 'sort';

const VERSIONS: { id: Version; label: string; caption: string }[] = [
  {
    id: 'before',
    label: 'Before: Redux',
    caption: 'A thunk fetches; the slice keeps the order, its flags, a timestamp and two labels.',
  },
  {
    id: 'after',
    label: 'After: Query + Zustand',
    caption:
      'Queries own the order and address, seeded from the old store; Zustand owns the choices.',
  },
  { id: 'sort', label: 'Field sort', caption: 'Every field of the old slice, and where it went.' },
];

const BeforeJourney = () => <JourneyView view={useBeforeJourney()} testPrefix="before" />;

const AfterJourney = () => <JourneyView view={useAfterJourney()} testPrefix="after" />;
// #endregion

// #region Screen
const REQUEST_LOG_LIMIT = 6;

const JourneyMigrationChapter = () => {
  const bottomSpacing = useBottomSpacing();
  const [version, setVersion] = useState<Version>('before');
  const current = VERSIONS.find((v) => v.id === version) ?? VERSIONS[0];

  return (
    <Screen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: space.xl, gap: space.lg, paddingBottom: bottomSpacing }}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {VERSIONS.map((v) => (
            <Chip
              key={v.id}
              testID={`c4-version-${v.id}`}
              label={v.label}
              selected={version === v.id}
              onPress={() => setVersion(v.id)}
            />
          ))}
        </View>
        <Text tone="inkMuted">{current.caption}</Text>

        <Provider store={legacyStore}>
          {version === 'before' ? <BeforeJourney /> : null}
          {version === 'after' ? <AfterJourney /> : null}
        </Provider>
        {version === 'sort' ? <FieldSortView /> : null}

        {version === 'sort' ? null : (
          <Panel
            title="Requests"
            caption="Load an order in Before, switch to After: a seeded order shows at once, no new request"
          >
            <RequestLog limit={REQUEST_LOG_LIMIT} />
          </Panel>
        )}
      </ScrollView>
    </Screen>
  );
};
// #endregion

export default JourneyMigrationChapter;
