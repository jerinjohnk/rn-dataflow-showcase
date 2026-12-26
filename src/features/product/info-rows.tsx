// Shipping, warranty and returns. The icons show at once; the text needs the full product,
// so it stays a skeleton while the page is still on the list's placeholder summary.
import { View } from 'react-native';

import type { Product } from '@/api/schemas';
import { Icon, type IconName } from '@/components/ui/icon';
import { Panel } from '@/components/ui/panel';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { size, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type InfoKey = 'shippingInformation' | 'warrantyInformation' | 'returnPolicy';

const ROWS: { key: InfoKey; icon: IconName }[] = [
  { key: 'shippingInformation', icon: 'truck' },
  { key: 'warrantyInformation', icon: 'shield' },
  { key: 'returnPolicy', icon: 'return' },
];

const InfoRows = ({ product, loading }: { product: Product; loading: boolean }) => {
  const theme = useTheme();
  return (
    <Panel>
      {ROWS.map(({ key, icon }) => (
        <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Icon name={icon} size={size.icon.lg} color={theme.inkMuted} />
          {loading ? (
            <Skeleton width="65%" height={size.skeleton.text} />
          ) : (
            <Text variant="body" style={{ flex: 1 }}>
              {product[key] ?? '—'}
            </Text>
          )}
        </View>
      ))}
    </Panel>
  );
};

export { InfoRows };
