import { useMutationState, useQuery } from '@tanstack/react-query';

import type { Product, Review } from '@/api/schemas';
import { useIsOnline } from '@/hooks/use-is-online';
import { mutationKeys, productOptions, sameReview, type ReviewVariables } from '@/queries/products';

type ReviewListItem = { review: Review; pendingLabel?: string };

const selectReviews = (product: Product) => product.reviews;

const usePendingReviews = (productId: number) => {
  const online = useIsOnline();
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
    pendingLabel: paused && !online ? 'Queued · sends when online' : 'Sending…',
  }));
};

const useReviewList = (productId: number, limit = Number.POSITIVE_INFINITY) => {
  const query = useQuery({ ...productOptions(productId), select: selectReviews });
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

  return { query, items: all.slice(0, limit), total: all.length };
};

export { useReviewList };
export type { ReviewListItem };
