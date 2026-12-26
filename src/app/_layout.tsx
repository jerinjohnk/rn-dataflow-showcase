// The root: restores the persisted query cache, then replays any writes queued while offline.
// Also sets the navigation theme from our palette and registers every stack screen.
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import { ReducedMotionConfig, ReduceMotion } from 'react-native-reanimated';

import { NoticeHost } from '@/components/feedback/notice-host';
import { persistOptions, queryClient, startQueryManagers } from '@/queries/query-client';
import { palettes, radius } from '@/theme/tokens';

startQueryManagers();

// The checkout sheet opens at 62% height and can be dragged to full.
const CHECKOUT_DETENTS = [0.62, 1];

// #region Theme
const navTheme = (scheme: 'light' | 'dark') => {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const palette = palettes[scheme];
  return {
    ...base,
    colors: {
      ...base.colors,
      background: palette.background,
      card: palette.background,
      text: palette.ink,
      primary: palette.accent,
      border: palette.line,
    },
  };
};
// #endregion Theme

// #region Layout
const RootLayout = () => {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return (
    // #region c1:persist-provider
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={persistOptions}
      onSuccess={() => {
        queryClient.resumePausedMutations();
      }}
    >
      {/* #endregion c1:persist-provider */}
      <ThemeProvider value={navTheme(scheme)}>
        <ReducedMotionConfig mode={ReduceMotion.System} />
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{ headerBackButtonDisplayMode: 'minimal', headerShadowVisible: false }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="product/[id]/index"
            options={{ headerTransparent: true, title: '' }}
          />
          <Stack.Screen name="product/[id]/reviews" options={{ title: 'Reviews' }} />
          <Stack.Screen name="category/[slug]" options={{ title: '' }} />
          <Stack.Screen
            name="checkout"
            options={{
              presentation: 'formSheet',
              sheetAllowedDetents: CHECKOUT_DETENTS,
              sheetGrabberVisible: true,
              sheetCornerRadius: radius.xl,
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="order/[id]"
            options={{ title: 'Order placed', headerBackVisible: false, gestureEnabled: false }}
          />
          <Stack.Screen name="scenario/[id]" options={{ title: '' }} />
          <Stack.Screen
            name="chapters/c2-store-frames"
            options={{ title: 'Where your frames go' }}
          />
          <Stack.Screen
            name="chapters/c3-compiler-rows"
            options={{ title: 'Rows under React Compiler' }}
          />
          <Stack.Screen
            name="chapters/c4-journey-migration"
            options={{ title: 'Journey by journey' }}
          />
        </Stack>
        <NoticeHost />
      </ThemeProvider>
    </PersistQueryClientProvider>
  );
};
// #endregion Layout

export default RootLayout;
