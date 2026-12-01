import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { searchOptions } from '@/queries/products';

const DEBOUNCE_MS = 300;

const useProductSearch = () => {
  const [text, setText] = useState('');
  const term = useDebouncedValue(text.trim().toLowerCase(), DEBOUNCE_MS);
  const query = useQuery({ ...searchOptions(term), placeholderData: keepPreviousData });
  const typing = text.trim().toLowerCase() !== term;

  return {
    text,
    setText,
    term,
    query,
    results: term.length >= 2 ? query.data : undefined,
    showingPrevious: query.isPlaceholderData || typing,
    phase:
      term.length < 2
        ? 'idle'
        : query.isPending
          ? 'loading'
          : query.isError && !query.data
            ? 'error'
            : query.data?.length === 0 && !query.isPlaceholderData
              ? 'empty'
              : 'results',
  } as const;
};

export { useProductSearch };
