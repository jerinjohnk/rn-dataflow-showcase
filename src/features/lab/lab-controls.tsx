// The Network Lab switches: latency, offline, and failing requests on purpose. They only
// write to the `lab` slice of the store; src/api/client.ts reads it on every request.
import type { ReactNode } from 'react';
import { Switch, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Text } from '@/components/ui/text';
import { useFailAll, useFailNext, useLabActions, useLabOffline, useLatency } from '@/store/hooks';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// #region Latency presets
const LATENCY = { real: 0, light: 300, slow: 1500, verySlow: 4000 } as const;

const LATENCY_CHIPS = [
  { ms: LATENCY.real, label: 'Real' },
  { ms: LATENCY.light, label: '300 ms' },
  { ms: LATENCY.slow, label: '1.5 s' },
  { ms: LATENCY.verySlow, label: '4 s' },
];
// #endregion

// #region Rows
const SettingRow = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  children: ReactNode;
}) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
    <View style={{ flex: 1 }}>
      <Text variant="bodyStrong">{label}</Text>
      <Text variant="caption" tone="inkMuted">
        {hint}
      </Text>
    </View>
    {children}
  </View>
);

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
    <SettingRow label={label} hint={hint}>
      <Switch
        testID={testID}
        accessibilityLabel={label}
        value={value}
        onValueChange={onToggle}
        trackColor={{ true: theme.accent, false: theme.surfaceAlt }}
      />
    </SettingRow>
  );
};
// #endregion

// #region Controls
// `compact` (the scenario screen) leaves out "Fail every request" to keep that panel short.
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
          {LATENCY_CHIPS.map(({ ms, label }) => (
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
      <SettingRow
        label="Fail next requests"
        hint={failNext ? `${failNext} queued to fail` : 'Next request succeeds'}
      >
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
      </SettingRow>
    </View>
  );
};
// #endregion

export { LATENCY, LabControls };
