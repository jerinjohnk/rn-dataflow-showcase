// Chapter 3's readout: per variant, how many times each row function ran and how many times its
// card rendered. It reads the module counters after the rows commit, so showing a number never
// re-renders the rows it describes.
import { View } from 'react-native';

import { Text } from '@/components/ui/text';
import { space } from '@/theme/tokens';

import {
  formatCounts,
  useCountsAfterCommit,
  VARIANT_INFO,
  VARIANTS,
  type Variant,
} from './render-counts';
import { PRODUCT_IDS } from './rows';

const CountsLine = ({ variant, version }: { variant: Variant; version: string }) => {
  const rows = useCountsAfterCommit(variant, PRODUCT_IDS, version);
  const summary = `Row function ${formatCounts(rows, 'row')}  ·  Card ${formatCounts(rows, 'card')}`;
  return (
    <View
      testID={`c3-counts-${variant}`}
      accessible
      accessibilityLabel={`${VARIANT_INFO[variant].label}: ${summary}`}
      style={{ gap: space.xxs }}
    >
      <Text variant="bodyStrong">{VARIANT_INFO[variant].label}</Text>
      <Text variant="mono" tone="inkMuted">
        {`row fn  ${formatCounts(rows, 'row')}\ncard    ${formatCounts(rows, 'card')}`}
      </Text>
    </View>
  );
};

const CountsPanel = ({ version }: { version: string }) => (
  <View style={{ gap: space.md }}>
    {VARIANTS.map((variant) => (
      <CountsLine key={variant} variant={variant} version={version} />
    ))}
  </View>
);

export { CountsPanel };
