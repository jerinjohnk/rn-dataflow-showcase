// Demos about writes: a review that queues offline or shows optimistically and rolls
// back, and a slow checkout that finishes after the user has left the screen.
import { router } from 'expo-router';

import { ReviewItem } from '@/components/product/review-item';
import { Button } from '@/components/ui/button';
import { LATENCY } from '@/features/lab/lab-controls';
import { ReviewComposer } from '@/features/product/review-composer';
import { useReviewList } from '@/features/product/use-review-list';
import { reviewKey } from '@/queries/products';
import { useCartActions, useLabActions } from '@/store/hooks';

import { ButtonRow, DEMO_PRODUCT } from './demo-ui';

const REVIEWS_SHOWN = 3;

// #region Reviews: offline queue and optimistic update
const ReviewsDemo = ({ productId }: { productId: number }) => {
  const { failNextQueued } = useLabActions();
  const { items } = useReviewList(productId, REVIEWS_SHOWN);
  return (
    <>
      <ReviewComposer productId={productId} />
      <ButtonRow>
        <Button
          testID="demo-fail-1"
          label="Fail next 1"
          size="sm"
          variant="danger"
          onPress={() => failNextQueued(1)}
        />
        <Button
          label="Open product"
          size="sm"
          variant="secondary"
          onPress={() =>
            router.push({ pathname: '/product/[id]/reviews', params: { id: String(productId) } })
          }
        />
      </ButtonRow>
      {items.map(({ review, pendingLabel }) => (
        <ReviewItem
          key={reviewKey(review)}
          review={review}
          pendingLabel={pendingLabel}
        />
      ))}
    </>
  );
};

const OfflineDemo = () => <ReviewsDemo productId={DEMO_PRODUCT.offlineReviews} />;
const OptimisticDemo = () => <ReviewsDemo productId={DEMO_PRODUCT.optimisticReviews} />;
// #endregion

// #region Result lands after you moved on
const LateResultDemo = () => {
  const { latencyChanged } = useLabActions();
  const { added } = useCartActions();
  return (
    <ButtonRow>
      <Button
        testID="demo-setup"
        label="Set up"
        icon="bolt"
        size="sm"
        onPress={() => {
          latencyChanged(LATENCY.verySlow);
          DEMO_PRODUCT.lateResultCart.forEach(added);
          router.push('/checkout');
        }}
      />
      <Button
        label="Back to real speed"
        size="sm"
        variant="secondary"
        onPress={() => latencyChanged(LATENCY.real)}
      />
    </ButtonRow>
  );
};
// #endregion

export { LateResultDemo, OfflineDemo, OptimisticDemo };
