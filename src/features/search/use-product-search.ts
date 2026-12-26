// Search-as-you-type: the text is debounced, each term is its own cached query, and the previous
// results stay on screen (dimmed) while the next ones load.
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { MIN_SEARCH_LENGTH, searchOptions } from '@/queries/products';

const DEBOUNCE_MS = 300;

const useProductSearch = () => {
  const [text, setText] = useState('');
  // #region c1:search
  const term = useDebouncedValue(text.trim().toLowerCase(), DEBOUNCE_MS);
  const query = useQuery({ ...searchOptions(term), placeholderData: keepPreviousData });
  // #endregion c1:search
  const isTyping = text.trim().toLowerCase() !== term;

  return {
    text,
    setText,
    term,
    query,
    results: term.length >= MIN_SEARCH_LENGTH ? query.data : undefined,
    isShowingPrevious: query.isPlaceholderData || isTyping,
    phase:
      term.length < MIN_SEARCH_LENGTH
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
