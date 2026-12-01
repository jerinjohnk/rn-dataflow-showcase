import { useQuery, useQueryClient } from '@tanstack/react-query';

import { placeholderProduct, productOptions } from '@/queries/products';

const useCachedProduct = (id: number) => {
  const queryClient = useQueryClient();
  return useQuery({
    ...productOptions(id),
    placeholderData: () => placeholderProduct(queryClient, id),
  });
};

export { useCachedProduct };
