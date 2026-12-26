// A product's reviews with the ones still sending (or queued offline) merged in. The pending
// ones come from the mutation cache, not from local state, so they survive leaving the page.
import { useMutationState, useQuery } from '@tanstack/react-query';

import type { Product, Review } from '@/api/schemas';
import { useIsOnline } from '@/hooks/use-is-online';
import { mutationKeys, productOptions, sameReview, type ReviewVariables } from '@/queries/products';

type ReviewListItem = { review: Review; pendingLabel?: string };

const selectReviews = (product: Product) => product.reviews;

const usePendingReviews = (productId: number) => {
  const isOnline = useIsOnline();
  const pending = useMutationState({
    filters: {
      mutationKey: mutationKeys.review,
      status: 'pending',
      predicate: (mutation) =>
        (mutation.state.variables as ReviewVariables | undefined)?.productId === productId,
    },
    select: (mutation) => ({
      review: (mutation.state.variables as ReviewVariables).review,
      paused: mutation.state.isPaused,
    }),
  });
  return pending.map(({ review, paused }) => ({
    review,
    pendingLabel: paused && !isOnline ? 'Queued · sends when online' : 'Sending…',
  }));
};

const useReviewList = (productId: number, limit = Number.POSITIVE_INFINITY) => {
  // #region c1:reviews-select
  const query = useQuery({ ...productOptions(productId), select: selectReviews });
  // #endregion c1:reviews-select
  // #region c1:pending-merge
  const pending = usePendingReviews(productId);
  const fromServer = query.data ?? [];

  const notYetInCache = pending.filter((p) => !fromServer.some((r) => sameReview(r, p.review)));
  const all: ReviewListItem[] = [
    ...notYetInCache,
    ...fromServer.map((review) => ({
      review,
      pendingLabel: pending.find((p) => sameReview(p.review, review))?.pendingLabel,
    })),
  ];
  // #endregion c1:pending-merge

  return { query, items: all.slice(0, limit), total: all.length };
};

export { useReviewList };
export type { ReviewListItem };
