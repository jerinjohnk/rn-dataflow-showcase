---
title: "Restored query cache needs its long gcTime set at restore time, and optimistic rollbacks should remove only their own change"
author: Jerin
date: 2026-11-30
branch: feature/dataflow-showcase
cost: { minutes: 30, tokens: 483544 }
id: l-a014b292
scope: repo
status: active
src: agent
touches:
  - src/theme/tokens.ts
  - src/theme/motion.ts
  - src/theme/use-theme.ts
  - src/lib/storage.ts
  - src/api/schemas.ts
  - src/store/app-store.ts
  - src/store/hooks.ts
  - src/api/client.ts
  - src/api/products.ts
  - src/queries/products.ts
---

## Decided
- Queries restored from the persisted cache at startup are rebuilt from the QueryClient defaults, not from their own queryOptions, until a screen uses them. If the long gcTime (>= persister maxAge) is set only per query, restored entries get the default 5 min, are garbage-collected, and the persister rewrites the saved copy without them, so the offline cache empties itself. Set it at restore time too: persistOptions.hydrateOptions.defaultOptions.queries.gcTime = maxAge (or keep a client-wide default).
- Optimistic rollback: remove only this mutation's change in onError (filter the added item out), not "restore the snapshot from onMutate". With scoped/queued or overlapping mutations, mutation B's snapshot already contains A's optimistic item, so restoring snapshots hides or resurrects the wrong items, and a snapshot persisted with a paused mutation is a day-old copy written over fresh data.
- A list that shows pending writes should merge them from useMutationState as well as the cache patch, because a reconnect or interval refetch can land before the queued write and replace the cache without it.
- Don't return invalidateQueries from onSettled when the UI renders pending mutations: returning it keeps the mutation "pending" until the refetch finishes, so a failed item lingers on screen after its error.

## Tried and ruled out
- Snapshot/restore rollback (the TanStack docs' basic example): breaks as soon as two writes overlap, shown on device in the FreshCart showcase.

## Watch out
- A native tab bar badge bound to a store value re-renders the whole tab navigator on every change (measured 38 ms vs 9.5 ms per tap in a dev build). Bind the badge to something that changes rarely (number of items, not total quantity).

In the code: verified in the standalone showcase ~/Desktop/work/rn/rn-dataflow-showcase (src/queries/query-client.ts persistOptions.hydrateOptions, src/queries/products.ts reviewMutation, src/features/product/use-review-list.ts). In this repo, check src/lib/queryPersister.ts / PersistedQueryProvider and the query-zustand-journey skill's "Optimistic update = patch one entry ... restore it in onError" rule. TanStack query-core hydration.js builds restored queries from defaultOptions; Mutation.execute awaits onSettled before dispatching success/error.
