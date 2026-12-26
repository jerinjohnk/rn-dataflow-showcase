// TanStack Query's own online flag, so the UI agrees with what queries do (pause when offline).
import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

const subscribe = (notify: () => void) => onlineManager.subscribe(notify);
const getSnapshot = () => onlineManager.isOnline();

const useIsOnline = () => useSyncExternalStore(subscribe, getSnapshot);

export { useIsOnline };
