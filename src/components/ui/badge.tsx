import { View } from 'react-native';

import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Text } from './text';

type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

type Props = { label: string; tone?: Tone };

const Badge = ({ label, tone = 'neutral' }: Props) => {
  const theme = useTheme();
  const colors = {
    neutral: [theme.surfaceAlt, theme.inkMuted],
    accent: [theme.accent, theme.onAccent],
    success: [theme.successSoft, theme.success],
    warning: [theme.warningSoft, theme.warning],
    danger: [theme.dangerSoft, theme.danger],
    info: [theme.infoSoft, theme.info],
  }[tone];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: colors[0],
        paddingHorizontal: space.sm,
        paddingVertical: 3,
        borderRadius: radius.pill,
      }}
    >
      <Text variant="micro" style={{ color: colors[1] }}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
};

export { Badge };
export type { Tone };
