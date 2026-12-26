// A Pressable that shrinks a little while held, on the UI thread, with optional haptics.
// Use it for anything tappable that is bigger than an icon.
import * as Haptics from 'expo-haptics';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { scale, spring } from '@/theme/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  pressedScale?: number;
  haptic?: boolean;
};

const PressableScale = ({
  style,
  pressedScale = scale.press,
  haptic = false,
  onPressIn,
  onPressOut,
  onPress,
  ...rest
}: Props) => {
  const currentScale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: currentScale.get() }] }));

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(event) => {
        currentScale.set(withSpring(pressedScale, spring.press));
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        currentScale.set(withSpring(1, spring.press));
        onPressOut?.(event);
      }}
      onPress={(event) => {
        if (haptic) Haptics.selectionAsync();
        onPress?.(event);
      }}
      style={[style, animatedStyle]}
    />
  );
};

export { PressableScale };
