// The app's button. Besides the usual variants it has a `state` (pending, success, error), so a
// mutation's status maps straight onto it and the label cross-fades when the state changes.
import { ActivityIndicator, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeOut, LayoutAnimationConfig } from 'react-native-reanimated';

import { duration } from '@/theme/motion';
import { opacity, radius, size as sizes, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';
import { Text } from './text';

// #region Types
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
// #endregion Types

// #region Helpers
const labelFor = (state: ButtonState, { label, pendingLabel, successLabel }: Props) => {
  if (state === 'pending') return pendingLabel ?? label;
  if (state === 'success') return successLabel ?? label;
  return label;
};

// Pending shows a spinner instead of an icon; success and error replace the button's own icon.
const iconFor = (state: ButtonState, icon?: IconName): IconName | undefined => {
  if (state === 'pending') return undefined;
  if (state === 'success') return 'check';
  if (state === 'error') return 'warning';
  return icon;
};
// #endregion Helpers

// #region Component
const Button = (props: Props) => {
  const {
    onPress,
    variant = 'primary',
    size = 'md',
    state = 'idle',
    icon,
    disabled = false,
    style,
    testID,
  } = props;
  const theme = useTheme();
  const palette = {
    primary: { bg: theme.ink, fg: theme.background },
    secondary: { bg: theme.surfaceAlt, fg: theme.ink },
    ghost: { bg: 'transparent', fg: theme.ink },
    danger: { bg: theme.dangerSoft, fg: theme.danger },
  }[variant];
  const isPending = state === 'pending';
  const isResult = state === 'success' || state === 'error';
  const bg = state === 'success' ? theme.success : state === 'error' ? theme.danger : palette.bg;
  const fg = isResult ? theme.onAccent : palette.fg;
  const isInactive = disabled || isPending;
  const isMedium = size === 'md';
  const text = labelFor(state, props);
  const leadingIcon = iconFor(state, icon);

  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityState={{ disabled: isInactive, busy: isPending }}
      disabled={isInactive}
      onPress={onPress}
      haptic
      style={[
        {
          height: isMedium ? sizes.control.buttonMd : sizes.control.buttonSm,
          paddingHorizontal: isMedium ? space.xl : space.md,
          borderRadius: radius.pill,
          backgroundColor: bg,
          opacity: disabled ? opacity.disabled : 1,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      {/* Keyed by state, so each state change cross-fades the content; no fade on first mount. */}
      <LayoutAnimationConfig skipEntering>
        <Animated.View
          key={state}
          entering={FadeIn.duration(duration.fast)}
          exiting={FadeOut.duration(duration.instant)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}
        >
          {isPending ? <ActivityIndicator color={fg} size="small" /> : null}
          {leadingIcon ? (
            <Icon
              name={leadingIcon}
              size={isMedium ? sizes.icon.lg : sizes.icon.card}
              color={fg}
            />
          ) : null}
          <Text variant={isMedium ? 'bodyStrong' : 'caption'} style={{ color: fg }}>
            {text}
          </Text>
        </Animated.View>
      </LayoutAnimationConfig>
    </PressableScale>
  );
};
// #endregion Component

export { Button };
export type { ButtonState };
