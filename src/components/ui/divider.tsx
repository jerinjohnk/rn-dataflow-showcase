// A hairline rule between rows of a summary card.
import { View } from 'react-native';

import { size } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const Divider = () => {
  const theme = useTheme();
  return <View style={{ height: size.hairline, backgroundColor: theme.line }} />;
};

export { Divider };
