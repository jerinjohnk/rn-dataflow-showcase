// One Lab scenario: steps to try, a live demo, the network switches, and the code it exercises.
// Scenarios are data (features/scenarios/catalog); this screen only lays them out.
import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { StateView } from '@/components/feedback/state-view';
import { Panel } from '@/components/ui/panel';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { LabControls } from '@/features/lab/lab-controls';
import { scenarioById } from '@/features/scenarios/catalog';
import { demos } from '@/features/scenarios/demos';
import { ScenarioCode } from '@/features/scenarios/scenario-code';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// #region Steps
const StepList = ({ steps }: { steps: readonly string[] }) => {
  const theme = useTheme();
  return steps.map((step, index) => (
    <View key={step} style={{ flexDirection: 'row', gap: space.md }}>
      <View
        style={{
          width: size.badge.step,
          height: size.badge.step,
          borderRadius: radius.pill,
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
  ));
};
// #endregion Steps

// #region Screen
const ScenarioScreen = () => {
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
          <StepList steps={scenario.steps} />
        </Panel>

        <Panel title="Live demo">
          <Demo />
        </Panel>

        <Panel title="Network Lab" caption="Same switches as the Lab tab">
          <LabControls compact />
        </Panel>

        <Panel title="The code">
          <ScenarioCode scenario={scenario} />
        </Panel>
      </ScrollView>
    </Screen>
  );
};
// #endregion Screen

export default ScenarioScreen;
