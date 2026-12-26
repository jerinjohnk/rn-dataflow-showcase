// A small pill label. Each tone pairs a soft background with a strong text colour from the theme.
import { View } from 'react-native';

import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Text } from './text';

type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

type Props = { label: string; tone?: Tone };

const Badge = ({ label, tone = 'neutral' }: Props) => {
  const theme = useTheme();
  const colors = {
    neutral: { background: theme.surfaceAlt, text: theme.inkMuted },
    accent: { background: theme.accent, text: theme.onAccent },
    success: { background: theme.successSoft, text: theme.success },
    warning: { background: theme.warningSoft, text: theme.warning },
    danger: { background: theme.dangerSoft, text: theme.danger },
    info: { background: theme.infoSoft, text: theme.info },
  }[tone];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: colors.background,
        paddingHorizontal: space.sm,
        paddingVertical: size.inset,
        borderRadius: radius.pill,
      }}
    >
      <Text variant="micro" style={{ color: colors.text }}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
};

export { Badge };
export type { Tone };
