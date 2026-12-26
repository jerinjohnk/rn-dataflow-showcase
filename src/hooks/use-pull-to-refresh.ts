// The spinner for pull-to-refresh. It tracks only the pull, not query.isFetching, so a background
// refetch never makes the list jump down to show a spinner nobody asked for.
import { useState } from 'react';

const usePullToRefresh = (refetch: () => Promise<unknown>) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const onRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };
  return { isRefreshing, onRefresh };
};

export { usePullToRefresh };
