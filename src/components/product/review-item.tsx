import { View } from 'react-native';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

import type { Review } from '@/api/schemas';
import { Badge } from '@/components/ui/badge';
import { Stars } from '@/components/ui/stars';
import { Text } from '@/components/ui/text';
import { duration } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = { review: Review; pendingLabel?: string };

const ReviewItem = ({ review, pendingLabel }: Props) => {
  const theme = useTheme();
  return (
    // Layout animations own opacity on the outer view; the inner one fades pending -> sent.
    <Animated.View
      entering={FadeInDown.duration(duration.base)}
      exiting={FadeOut.duration(duration.fast)}
      layout={LinearTransition.duration(duration.base)}
    >
      <Animated.View
        style={{
          padding: space.lg,
          borderRadius: radius.md,
          backgroundColor: theme.surface,
          gap: space.sm,
          opacity: pendingLabel ? 0.7 : 1,
          transitionProperty: 'opacity',
          transitionDuration: duration.base,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: space.sm,
          }}
        >
          <Text variant="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>
            {review.reviewerName}
          </Text>
          <Stars value={review.rating} size={12} />
        </View>
        <Text tone="inkMuted">{review.comment}</Text>
        {pendingLabel ? <Badge label={pendingLabel} tone="info" /> : null}
      </Animated.View>
    </Animated.View>
  );
};

export { ReviewItem };
