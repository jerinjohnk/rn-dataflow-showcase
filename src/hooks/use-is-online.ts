import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

const subscribe = (notify: () => void) => onlineManager.subscribe(notify);
const getSnapshot = () => onlineManager.isOnline();

const useIsOnline = () => useSyncExternalStore(subscribe, getSnapshot);

export { useIsOnline };
