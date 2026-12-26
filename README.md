# FreshCart: a data-flow playground for React Native

FreshCart is a small shop app that shows how to handle data well in React
Native. It is the companion repo for the **Fast by default** blog series:
every post is a chapter here, and every code block in a post is copied from
this repo by a script, so the posts can't drift from the code.

It runs against [DummyJSON](https://dummyjson.com) (open source, no key, real
product photos). A built-in **Network Lab** adds latency, failures, offline mode
and server-side price changes, so you can reproduce every case on purpose.

## Chapters

| # | Post | What it shows | Where |
| --- | --- | --- | --- |
| C1 | Every State Your Screen Can Be In | loading, stale, refetch errors, offline queues, optimistic writes, late results, render scope | the whole app; Lab → Scenarios; [`blog/part-1-reading.md`](blog/part-1-reading.md), [`blog/part-2-writing.md`](blog/part-2-writing.md) |
| C2 | The store isn't where your frames go | one live list through `useState`, Zustand, Redux Toolkit and a Reanimated shared value, with JS/UI FPS and render counts | Lab → Chapter 2; `src/app/chapters/c2-store-frames.tsx`, `src/features/store-benchmark/` |
| C3 | Do list rows still need `memo` under React Compiler? | the same rows four ways (destructured `mutate`, the whole mutation object, `memo`, an inline arrow from `renderItem`) with live counts of row-function runs vs card renders | Lab → Chapter 3; `src/app/chapters/c3-compiler-rows.tsx`, `src/features/compiler-rows/` |
| C4 | 28 to Query, 8 to Zustand, 11 deleted: migrating off redux-saga one journey at a time | one delivery journey twice: a Redux Toolkit slice with a thunk and a hand-rolled cache, then TanStack Query + a namespaced Zustand slice seeded from the old store; plus the field sort (which field went where) | Lab → Chapter 4; `src/app/chapters/c4-journey-migration.tsx`, `src/features/journey-migration/` |

![The shop, a product page and the Network Lab](blog/assets/hero.png)

## Run it

```bash
npm install
npx expo run:ios      # or: npx expo run:android
```

It needs a development build (MMKV and shared element transitions use native
code), so Expo Go won't work. iOS and Android only: native tabs, SF Symbols and
shared element transitions have no web version.

For any performance number (chapter 2), build Release:

```bash
npx expo run:ios --configuration Release
```

## Stack

| Library | Used for |
| --- | --- |
| Expo SDK 58, React Native 0.88, New Architecture | app shell, Continuous Native Generation (no committed `ios/` or `android/`) |
| Expo Router (native stack + native tabs) | navigation, typed routes, form sheets |
| TanStack Query 5 + persist client | everything the server returns |
| Zustand 5 + MMKV | what the user chose (cart, saved, Lab switches) |
| Reanimated 4.8 | shared element transitions, layout animations, live values |
| FlashList 2 | product grids and lists |
| React Compiler | memoization; there is no `memo` / `useMemo` / `useCallback` in the app |
| zod | parsing every response at the edge |
| Redux Toolkit (dev dependency) | only for the chapter 2 comparison and chapter 4's "before" journey |

**Why Reanimated 4.8 and not the SDK's 4.7.1:** in 4.7.1 shared element
transitions are experimental, and on the way back the source image stayed hidden
in the grid. 4.8 ships them as stable, and the back transition works. That's why
`expo.install.exclude` lists Reanimated and Worklets.

## Architecture

```
            ┌──────────── src/app (routes only) ────────────┐
            │  (tabs) shop · search · saved · cart · lab    │
            │  product/[id] · checkout · order · chapters/* │
            └───────────────┬───────────────────────────────┘
                            │ screens call view hooks
            ┌───────────────▼───────────────┐
            │ src/features/<feature>         │  view hooks + screen parts
            └───────┬───────────────┬────────┘
     server data    │               │   user choices
┌───────────────────▼──┐        ┌───▼────────────────────────┐
│ src/queries          │        │ src/store                  │
│ keys, queryOptions,  │        │ one Zustand store,         │
│ mutations, persister │        │ namespaced slices, atomic  │
└──────────┬───────────┘        │ selector hooks (+ session) │
           │                    └────────────┬───────────────┘
┌──────────▼───────────┐                     │ persisted
│ src/api              │        ┌────────────▼───────────────┐
│ fetch client, zod,   │        │ src/lib/storage (MMKV)     │
│ Network Lab hooks    │        └────────────────────────────┘
└──────────────────────┘
src/components/ui · src/components/feedback · src/theme (tokens, motion, useTheme)
```

- **Server data** lives only in TanStack Query. **User choices** live only in
  Zustand. Loading and error flags live nowhere; they come from the query.
- **Theme:** every colour, size, radius, type style, opacity and duration comes
  from `src/theme`, with light and dark palettes read through `useTheme()`.
  Animations respect Reduce Motion.

## Reading the code

This repo is meant to be read. A few conventions make that easier:

- **Every file opens with a short comment** saying what it is for and the idea it shows. Read the first lines of a file before its code.
- **Regions group the code.** `// #region Helpers` (plain words) groups a file into parts your editor can fold. `// #region c1:feed-query` (a post id and a name) marks a block that a blog post shows; `npm run snippets` copies it into the post, so don't rename one without updating the post.
- **Comments say why, not what.** If a line needs a comment to say what it does, the name is wrong.
- **One place per idea.** Query keys and options live in `src/queries`, user choices in `src/store`, every colour, size and duration in `src/theme`.
- **Start here:** `src/queries/query-client.ts` (how the app talks to the server), `src/queries/products.ts` (keys, options, mutations), `src/store/app-store.ts` (what the user chose), then any screen in `src/app`.

## Offline and failed refreshes

Two different problems, handled differently:

- **No network** (no connection, or Wi-Fi without internet): queries pause instead of failing and the app shows saved data with an "Offline" banner. There is no retry button, because there's nothing to retry: everything resumes by itself on reconnect, and queued writes replay in order.
- **Network up, server failing** (5xx, timeout, rate limit): the data stays on screen with a banner saying how old it is and when the app tries again. Retries happen on their own, 15 s then doubling to 5 min, with jitter, only while the screen is open and the app is in the foreground (`src/queries/auto-retry.ts`). "Retry now" is there for anyone who doesn't want to wait. A 404, a 4xx or a response in the wrong shape is not retried: it won't fix itself.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run lint` | ESLint (expo config, React hooks + compiler rules, TanStack Query plugin) |
| `npm run typecheck` | `tsc --noEmit`, strict |
| `npm test` | Jest (jest-expo + React Native Testing Library); pure logic and hooks, no network |
| `npm run snippets` | copies every `#region` a post points at into its code block |
| `npm run snippets:check` | fails if any post's code block differs from the code (runs in CI) |

### How snippets work

In the code:

```ts
// #region c1:query-keys
const productKeys = { … };
// #endregion c1:query-keys
```

In a post, a marker comment sits right before a fenced block:

````md
<!-- snippet: src/queries/products.ts#c1:query-keys -->
```ts
```
````

`node scripts/sync-snippets.mjs [--check] [files or globs]` fills the block
with the region, dedented, with any nested region lines removed. With no
arguments it syncs `blog/**/*.md`.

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

## Blog assets

`blog/assets` holds the images and GIFs for chapter 1; `docs/screens` holds
screenshots for later chapters, and `docs/shot-list.md` says how to reproduce
each one. `blog/tools/make-gif.sh` turns a screen recording into a GIF
(`ffmpeg` required).

## Licence

MIT. Product data and images come from DummyJSON (MIT).
