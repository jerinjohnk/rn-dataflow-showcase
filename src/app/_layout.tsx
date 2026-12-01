import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { NoticeHost } from '@/components/feedback/notice-host';
import { persistOptions, queryClient, startQueryManagers } from '@/queries/query-client';
import { palettes } from '@/theme/tokens';

startQueryManagers();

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

const RootLayout = () => {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={persistOptions}
      onSuccess={() => {
        queryClient.resumePausedMutations();
      }}
    >
      <ThemeProvider value={navTheme(scheme)}>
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
              sheetAllowedDetents: [0.62, 1],
              sheetGrabberVisible: true,
              sheetCornerRadius: 28,
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="order/[id]"
            options={{ title: 'Order placed', headerBackVisible: false, gestureEnabled: false }}
          />
          <Stack.Screen name="scenario/[id]" options={{ title: '' }} />
        </Stack>
        <NoticeHost />
      </ThemeProvider>
    </PersistQueryClientProvider>
  );
};

export default RootLayout;
