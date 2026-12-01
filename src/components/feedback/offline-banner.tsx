import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useIsOnline } from '@/hooks/use-is-online';
import { duration, easeOut } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const BACK_ONLINE_MS = 2200;

const OfflineBanner = () => {
  const theme = useTheme();
  const online = useIsOnline();
  const [wasOffline, setWasOffline] = useState(!online);
  const [showBack, setShowBack] = useState(false);

  if (online === wasOffline) {
    setWasOffline(!online);
    setShowBack(online);
  }

  useEffect(() => {
    if (!showBack) return;
    const timer = setTimeout(() => setShowBack(false), BACK_ONLINE_MS);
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
          height: 34,
          borderRadius: radius.pill,
          backgroundColor: online ? theme.success : theme.ink,
        }}
      >
        <Icon
          name={online ? 'check' : 'wifiOff'}
          size={14}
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
