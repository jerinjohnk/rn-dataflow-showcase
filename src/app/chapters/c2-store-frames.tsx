// Chapter 2's live benchmark: the same ticking price list kept in useState, Zustand, Redux Toolkit
// or a Reanimated shared value, with what each one costs the JS thread measured side by side.
import { ScrollView, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { BenchControls, RateStats, ResultRows } from '@/features/store-benchmark/bench-panels';
import { MODE_LABELS, ROW_COUNT } from '@/features/store-benchmark/ticker';
import { TickerList } from '@/features/store-benchmark/ticker-lists';
import { MEASURE_MS, useBenchmark } from '@/features/store-benchmark/use-benchmark';
import { useBottomSpacing } from '@/hooks/use-bottom-spacing';
import { space } from '@/theme/tokens';

const StoreFramesChapter = () => {
  const bottomSpacing = useBottomSpacing();
  const bench = useBenchmark();

  return (
    <Screen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: space.xl, gap: space.lg, paddingBottom: bottomSpacing }}
      >
        <Text tone="inkMuted">
          {`${ROW_COUNT} prices, updated on a timer. Pick where the price lives and watch what the JS thread pays for it. Measure in a Release build.`}
        </Text>

        <Panel title="Live" caption={`${MODE_LABELS[bench.mode]} · ${bench.config.rate} updates/s`}>
          <RateStats rates={bench.live} />
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <Button
              testID="bench-toggle"
              label={bench.active ? 'Stop' : 'Start'}
              icon={bench.active ? 'pause' : 'play'}
              size="sm"
              variant="secondary"
              disabled={bench.runningAll}
              onPress={bench.activeToggled}
            />
            <Button
              testID="bench-run-all"
              label="Run all four"
              pendingLabel="Running…"
              state={bench.runningAll ? 'pending' : 'idle'}
              size="sm"
              onPress={bench.runAll}
            />
          </View>
        </Panel>

        <Panel title="Setup">
          <BenchControls
            mode={bench.mode}
            config={bench.config}
            disabled={bench.runningAll}
            onMode={bench.modeChanged}
            onConfig={bench.configChanged}
          />
        </Panel>

        <Panel
          title="Results"
          caption={`Each store runs 1 s to warm up, then ${MEASURE_MS / 1000} s measured, same seed`}
        >
          <ResultRows results={bench.results} />
        </Panel>

        <View style={{ gap: space.xxs }}>
          <TickerList mode={bench.mode} config={bench.config} active={bench.active} />
        </View>
      </ScrollView>
    </Screen>
  );
};

export default StoreFramesChapter;
