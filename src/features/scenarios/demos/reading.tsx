// Demos about reading one product and what happens when that goes wrong: the first load,
// stale data, retries and 404s, and a background refresh that fails.
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { View } from 'react-native';

import { RefetchErrorBanner } from '@/components/feedback/refetch-error-banner';
import { Button } from '@/components/ui/button';
import { changeServerPrice } from '@/features/lab/server-actions';
import { productKeys, productOptions } from '@/queries/products';
import { useLabActions } from '@/store/hooks';
import { space } from '@/theme/tokens';

import { DemoProduct } from './demo-product';
import { ButtonRow, DEMO_PRODUCT, MISSING_PRODUCT_ID } from './demo-ui';

// Short enough to watch the pill turn from Fresh to Stale.
const DEMO_STALE_MS = 5_000;

// #region First load
const FirstLoadDemo = () => {
  const queryClient = useQueryClient();
  const query = useQuery(productOptions(DEMO_PRODUCT.firstLoad));
  return (
    <>
      <DemoProduct query={query} />
      <ButtonRow>
        <Button
          testID="demo-reset"
          label="Reset & load"
          icon="refresh"
          size="sm"
          onPress={() =>
            queryClient.resetQueries({ queryKey: productKeys.detail(DEMO_PRODUCT.firstLoad) })
          }
        />
      </ButtonRow>
    </>
  );
};
// #endregion

// #region Stale data
const StaleDemo = () => {
  const query = useQuery({ ...productOptions(DEMO_PRODUCT.stale), staleTime: DEMO_STALE_MS });
  return (
    <>
      <DemoProduct query={query} />
      <ButtonRow>
        <Button
          testID="demo-server-change"
          label="Change price on server"
          size="sm"
          variant="secondary"
          disabled={!query.data}
          onPress={() => query.data && changeServerPrice(query.data)}
        />
        <Button
          testID="demo-refetch"
          label="Refetch"
          icon="refresh"
          size="sm"
          onPress={() => query.refetch()}
        />
      </ButtonRow>
    </>
  );
};
// #endregion

// #region Errors and retries
const ErrorsDemo = () => {
  const queryClient = useQueryClient();
  const { failNextQueued } = useLabActions();
  const query = useQuery(productOptions(DEMO_PRODUCT.errors));
  return (
    <>
      <DemoProduct query={query} />
      <ButtonRow>
        <Button
          testID="demo-fail-3"
          label="Fail next 3"
          size="sm"
          variant="danger"
          onPress={() => failNextQueued(3)}
        />
        <Button
          testID="demo-reset"
          label="Reset & load"
          icon="refresh"
          size="sm"
          onPress={() =>
            queryClient.resetQueries({ queryKey: productKeys.detail(DEMO_PRODUCT.errors) })
          }
        />
        <Button
          testID="demo-404"
          label="Open a missing product"
          size="sm"
          variant="secondary"
          onPress={() =>
            router.push({
              pathname: '/product/[id]',
              params: { id: String(MISSING_PRODUCT_ID) },
            })
          }
        />
      </ButtonRow>
    </>
  );
};
// #endregion

// #region Refetch fails, data stays
const RefetchErrorDemo = () => {
  const { failNextQueued } = useLabActions();
  const options = productOptions(DEMO_PRODUCT.refetchError);
  const query = useQuery(options);
  return (
    <>
      {/* Full width like on a real screen: cancel the scenario screen's side padding. */}
      <View style={{ marginHorizontal: -space.xl }}>
        <RefetchErrorBanner query={query} queryKey={options.queryKey} />
      </View>
      <DemoProduct query={query} />
      <ButtonRow>
        <Button
          testID="demo-fail-3"
          label="Fail next 3"
          size="sm"
          variant="danger"
          onPress={() => failNextQueued(3)}
        />
        <Button
          testID="demo-refetch"
          label="Refetch"
          icon="refresh"
          size="sm"
          onPress={() => query.refetch()}
        />
      </ButtonRow>
    </>
  );
};
// #endregion

export { ErrorsDemo, FirstLoadDemo, RefetchErrorDemo, StaleDemo };
