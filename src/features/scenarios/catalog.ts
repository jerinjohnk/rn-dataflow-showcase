import type { IconName } from '@/components/ui/icon';

type Scenario = {
  id: string;
  title: string;
  icon: IconName;
  summary: string;
  steps: string[];
  code: string;
};

const scenarios: Scenario[] = [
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
    code: `if (query.isPending) return <Skeleton />;
if (query.isError && !query.data) return <ErrorView />;
return <Content data={query.data} />;`,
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
    code: `useQuery({ ...productOptions(id), staleTime: 5_000 });
// refetchOnMount / refetchOnWindowFocus / refetchOnReconnect
// only refetch when the data is stale`,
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
    code: `retry: (count, error) => !isNotFound(error) && count < 2,
retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),`,
  },
  {
    id: 'refetch-error',
    title: 'Refetch fails, data stays',
    icon: 'shield',
    summary: 'A failed background refresh keeps the data and shows a small banner.',
    steps: [
      'Tap “Fail next 3”, then “Refetch”.',
      'The product stays on screen; a banner says when the data is from.',
      'Retry from the banner once the server is happy again.',
    ],
    code: `const showBanner = query.isRefetchError && !query.isFetching;
// full-screen error only when isError && !data`,
  },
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
useMutation({ ...reviewMutation, scope: { id: \`review-\${id}\` } }); // replay in order
queryClient.setMutationDefaults(mutationKeys.review, reviewMutation);`,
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
    code: `onMutate: async ({ review }, { client }) => {
  await client.cancelQueries({ queryKey });
  client.setQueryData(queryKey, (p) => withReview(p, review));
},
// not "restore the snapshot": another write may have landed since
onError: (e, { review }, _ctx, { client }) =>
  client.setQueryData(queryKey, (p) => withoutReview(p, review)),
// and the list merges useMutationState, so a refetch can't hide a pending one`,
  },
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
    code: `useQuery({
  ...productOptions(id),
  refetchInterval: playing && isFocused ? 3_000 : false,
});`,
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
useQueries({ queries: ids.map((id) => productOptions(id)), combine });`,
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
    code: `onPressIn={() => queryClient.prefetchQuery(productOptions(id))}
placeholderData: () => placeholderProduct(queryClient, id),`,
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
    code: `onSuccess: (order, { originKey }) => {
  if (isScreenFocused(originKey)) router.replace(orderHref);
  else notices.posted({ title: 'Order placed', action: { label: 'View', href } });
}`,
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
    code: `const term = useDebouncedValue(text, 300);
useQuery({
  ...searchOptions(term),        // queryFn passes the AbortSignal to fetch
  placeholderData: keepPreviousData,
});`,
  },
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
    code: `shouldDehydrateQuery: (q) => q.state.status === 'success' && q.meta?.persist,
gcTime: DAY,  // per persisted query, and via hydrateOptions for restored ones`,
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
useInfiniteQuery({ ...productListOptions(), select: flatten });`,
  },
];

const scenarioById = (id: string) => scenarios.find((s) => s.id === id);

export { scenarioById, scenarios };
export type { Scenario };
