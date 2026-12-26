// The same 100-row price list four ways: React state, Zustand, Redux Toolkit and a
// Reanimated shared value. Every version gets identical updates from useTicker; only where
// the prices live changes, and the meters show what that costs.
import { Profiler, useEffect, useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { Provider } from 'react-redux';

import { Text } from '@/components/ui/text';
import { useTickerActions, useTickerPrice } from '@/store/hooks';
import { size, space, type as typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { countTick, onListRender, useRowCommitCounter } from './meters';
import { createTickerStore, ticked, useReduxTickerPrice } from './redux-ticker';
import {
  barScale,
  createRandom,
  formatTick,
  initialPrices,
  nextPrices,
  ROW_COUNT,
  SEED,
  type BenchConfig,
  type Mode,
} from './ticker';

// #region Shared setup
// Every mode starts from the same prices, so their numbers can be compared.
const START = initialPrices(ROW_COUNT, createRandom(SEED));
const INDEXES = START.map((_price, index) => index);

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

type ListProps = { config: BenchConfig; active: boolean };
// #endregion

// #region c2:driver
const useTicker = (
  write: (prices: number[]) => void,
  { rate, changes }: BenchConfig,
  active: boolean,
) => {
  useEffect(() => {
    if (!active) return;
    const random = createRandom(SEED + 1);
    let prices = START;
    const timer = setInterval(() => {
      prices = nextPrices(prices, changes, random);
      write(prices);
      countTick();
    }, 1000 / rate);
    return () => clearInterval(timer);
  }, [active, changes, rate, write]);
};
// #endregion c2:driver

// #region Row parts
const RowFrame = ({ index, children }: { index: number; children: React.ReactNode }) => (
  <View
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      height: size.ticker.row,
    }}
  >
    <Text variant="mono" tone="inkFaint" style={{ width: size.ticker.index }}>
      {`#${index + 1}`}
    </Text>
    {children}
  </View>
);

const Bar = ({ style }: { style: React.ComponentProps<typeof Animated.View>['style'] }) => {
  const theme = useTheme();
  return (
    <View
      style={{
        flex: 1,
        height: size.ticker.bar,
        borderRadius: size.ticker.bar,
        backgroundColor: theme.surfaceAlt,
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={[{ flex: 1, backgroundColor: theme.accent, transformOrigin: 'left' }, style]}
      />
    </View>
  );
};

const TickerRow = ({ index, price }: { index: number; price: number }) => {
  useRowCommitCounter();
  return (
    <RowFrame index={index}>
      <Text variant="mono" style={{ width: size.ticker.price }}>
        {formatTick(price)}
      </Text>
      <Bar style={{ transform: [{ scaleX: barScale(price) }] }} />
    </RowFrame>
  );
};

// #endregion

// #region c2:state-list
const StateList = ({ config, active }: ListProps) => {
  const [prices, setPrices] = useState(START);
  useTicker(setPrices, config, active);
  return prices.map((price, index) => <TickerRow key={index} index={index} price={price} />);
};
// #endregion c2:state-list

// #region c2:zustand-list
const ZustandRow = ({ index }: { index: number }) => (
  <TickerRow index={index} price={useTickerPrice(index)} />
);

const ZustandList = ({ config, active }: ListProps) => {
  const { ticked: write } = useTickerActions();
  useEffect(() => write(START), [write]);
  useTicker(write, config, active);
  return INDEXES.map((index) => <ZustandRow key={index} index={index} />);
};
// #endregion c2:zustand-list

// #region c2:redux-list
const ReduxRow = ({ index }: { index: number }) => (
  <TickerRow index={index} price={useReduxTickerPrice(index)} />
);

const ReduxList = ({ config, active }: ListProps) => {
  const [store] = useState(() => createTickerStore(START));
  useTicker((prices) => store.dispatch(ticked(prices)), config, active);
  return (
    <Provider store={store}>
      {INDEXES.map((index) => (
        <ReduxRow key={index} index={index} />
      ))}
    </Provider>
  );
};
// #endregion c2:redux-list

// #region c2:shared-row
const SharedRow = ({ index, prices }: { index: number; prices: SharedValue<number[]> }) => {
  const theme = useTheme();
  useRowCommitCounter();
  const textProps = useAnimatedProps(() => {
    const text = formatTick(prices.get()[index]);
    return { text, defaultValue: text } as Partial<TextInputProps>;
  });
  const barStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: barScale(prices.get()[index]) }],
  }));
  return (
    <RowFrame index={index}>
      <AnimatedTextInput
        editable={false}
        animatedProps={textProps}
        style={[typeScale.mono, { width: size.ticker.price, padding: 0, color: theme.ink }]}
      />
      <Bar style={barStyle} />
    </RowFrame>
  );
};
// #endregion c2:shared-row

// #region c2:shared-list
const SharedValueList = ({ config, active }: ListProps) => {
  const prices = useSharedValue(START);
  useTicker((next) => prices.set(next), config, active);
  return INDEXES.map((index) => <SharedRow key={index} index={index} prices={prices} />);
};
// #endregion c2:shared-list

// #region Mode switch
const LISTS: Record<Mode, (props: ListProps) => React.ReactNode> = {
  state: StateList,
  zustand: ZustandList,
  redux: ReduxList,
  shared: SharedValueList,
};

const TickerList = ({ mode, config, active }: ListProps & { mode: Mode }) => {
  const List = LISTS[mode];
  return (
    <Profiler id={mode} onRender={onListRender}>
      <List config={config} active={active} />
    </Profiler>
  );
};
// #endregion

export { TickerList };
