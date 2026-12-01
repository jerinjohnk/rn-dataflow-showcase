import { Switch, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Text } from '@/components/ui/text';
import { useFailAll, useFailNext, useLabActions, useLabOffline, useLatency } from '@/store/hooks';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const LATENCIES = [
  { ms: 0, label: 'Real' },
  { ms: 300, label: '300 ms' },
  { ms: 1500, label: '1.5 s' },
  { ms: 4000, label: '4 s' },
];

const ToggleRow = ({
  label,
  hint,
  value,
  onToggle,
  testID,
}: {
  label: string;
  hint: string;
  value: boolean;
  onToggle: () => void;
  testID?: string;
}) => {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{label}</Text>
        <Text variant="caption" tone="inkMuted">
          {hint}
        </Text>
      </View>
      <Switch
        testID={testID}
        accessibilityLabel={label}
        value={value}
        onValueChange={onToggle}
        trackColor={{ true: theme.accent, false: theme.surfaceAlt }}
      />
    </View>
  );
};

const LabControls = ({ compact = false }: { compact?: boolean }) => {
  const latency = useLatency();
  const failNext = useFailNext();
  const failAll = useFailAll();
  const offline = useLabOffline();
  const actions = useLabActions();

  return (
    <View style={{ gap: space.lg }}>
      <View style={{ gap: space.sm }}>
        <Text variant="bodyStrong">Latency</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {LATENCIES.map(({ ms, label }) => (
            <Chip
              key={ms}
              label={label}
              testID={`latency-${ms}`}
              selected={latency === ms}
              onPress={() => actions.latencyChanged(ms)}
            />
          ))}
        </View>
      </View>
      <ToggleRow
        testID="lab-offline"
        label="Offline"
        hint="Queries pause, queueable mutations wait"
        value={offline}
        onToggle={actions.offlineToggled}
      />
      {compact ? null : (
        <ToggleRow
          label="Fail every request"
          hint="503 on everything until you turn it off"
          value={failAll}
          onToggle={actions.failAllToggled}
        />
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong">Fail next requests</Text>
          <Text variant="caption" tone="inkMuted">
            {failNext ? `${failNext} queued to fail` : 'Next request succeeds'}
          </Text>
        </View>
        <Button
          testID="fail-next-1"
          label="+1"
          size="sm"
          variant="secondary"
          onPress={() => actions.failNextQueued(1)}
        />
        <Button
          testID="fail-next-3"
          label="+3"
          size="sm"
          variant="secondary"
          onPress={() => actions.failNextQueued(3)}
        />
      </View>
    </View>
  );
};

export { LabControls };
