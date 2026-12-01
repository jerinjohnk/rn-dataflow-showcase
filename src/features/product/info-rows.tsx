import { View } from 'react-native';

import type { Product } from '@/api/schemas';
import { Icon, type IconName } from '@/components/ui/icon';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const ROWS: {
  key: 'shippingInformation' | 'warrantyInformation' | 'returnPolicy';
  icon: IconName;
}[] = [
  { key: 'shippingInformation', icon: 'truck' },
  { key: 'warrantyInformation', icon: 'shield' },
  { key: 'returnPolicy', icon: 'return' },
];

const InfoRows = ({ product, loading }: { product: Product; loading: boolean }) => {
  const theme = useTheme();
  return (
    <View
      style={{
        backgroundColor: theme.surface,
        borderRadius: radius.lg,
        padding: space.lg,
        gap: space.md,
      }}
    >
      {ROWS.map(({ key, icon }) => (
        <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Icon name={icon} size={18} color={theme.inkMuted} />
          {loading ? (
            <Skeleton width="65%" height={14} />
          ) : (
            <Text variant="body" style={{ flex: 1 }}>
              {product[key] ?? '—'}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
};

export { InfoRows };
