import { FlashList } from '@shopify/flash-list';
import { Stack } from 'expo-router';
import { useRef } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import type { SearchBarCommands } from 'react-native-screens';

import { ProgressBar } from '@/components/feedback/progress-bar';
import { QueryErrorView } from '@/components/feedback/query-error-view';
import { StateView } from '@/components/feedback/state-view';
import { ProductRow } from '@/components/product/product-row';
import { Chip } from '@/components/ui/chip';
import { Screen } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { useProductSearch } from '@/features/search/use-product-search';
import { duration } from '@/theme/motion';
import { radius, space } from '@/theme/tokens';

const SUGGESTIONS = ['phone', 'laptop', 'ball', 'lamp', 'chair', 'pan'];
const ROW_PLACEHOLDERS = [0, 1, 2, 3];
const SCOPE = 'search';

const SearchScreen = () => {
  const { text, setText, term, query, results, showingPrevious, phase } = useProductSearch();
  const searchBar = useRef<SearchBarCommands>(null);
  const suggest = (word: string) => {
    searchBar.current?.setText(word);
    setText(word);
  };

  const header = (
    <View>
      <ProgressBar active={query.isFetching} />
      {phase === 'idle' ? (
        <Animated.View
          entering={FadeIn.duration(duration.base)}
          style={{ paddingVertical: space.lg, gap: space.md }}
        >
          <Text tone="inkMuted">
            {text.trim().length === 1
              ? 'Keep typing…'
              : 'Type two letters or more. Typing is debounced, and a newer search cancels the request still in flight.'}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {SUGGESTIONS.map((word) => (
              <Chip
                key={word}
                label={word}
                testID={`suggestion-${word}`}
                onPress={() => suggest(word)}
              />
            ))}
          </View>
        </Animated.View>
      ) : null}
      {phase === 'loading' ? (
        <View style={{ paddingVertical: space.lg, gap: space.md }}>
          {ROW_PLACEHOLDERS.map((key) => (
            <Skeleton key={key} height={92} rounded={radius.lg} />
          ))}
        </View>
      ) : null}
      {phase === 'error' ? (
        <QueryErrorView
          error={query.error}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      ) : null}
      {phase === 'empty' ? (
        <StateView
          icon="search"
          title={`Nothing for “${term}”`}
          body="Try a shorter word, or one of the suggestions."
        />
      ) : null}
      {phase === 'results' && results ? (
        <Text variant="caption" tone="inkMuted" style={{ paddingVertical: space.md }}>
          {showingPrevious ? 'Updating results…' : `${results.length} results for “${term}”`}
        </Text>
      ) : null}
    </View>
  );

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerSearchBarOptions: {
            ref: searchBar,
            placeholder: 'Search products',
            autoCapitalize: 'none',
            onChangeText: (event) => setText(event.nativeEvent.text),
          },
        }}
      />
      <FlashList
        testID="search-results"
        data={phase === 'results' ? results : undefined}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <View style={{ height: space.sm }} />}
        renderItem={({ item }) => (
          <View style={{ opacity: showingPrevious ? 0.5 : 1 }}>
            <ProductRow product={item} scope={SCOPE} />
          </View>
        )}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: space.xxxl }}
      />
    </Screen>
  );
};

export default SearchScreen;
