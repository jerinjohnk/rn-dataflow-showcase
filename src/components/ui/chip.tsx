// A pill you tap to pick something (a category, a search suggestion). Selected inverts the colours.
import { radius, size, space } from '@/theme/tokens';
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
        height: size.control.chip,
        justifyContent: 'center',
        borderRadius: radius.pill,
        backgroundColor: selected ? theme.ink : theme.surface,
        borderWidth: size.hairline,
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
