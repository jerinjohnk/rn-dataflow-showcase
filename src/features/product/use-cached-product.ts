// One product for a row in the cart or saved list. It shows the list's cached summary at once
// (placeholder data) and fills in from the full product query. Tabs stay mounted, so a row
// on a hidden tab stops listening: no refetches or automatic retries while nobody sees it.
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import { placeholderProduct, productOptions } from '@/queries/products';

const useCachedProduct = (id: number) => {
  const queryClient = useQueryClient();
  const isFocused = useIsFocused();
  return useQuery({
    ...productOptions(id),
    subscribed: isFocused,
    placeholderData: () => placeholderProduct(queryClient, id),
  });
};

export { useCachedProduct };
