// "Offline · showing saved data" while there's no connection, then a short "Back online"
// when it returns. There's no retry button: queries resume on their own on reconnect.
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useIsOnline } from '@/hooks/use-is-online';
import { duration, easeOut, hold } from '@/theme/motion';
import { radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const OfflineBanner = () => {
  const theme = useTheme();
  const online = useIsOnline();
  const [wasOffline, setWasOffline] = useState(!online);
  const [showBack, setShowBack] = useState(false);

  // Adjusting state while rendering (not in an effect) when the connection flips:
  // React re-renders at once, with no frame of the old banner in between.
  if (online === wasOffline) {
    setWasOffline(!online);
    setShowBack(online);
  }

  useEffect(() => {
    if (!showBack) return;
    const timer = setTimeout(() => setShowBack(false), hold.backOnline);
    return () => clearTimeout(timer);
  }, [showBack]);

  const visible = !online || showBack;
  if (!visible) return null;

  return (
    <View pointerEvents="none" style={{ alignItems: 'center' }}>
      <Animated.View
        key={online ? 'online' : 'offline'}
        entering={FadeInDown.duration(duration.base).easing(easeOut)}
        exiting={FadeOutDown.duration(duration.fast)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.sm,
          paddingHorizontal: space.lg,
          height: size.control.banner,
          borderRadius: radius.pill,
          backgroundColor: online ? theme.success : theme.ink,
        }}
      >
        <Icon
          name={online ? 'check' : 'wifiOff'}
          size={size.icon.sm}
          color={online ? theme.onAccent : theme.background}
        />
        <Text variant="caption" style={{ color: online ? theme.onAccent : theme.background }}>
          {online ? 'Back online · syncing' : 'Offline · showing saved data'}
        </Text>
      </Animated.View>
    </View>
  );
};

export { OfflineBanner };
