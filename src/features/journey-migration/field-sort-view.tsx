// The field sort as a screen: every field of the old slice, grouped by where it went.
import { View } from 'react-native';

import { Panel } from '@/components/ui/panel';
import { Text } from '@/components/ui/text';
import { space } from '@/theme/tokens';

import { DESTINATION_LABELS, LEGACY_FIELDS, sortFields, type Destination } from './field-sort';

const DESTINATIONS: Destination[] = ['query', 'zustand', 'deleted'];

const FieldSortView = () => {
  const sorted = sortFields(LEGACY_FIELDS);
  return (
    <View style={{ gap: space.lg }}>
      {DESTINATIONS.map((destination) => (
        <Panel
          key={destination}
          title={`${DESTINATION_LABELS[destination]} · ${sorted[destination].length}`}
        >
          {sorted[destination].map((field) => (
            <View key={field.name} style={{ gap: space.xxs }}>
              <Text variant="mono">{field.name}</Text>
              <Text variant="caption" tone="inkMuted">
                {`${field.kind} → ${field.replacedBy}`}
              </Text>
            </View>
          ))}
        </Panel>
      ))}
    </View>
  );
};

export { FieldSortView };
