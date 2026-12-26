// Chapter 3: do list rows still need memo under React Compiler? The same three rows rendered
// four ways, a button that re-renders their parent, and live counts of how often each row
// function ran and how often its card actually rendered. Counts are from a dev build.
import { createElement, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { CountsPanel } from '@/features/compiler-rows/counts-panel';
import { resetCounts, VARIANT_INFO, VARIANTS } from '@/features/compiler-rows/render-counts';
import { LISTS } from '@/features/compiler-rows/rows';
import { useBottomSpacing } from '@/hooks/use-bottom-spacing';
import { space } from '@/theme/tokens';

const FIRST_RUN = { run: 0, renders: 0 };

const CompilerRowsChapter = () => {
  const bottomSpacing = useBottomSpacing();
  const [parent, setParent] = useState(FIRST_RUN);
  const version = `${parent.run}.${parent.renders}`;

  const rerendered = () => setParent((current) => ({ ...current, renders: current.renders + 1 }));
  // A new run remounts every list, so its first render counts as 1 again.
  const reset = () => {
    resetCounts();
    setParent((current) => ({ run: current.run + 1, renders: 0 }));
  };

  return (
    <Screen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: space.xl, gap: space.lg, paddingBottom: bottomSpacing }}
      >
        <Text tone="inkMuted">
          The same three rows, four ways. Re-render the parent and compare how often each row
          function runs with how often its card renders. Turn on Render flashes in the Lab to see
          it.
        </Text>

        <Panel
          title="Parent"
          caption={`First render + ${parent.renders} parent re-render${parent.renders === 1 ? '' : 's'}`}
        >
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <Button
              testID="c3-rerender"
              label="Re-render parent"
              icon="refresh"
              size="sm"
              onPress={rerendered}
            />
            <Button testID="c3-reset" label="Reset" size="sm" variant="secondary" onPress={reset} />
          </View>
        </Panel>

        <Panel title="Renders per row" caption="Three rows each, counted after every commit">
          <CountsPanel version={version} />
        </Panel>

        {VARIANTS.map((variant) => (
          <Panel
            key={`${variant}-${parent.run}`}
            title={VARIANT_INFO[variant].label}
            caption={VARIANT_INFO[variant].caption}
          >
            {createElement(LISTS[variant], { renders: parent.renders })}
          </Panel>
        ))}
      </ScrollView>
    </Screen>
  );
};

export default CompilerRowsChapter;
