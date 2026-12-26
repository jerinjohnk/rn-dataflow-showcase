// A − / count / + control. At 1 the minus becomes a trash icon, because the next tap removes the
// line. It only reports the next value; the caller decides what to store.
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp, LayoutAnimationConfig } from 'react-native-reanimated';

import { duration } from '@/theme/motion';
import { type as typeScale, opacity, radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Icon, type IconName } from './icon';

const MAX_QUANTITY = 99;

// #region Step button
type StepButtonProps = {
  icon: IconName;
  label: string;
  isDisabled?: boolean;
  onPress: () => void;
};

const StepButton = ({ icon, label, isDisabled = false, onPress }: StepButtonProps) => {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={isDisabled}
      onPress={onPress}
      hitSlop={size.hitSlop.md}
      style={{
        width: size.control.stepper,
        height: size.control.stepper,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.surface,
        opacity: isDisabled ? opacity.dimmed : 1,
      }}
    >
      <Icon name={icon} size={size.icon.sm} />
    </Pressable>
  );
};
// #endregion Step button

// #region Stepper
type Props = {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  testID?: string;
};

const QuantityStepper = ({ value, onChange, max = MAX_QUANTITY, testID }: Props) => {
  const theme = useTheme();
  const step = (delta: number) => onChange(Math.min(max, Math.max(0, value + delta)));
  return (
    <View
      testID={testID}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.surfaceAlt,
        borderRadius: radius.pill,
        padding: size.inset,
      }}
    >
      <StepButton
        icon={value === 1 ? 'trash' : 'minus'}
        label="Decrease quantity"
        onPress={() => step(-1)}
      />
      {/* The number rolls: the old one slides up and out as the new one slides in. */}
      <LayoutAnimationConfig skipEntering>
        <View
          style={{
            minWidth: size.column.stepperValue,
            alignItems: 'center',
            overflow: 'hidden',
            marginHorizontal: space.xs,
          }}
        >
          <Animated.Text
            key={value}
            entering={FadeInDown.duration(duration.fast)}
            exiting={FadeOutUp.duration(duration.instant)}
            style={[typeScale.bodyStrong, { color: theme.ink, fontVariant: ['tabular-nums'] }]}
          >
            {value}
          </Animated.Text>
        </View>
      </LayoutAnimationConfig>
      <StepButton
        icon="plus"
        label="Increase quantity"
        isDisabled={value >= max}
        onPress={() => step(1)}
      />
    </View>
  );
};
// #endregion Stepper

export { QuantityStepper };
