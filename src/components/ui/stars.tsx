import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme/use-theme';

import { Icon } from './icon';

type Props = { value: number; size?: number; onChange?: (value: number) => void };

const STARS = [1, 2, 3, 4, 5];

const Stars = ({ value, size = 14, onChange }: Props) => {
  const theme = useTheme();
  return (
    <View
      accessible={!onChange}
      accessibilityRole={onChange ? undefined : 'image'}
      accessibilityLabel={onChange ? undefined : `Rated ${value.toFixed(1)} out of 5`}
      style={{ flexDirection: 'row', gap: onChange ? 8 : 2 }}
    >
      {STARS.map((star) => {
        const icon = (
          <Icon
            name={star <= Math.round(value) ? 'starFill' : 'star'}
            size={size}
            color={theme.warning}
          />
        );
        return onChange ? (
          <Pressable
            key={star}
            accessibilityRole="button"
            accessibilityState={{ selected: star === Math.round(value) }}
            accessibilityLabel={`${star} stars`}
            hitSlop={4}
            onPress={() => onChange(star)}
          >
            {icon}
          </Pressable>
        ) : (
          <View key={star}>{icon}</View>
        );
      })}
    </View>
  );
};

export { Stars };
