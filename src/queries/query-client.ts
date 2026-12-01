import NetInfo from '@react-native-community/netinfo';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';
import { AppState, Platform } from 'react-native';

import { kvStorage } from '@/lib/storage';
import { useAppStore } from '@/store/app-store';

import { PERSIST_MAX_AGE } from './cache-time';
import { registerMutationDefaults } from './products';

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: { persist?: boolean };
    mutationMeta: { persist?: boolean };
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
    },
    mutations: { networkMode: 'always', retry: 0 },
  },
});

registerMutationDefaults(queryClient);

const persister = createSyncStoragePersister({
  storage: kvStorage,
  key: 'freshcart:query-cache',
  throttleTime: 1000,
});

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

const startQueryManagers = () => {
  onlineManager.setEventListener((setOnline) => {
    let deviceOnline = true;
    const sync = () => setOnline(deviceOnline && !useAppStore.getState().lab.offline);
    const stopNetInfo = NetInfo.addEventListener((state) => {
      deviceOnline = state.isConnected !== false;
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

export { persistOptions, queryClient, startQueryManagers };
