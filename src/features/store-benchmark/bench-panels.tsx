// The controls and readouts around chapter 2's ticker list: mode, rate and how many rows
// change, the live FPS and render numbers, and the "Run all" results table.
import { View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { Text } from '@/components/ui/text';
import { opacity, size, space } from '@/theme/tokens';

import { MODE_LABELS, MODES, type BenchConfig, type Mode, type Rates } from './ticker';

// Updates per second to choose from: half, equal to and double a 60 Hz screen.
const RATES = [30, 60, 120];

const ChipGroup = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <View style={{ gap: space.sm }}>
    <Text variant="caption" tone="inkMuted">
      {label}
    </Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>{children}</View>
  </View>
);

// #region Controls
type ControlsProps = {
  mode: Mode;
  config: BenchConfig;
  disabled: boolean;
  onMode: (mode: Mode) => void;
  onConfig: (patch: Partial<BenchConfig>) => void;
};

const BenchControls = ({ mode, config, disabled, onMode, onConfig }: ControlsProps) => (
  <View
    style={{ gap: space.md, opacity: disabled ? opacity.disabled : 1 }}
    pointerEvents={disabled ? 'none' : 'auto'}
  >
    <ChipGroup label="Where the price lives">
      {MODES.map((option) => (
        <Chip
          key={option}
          testID={`bench-mode-${option}`}
          label={MODE_LABELS[option]}
          selected={option === mode}
          onPress={() => onMode(option)}
        />
      ))}
    </ChipGroup>
    <ChipGroup label="Updates per second">
      {RATES.map((rate) => (
        <Chip
          key={rate}
          label={`${rate} / s`}
          selected={rate === config.rate}
          onPress={() => onConfig({ rate })}
        />
      ))}
    </ChipGroup>
    <ChipGroup label="Rows changed per update">
      <Chip
        label="One row"
        selected={config.changes === 'one'}
        onPress={() => onConfig({ changes: 'one' })}
      />
      <Chip
        label="Every row"
        selected={config.changes === 'all'}
        onPress={() => onConfig({ changes: 'all' })}
      />
    </ChipGroup>
  </View>
);
// #endregion

// #region Readouts
const Stat = ({ label, value }: { label: string; value: string }) => (
  <View
    style={{ width: size.ticker.stat, gap: space.xxs }}
    accessible
    accessibilityLabel={`${label}: ${value}`}
  >
    <Text variant="title" style={{ fontVariant: ['tabular-nums'] }}>
      {value}
    </Text>
    <Text variant="micro" tone="inkMuted">
      {label}
    </Text>
  </View>
);

const formatReactMs = (rates: Rates) =>
  rates.reactMsPerSecond === null ? '—' : `${rates.reactMsPerSecond}`;

// #region c2:stats
const RateStats = ({ rates }: { rates: Rates | null }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
    <Stat label="JS FPS" value={rates ? `${rates.jsFps}` : '–'} />
    <Stat label="UI FPS" value={rates ? `${rates.uiFps}` : '–'} />
    <Stat label="ROW RENDERS/S" value={rates ? `${rates.rowRendersPerSecond}` : '–'} />
    <Stat label="UPDATES/S" value={rates ? `${rates.ticksPerSecond}` : '–'} />
    <Stat label="REACT MS/S" value={rates ? formatReactMs(rates) : '–'} />
  </View>
);
// #endregion c2:stats

const ResultRows = ({ results }: { results: Partial<Record<Mode, Rates>> }) => (
  <View style={{ gap: space.sm }}>
    {MODES.map((mode) => {
      const rates = results[mode];
      return (
        <View key={mode} style={{ flexDirection: 'row', alignItems: 'baseline', gap: space.sm }}>
          <Text variant="bodyStrong" style={{ width: size.thumb.lg }}>
            {MODE_LABELS[mode]}
          </Text>
          <Text variant="mono" tone={rates ? 'ink' : 'inkFaint'} style={{ flex: 1 }}>
            {rates
              ? `JS ${rates.jsFps} fps · UI ${rates.uiFps} fps · ${rates.rowRendersPerSecond} renders/s`
              : 'not run yet'}
          </Text>
        </View>
      );
    })}
  </View>
);
// #endregion

export { BenchControls, RateStats, ResultRows };
