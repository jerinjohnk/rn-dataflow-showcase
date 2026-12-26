// The QueryClient and the three things around it: defaults for every query, which queries
// are saved to disk for a cold start, and how Query learns that the device went offline
// or the app went to the background. Read this file first.
import NetInfo from '@react-native-community/netinfo';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';
import { AppState, Platform } from 'react-native';

import { kvStorage } from '@/lib/storage';
import { useAppStore } from '@/store/app-store';

import { autoRetryInterval } from './auto-retry';
import { PERSIST_MAX_AGE } from './cache-time';
import { registerMutationDefaults } from './products';

// #region Types
// Lets `meta: { persist: true }` type-check on any query or mutation.
declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: { persist?: boolean };
    mutationMeta: { persist?: boolean };
  }
}
// #endregion

// #region Client
// #region c1:query-client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
      refetchInterval: autoRetryInterval,
    },
    mutations: { networkMode: 'always', retry: 0 },
  },
});
// #endregion c1:query-client
registerMutationDefaults(queryClient);
// #endregion

// #region Persistence
// Writes to disk at most once a second, however often the cache changes.
const persister = createSyncStoragePersister({
  storage: kvStorage,
  key: 'freshcart:query-cache',
  throttleTime: 1000,
});

// Bump `buster` when a saved shape changes, so old caches are dropped instead of misread.
// #region c1:persist-options
const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister,
  maxAge: PERSIST_MAX_AGE,
  buster: 'v2',
  hydrateOptions: { defaultOptions: { queries: { gcTime: PERSIST_MAX_AGE } } },
  dehydrateOptions: {
    shouldDehydrateQuery: (query) =>
      query.state.status === 'success' && Boolean(query.meta?.persist),
    shouldDehydrateMutation: (mutation) =>
      mutation.state.isPaused && Boolean(mutation.meta?.persist),
  },
};
// #endregion c1:persist-options
// #endregion

// #region Online and focus
// The device is online only if NetInfo says so and the Lab's Offline switch is off.
// "Focus" on a phone means the app is in the foreground.
// #region c1:query-managers
const startQueryManagers = () => {
  onlineManager.setEventListener((setOnline) => {
    let deviceOnline = true;
    const sync = () => setOnline(deviceOnline && !useAppStore.getState().lab.offline);
    const stopNetInfo = NetInfo.addEventListener((state) => {
      // Wi-Fi without internet (a hotel login page, a dead router) counts as offline.
      // null means "not checked yet", so it stays online until we know.
      deviceOnline = state.isConnected !== false && state.isInternetReachable !== false;
      sync();
    });
    const stopLab = useAppStore.subscribe((state, prev) => {
      if (state.lab.offline !== prev.lab.offline) sync();
    });
    return () => {
      stopNetInfo();
      stopLab();
    };
  });

  focusManager.setEventListener((setFocused) => {
    if (Platform.OS === 'web') return undefined;
    const sub = AppState.addEventListener('change', (status) => setFocused(status === 'active'));
    return () => sub.remove();
  });
};
// #endregion c1:query-managers
// #endregion

export { persistOptions, queryClient, startQueryManagers };
