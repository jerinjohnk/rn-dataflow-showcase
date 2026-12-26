// One review. A pending review (sending, or queued offline) is dimmed and labelled, then fades
// to full opacity in place when the server confirms it.
import { View } from 'react-native';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

import type { Review } from '@/api/schemas';
import { Badge } from '@/components/ui/badge';
import { Stars } from '@/components/ui/stars';
import { Text } from '@/components/ui/text';
import { duration } from '@/theme/motion';
import { opacity, radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = { review: Review; pendingLabel?: string };

const ReviewItem = ({ review, pendingLabel }: Props) => {
  const theme = useTheme();
  return (
    // Layout animations own opacity on the outer view; the inner one fades pending -> sent.
    // #region c1:review-item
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
          opacity: pendingLabel ? opacity.pending : 1,
          transitionProperty: 'opacity',
          transitionDuration: duration.base,
        }}
      >
        {/* #endregion c1:review-item */}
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
          <Stars value={review.rating} size={size.icon.xs} />
        </View>
        <Text tone="inkMuted">{review.comment}</Text>
        {pendingLabel ? <Badge label={pendingLabel} tone="info" /> : null}
      </Animated.View>
    </Animated.View>
  );
};

export { ReviewItem };
