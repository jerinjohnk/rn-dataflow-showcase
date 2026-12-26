// A stack inside the search tab, so the native search bar can live in its header.
import { Stack } from 'expo-router';

const SearchLayout = () => (
  <Stack
    screenOptions={{ headerLargeTitle: true, headerShadowVisible: false, headerTransparent: false }}
  >
    <Stack.Screen name="index" options={{ title: 'Search' }} />
  </Stack>
);

export default SearchLayout;
