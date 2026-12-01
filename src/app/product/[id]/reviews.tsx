import { useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { QueryErrorView } from '@/components/feedback/query-error-view';
import { ReviewItem } from '@/components/product/review-item';
import { Screen } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { ReviewComposer } from '@/features/product/review-composer';
import { useReviewList } from '@/features/product/use-review-list';
import { radius, space } from '@/theme/tokens';

const ReviewsScreen = () => {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const { query, items } = useReviewList(id);

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={100}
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
              <ReviewItem
                key={`${review.reviewerName}-${review.date}`}
                review={review}
                pendingLabel={pendingLabel}
              />
            ))
          ) : query.error ? (
            <QueryErrorView
              error={query.error}
              onRetry={() => query.refetch()}
              retrying={query.isFetching}
            />
          ) : (
            <View style={{ gap: space.md }}>
              <Skeleton height={88} rounded={radius.md} />
              <Skeleton height={88} rounded={radius.md} />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
};

export default ReviewsScreen;
