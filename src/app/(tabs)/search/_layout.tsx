import { Stack } from 'expo-router';

const SearchLayout = () => (
  <Stack
    screenOptions={{ headerLargeTitle: true, headerShadowVisible: false, headerTransparent: false }}
  >
    <Stack.Screen name="index" options={{ title: 'Search' }} />
  </Stack>
);

export default SearchLayout;
