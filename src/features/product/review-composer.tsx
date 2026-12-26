// Write a review. The mutation is optimistic and scoped per product, so reviews posted offline
// wait in order in a queue that survives an app restart, then send when the app is back online.
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Keyboard, TextInput } from 'react-native';

import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/panel';
import { Stars } from '@/components/ui/stars';
import { Text } from '@/components/ui/text';
import { newId } from '@/lib/new-id';
import { reviewMutation } from '@/queries/products';
import { type as typeScale, radius, size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const MIN_COMMENT_LENGTH = 3;
const DEFAULT_RATING = 5;

const ReviewComposer = ({ productId }: { productId: number }) => {
  const theme = useTheme();
  const [rating, setRating] = useState(DEFAULT_RATING);
  const [comment, setComment] = useState('');
  // #region c1:review-scope
  // One scope per product: queued reviews for the same product replay in the order written.
  const { mutate } = useMutation({ ...reviewMutation, scope: { id: `review-${productId}` } });
  // #endregion c1:review-scope

  const onSubmit = () => {
    Keyboard.dismiss();
    mutate({
      productId,
      review: {
        id: newId(),
        rating,
        comment: comment.trim(),
        date: new Date().toISOString(),
        reviewerName: 'You',
      },
    });
    setComment('');
  };

  return (
    <Panel title="Write a review">
      <Stars value={rating} size={size.icon.xl} onChange={setRating} />
      <TextInput
        testID="review-input"
        value={comment}
        onChangeText={setComment}
        placeholder="What did you think?"
        placeholderTextColor={theme.inkFaint}
        multiline
        style={[
          typeScale.body,
          {
            color: theme.ink,
            minHeight: size.minHeight.composer,
            padding: space.md,
            borderRadius: radius.md,
            backgroundColor: theme.surfaceAlt,
            textAlignVertical: 'top',
          },
        ]}
      />
      <Button
        testID="review-submit"
        label="Post review"
        icon="cloud"
        disabled={comment.trim().length < MIN_COMMENT_LENGTH}
        onPress={onSubmit}
      />
      <Text variant="caption" tone="inkFaint">
        Shows up at once (optimistic). Offline, it waits in a queue and survives an app restart.
      </Text>
    </Panel>
  );
};

export { ReviewComposer };
