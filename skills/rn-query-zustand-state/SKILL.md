---
name: rn-query-zustand-state
description: How to handle data and state in a React Native app with TanStack Query (everything the server returns) and Zustand (what the user chose). Use when building or reviewing a screen that reads from an API, a mutation / write (optimistic, payment, offline queue), loading / error / offline / stale UI, query keys and queryOptions, the QueryClient setup or persistence, a Zustand store or slice, or when moving state off Redux, Context or useEffect-syncing. Works in any RN / Expo app; if the project has its own Query or Zustand skill or conventions, follow those first and use this for what they don't cover.
---

# Server state in TanStack Query, user choices in Zustand

Rules for React Native screens that read and write API data, built and tested in an
open-source app (FreshCart, `github.com/jerinjohnk/rn-dataflow-showcase`). Each rule
exists because the opposite was tried and broke. The code lives in `references/`:

| Read this | When you are |
| --- | --- |
| [references/setup.md](references/setup.md) | creating the QueryClient, request function, query keys, persistence, test client, logout |
| [references/reads.md](references/reads.md) | building a screen that shows API data: the five states, auto-retry, lists, navigation, search |
| [references/writes.md](references/writes.md) | adding a mutation: optimistic, pessimistic, idempotency, offline queue, late results, React 19 Actions |
| [references/zustand.md](references/zustand.md) | adding or changing a Zustand store or slice |

Version baseline: TanStack Query 5 (tested on 5.108), Zustand 5 (5.1), React 19 with
React Compiler, MMKV for storage. Check the installed versions before copying code; look up the current docs
for anything version-sensitive.

## 0. Sort the state before writing code

Ask of every piece of state: **can the server tell me this again?**

| Kind | Example | Where it goes |
| --- | --- | --- |
| Server data | products, reviews, search results, profile | TanStack Query, one key per request |
| User choice | cart `{ id → quantity }`, saved ids, filters, settings | Zustand, saved to disk if it must survive a restart |
| Loading / error flag | `isLoading`, `fetchError`, `submitting` | **nowhere**: `isPending`, `isFetching`, `isError`, mutation `status` |
| Derived value | cart total, "only 3 left", display labels | **nowhere**: compute in render, or in a query's `select` |
| One screen only | form field errors, an open/closed toggle | `useState` or a route param |

- Never copy query data into a store. Store **ids**, read the rest from the cache. A
  cart that stores `{ id, title, price }` shows a stale price the moment the server changes it.
- Never keep a loading flag in a store.
- Never `useEffect` one source into another.

## 1. Reads: the five states and what to show

Each screen gets **one hook** that boils its query down to one `phase`
(`'loading' | 'error' | 'ready'`), so every state is decided in one place.

| State | Condition | Show |
| --- | --- | --- |
| First load | `isPending` | skeleton in the shape of the content. Never for `isFetching` |
| Stale, refreshing | `isFetching && data` | the data, plus a small "Refreshing…" / freshness pill. Never a spinner over content |
| Failed, nothing to show | `isError && !data` | full error screen; Retry unless 404 or offline |
| Refresh failed, data on screen | `isRefetchError` | keep the data + banner: how old it is, when the app retries, "Retry now" |
| Offline | `fetchStatus === 'paused'` | the data + "Offline · saved 3m ago". Never a blocked screen |
| Opened from a list | `isPlaceholderData` | the header from the list, skeleton for the rest |
| Next page failed | `isFetchNextPageError` | the list + "Couldn't load more · Retry" |

Non-negotiables:

- **Never replace data with an error.** `phase: isPending ? 'loading' : isError && !data ? 'error' : 'ready'`.
- **No network means wait; a failing server means retry by yourself**, slower each time
  with jitter (15 s doubling to 5 min). A Retry-only banner never gets tapped, because the
  data looks fine, so it silently goes stale. Don't retry 404, 400 or a schema mismatch.
- **Hook up `onlineManager` (NetInfo, including `isInternetReachable`) and `focusManager`
  (`AppState`)**. React Native has no browser events; without these, offline queries fail
  instead of pausing and nothing refreshes on foreground.
- **`subscribed: isFocused`** on queries in tabs and in screens another screen covers.
  Native tabs keep every tab mounted; hidden screens otherwise re-render on every refresh.
- **Throw on failure and parse every response with zod** in one request function. A 200
  with the wrong shape is an error, not data.
- **Build every key in one key factory and wrap each request in `queryOptions`**; use the
  same object for `useQuery`, `prefetchQuery` and `setQueryData`. Never write a key by hand.
- **Offline cold start:** persist opted-in queries (`meta: { persist: true }`) with
  `gcTime >= maxAge`, and give restored queries that `gcTime` via `hydrateOptions`.
- Prefer one `phase` over Suspense: Suspense only handles "nothing to show yet", and most
  states happen while data is on screen.

## 2. Writes: pick the kind per action

| Kind | Use for | How |
| --- | --- | --- |
| Local | cart, saved items, settings | a Zustand action. Instant; no request, nothing to undo |
| Optimistic | comments, reviews, likes, reorders | `onMutate` adds the change; `onError` removes **only this write's** change |
| Pessimistic | payment, OTP, login, anything with money or identity | no `onMutate`; pending button; move on only after the answer |

| Decide per mutation | Value |
| --- | --- |
| `networkMode` | `'always'` for payment, OTP, login (fail now, never queued); `'online'` for writes safe to send later |
| `scope: { id }` | when queued writes to the same thing must replay in order (one scope per target) |
| `meta: { persist: true }` | when a queued write must survive the app being closed |

Non-negotiables:

- **Never roll back to a snapshot.** Overlapping writes break it: A fails, the snapshot
  from before A wipes B. Remove only your own change, matched by its id.
- **Every write gets an id when the user taps** (`crypto.randomUUID()`), sent as an
  `Idempotency-Key` header and used as the React key. Never derive it from content: two
  identical orders on purpose would look like one order sent twice. The server must store
  key → result and answer repeats with the stored result.
- **Callbacks live in `mutationOptions`**, not in `mutate()`: `mutate()` callbacks don't run
  once the calling component has unmounted.
- **Navigate on success only if the screen that started the write is still focused**;
  otherwise show a notice with a "View" action. Never yank the user away.
- **`onSettled` invalidates once, after the last write for that target** (count pending
  mutations with `isMutating`), and doesn't `return` the promise, or a failed write stays
  "Sending…" until the refetch ends.
- **Every list that shows a write in progress merges `useMutationState`**, not only the
  main list, or a background refetch hides the pending item.
- **Payment:** `useIsMutating({ mutationKey })` disables Pay on every visit while an order
  is out; on success remove only what was ordered; don't allow paying until every line
  has a price.
- React 19 `useOptimistic` / `useActionState` / `useTransition` are fine when the write
  lives and ends inside one component. If it must outlive the component, show on two
  screens, wait offline or survive a restart, use the query client (call `mutateAsync`
  inside the Action to combine them).

## 3. Zustand: small, saved, selected one value at a time

- **One persisted store with a slice per feature** for user choices; a **second,
  unpersisted store** for session-only state (toasts, logs). `persist` writes on every
  change, so fast-changing state doesn't belong in the saved store.
- **Actions live in the slice, created once**, under `slice.actions`. Components that
  only call actions select `s.slice.actions` and never re-render.
- **Every action goes through one `update(key, fn)` helper** that returns the same state
  when nothing changed, so no-ops re-render nobody.
- **One value per selector hook** (`useCartQuantity(id)`); never build a new object or array
  inside a plain selector.
- **`partialize` saves data only, never actions**; write a one-level-down `merge` so
  rehydration doesn't replace a slice's actions. Bump `version` with a `migrate` when a
  saved shape changes.
- Leave debug or failure switches out of `partialize`: a restart should never come back
  in a broken state.

## 4. Workflow for a new screen or journey

1. List every field the screen needs and sort it with the table in section 0.
2. Add the request: zod schema, request call that throws, a key in the key factory, one
   `queryOptions` (retry rule, `persisted` if it must work offline).
3. Write the screen hook that returns one `phase` plus derived values. Add
   `subscribed: isFocused` if it's in a tab or can be covered.
4. Render every row of the section 1 table. Use the app's error-to-copy helper.
5. For each write, pick its kind and `networkMode`, create the id at the tap, put the
   callbacks in `mutationOptions`, and register `setMutationDefaults` if it's persisted.
6. Add user choices to a Zustand slice through `update`, with atomic selector hooks.
7. Test: a fresh `QueryClient` per test with `retry: false`; the same write sent twice with
   the same id lands once; the failing-refresh case keeps the data.

## 5. Review checklist

- [ ] No server data, loading flag or derived value in a store; no `useEffect` syncing.
- [ ] Every `isError` that shows a full-screen error has `&& !data`.
- [ ] Skeleton only on `isPending`; pull-to-refresh uses its own `refreshing` state, not `isFetching`.
- [ ] Keys come from the key factory; every request is a `queryOptions`.
- [ ] 404 / 400 / schema errors are not retried; server errors back off automatically.
- [ ] `onlineManager` and `focusManager` are wired; offline pauses instead of failing.
- [ ] Persisted queries have `gcTime >= maxAge`; `buster` bumped when a saved shape changed.
- [ ] No snapshot rollbacks; each write has a tap-time id sent as `Idempotency-Key`.
- [ ] Payment / OTP / login are `networkMode: 'always'` and never optimistic.
- [ ] No navigation from `mutate()` callbacks; late results become notices.
- [ ] Zustand selectors return one value; actions are selected on their own; `partialize` excludes actions.
- [ ] Logout clears the query cache, the persisted copy, user slices and queued writes.
- [ ] State is in words as well as colour, and notices are announced for screen readers.

## Traps that cost hours

- `refetchInterval` is re-read on every render: return the same delay until a new
  failure, or the jitter restarts the timer forever.
- `fetchFailureCount` resets at each fetch; it can't count a failure streak.
- A query with no data goes back to `pending` on each try; don't treat that as recovered.
- React Compiler caches plain reads of outside values in render; read them through
  `useSyncExternalStore`.
- FlashList recycles cells: give animated value components a `key` of the item id, or they
  animate the previous item's value.
- A layout animation on the same view as an animated `opacity` overrides it; use two views.
- Fast Refresh can create a new `QueryClient` and persist an empty cache over the queue.
  Restart the app before deciding the offline queue is broken.
- Returning `resumePausedMutations()` from the persist provider's `onSuccess` blocks startup
  until every queued write is sent.
- A queue of independent writes is fine; an app that's mostly writing (notes, chat, forms)
  needs a local database or sync engine instead.
