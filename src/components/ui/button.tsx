import { ActivityIndicator, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from 'react-native-reanimated';

import { duration } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

type ButtonState = 'idle' | 'pending' | 'success' | 'error';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'sm';
  state?: ButtonState;
  pendingLabel?: string;
  successLabel?: string;
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const Button = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  state = 'idle',
  pendingLabel,
  successLabel,
  icon,
  disabled = false,
  style,
  testID,
}: Props) => {
  const theme = useTheme();
  const palette = {
    primary: { bg: theme.ink, fg: theme.background },
    secondary: { bg: theme.surfaceAlt, fg: theme.ink },
    ghost: { bg: 'transparent', fg: theme.ink },
    danger: { bg: theme.dangerSoft, fg: theme.danger },
  }[variant];
  const bg = state === 'success' ? theme.success : state === 'error' ? theme.danger : palette.bg;
  const fg = state === 'success' || state === 'error' ? theme.onAccent : palette.fg;
  const inactive = disabled || state === 'pending';
  const text =
    state === 'pending'
      ? (pendingLabel ?? label)
      : state === 'success'
        ? (successLabel ?? label)
        : label;
  const leading =
    state === 'pending'
      ? null
      : state === 'success'
        ? 'check'
        : state === 'error'
          ? 'warning'
          : icon;

  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: state === 'pending' }}
      disabled={inactive}
      onPress={onPress}
      haptic
      style={[
        {
          height: size === 'md' ? 52 : 38,
          paddingHorizontal: size === 'md' ? space.xl : space.md,
          borderRadius: radius.pill,
          backgroundColor: bg,
          opacity: disabled ? 0.45 : 1,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <LayoutAnimationConfig skipEntering>
        <Animated.View
          key={state}
          entering={FadeIn.duration(duration.fast)}
          exiting={FadeOut.duration(duration.instant)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}
        >
          {state === 'pending' ? <ActivityIndicator color={fg} size="small" /> : null}
          {leading ? <Icon name={leading} size={size === 'md' ? 18 : 15} color={fg} /> : null}
          <Text variant={size === 'md' ? 'bodyStrong' : 'caption'} style={{ color: fg }}>
            {text}
          </Text>
        </Animated.View>
      </LayoutAnimationConfig>
    </PressableScale>
  );
};

export { Button };
export type { ButtonState };
