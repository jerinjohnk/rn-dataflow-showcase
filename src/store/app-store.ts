// What the user chose, kept on disk: cart, saved items, Network Lab switches. One Zustand
// store split into namespaced slices (`cart`, `saved`, `lab`, `server`); each slice keeps
// its actions next to its data, created once, so components can select them without
// re-rendering. Server data never lives here: that's TanStack Query's job.
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Review } from '@/api/schemas';
import { kvStorage } from '@/lib/storage';

// #region Types
type ServerPatch = { price?: number; stock?: number; rating?: number; reviews?: Review[] };

type CartSlice = {
  // product id → quantity, plus the order the products were added in (newest first)
  lines: Record<number, number>;
  order: number[];
  actions: {
    added: (id: number) => void;
    quantityChanged: (id: number, quantity: number) => void;
    removed: (id: number) => void;
    cleared: () => void;
    ordered: (lines: { id: number; quantity: number }[]) => void;
  };
};

type SavedSlice = {
  ids: number[];
  actions: { toggled: (id: number) => void };
};

type LabSlice = {
  latencyMs: number;
  failNext: number;
  failAll: boolean;
  offline: boolean;
  renderFlash: boolean;
  actions: {
    latencyChanged: (ms: number) => void;
    failNextQueued: (count: number) => void;
    failNextConsumed: () => void;
    failAllToggled: () => void;
    offlineToggled: () => void;
    renderFlashToggled: () => void;
  };
};

// Writes DummyJSON accepts but forgets; see src/api/products.ts, "Fake server state".
type ServerSlice = {
  patches: Record<number, ServerPatch>;
  actions: {
    patched: (id: number, patch: ServerPatch) => void;
    reset: () => void;
  };
};

type AppState = {
  cart: CartSlice;
  saved: SavedSlice;
  lab: LabSlice;
  server: ServerSlice;
};
// #endregion

const useAppStore = create<AppState>()(
  persist(
    (set) => {
      // Every action goes through `update`: it touches one slice, and returning the slice
      // unchanged skips the update, so no selector re-runs for a no-op.
      // #region c1:store-update
      const update = <K extends keyof AppState>(key: K, fn: (slice: AppState[K]) => AppState[K]) =>
        set((state) => {
          const next = fn(state[key]);
          return next === state[key] ? state : { [key]: next };
        });
      // #endregion c1:store-update

      return {
        // #region Cart slice
        cart: {
          lines: {},
          order: [],
          actions: {
            // #region c1:cart-added
            added: (id) =>
              update('cart', (cart) => ({
                ...cart,
                lines: { ...cart.lines, [id]: (cart.lines[id] ?? 0) + 1 },
                order: cart.lines[id] ? cart.order : [id, ...cart.order],
              })),
            // #endregion c1:cart-added
            quantityChanged: (id, quantity) =>
              update('cart', (cart) => {
                if (cart.lines[id] === quantity) return cart;
                if (quantity <= 0) {
                  const { [id]: _removed, ...lines } = cart.lines;
                  return { ...cart, lines, order: cart.order.filter((x) => x !== id) };
                }
                return { ...cart, lines: { ...cart.lines, [id]: quantity } };
              }),
            removed: (id) =>
              update('cart', (cart) => {
                if (!(id in cart.lines)) return cart;
                const { [id]: _removed, ...lines } = cart.lines;
                return { ...cart, lines, order: cart.order.filter((x) => x !== id) };
              }),
            // #region c1:cart-ordered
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
            // #endregion c1:cart-ordered
            cleared: () =>
              update('cart', (cart) =>
                cart.order.length ? { ...cart, lines: {}, order: [] } : cart,
              ),
          },
        },
        // #endregion

        // #region Saved slice
        saved: {
          ids: [],
          actions: {
            toggled: (id) =>
              update('saved', (saved) => ({
                ...saved,
                ids: saved.ids.includes(id)
                  ? saved.ids.filter((x) => x !== id)
                  : [id, ...saved.ids],
              })),
          },
        },
        // #endregion

        // #region Lab slice
        lab: {
          latencyMs: 0,
          failNext: 0,
          failAll: false,
          offline: false,
          renderFlash: false,
          actions: {
            latencyChanged: (ms) =>
              update('lab', (lab) => (lab.latencyMs === ms ? lab : { ...lab, latencyMs: ms })),
            failNextQueued: (count) =>
              update('lab', (lab) => ({ ...lab, failNext: lab.failNext + count })),
            failNextConsumed: () =>
              update('lab', (lab) => (lab.failNext ? { ...lab, failNext: lab.failNext - 1 } : lab)),
            failAllToggled: () => update('lab', (lab) => ({ ...lab, failAll: !lab.failAll })),
            offlineToggled: () => update('lab', (lab) => ({ ...lab, offline: !lab.offline })),
            renderFlashToggled: () =>
              update('lab', (lab) => ({ ...lab, renderFlash: !lab.renderFlash })),
          },
        },
        // #endregion

        // #region Server slice
        server: {
          patches: {},
          actions: {
            patched: (id, patch) =>
              update('server', (server) => ({
                ...server,
                patches: { ...server.patches, [id]: { ...server.patches[id], ...patch } },
              })),
            reset: () => update('server', (server) => ({ ...server, patches: {} })),
          },
        },
        // #endregion
      };
    },
    {
      // Only data is saved, never actions. The failure switches are left out on purpose:
      // a restart should never come back to a server that fails every request.
      // #region c1:persist-config
      name: 'freshcart:app',
      version: 1,
      storage: createJSONStorage(() => kvStorage),
      partialize: (state) => ({
        cart: { lines: state.cart.lines, order: state.cart.order },
        saved: { ids: state.saved.ids },
        lab: {
          latencyMs: state.lab.latencyMs,
          offline: state.lab.offline,
          renderFlash: state.lab.renderFlash,
        },
        server: { patches: state.server.patches },
      }),
      // #endregion c1:persist-config
      // The default merge is shallow and would replace each slice, actions included.
      // Merging one level down keeps the actions and restores only the saved fields.
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<Record<keyof AppState, object>>;
        return {
          ...current,
          cart: { ...current.cart, ...saved.cart },
          saved: { ...current.saved, ...saved.saved },
          lab: { ...current.lab, ...saved.lab },
          server: { ...current.server, ...saved.server },
        };
      },
    },
  ),
);

// For code outside React (API client, mutation callbacks) that reads or acts once.
const getAppState = () => useAppStore.getState();

export { getAppState, useAppStore };
export type { ServerPatch };
