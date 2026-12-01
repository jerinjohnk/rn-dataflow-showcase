import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Keyboard, TextInput, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Stars } from '@/components/ui/stars';
import { Text } from '@/components/ui/text';
import { reviewMutation } from '@/queries/products';
import { radius, space, type as typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const MIN_LENGTH = 3;

const ReviewComposer = ({ productId }: { productId: number }) => {
  const theme = useTheme();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const { mutate } = useMutation({ ...reviewMutation, scope: { id: `review-${productId}` } });

  const submit = () => {
    Keyboard.dismiss();
    mutate({
      productId,
      review: {
        rating,
        comment: comment.trim(),
        date: new Date().toISOString(),
        reviewerName: 'You',
      },
    });
    setComment('');
  };

  return (
    <View
      style={{
        backgroundColor: theme.surface,
        borderRadius: radius.lg,
        padding: space.lg,
        gap: space.md,
      }}
    >
      <Text variant="heading">Write a review</Text>
      <Stars value={rating} size={24} onChange={setRating} />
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
            minHeight: 72,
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
        disabled={comment.trim().length < MIN_LENGTH}
        onPress={submit}
      />
      <Text variant="caption" tone="inkFaint">
        Shows up at once (optimistic). Offline, it waits in a queue and survives an app restart.
      </Text>
    </View>
  );
};

export { ReviewComposer };
