// A scenario's code sample and, under it, the file in this repo to open for the full version.
import { View } from 'react-native';

import { Text } from '@/components/ui/text';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import type { Scenario } from './catalog';

const ScenarioCode = ({ scenario }: { scenario: Pick<Scenario, 'code' | 'source'> }) => {
  const theme = useTheme();
  return (
    <View style={{ gap: space.sm }}>
      <View style={{ backgroundColor: theme.background, borderRadius: radius.md, padding: space.md }}>
        <Text variant="mono" selectable>
          {scenario.code}
        </Text>
      </View>
      <Text variant="caption" tone="inkMuted" selectable>
        Read the code:{' '}
        <Text variant="mono" tone="ink">
          {scenario.source}
        </Text>
      </Text>
    </View>
  );
};

export { ScenarioCode };
