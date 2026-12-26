const mockMemory = new Map<string, string>();

jest.mock('@/lib/storage', () => ({
  kvStorage: {
    getItem: (key: string) => mockMemory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      mockMemory.set(key, value);
    },
    removeItem: (key: string) => {
      mockMemory.delete(key);
    },
  },
}));

jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock.js'),
);

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useFocusEffect: jest.fn(),
  useIsFocused: () => true,
}));

beforeEach(() => {
  mockMemory.clear();
  globalThis.fetch = jest.fn(() => Promise.reject(new Error('Tests must not hit the network')));
});
