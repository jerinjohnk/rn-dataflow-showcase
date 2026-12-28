# Setup: client, requests, keys, persistence

Adapt names and paths to the project. Suggested layout:

```
src/api/client.ts         request(), HttpError, OfflineError
src/api/schemas.ts        zod schemas
src/api/<feature>.ts      fetchX / submitX functions
src/queries/query-client.ts   QueryClient, managers, persister
src/queries/<feature>.ts      key factory, queryOptions, mutationOptions
src/queries/auto-retry.ts     see reads.md
src/lib/storage.ts        MMKV adapter
```

## The client

```ts
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,                                   // fresh for 30 s
      retry: 2,                                            // quick retries: 2, 4 s
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
      refetchInterval: autoRetryInterval,                  // then slow auto-retry (reads.md)
    },
    // Writes fail fast by default; queueable writes opt in to 'online' per mutation.
    mutations: { networkMode: 'always', retry: 0 },
  },
});
registerMutationDefaults(queryClient); // writes.md, offline queue
```

Type `meta` once so `meta: { persist: true }` type-checks:

```ts
declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: { persist?: boolean };
    mutationMeta: { persist?: boolean };
  }
}
```

## Network and foreground (required in React Native)

Call once at startup, before the first query.

```ts
import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';

const startQueryManagers = () => {
  onlineManager.setEventListener((setOnline) =>
    NetInfo.addEventListener((state) => {
      // Wi-Fi without internet (captive portal) is offline. null = not checked yet: stay online.
      setOnline(state.isConnected !== false && state.isInternetReachable !== false);
    }),
  );

  focusManager.setEventListener((setFocused) => {
    if (Platform.OS === 'web') return undefined;
    const sub = AppState.addEventListener('change', (s) => setFocused(s === 'active'));
    return () => sub.remove();
  });
};
```

Result: stale queries refetch on foreground; offline requests pause instead of failing;
`refetchOnReconnect` (default on) refreshes when the network returns. If the app has a
debug "offline" switch, feed it into the same `setOnline` so fake and real outages behave
the same.

## One request function: parse with zod, throw on failure

```ts
class HttpError extends Error {
  constructor(readonly status: number, message = `HTTP ${status}`) {
    super(message);
    this.name = 'HttpError';
  }
}
class OfflineError extends Error {}

const isNotFound = (e: unknown) => e instanceof HttpError && e.status === 404;

const request = async <T>(
  path: string,
  { method = 'GET', body, schema, signal, idempotencyKey }: {
    method?: string; body?: unknown; schema: z.ZodType<T>;
    signal?: AbortSignal; idempotencyKey?: string;
  },
): Promise<T> => {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    signal,                      // lets Query cancel superseded requests
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new HttpError(response.status);
  return schema.parse(await response.json()); // wrong shape throws ZodError
};
```

Throwing is what makes Query retry and eventually set `isError`. Always pass the
`signal` from the `queryFn` context.

## Error copy in one place

One `describeError(error)` returning `{ title, body, canRetry, icon }`:

| Error | Copy | Retry button |
| --- | --- | --- |
| `OfflineError` / offline | "You're offline. We'll load this when you're back." | no: it resumes by itself |
| 404 | "Not found" | no: retrying won't help |
| `ZodError` | "Unexpected response" | yes |
| 5xx / 408 / 429 | "Something went wrong · 503. We'll keep trying." | yes |
| other | "Couldn't load this. Check your connection." | yes |

## Key factory and queryOptions

```ts
const itemKeys = {
  all: ['items'] as const,
  lists: () => [...itemKeys.all, 'list'] as const,
  list: (filter: string) => [...itemKeys.lists(), filter] as const,
  details: () => [...itemKeys.all, 'detail'] as const,
  detail: (id: number) => [...itemKeys.details(), id] as const,
  searches: () => [...itemKeys.all, 'search'] as const,
  search: (term: string) => [...itemKeys.searches(), term] as const,
};

const itemOptions = (id: number) =>
  queryOptions({
    queryKey: itemKeys.detail(id),
    queryFn: ({ signal }) => fetchItem(id, signal),
    retry: (count, error) => !isNotFound(error) && count < 2,
    ...persisted, // only if it must work offline / on a cold start
  });
```

Use the same object everywhere: `useQuery(itemOptions(id))`,
`queryClient.prefetchQuery(itemOptions(id))`,
`queryClient.setQueryData(itemOptions(id).queryKey, …)`. Invalidate by prefix:
`invalidateQueries({ queryKey: itemKeys.lists() })`. Same-key requests are de-duplicated.

## Persistence (offline cold start)

```ts
// MMKV behind the getItem/setItem/removeItem shape both Query and Zustand persist expect.
const mmkv = createMMKV({ id: 'app' });
const kvStorage = {
  getItem: (key: string) => mmkv.getString(key) ?? null,
  setItem: (key: string, value: string) => mmkv.set(key, value),
  removeItem: (key: string) => { mmkv.remove(key); },
};

const PERSIST_MAX_AGE = 24 * 60 * 60_000;
// gcTime must be >= maxAge, or an unused query is dropped from memory and so from disk.
const persisted = { meta: { persist: true }, gcTime: PERSIST_MAX_AGE } as const;

const persister = createSyncStoragePersister({
  storage: kvStorage,
  key: 'app:query-cache',
  throttleTime: 1000, // at most one disk write a second
});

const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister,
  maxAge: PERSIST_MAX_AGE,
  buster: 'v1', // bump when a saved shape changes
  // Restored queries use client defaults until a component observes them; give them the long gcTime.
  hydrateOptions: { defaultOptions: { queries: { gcTime: PERSIST_MAX_AGE } } },
  dehydrateOptions: {
    shouldDehydrateQuery: (q) => q.state.status === 'success' && Boolean(q.meta?.persist),
    shouldDehydrateMutation: (m) => m.state.isPaused && Boolean(m.meta?.persist),
  },
};
```

```tsx
<PersistQueryClientProvider
  client={queryClient}
  persistOptions={persistOptions}
  onSuccess={() => {
    queryClient.resumePausedMutations(); // don't return it: startup would wait for the queue
  }}
>
```

Opt in per query. Throwaway data (search results) keeps the default `gcTime`. Check the
package names for the installed version (`@tanstack/query-sync-storage-persister`,
`@tanstack/react-query-persist-client`).

Test it for real: close the app with no network, open it again; the screen must render
from disk with an "Offline" pill.

## Tests

Give every test its own client so cache and failures don't leak:

```ts
const makeTestClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } } });
```

`retry: false` keeps failing tests fast. Turn `refetchInterval` off in tests if it's a
default.

## Logout

Clear everything that belonged to the user, or the next person sees their data or sends
their queued write:

```ts
queryClient.getMutationCache().clear(); // queued writes
queryClient.clear();                     // query cache
await persister.removeClient();          // saved copy
useAppStore.getState().cart.actions.cleared(); // and every other user slice
```
