// What every demo shares: the product each one uses, and a row for its buttons.
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { space } from '@/theme/tokens';

// One product per demo, so failing or resetting one demo never changes what another shows.
const DEMO_PRODUCT = {
  firstLoad: 100,
  stale: 123,
  errors: 78,
  refetchError: 140,
  offlineReviews: 160,
  optimisticReviews: 152,
  polling: 101,
  dependent: 80,
  parallel: [99, 103, 107, 147],
  prefetch: 105,
  lateResultCart: [99, 100],
};

// A product id DummyJSON doesn't have.
const MISSING_PRODUCT_ID = 9999;

const ButtonRow = ({ children }: { children: ReactNode }) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>{children}</View>
);

export { ButtonRow, DEMO_PRODUCT, MISSING_PRODUCT_ID };
