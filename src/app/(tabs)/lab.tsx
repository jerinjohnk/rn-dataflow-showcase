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
import { scenarios } from '@/features/scenarios/catalog';
import { useBottomSpacing } from '@/hooks/use-bottom-spacing';
import { productKeys } from '@/queries/products';
import {
  useLabActions,
  useNoticeActions,
  useRenderFlash,
  useServerActions,
  useServerPatchCount,
} from '@/store/hooks';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const LabScreen = () => {
  const bottomSpacing = useBottomSpacing();
  const theme = useTheme();
  const queryClient = useQueryClient();
  const renderFlash = useRenderFlash();
  const patchCount = useServerPatchCount();
  const { renderFlashToggled } = useLabActions();
  const server = useServerActions();
  const { posted } = useNoticeActions();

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
                label="Change 3 prices"
                icon="sparkles"
                size="sm"
                onPress={() => {
                  const count = changeServerPrices(queryClient, 3);
                  posted({
                    tone: 'info',
                    title: count ? `${count} prices changed on the server` : 'Open the shop first',
                    body: count
                      ? 'Pull to refresh, refocus the app, or wait for a refetch.'
                      : undefined,
                  });
                }}
              />
              <Button
                label={`Reset server (${patchCount})`}
                size="sm"
                variant="secondary"
                disabled={patchCount === 0}
                onPress={() => {
                  server.reset();
                  queryClient.invalidateQueries({ queryKey: productKeys.all });
                }}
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
                value={renderFlash}
                onValueChange={renderFlashToggled}
                trackColor={{ true: theme.accent, false: theme.surfaceAlt }}
              />
            </View>
          </Panel>

          <Text variant="title" style={{ marginTop: space.md }}>
            Scenarios
          </Text>
          {scenarios.map((scenario) => (
            <PressableScale
              key={scenario.id}
              testID={`scenario-${scenario.id}`}
              accessibilityRole="button"
              onPress={() =>
                router.push({ pathname: '/scenario/[id]', params: { id: scenario.id } })
              }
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
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: theme.accentSoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={scenario.icon} size={18} color={theme.accent} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="bodyStrong">{scenario.title}</Text>
                <Text variant="caption" tone="inkMuted" numberOfLines={2}>
                  {scenario.summary}
                </Text>
              </View>
              <Icon name="chevronRight" size={14} color={theme.inkFaint} />
            </PressableScale>
          ))}

          <Panel title="Request log" caption="Every request the app made, newest first">
            <RequestLog limit={12} />
          </Panel>
        </View>
      </ScrollView>
    </Screen>
  );
};

export default LabScreen;
