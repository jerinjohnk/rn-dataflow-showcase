// The rounded surface card most sections sit in, with an optional title and caption.
import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { Text } from './text';

type Props = {
  title?: string;
  caption?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const Panel = ({ title, caption, children, style }: Props) => {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.surface,
          borderRadius: radius.lg,
          padding: space.lg,
          gap: space.md,
        },
        style,
      ]}
    >
      {title ? (
        <View style={{ gap: space.xxs }}>
          <Text variant="heading">{title}</Text>
          {caption ? (
            <Text variant="caption" tone="inkMuted">
              {caption}
            </Text>
          ) : null}
        </View>
      ) : null}
      {children}
    </View>
  );
};

export { Panel };
