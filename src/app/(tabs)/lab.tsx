// The Lab tab: switches that break the network, a fake "server memory" that changes prices, cache
// controls and render flashes, and the list of guided scenarios. Each panel is one thing to try.
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { ScrollView, Switch, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Panel } from '@/components/ui/panel';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { TabHeader } from '@/components/ui/tab-header';
import { Text } from '@/components/ui/text';
import { LabControls } from '@/features/lab/lab-controls';
import { RequestLog } from '@/features/lab/request-log';
import { changeServerPrices } from '@/features/lab/server-actions';
import { scenarios, type Scenario } from '@/features/scenarios/catalog';
import { useBottomSpacing } from '@/hooks/use-bottom-spacing';
import { productKeys } from '@/queries/products';
import {
  useLabActions,
  useNoticeActions,
  useRenderFlash,
  useServerActions,
  useServerPatchCount,
} from '@/store/hooks';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const PRICES_TO_CHANGE = 3;
const REQUEST_LOG_LIMIT = 12;

// #region Scenario row
const ScenarioRow = ({ scenario }: { scenario: Scenario }) => {
  const theme = useTheme();
  return (
    <PressableScale
      testID={`scenario-${scenario.id}`}
      accessibilityRole="button"
      accessibilityLabel={scenario.title}
      accessibilityHint={scenario.summary}
      onPress={() => router.push({ pathname: '/scenario/[id]', params: { id: scenario.id } })}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        padding: space.lg,
        borderRadius: radius.lg,
        backgroundColor: theme.surface,
      }}
    >
      <View
        style={{
          width: size.badge.tile,
          height: size.badge.tile,
          borderRadius: radius.pill,
          backgroundColor: theme.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={scenario.icon} size={size.icon.lg} color={theme.accent} />
      </View>
      <View style={{ flex: 1, gap: space.xxs }}>
        <Text variant="bodyStrong">{scenario.title}</Text>
        <Text variant="caption" tone="inkMuted" numberOfLines={2}>
          {scenario.summary}
        </Text>
      </View>
      <Icon name="chevronRight" size={size.icon.sm} color={theme.inkFaint} />
    </PressableScale>
  );
};
// #endregion Scenario row

// #region Screen
const LabScreen = () => {
  const bottomSpacing = useBottomSpacing();
  const theme = useTheme();
  const queryClient = useQueryClient();
  const isRenderFlashOn = useRenderFlash();
  const patchCount = useServerPatchCount();
  const { renderFlashToggled } = useLabActions();
  const server = useServerActions();
  const { posted } = useNoticeActions();

  const onChangePrices = () => {
    const count = changeServerPrices(queryClient, PRICES_TO_CHANGE);
    posted({
      tone: 'info',
      title: count ? `${count} prices changed on the server` : 'Open the shop first',
      body: count ? 'Pull to refresh, refocus the app, or wait for a refetch.' : undefined,
    });
  };

  const onResetServer = () => {
    server.reset();
    queryClient.invalidateQueries({ queryKey: productKeys.all });
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: bottomSpacing }}>
        <TabHeader eyebrow="Break things on purpose" title="Lab" />
        <View style={{ paddingHorizontal: space.xl, gap: space.lg }}>
          <Panel title="Network" caption="Applied inside the fetch client, before the real request">
            <LabControls />
          </Panel>

          <Panel
            title="Server"
            caption="DummyJSON never changes its data, so the app keeps a small “server memory”"
          >
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              <Button
                testID="lab-change-prices"
                label={`Change ${PRICES_TO_CHANGE} prices`}
                icon="sparkles"
                size="sm"
                onPress={onChangePrices}
              />
              <Button
                label={`Reset server (${patchCount})`}
                size="sm"
                variant="secondary"
                disabled={patchCount === 0}
                onPress={onResetServer}
              />
            </View>
          </Panel>

          <Panel title="Cache">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              <Button
                testID="lab-invalidate"
                label="Invalidate all"
                icon="refresh"
                size="sm"
                onPress={() => queryClient.invalidateQueries()}
              />
              <Button
                testID="lab-clear"
                label="Clear cache"
                icon="trash"
                size="sm"
                variant="danger"
                onPress={() => queryClient.resetQueries()}
              />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">Render flashes</Text>
                <Text variant="caption" tone="inkMuted">
                  Cards and rows flash yellow each time they render
                </Text>
              </View>
              <Switch
                testID="lab-render-flash"
                accessibilityLabel="Render flashes"
                value={isRenderFlashOn}
                onValueChange={renderFlashToggled}
                trackColor={{ true: theme.accent, false: theme.surfaceAlt }}
              />
            </View>
          </Panel>

          <Panel
            title="Chapter 2: where your frames go"
            caption="The same live list through useState, Zustand, Redux Toolkit and a Reanimated shared value"
          >
            <Button
              testID="lab-open-c2"
              label="Open the store benchmark"
              icon="play"
              size="sm"
              variant="secondary"
              onPress={() => router.push('/chapters/c2-store-frames')}
            />
          </Panel>

          <Panel
            title="Chapter 3: list rows under React Compiler"
            caption="The same rows four ways: what the compiler caches, what breaks it, what memo adds"
          >
            <Button
              testID="lab-open-c3"
              label="Open the row counter"
              icon="play"
              size="sm"
              variant="secondary"
              onPress={() => router.push('/chapters/c3-compiler-rows')}
            />
          </Panel>

          <Panel
            title="Chapter 4: migrating journey by journey"
            caption="One journey in Redux, then in Query + Zustand, seeded from the old store, plus the field sort"
          >
            <Button
              testID="lab-open-c4"
              label="Open the journey"
              icon="play"
              size="sm"
              variant="secondary"
              onPress={() => router.push('/chapters/c4-journey-migration')}
            />
          </Panel>

          <Text variant="title" style={{ marginTop: space.md }}>
            Scenarios
          </Text>
          {scenarios.map((scenario) => (
            <ScenarioRow key={scenario.id} scenario={scenario} />
          ))}

          <Panel title="Request log" caption="Every request the app made, newest first">
            <RequestLog limit={REQUEST_LOG_LIMIT} />
          </Panel>
        </View>
      </ScrollView>
    </Screen>
  );
};
// #endregion Screen

export default LabScreen;
