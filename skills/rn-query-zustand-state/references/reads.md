# Reads: screens that show API data

## One phase per screen

```ts
const useItemDetail = (id: number) => {
  const queryClient = useQueryClient();
  const isFocused = useIsFocused();
  const query = useQuery({
    ...itemOptions(id),
    placeholderData: () => placeholderFromLists(queryClient, id), // see Navigation
    subscribed: isFocused,
  });
  const item = query.data;
  return {
    query,
    item,
    phase: query.isPending ? 'loading' : query.isError && !item ? 'error' : 'ready',
  } as const;
};
```

The screen renders `phase`. Banners and pills read `query` (`isFetching`,
`isRefetchError`, `fetchStatus`, `dataUpdatedAt`, `isPlaceholderData`).

- Skeleton only for `'loading'`, in the shape of the real content so nothing jumps;
  cross-fade the content in (`entering={FadeIn}`). Skip entering animations for small
  values on first mount (`LayoutAnimationConfig skipEntering`) so they animate only on change.
- A freshness pill derives everything from the query: *Fresh · 12s ago*, *Stale · 45s ago*,
  *Refreshing…*, *Offline · saved 3m ago*, *Refresh failed*. No extra state.
- Put the state in words (`accessibilityLabel`), not colour alone; honour Reduce Motion.
- `throwOnError: true` only when the whole screen can't work without the data, never for
  one card.

## Automatic retry for a failing server

Quick retries (`retry: 2`) handle blips. After that, `refetchInterval` keeps trying:
15 s, 30 s, 1 min, 2 min, 4 min, capped at 5 min, each wait random between half and all
of its ceiling ("equal jitter"). It runs only while a screen observes the query and the
app is in the foreground, and an offline query pauses instead, so it costs nothing when
nobody looks.

```ts
import type { QueryKey, QueryState } from '@tanstack/react-query';
import { useQueryClient } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { ZodError } from 'zod';

const FIRST_RETRY_MS = 15_000;
const MAX_RETRY_MS = 5 * 60_000;

const retryDelay = (streak: number, random: () => number = Math.random) => {
  const ceiling = Math.min(FIRST_RETRY_MS * 2 ** (streak - 1), MAX_RETRY_MS);
  return Math.round(ceiling / 2 + (random() * ceiling) / 2);
};

// 404, 400 and a wrong shape won't fix themselves. 5xx, timeouts, rate limits and network errors can.
const canRecover = (error: unknown) => {
  if (error instanceof ZodError) return false;
  if (!(error instanceof HttpError)) return true;
  return error.status >= 500 || error.status === 408 || error.status === 429;
};

type RetryPlan = { failedAt: number; streak: number; retryAt: number };
type QueryLike = { state: Pick<QueryState, 'status' | 'error' | 'errorUpdatedAt'> };

const plans = new WeakMap<QueryLike, RetryPlan>();

// Re-read on every render: return the same plan until a NEW failure, so the jitter is rolled once.
const retryPlan = (query: QueryLike): RetryPlan | undefined => {
  const { status, error, errorUpdatedAt } = query.state;
  if (status === 'success' || errorUpdatedAt === 0 || (status === 'error' && !canRecover(error))) {
    plans.delete(query);
    return undefined;
  }
  // A query with no data goes back to 'pending' for each try: keep the streak.
  if (status !== 'error') return undefined;
  const previous = plans.get(query);
  if (previous?.failedAt === errorUpdatedAt) return previous;
  const streak = (previous?.streak ?? 0) + 1;
  const plan = { failedAt: errorUpdatedAt, streak, retryAt: errorUpdatedAt + retryDelay(streak) };
  plans.set(query, plan);
  return plan;
};

// Default refetchInterval for every query.
const autoRetryInterval = (query: QueryLike) => {
  const plan = retryPlan(query);
  return plan ? plan.retryAt - plan.failedAt : false;
};

// For the banner's countdown. A plain read in render is cached by React Compiler; this isn't.
const useNextAutoRetry = (queryKey: QueryKey) => {
  const cache = useQueryClient().getQueryCache();
  return useSyncExternalStore(
    (onChange) => cache.subscribe(onChange),
    () => {
      const query = cache.find({ queryKey, exact: true });
      return query ? retryPlan(query)?.retryAt : undefined;
    },
  );
};
```

A query with its own polling combines both:
`refetchInterval: (q) => (isFocused ? autoRetryInterval(q) || LIVE_REFRESH_MS : false)`.

Refresh-failed banner copy tells people what will happen:
*"Couldn't refresh · data from 2m ago · trying again in 12s"* + **Retry now**.
Unit-test `retryDelay` with an injected `random`, and `retryPlan` for: same failure →
same plan, new failure → streak + 1, success → reset, 404 → no plan.

## Lists

```ts
const useItemFeed = (filter: string) => {
  const isFocused = useIsFocused();
  return useInfiniteQuery({
    ...itemListOptions(filter),   // initialPageParam + getNextPageParam live in the options
    select: (data) => data.pages.flatMap((page) => page.items),
    subscribed: isFocused,        // hidden tabs and covered screens stop re-rendering
  });
};
```

- Pull-to-refresh keeps its **own** `refreshing` state (set around `await refetch()`);
  `isFetching` would show the spinner on every background refresh.
- Footer has three states: loading next page, *"Couldn't load more · Retry"*
  (`isFetchNextPageError` → `fetchNextPage()`), *"You've seen everything"* (`!hasNextPage`).
- A feed that walks several sources keeps both the source index and the offset in the
  page cursor.
- Rows read only their own item (pass an id, or the item object kept stable by
  structural sharing). With React Compiler, no `memo` is needed; unchanged items stay the
  same object, so only changed rows re-render.
- FlashList recycles cells: any component that remembers a previous value (animated
  numbers) needs `key={item.id}`.
- Badges and counters that change on every tap re-render whatever renders them (a tab
  bar): count something that changes less often (distinct items, not total quantity).

## Moving between screens

1. **Prefetch on press-in**: `onPressIn={() => queryClient.prefetchQuery(itemOptions(id))}`.
   The few hundred ms before the finger lifts are free.
2. **Placeholder from the list** the user tapped:

   ```ts
   const placeholderFromLists = (client: QueryClient, id: number) => {
     for (const [, data] of client.getQueriesData<{ pages: Page[] }>({ queryKey: itemKeys.lists() })) {
       const hit = data?.pages.flatMap((p) => p.items).find((i) => i.id === id);
       if (hit) return { ...hit, details: undefined }; // fields the list doesn't have stay empty
     }
     return undefined;
   };
   ```

   While `isPlaceholderData`, show the header and skeleton only the parts the list lacks.
3. **Dependent queries** wait with `enabled: Boolean(item?.category)`; with a placeholder
   they can start before the full item arrives.
4. **Sub-pages for free**: a reviews page reads the same cached item with
   `select: (item) => item.reviews`. No request while it's fresh.
5. Shared element transitions: tags must be unique among mounted screens, so include
   where the card lives (`featured-item-99`, `grid-item-99`) and pass the tag as a route
   param; only the focused screen's boundary should be active.

## Search

```ts
const term = useDebouncedValue(text.trim().toLowerCase(), 300);
const query = useQuery({
  ...searchOptions(term),           // enabled: term.length >= 2
  placeholderData: keepPreviousData, // old results stay, dimmed, while new ones load
});
```

Passing the `signal` into `fetch` makes Query cancel the superseded request
("pho" → "phone") instead of letting them race.

## Values that live outside React

Anything read in render from a module, a cache or a native store must go through
`useSyncExternalStore` (or a store hook). React Compiler memoizes plain reads by their
inputs and never sees the change.
