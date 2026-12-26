// The Lab's scenario list: for each one, what to try, a short code sample and the file
// where that code lives in this repo. The live demos are in ./demos, keyed by the same id;
// the type below makes a missing demo a compile error.
import type { IconName } from '@/components/ui/icon';

type Scenario = {
  id: string;
  title: string;
  icon: IconName;
  summary: string;
  steps: readonly string[];
  // A trimmed copy of the real code; `source` is where to read it in full.
  code: string;
  source: string;
};

const scenarios = [
  // #region Reading: first load, stale data, errors
  {
    id: 'first-load',
    title: 'First load',
    icon: 'sparkles',
    summary: 'Skeleton in the shape of the content, then a short cross-fade.',
    steps: [
      'Pick 1.5 s latency.',
      'Tap “Reset & load”. The cache entry is wiped, so status goes back to pending.',
      'A skeleton shows only while there is no data at all.',
    ],
    code: `// loading → skeleton · error → error screen · ready → the product
phase: query.isPending ? 'loading' : query.isError && !product ? 'error' : 'ready',
// A failed refresh with data on screen is still "ready": that's a banner, not this screen.`,
    source: 'src/features/product/use-product-detail.ts',
  },
  {
    id: 'stale-refetch',
    title: 'Stale data & background refetch',
    icon: 'clock',
    summary: 'Show cached data at once, refresh in the background, animate only what changed.',
    steps: [
      'The pill turns from Fresh to Stale after the staleTime (5 s here).',
      'Tap “Change price on server”. Nothing happens yet: the app has no way to know.',
      'Tap “Refetch”, or leave the app and come back: the price animates to the new value.',
    ],
    code: `// Every query: staleTime: 30_000. This demo shortens it:
useQuery({ ...productOptions(id), staleTime: 5_000 });
// refetchOnMount / refetchOnWindowFocus / refetchOnReconnect only refetch
// stale data. "Window focus" on a phone is the app coming to the foreground:
focusManager.setEventListener((setFocused) => {
  const sub = AppState.addEventListener('change', (status) => setFocused(status === 'active'));
  return () => sub.remove();
});`,
    source: 'src/queries/query-client.ts',
  },
  {
    id: 'errors-retry',
    title: 'Errors, retries & 404',
    icon: 'warning',
    summary: 'Retry with backoff, then a friendly error. Never retry a 404.',
    steps: [
      'Tap “Fail next 3” then “Reset & load”.',
      'Watch failures go 1 → 2 → 3 with 1 s and 2 s waits, then the error screen.',
      '“Open a missing product” asks for id 9999: the 404 shows at once, with no retries.',
    ],
    code: `// productOptions, in src/queries/products.ts
retry: (count, error) => !isNotFound(error) && count < 2,
// every query, in src/queries/query-client.ts
retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),`,
    source: 'src/queries/products.ts',
  },
  {
    id: 'refetch-error',
    title: 'Refetch fails, data stays',
    icon: 'shield',
    summary:
      'A failed background refresh keeps the data, says how old it is, and tries again on its own.',
    steps: [
      'Tap “Fail next 3”, then “Refetch”.',
      'The product stays on screen. The banner says when the data is from and when the app tries again.',
      'Wait: about 15 s later it retries by itself and the banner goes. Or tap “Retry now”.',
      'Keep it failing (Lab → “Fail every request”) and each wait doubles, up to 5 min.',
    ],
    code: `// Every query, set once on the QueryClient:
refetchInterval: autoRetryInterval, // 15 s, 30 s, 1 min… 5 min, jittered
// It only runs while a screen shows the query and the app is open.
// Offline queries pause instead, and resume on reconnect.
// A 404, another 4xx or a response in the wrong shape is not retried:
const canRecover = (error) => {
  if (error instanceof ZodError) return false;
  if (!(error instanceof HttpError)) return true;
  return error.status >= 500 || error.status === 408 || error.status === 429;
};`,
    source: 'src/queries/auto-retry.ts',
  },
  // #endregion

  // #region Writing: offline queue, optimistic update
  {
    id: 'offline',
    title: 'Offline & queued writes',
    icon: 'wifiOff',
    summary: 'Queries pause instead of failing; safe writes queue and replay in order.',
    steps: [
      'Turn Offline on. The banner appears and refetches show “paused”.',
      'Post a review: it shows at once with a “Queued” badge.',
      'Kill the app, reopen, turn Offline off: the queued review is sent.',
    ],
    code: `const reviewMutation = mutationOptions({
  networkMode: 'online',          // pause while offline
  meta: { persist: true },        // survive a restart
});
useMutation({ ...reviewMutation, scope: { id: \`review-\${productId}\` } }); // replay in order
client.setMutationDefaults(mutationKeys.review, reviewMutation); // resume after a restart`,
    source: 'src/queries/products.ts',
  },
  {
    id: 'optimistic',
    title: 'Optimistic update & rollback',
    icon: 'bolt',
    summary: 'Patch one cache entry right away; take out only this change if the server says no.',
    steps: [
      'Post a review: it is at the top instantly, marked “Sending…”.',
      'Tap “Fail next 1”, post again: it shows, then fades out and the list closes the gap.',
      'Post two quickly with 1.5 s latency and fail one: the other stays. A snapshot restore would get this wrong.',
    ],
    code: `onMutate: async ({ productId, review }, { client }) => {
  const key = productOptions(productId).queryKey;
  await client.cancelQueries({ queryKey: key });
  client.setQueryData(key, (product) => withReview(product, review));
},
// not "restore the snapshot": another write may have landed since
onError: (_error, { productId, review }, _result, { client }) => {
  client.setQueryData(productOptions(productId).queryKey, (product) =>
    withoutReview(product, review));
},
// and the list merges useMutationState, so a refetch can't hide a pending one`,
    source: 'src/queries/products.ts',
  },
  // #endregion

  // #region Timing: polling, dependent, prefetch, late results, search
  {
    id: 'polling',
    title: 'Polling a live value',
    icon: 'refresh',
    summary: 'refetchInterval while the screen is focused; stop when it isn’t.',
    steps: [
      'Press Play. Every 3 s the server price moves and the app polls.',
      'Only the price and stock animate. With render flashes on, this card flashes on each tick and nothing else on screen does.',
      'Push another screen: polling stops because the screen is not focused.',
    ],
    code: `const live = playing && isFocused;
useQuery({
  ...productOptions(id),
  refetchInterval: live ? 3_000 : false,
});`,
    source: 'src/features/scenarios/demos/fetching.tsx',
  },
  {
    id: 'dependent',
    title: 'Dependent & parallel queries',
    icon: 'chevronRight',
    summary: 'Wait for one result before the next; fetch independent things together.',
    steps: [
      'The product loads first; its category enables the “related” query.',
      'Four products below load in parallel with useQueries.',
      'Use 1.5 s latency to see the waterfall vs. the parallel batch.',
    ],
    code: `const related = useInfiniteQuery({
  ...productListOptions(product?.category ?? 'none'),
  enabled: Boolean(product?.category),
});
useQueries({ queries: ids.map((id) => productOptions(id)) });
// The cart adds combine to turn the results into one value.`,
    source: 'src/features/scenarios/demos/fetching.tsx',
  },
  {
    id: 'prefetch',
    title: 'Prefetch & placeholder data',
    icon: 'play',
    summary: 'Start the request before the user lands; paint from the list meanwhile.',
    steps: [
      'Set 1.5 s latency.',
      '“Cold open” clears the product and opens it: placeholder from the list, then details.',
      '“Prefetch, then open” waits for the data first: the page opens complete.',
      'In the shop, cards prefetch on press-in, a few hundred ms before the press ends.',
    ],
    code: `// the product row
onPressIn={() => queryClient.prefetchQuery(productOptions(product.id))}
// the product screen
placeholderData: () => placeholderProduct(queryClient, id),`,
    source: 'src/components/product/product-row.tsx',
  },
  {
    id: 'late-result',
    title: 'Result lands after you moved on',
    icon: 'bag',
    summary: 'A slow checkout finishes while you browse: a notice, not a surprise navigation.',
    steps: [
      'Tap “Set up” (4 s latency, two items in the cart).',
      'Open checkout, tap Pay, then swipe the sheet down right away.',
      'When the order lands, a notice offers “View”. Stay on checkout and it navigates.',
    ],
    code: `onSuccess: (order, { lines, originKey }, _result, { client }) => {
  // …save the order, update the cart…
  if (isScreenFocused(originKey)) {
    router.replace(href);
    return;
  }
  notices.actions.posted({
    title: \`Order #\${order.id} placed\`,
    action: { label: 'View', href },
  });
},`,
    source: 'src/queries/products.ts',
  },
  {
    id: 'search-cancel',
    title: 'Search: debounce, cancel, keep previous',
    icon: 'search',
    summary: 'Old results stay (dimmed) while new ones load; stale requests are cancelled.',
    steps: [
      'Set 1.5 s latency and open the Search tab.',
      'Type “pho”, then quickly “phone”. The first request shows as cancelled below.',
      'Previous results stay on screen, dimmed, until the new ones arrive.',
    ],
    code: `const term = useDebouncedValue(text.trim().toLowerCase(), 300);
useQuery({
  ...searchOptions(term),        // queryFn passes the AbortSignal to fetch
  placeholderData: keepPreviousData,
});`,
    source: 'src/features/search/use-product-search.ts',
  },
  // #endregion

  // #region The cache: saved to disk, structural sharing
  {
    id: 'persist',
    title: 'Cold start with saved cache',
    icon: 'cloud',
    summary: 'Selected queries are saved to MMKV and painted before the network answers.',
    steps: [
      'Browse a few products, then turn Offline on.',
      'Kill the app and open it again: the shop and those products render from disk.',
      'Only queries with meta.persist are written. Search results are not.',
    ],
    code: `shouldDehydrateQuery: (query) =>
  query.state.status === 'success' && Boolean(query.meta?.persist),
// gcTime: PERSIST_MAX_AGE (a day) on each persisted query,
// and through hydrateOptions for the ones restored from disk`,
    source: 'src/queries/query-client.ts',
  },
  {
    id: 'render-flash',
    title: 'Only what changed re-renders',
    icon: 'sparkles',
    summary: 'Structural sharing + React Compiler: one changed product, one flashing card.',
    steps: [
      'Turn on render flashes.',
      'Tap “Change one price” then “Refetch shop”, and open the Shop tab.',
      'Only the changed card flashes. There is no memo, useMemo or useCallback anywhere in this app.',
    ],
    code: `// Structural sharing keeps every unchanged product object, and select
// runs on top of it. FlashList skips a cell whose item is the same object
// (and React Compiler keeps renderItem stable), so only the changed card renders.
useInfiniteQuery({ ...productListOptions(category), select: flatten });`,
    source: 'src/features/shop/use-product-feed.ts',
  },
  // #endregion
] as const satisfies readonly Scenario[];

type ScenarioId = (typeof scenarios)[number]['id'];

const scenarioById = (id: string): Scenario | undefined => scenarios.find((s) => s.id === id);

export { scenarioById, scenarios };
export type { Scenario, ScenarioId };
