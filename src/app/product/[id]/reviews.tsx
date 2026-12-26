// All reviews for a product, plus the composer. It reads the same cache entry as the product page
// through `select`, so opening it while the product is fresh makes no request.
import { useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { QueryErrorView } from '@/components/feedback/query-error-view';
import { ReviewItem } from '@/components/product/review-item';
import { Screen } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { ReviewComposer } from '@/features/product/review-composer';
import { useReviewList } from '@/features/product/use-review-list';
import { reviewKey } from '@/queries/products';
import { radius, size, space } from '@/theme/tokens';

// Clears the navigation header, which KeyboardAvoidingView doesn't know about.
const KEYBOARD_OFFSET = 100;

const ReviewsScreen = () => {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { query, items } = useReviewList(id);

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={KEYBOARD_OFFSET}
      >
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ padding: space.xl, gap: space.md, paddingBottom: space.xxxl }}
          keyboardShouldPersistTaps="handled"
        >
          <ReviewComposer productId={id} />
          <Text variant="caption" tone="inkMuted" style={{ marginTop: space.sm }}>
            Same cache entry as the product page, read with `select`. While it’s fresh, opening this
            page makes no request.
          </Text>
          {query.data ? (
            items.map(({ review, pendingLabel }) => (
              <ReviewItem key={reviewKey(review)} review={review} pendingLabel={pendingLabel} />
            ))
          ) : query.error ? (
            <QueryErrorView
              error={query.error}
              onRetry={() => query.refetch()}
              retrying={query.isFetching}
            />
          ) : (
            <View style={{ gap: space.md }}>
              <Skeleton height={size.skeleton.review} rounded={radius.md} />
              <Skeleton height={size.skeleton.review} rounded={radius.md} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

export default ReviewsScreen;
