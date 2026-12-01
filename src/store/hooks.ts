import { useAppStore } from './app-store';
import { useSessionStore } from './session-store';

const useCartActions = () => useAppStore((s) => s.cart.actions);
const useCartOrder = () => useAppStore((s) => s.cart.order);
const useCartQuantity = (id: number) => useAppStore((s) => s.cart.lines[id] ?? 0);
const useCartLines = () => useAppStore((s) => s.cart.lines);
const useCartProductCount = () => useAppStore((s) => s.cart.order.length);

const useSavedActions = () => useAppStore((s) => s.saved.actions);
const useSavedIds = () => useAppStore((s) => s.saved.ids);
const useIsSaved = (id: number) => useAppStore((s) => s.saved.ids.includes(id));

const useLabActions = () => useAppStore((s) => s.lab.actions);
const useLatency = () => useAppStore((s) => s.lab.latencyMs);
const useFailNext = () => useAppStore((s) => s.lab.failNext);
const useFailAll = () => useAppStore((s) => s.lab.failAll);
const useLabOffline = () => useAppStore((s) => s.lab.offline);
const useRenderFlash = () => useAppStore((s) => s.lab.renderFlash);

const useServerActions = () => useAppStore((s) => s.server.actions);
const useServerPatchCount = () => useAppStore((s) => Object.keys(s.server.patches).length);

const useNotices = () => useSessionStore((s) => s.notices.list);
const useNoticeActions = () => useSessionStore((s) => s.notices.actions);

const NO_ENTRIES: never[] = [];

const useRequestLog = (active: boolean) =>
  useSessionStore((s) => (active ? s.netlog.entries : NO_ENTRIES));

export {
  useCartActions,
  useCartProductCount,
  useCartLines,
  useCartOrder,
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
};
