// Chapter 3's four lists: the same three rows rendered four ways, so you can see what React
// Compiler caches in a list row, what breaks the cache, and what memo adds. Each row counts how
// often its function runs; each card counts how often it actually renders.
import { mutationOptions, useMutation } from '@tanstack/react-query';
import { memo, type ReactElement } from 'react';
import { FlatList, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useRenderFlash } from '@/hooks/use-render-flash';
import { formatPrice } from '@/lib/format';
import { radius, space } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { useRenderCount, type Variant } from './render-counts';

// #region Data
type RowProduct = { id: number; title: string; price: number };

const PRODUCTS: readonly RowProduct[] = [
  { id: 1, title: 'Sourdough loaf', price: 4.5 },
  { id: 2, title: 'Oat milk', price: 2.25 },
  { id: 3, title: 'Blueberries', price: 3.8 },
];

const PRODUCT_IDS = PRODUCTS.map((product) => product.id);

// Resolves on the device, so the chapter works offline and never touches the network.
const saveMutation = mutationOptions({
  mutationKey: ['c3', 'save'],
  mutationFn: (id: number) => Promise.resolve(id),
  networkMode: 'always',
});
// #endregion Data

// #region Card
type CardProps = { variant: Variant; product: RowProduct; onSave: () => void };

const RowCard = ({ variant, product, onSave }: CardProps) => {
  useRenderCount(variant, 'card', product.id);
  const theme = useTheme();
  const flashStyle = useRenderFlash();
  return (
    <Animated.View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.md,
          padding: space.sm,
          borderRadius: radius.md,
          backgroundColor: theme.surfaceAlt,
        },
        flashStyle,
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{product.title}</Text>
        <Text variant="caption" tone="inkMuted">
          {formatPrice(product.price)}
        </Text>
      </View>
      <Button label="Save" size="sm" variant="ghost" onPress={onSave} />
    </Animated.View>
  );
};
// #endregion Card

// #region Rows
type RowProps = { product: RowProduct };

// #region c3:destructured-row
const DestructuredRow = ({ product }: RowProps) => {
  useRenderCount('destructured', 'row', product.id);
  const { mutate } = useMutation(saveMutation);
  return <RowCard variant="destructured" product={product} onSave={() => mutate(product.id)} />;
};
// #endregion c3:destructured-row

// #region c3:whole-object-row
const WholeObjectRow = ({ product }: RowProps) => {
  useRenderCount('wholeObject', 'row', product.id);
  const mutation = useMutation(saveMutation);
  return (
    <RowCard variant="wholeObject" product={product} onSave={() => mutation.mutate(product.id)} />
  );
};
// #endregion c3:whole-object-row

// memo here is the comparison this chapter measures, not a recommendation.
// #region c3:memo-row
const MemoRowBody = ({ product }: RowProps) => {
  useRenderCount('memoRow', 'row', product.id);
  const mutation = useMutation(saveMutation);
  return <RowCard variant="memoRow" product={product} onSave={() => mutation.mutate(product.id)} />;
};

const MemoRow = memo(MemoRowBody);
// #endregion c3:memo-row

const InlineCallbackRowBody = ({ product, onSave }: RowProps & { onSave: () => void }) => {
  useRenderCount('inlineCallback', 'row', product.id);
  return <RowCard variant="inlineCallback" product={product} onSave={onSave} />;
};

const InlineCallbackRow = memo(InlineCallbackRowBody);
// #endregion Rows

// #region Lists
// `renders` changes on every "Re-render parent" press. FlatList calls renderItem again for
// every row when extraData changes, the same as a refetch or a parent state change would.
type ListProps = { renders: number };

// #region c3:parent-list
const ParentList = ({ renders, renderItem }: ListProps & { renderItem: RenderRow }) => (
  <FlatList
    data={PRODUCTS}
    extraData={renders}
    keyExtractor={(product) => String(product.id)}
    renderItem={({ item }) => renderItem(item)}
    scrollEnabled={false}
    contentContainerStyle={{ gap: space.xs }}
  />
);
// #endregion c3:parent-list

type RenderRow = (product: RowProduct) => ReactElement;

const DestructuredList = ({ renders }: ListProps) => (
  <ParentList renders={renders} renderItem={(product) => <DestructuredRow product={product} />} />
);

const WholeObjectList = ({ renders }: ListProps) => (
  <ParentList renders={renders} renderItem={(product) => <WholeObjectRow product={product} />} />
);

const MemoList = ({ renders }: ListProps) => (
  <ParentList renders={renders} renderItem={(product) => <MemoRow product={product} />} />
);

// #region c3:inline-callback
const InlineCallbackList = ({ renders }: ListProps) => {
  const { mutate } = useMutation(saveMutation);
  return (
    <ParentList
      renders={renders}
      renderItem={(product) => (
        <InlineCallbackRow product={product} onSave={() => mutate(product.id)} />
      )}
    />
  );
};
// #endregion c3:inline-callback

const LISTS: Record<Variant, (props: ListProps) => ReactElement> = {
  destructured: DestructuredList,
  wholeObject: WholeObjectList,
  memoRow: MemoList,
  inlineCallback: InlineCallbackList,
};
// #endregion Lists

export { LISTS, PRODUCT_IDS };
