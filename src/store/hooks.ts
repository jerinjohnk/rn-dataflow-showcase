// The only way components read the stores: one small hook per value. Each selector
// returns one primitive or one stable reference, so a component re-renders only when
// the thing it shows changes, never because a neighbouring field did.
import { useAppStore } from './app-store';
import { useSessionStore } from './session-store';

// #region Cart
// #region c1:atomic-selectors
const useCartActions = () => useAppStore((s) => s.cart.actions);
const useCartOrder = () => useAppStore((s) => s.cart.order);
const useCartQuantity = (id: number) => useAppStore((s) => s.cart.lines[id] ?? 0);
// #endregion c1:atomic-selectors
const useCartLines = () => useAppStore((s) => s.cart.lines);
const useCartProductCount = () => useAppStore((s) => s.cart.order.length);
// #endregion

// #region Saved
const useSavedActions = () => useAppStore((s) => s.saved.actions);
const useSavedIds = () => useAppStore((s) => s.saved.ids);
const useIsSaved = (id: number) => useAppStore((s) => s.saved.ids.includes(id));
// #endregion

// #region Network Lab
const useLabActions = () => useAppStore((s) => s.lab.actions);
const useLatency = () => useAppStore((s) => s.lab.latencyMs);
const useFailNext = () => useAppStore((s) => s.lab.failNext);
const useFailAll = () => useAppStore((s) => s.lab.failAll);
const useLabOffline = () => useAppStore((s) => s.lab.offline);
const useRenderFlash = () => useAppStore((s) => s.lab.renderFlash);

const useServerActions = () => useAppStore((s) => s.server.actions);
const useServerPatchCount = () => useAppStore((s) => Object.keys(s.server.patches).length);
// #endregion

// #region Session: notices, request log, ticker
const useNotices = () => useSessionStore((s) => s.notices.list);
const useNoticeActions = () => useSessionStore((s) => s.notices.actions);

// A hidden screen reads a constant empty list, so it stops re-rendering on every request.
// #region c1:request-log
const NO_ENTRIES: never[] = [];

const useRequestLog = (active: boolean) =>
  useSessionStore((s) => (active ? s.netlog.entries : NO_ENTRIES));
// #endregion c1:request-log

// #region c2:zustand-selectors
const useTickerPrice = (index: number) => useSessionStore((s) => s.ticker.prices[index] ?? 0);
const useTickerActions = () => useSessionStore((s) => s.ticker.actions);
// #endregion c2:zustand-selectors
// #endregion

export {
  useCartActions,
  useCartLines,
  useCartOrder,
  useCartProductCount,
  useCartQuantity,
  useFailAll,
  useFailNext,
  useIsSaved,
  useLabActions,
  useLabOffline,
  useLatency,
  useNoticeActions,
  useNotices,
  useRenderFlash,
  useRequestLog,
  useSavedActions,
  useSavedIds,
  useServerActions,
  useServerPatchCount,
  useTickerActions,
  useTickerPrice,
};
