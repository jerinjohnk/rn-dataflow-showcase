# Writes: optimistic, pessimistic, offline, late

Example: comments on an item. Swap the names for the project's.

## Optimistic: add your change, remove only your change

```ts
const mutationKeys = { comment: ['comment'] as const, checkout: ['checkout'] as const };

type CommentVariables = { itemId: number; comment: Comment }; // comment.id created at the tap

const commentKey = (c: Comment) => c.id;
const sameComment = (a: Comment, b: Comment) => commentKey(a) === commentKey(b);

const withComment = (item: Item | undefined, c: Comment) =>
  item && !item.comments.some((x) => sameComment(x, c))
    ? { ...item, comments: [c, ...item.comments] }
    : item;

const withoutComment = (item: Item | undefined, c: Comment) =>
  item && { ...item, comments: item.comments.filter((x) => !sameComment(x, c)) };

const commentsSending = (client: QueryClient, itemId: number) =>
  client.isMutating({
    mutationKey: mutationKeys.comment,
    predicate: (m) => (m.state.variables as CommentVariables | undefined)?.itemId === itemId,
  });

const commentMutation = mutationOptions({
  mutationKey: mutationKeys.comment,
  mutationFn: submitComment,
  networkMode: 'online',     // safe to send later
  meta: { persist: true },   // survives a restart while queued
  onMutate: async ({ itemId, comment }: CommentVariables, { client }) => {
    const key = itemOptions(itemId).queryKey;
    await client.cancelQueries({ queryKey: key }); // an in-flight refetch would overwrite it
    client.setQueryData(key, (item) => withComment(item, comment));
  },
  onError: (_e, { itemId, comment }, _r, { client }) => {
    client.setQueryData(itemOptions(itemId).queryKey, (item) => withoutComment(item, comment));
    postNotice({ tone: 'danger', title: 'Comment not posted', body: 'We put the list back. Try again.' });
  },
  onSettled: (_d, _e, { itemId }, _r, { client }) => {
    if (commentsSending(client, itemId) > 1) return; // count includes this one
    client.invalidateQueries({ queryKey: itemKeys.detail(itemId) }); // no return: see below
  },
});
```

- The mutation context with `client` as the callbacks' last argument is in recent
  TanStack Query 5 releases (this code runs on 5.108). If the installed version lacks it,
  close over the app's `queryClient` instead.
- `onSettled` must not return the invalidate promise: the mutation would stay pending
  until the refetch ends, and a failed write would show "Sending…" after it failed.
- Never `const previous = getQueryData(); … onError: setQueryData(previous)`. With two
  overlapping writes, A's snapshot erases B, and B's snapshot resurrects a rejected A.

### Keep pending writes visible through refetches

A refetch (reconnect, polling) replaces the cache with server data that doesn't have the
write yet. Every list that shows writes merges the pending ones in:

```ts
const usePendingComments = (itemId: number) => {
  const isOnline = useSyncExternalStore(
    (onChange) => onlineManager.subscribe(onChange),
    () => onlineManager.isOnline(),
  );
  return useMutationState({
    filters: {
      mutationKey: mutationKeys.comment,
      status: 'pending',
      predicate: (m) => (m.state.variables as CommentVariables | undefined)?.itemId === itemId,
    },
    select: (m) => ({
      comment: (m.state.variables as CommentVariables).comment,
      label: m.state.isPaused && !isOnline ? 'Queued · sends when online' : 'Sending…',
    }),
  });
};

const useCommentList = (itemId: number) => {
  const query = useQuery({ ...itemOptions(itemId), select: (item) => item.comments });
  const pending = usePendingComments(itemId);
  const fromServer = query.data ?? [];
  const notYetInCache = pending.filter((p) => !fromServer.some((c) => sameComment(c, p.comment)));
  return [
    ...notYetInCache,
    ...fromServer.map((comment) => ({
      comment,
      label: pending.find((p) => sameComment(p.comment, comment))?.label,
    })),
  ];
};
```

A preview elsewhere ("2 latest comments") must use the same hook, not `item.comments`.

### Smooth rollback (Reanimated)

```tsx
<Animated.View
  entering={FadeInDown.duration(250)}
  exiting={FadeOut.duration(150)}
  layout={LinearTransition.duration(250)}  // the rest slide into the gap
>
  <Animated.View style={{ opacity: label ? 0.6 : 1, transitionProperty: 'opacity', transitionDuration: 250 }}>
```

The key is the tap-time id, so the pending copy and the server copy are the same
component: going from "Sending…" to sent is a style change, not a remount. Keep the
layout animation and your own animated style on separate views.

## Pessimistic: payment and anything you can't take back

- No `onMutate`. `networkMode: 'always'`: never queued; the user must know now.
- Offline: disable Pay and say why (*Offline · can't pay now*).
- Pending: the button follows mutation `status` (*Placing order…*).
- `useIsMutating({ mutationKey: mutationKeys.checkout })` disables Pay on every visit to
  checkout while an order is out (*Order in progress…*): reopening the sheet must not
  allow a second payment.
- On success remove only the lines that were ordered from the cart, not everything (items
  added meanwhile stay).
- Don't allow paying until every line has a price from the cache.

## Idempotency: an id per write, made at the tap

```ts
const newId = () => crypto.randomUUID(); // add a fallback if the runtime lacks it
```

- A comment's id is created in the form at submit, travels in the variables, is the
  React key, and is sent as `Idempotency-Key`.
- An order gets one id per opening of checkout; "Try again" resends the same id.
- Never hash the content: two identical orders on purpose would collapse into one.
- The server's half is what stops a double charge: store key → result, answer repeats
  with the stored result. Ask the backend team whether they do.
- Test: send the same write twice with the same id; the server applies it once.

## Offline queue that survives a restart

Per action: payment, OTP, login → `networkMode: 'always'`. Comments, likes, anything
safe later → `networkMode: 'online'`, plus `scope` when order matters:

```ts
// One scope per target: queued comments on one item replay in the order written.
const { mutate } = useMutation({ ...commentMutation, scope: { id: `comment-${itemId}` } });
```

`onMutate` still runs immediately for a scoped write that waits its turn, so it shows at
once. For the queue to survive the app being closed:

1. **Save it**: `shouldDehydrateMutation: (m) => m.state.isPaused && Boolean(m.meta?.persist)`
   (setup.md).
2. **Re-attach the function at startup**, before the persisted cache restores: a saved
   mutation is only a key and variables.

   ```ts
   const registerMutationDefaults = (client: QueryClient) => {
     client.setMutationDefaults(mutationKeys.comment, commentMutation);
   };
   ```

3. **Resume after restore**: `onSuccess={() => { queryClient.resumePausedMutations(); }}`
   on `PersistQueryClientProvider`, without returning the promise.

Device test: offline → write → kill the app → reopen offline (screen loads from disk) →
go online → the write lands once.

Fast Refresh trap: editing a file the client module imports can create a new client and
persist an empty cache over the queue. Restart before calling the queue broken.

Limits: fine for a few independent writes. An app that's mostly writing (notes, chat,
forms) is rebuilding a database: use TanStack DB or a sync engine.

## Results that land after the user moved on

Remember which screen started the write; navigate only if it's still in front.

```ts
const focused = new Set<string>();
let seq = 0;
const isScreenFocused = (key: string) => focused.has(key);

const useScreenKey = (prefix: string) => {
  const [key] = useState(() => `${prefix}-${++seq}`); // unique per screen instance
  useFocusEffect(() => {
    focused.add(key);
    return () => { focused.delete(key); };
  });
  return key;
};
```

```ts
onSuccess: (order, { lines, originKey }, _r, { client }) => {
  client.setQueryData(orderOptions(order.id).queryKey, order); // order page needs no request
  cartActions().ordered(lines);
  const href = { pathname: '/order/[id]', params: { id: String(order.id) } } as const;
  if (isScreenFocused(originKey)) {
    router.replace(href);
    return;
  }
  postNotice({ tone: 'success', title: `Order #${order.id} placed`, action: { label: 'View', href } });
},
```

All of this lives in `mutationOptions`; callbacks passed to `mutate()` don't run after the
calling component unmounts. Announce notices for screen readers
(`AccessibilityInfo.announceForAccessibility`).

## React 19 Actions: when they're enough

| React hook | Use it when | Query equivalent when the write must outlive the component |
| --- | --- | --- |
| `useOptimistic` (setter inside an Action / `startTransition`) | the control stays mounted until the write ends and nothing else shows the value (like, toggle) | `onMutate` + `useMutationState` |
| `useActionState` | calls queue only while one screen is open (a form) | mutation `scope`, which also survives offline and restart |
| `useTransition` with async | several async steps share one pending state | mutation `status`, `useIsMutating` across screens |

Combine them by calling `mutateAsync` inside the Action: Query does retries, cache and
offline; React does the temporary value.

## What to show while writing

| State | Signal | Show |
| --- | --- | --- |
| Sending | `useMutationState` pending | the item with "Sending…" |
| Queued offline | `isPaused` | the item with "Queued · sends when online" |
| Failed | `onError` removed only this write | fade out, close the gap, notice explains |
| Payment in progress | `status === 'pending'`, `useIsMutating` | pending button, no second payment anywhere |
| Result after the user left | origin screen not focused | notice with "View", never a jump |
