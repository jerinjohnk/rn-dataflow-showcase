# Zustand: what the user chose

Two stores:

- **App store, persisted**: one store, one namespaced slice per feature (`cart`, `saved`,
  `settings`…). Holds only user choices: ids, quantities, toggles.
- **Session store, not persisted**: toasts/notices, request logs, anything that changes
  often or shouldn't survive a restart. `persist` writes on every change, so this state
  would cost a disk write per update in the app store.

## Shape

```ts
type CartSlice = {
  lines: Record<number, number>; // id → quantity. No titles, no prices: those are server data.
  order: number[];               // insertion order, newest first
  actions: {
    added: (id: number) => void;
    removed: (id: number) => void;
    ordered: (lines: { id: number; quantity: number }[]) => void;
    cleared: () => void;
  };
};

type AppState = { cart: CartSlice; saved: SavedSlice };
```

Name actions as events (`added`, `ordered`, `toggled`), keep them next to their data,
created once inside the creator.

## One update helper, no-op safe

```ts
const useAppStore = create<AppState>()(
  persist(
    (set) => {
      // Touches one slice. Returning the slice unchanged returns the same state: nobody re-renders.
      const update = <K extends keyof AppState>(key: K, fn: (slice: AppState[K]) => AppState[K]) =>
        set((state) => {
          const next = fn(state[key]);
          return next === state[key] ? state : { [key]: next };
        });

      return {
        cart: {
          lines: {},
          order: [],
          actions: {
            added: (id) =>
              update('cart', (cart) => ({
                ...cart,
                lines: { ...cart.lines, [id]: (cart.lines[id] ?? 0) + 1 },
                order: cart.lines[id] ? cart.order : [id, ...cart.order],
              })),
            removed: (id) =>
              update('cart', (cart) => {
                if (!(id in cart.lines)) return cart; // no-op: same object
                const { [id]: _gone, ...lines } = cart.lines;
                return { ...cart, lines, order: cart.order.filter((x) => x !== id) };
              }),
            // After an order: remove only what was ordered; items added meanwhile stay.
            ordered: (ordered) =>
              update('cart', (cart) => {
                const lines = { ...cart.lines };
                for (const { id, quantity } of ordered) {
                  const left = (lines[id] ?? 0) - quantity;
                  if (left > 0) lines[id] = left;
                  else delete lines[id];
                }
                return { ...cart, lines, order: cart.order.filter((id) => id in lines) };
              }),
            cleared: () =>
              update('cart', (cart) => (cart.order.length ? { ...cart, lines: {}, order: [] } : cart)),
          },
        },
        saved: { /* … */ },
      };
    },
    {
      name: 'app:store',
      version: 1, // bump + migrate when a saved shape changes
      storage: createJSONStorage(() => kvStorage), // MMKV adapter, setup.md
      // Data only, never actions. Leave debug/failure switches out.
      partialize: (s) => ({
        cart: { lines: s.cart.lines, order: s.cart.order },
        saved: { ids: s.saved.ids },
      }),
      // Default merge is shallow and would replace each slice, actions included.
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<Record<keyof AppState, object>>;
        const next = { ...current };
        for (const key of Object.keys(current) as (keyof AppState)[]) {
          if (saved[key]) next[key] = { ...current[key], ...saved[key] } as never;
        }
        return next;
      },
    },
  ),
);
```

## Selector hooks: one value each

```ts
const useCartActions = () => useAppStore((s) => s.cart.actions);   // never changes
const useCartOrder = () => useAppStore((s) => s.cart.order);
const useCartQuantity = (id: number) => useAppStore((s) => s.cart.lines[id] ?? 0);
const useCartCount = () => useAppStore((s) => s.cart.order.length); // distinct items
```

- Return one value (a primitive or an existing reference). A new object or array built
  in a plain selector re-renders on every store change; use `useShallow` if you truly
  need several fields.
- Components that only call actions select `s.x.actions` and never re-render.
- Export hooks, not the store, to components. Code outside React (API client, mutation
  callbacks) uses `useAppStore.getState()`.

## Joining store ids with server data

```ts
const order = useCartOrder();
const lines = useCartLines();
const isFocused = useIsFocused();
const prices = useQueries({
  queries: order.map((id) => itemOptions(id)),
  combine: (results) => results.map((r) => r.data?.price), // derived, never stored
  subscribed: isFocused, // a tab that stays mounted stops listening while hidden
});
```

## Tests

- Reset the store between tests (`useAppStore.setState(initial, true)` with actions
  kept, or a factory).
- Test that a no-op action returns the same state object (no re-render).
- Test `partialize` output contains no functions and no session-only keys.
