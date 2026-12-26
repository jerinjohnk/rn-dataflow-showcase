// The end of an infinite list: a spinner while the next page loads, a retry if it failed,
// and a note once there is nothing left. Only the next page failed, so the list above stays.
import { ActivityIndicator, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { space } from '@/theme/tokens';

type Props = {
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  hasNextPage: boolean;
  onRetry: () => void;
};

const FeedFooter = ({ isFetchingNextPage, isFetchNextPageError, hasNextPage, onRetry }: Props) => (
  <View style={{ paddingVertical: space.xxl, alignItems: 'center', gap: space.md }}>
    {isFetchingNextPage ? <ActivityIndicator /> : null}
    {isFetchNextPageError && !isFetchingNextPage ? (
      <>
        <Text tone="inkMuted">Couldn’t load more products.</Text>
        <Button label="Retry" size="sm" variant="secondary" icon="refresh" onPress={onRetry} />
      </>
    ) : null}
    {!hasNextPage && !isFetchingNextPage ? (
      <Text variant="caption" tone="inkFaint">
        You’ve seen everything · pull down to refresh
      </Text>
    ) : null}
  </View>
);

export { FeedFooter };
