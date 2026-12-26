// The only Text in the app: `variant` picks a size from the type scale, `tone` a colour from the
// theme, so no screen sets font sizes or colours by hand.
import { Text as RNText, type TextProps } from 'react-native';

import { type Palette, type as typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Props = TextProps & {
  variant?: keyof typeof typeScale;
  tone?: keyof Pick<
    Palette,
    | 'ink'
    | 'inkMuted'
    | 'inkFaint'
    | 'accent'
    | 'onAccent'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
  >;
};

const Text = ({ variant = 'body', tone = 'ink', style, ...rest }: Props) => {
  const theme = useTheme();
  return <RNText {...rest} style={[typeScale[variant], { color: theme[tone] }, style]} />;
};

export { Text };
