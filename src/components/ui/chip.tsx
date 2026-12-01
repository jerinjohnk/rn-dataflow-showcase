import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { PressableScale } from './pressable-scale';
import { Text } from './text';

type Props = { label: string; selected?: boolean; onPress?: () => void; testID?: string };

const Chip = ({ label, selected = false, onPress, testID }: Props) => {
  const theme = useTheme();
  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        paddingHorizontal: space.lg,
        height: 36,
        justifyContent: 'center',
        borderRadius: radius.pill,
        backgroundColor: selected ? theme.ink : theme.surface,
        borderWidth: 1,
        borderColor: selected ? theme.ink : theme.line,
      }}
    >
      <Text variant="caption" style={{ color: selected ? theme.background : theme.ink }}>
        {label}
      </Text>
    </PressableScale>
  );
};

export { Chip };
