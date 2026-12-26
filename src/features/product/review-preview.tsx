// The first few reviews on the product page, with a link to the full list. Pending reviews
// (posted offline or still sending) arrive already merged in by useReviewList.
import { router } from 'expo-router';
import { View } from 'react-native';

import { ReviewItem } from '@/components/product/review-item';
import { SectionHeader } from '@/components/ui/section-header';
import { reviewKey } from '@/queries/products';
import { space } from '@/theme/tokens';


import type { ReviewListItem } from './use-review-list';

type Props = { productId: number; items: ReviewListItem[]; total: number };

const ReviewPreview = ({ productId, items, total }: Props) => (
  <View style={{ gap: space.md, marginHorizontal: -space.xl }}>
    <SectionHeader
      title={`Reviews (${total})`}
      actionLabel="See all"
      onAction={() =>
        router.push({ pathname: '/product/[id]/reviews', params: { id: String(productId) } })
      }
    />
    <View style={{ paddingHorizontal: space.xl, gap: space.sm }}>
      {items.map(({ review, pendingLabel }) => (
        <ReviewItem key={reviewKey(review)} review={review} pendingLabel={pendingLabel} />
      ))}
    </View>
  </View>
);

export { ReviewPreview };
