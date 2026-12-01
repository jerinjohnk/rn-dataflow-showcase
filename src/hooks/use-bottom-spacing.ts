import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@/theme/tokens';

const useBottomSpacing = (extra: number = space.xl) => useSafeAreaInsets().bottom + extra;

export { useBottomSpacing };
