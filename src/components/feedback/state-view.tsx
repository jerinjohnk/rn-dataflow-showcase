import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Button } from '@/components/ui/button';
import { Icon, type IconName } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { duration } from '@/theme/motion';
import { space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = {
  icon: IconName;
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionPending?: boolean;
  tone?: 'neutral' | 'danger';
};

const StateView = ({
  icon,
  title,
  body,
  actionLabel,
  onAction,
  actionPending,
  tone = 'neutral',
}: Props) => {
  const theme = useTheme();
  return (
    <Animated.View
      entering={FadeIn.duration(duration.base)}
      style={{ alignItems: 'center', justifyContent: 'center', padding: space.xxxl, gap: space.md }}
    >
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: tone === 'danger' ? theme.dangerSoft : theme.surfaceAlt,
          marginBottom: space.sm,
        }}
      >
        <Icon name={icon} size={26} color={tone === 'danger' ? theme.danger : theme.inkMuted} />
      </View>
      <Text variant="title" style={{ textAlign: 'center' }}>
        {title}
      </Text>
      {body ? (
        <Text tone="inkMuted" style={{ textAlign: 'center', maxWidth: 300 }}>
          {body}
        </Text>
      ) : null}
      {actionLabel ? (
        <Button
          label={actionLabel}
          icon="refresh"
          onPress={onAction}
          state={actionPending ? 'pending' : 'idle'}
          pendingLabel="Trying again…"
          style={{ marginTop: space.md }}
        />
      ) : null}
    </Animated.View>
  );
};

export { StateView };
