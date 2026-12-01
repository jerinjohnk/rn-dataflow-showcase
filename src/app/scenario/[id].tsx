import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { StateView } from '@/components/feedback/state-view';
import { Panel } from '@/components/ui/panel';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { LabControls } from '@/features/lab/lab-controls';
import { scenarioById } from '@/features/scenarios/catalog';
import { demos } from '@/features/scenarios/demos';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const ScenarioScreen = () => {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const scenario = scenarioById(id);
  const Demo = demos[id];

  if (!scenario || !Demo) {
    return (
      <Screen>
        <StateView icon="search" title="Unknown scenario" />
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: scenario.title }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space.xl, gap: space.lg, paddingBottom: space.xxxl }}
      >
        <Text tone="inkMuted">{scenario.summary}</Text>

        <Panel title="Try it">
          {scenario.steps.map((step, index) => (
            <View key={step} style={{ flexDirection: 'row', gap: space.md }}>
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: theme.accentSoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text variant="micro" tone="accent">
                  {index + 1}
                </Text>
              </View>
              <Text style={{ flex: 1 }}>{step}</Text>
            </View>
          ))}
        </Panel>

        <Panel title="Live demo">
          <Demo />
        </Panel>

        <Panel title="Network Lab" caption="Same switches as the Lab tab">
          <LabControls compact />
        </Panel>

        <Panel title="The code">
          <View
            style={{
              backgroundColor: theme.background,
              borderRadius: radius.md,
              padding: space.md,
            }}
          >
            <Text variant="mono" selectable>
              {scenario.code}
            </Text>
          </View>
        </Panel>
      </ScrollView>
    </Screen>
  );
};

export default ScenarioScreen;
