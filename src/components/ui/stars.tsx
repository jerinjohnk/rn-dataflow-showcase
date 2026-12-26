// A five-star rating. Without `onChange` it is one image to screen readers ("Rated 4.5 out of 5");
// with it, each star is a button that sets the rating.
import { Pressable, View } from 'react-native';

import { size as sizes, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Icon } from './icon';

type Props = { value: number; size?: number; onChange?: (value: number) => void };

const STARS = [1, 2, 3, 4, 5];

const Stars = ({ value, size = sizes.icon.sm, onChange }: Props) => {
  const theme = useTheme();
  const isEditable = Boolean(onChange);
  const filledCount = Math.round(value);
  return (
    <View
      accessible={!isEditable}
      accessibilityRole={isEditable ? undefined : 'image'}
      accessibilityLabel={isEditable ? undefined : `Rated ${value.toFixed(1)} out of 5`}
      style={{ flexDirection: 'row', gap: isEditable ? space.sm : space.xxs }}
    >
      {STARS.map((star) => {
        const icon = (
          <Icon name={star <= filledCount ? 'starFill' : 'star'} size={size} color={theme.warning} />
        );
        return onChange ? (
          <Pressable
            key={star}
            accessibilityRole="button"
            accessibilityState={{ selected: star === filledCount }}
            accessibilityLabel={`${star} stars`}
            hitSlop={sizes.hitSlop.sm}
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
