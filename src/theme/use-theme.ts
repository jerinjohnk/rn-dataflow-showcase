import { useColorScheme } from 'react-native';

import { palettes } from './tokens';

const useTheme = () => palettes[useColorScheme() === 'dark' ? 'dark' : 'light'];

export { useTheme };
