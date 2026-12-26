// One icon component for both platforms: SF Symbols on iOS, Material Symbols on Android.
// Icons are decoration here, hidden from screen readers; the control around them carries the label.
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ColorValue } from 'react-native';

import { size as sizes } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

// #region Icon names
const icons = {
  heart: { ios: 'heart', android: 'favorite_border' },
  heartFill: { ios: 'heart.fill', android: 'favorite' },
  bag: { ios: 'bag', android: 'shopping_bag' },
  bagFill: { ios: 'bag.fill', android: 'shopping_bag' },
  plus: { ios: 'plus', android: 'add' },
  minus: { ios: 'minus', android: 'remove' },
  check: { ios: 'checkmark', android: 'check' },
  warning: { ios: 'exclamationmark.triangle.fill', android: 'warning' },
  wifiOff: { ios: 'wifi.slash', android: 'wifi_off' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh' },
  star: { ios: 'star', android: 'star_border' },
  starFill: { ios: 'star.fill', android: 'star' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right' },
  chevronLeft: { ios: 'chevron.left', android: 'chevron_left' },
  close: { ios: 'xmark', android: 'close' },
  clock: { ios: 'clock', android: 'schedule' },
  bolt: { ios: 'bolt.fill', android: 'bolt' },
  trash: { ios: 'trash', android: 'delete' },
  search: { ios: 'magnifyingglass', android: 'search' },
  flask: { ios: 'flask', android: 'science' },
  truck: { ios: 'shippingbox', android: 'local_shipping' },
  shield: { ios: 'checkmark.shield', android: 'verified_user' },
  return: { ios: 'arrow.uturn.left', android: 'undo' },
  info: { ios: 'info.circle', android: 'info' },
  cloud: { ios: 'icloud.and.arrow.up', android: 'cloud_upload' },
  sparkles: { ios: 'sparkles', android: 'auto_awesome' },
  play: { ios: 'play.fill', android: 'play_arrow' },
  pause: { ios: 'pause.fill', android: 'pause' },
} as const satisfies Record<string, { ios: string; android: string }>;

type IconName = keyof typeof icons;
// #endregion Icon names

// #region Component
type Props = {
  name: IconName;
  size?: number;
  color?: ColorValue;
  weight?: SymbolViewProps['weight'];
};

const Icon = ({ name, size = sizes.icon.default, color, weight }: Props) => {
  const theme = useTheme();
  return (
    <SymbolView
      name={icons[name] as SymbolViewProps['name']}
      size={size}
      tintColor={color ?? theme.ink}
      weight={weight}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size }}
    />
  );
};
// #endregion Component

export { Icon };
export type { IconName };
