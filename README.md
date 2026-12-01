# FreshCart: a data-flow playground for React Native

A small shop app that shows how to handle API data well in React Native:
loading, stale data, background refetches, errors and retries, offline,
optimistic updates, queued writes, polling, prefetching and results that
arrive after the user moved on.

It runs against [DummyJSON](https://dummyjson.com) (open source, no key, real
product photos), limited to phones, laptops, audio, sports, home and kitchen. A built-in **Network Lab** adds latency, failures, offline
mode and server-side price changes, so you can reproduce every case on purpose.

| Stack | Used for |
| --- | --- |
| Expo SDK 58, React Native 0.88, New Architecture | app shell |
| Expo Router (native stack + native tabs) | navigation, typed routes, form sheets |
| TanStack Query 5 + persist client | everything the server returns |
| Zustand 5 + MMKV | what the user chose (cart, saved, lab switches) |
| Reanimated 4 | shared element transitions, layout animations, live values |
| FlashList 2 | product grids and lists |
| React Compiler | memoization, so there's no `memo` / `useMemo` / `useCallback` in the code |
| zod | parsing every response at the edge |

## Run it

```bash
npm install
npx expo run:ios      # or: npx expo run:android
```

iOS and Android only (native tabs, SF Symbols and shared element transitions
have no web version). It needs a dev build because MMKV and shared element
transitions use native code, so Expo Go won't work.

**Why Reanimated 4.8 and not the SDK's 4.7.1:** in 4.7.1 shared element
transitions are experimental, and on the way back the source image stayed hidden
in the grid. 4.8 ships them as stable and on by default, and the back transition
works. That's why `expo.install.exclude` lists Reanimated and Worklets.

## Where to look

```
src/
  api/          fetch client with the Network Lab, zod schemas, endpoints
  queries/      query keys, queryOptions, mutations, QueryClient + persister
  store/        one Zustand store, namespaced slices, atomic hooks
  features/     view hooks and screen parts (shop, product, cart, search, lab, scenarios)
  components/   UI kit: cards, skeletons, LiveValue, FreshnessPill, banners, notices
  app/          Expo Router routes
```

## Scenarios (Lab tab)

| Scenario | What it shows |
| --- | --- |
| First load | skeleton only while `isPending`, then a cross-fade |
| Stale data & background refetch | `staleTime`, refetch triggers, animating only the changed field |
| Errors, retries & 404 | exponential backoff, no retries for "not found" |
| Refetch fails, data stays | `isRefetchError` banner instead of an error screen |
| Offline & queued writes | paused queries, `networkMode: 'online'`, scoped mutations that survive a restart |
| Optimistic update & rollback | patch one cache entry, remove only that change on error, animate the gap closing |
| Polling | `refetchInterval` only while the screen is focused |
| Dependent & parallel queries | `enabled`, `useQueries` + `combine` |
| Prefetch & placeholder data | prefetch on press-in, paint detail from the list cache |
| Result lands after you moved on | navigate only if the origin screen is still focused, else show a notice |
| Search | debounce, `AbortSignal` cancellation, `keepPreviousData` |
| Cold start with saved cache | `meta.persist` + MMKV persister |
| Only what changed re-renders | structural sharing + React Compiler, with render flashes |

## The blog post

`blog/medium-post.md` is the article this app was built for, with its images and
GIFs in `blog/assets`. `blog/tools/make-gif.sh` turns a screen recording into a
GIF (`ffmpeg` required), and `blog/tools/render-cheat-sheet.sh` re-renders
`cheat-sheet.png` from `cheat-sheet.html` with any installed Chromium browser.

## Licence

MIT. Product data and images come from DummyJSON (MIT).
