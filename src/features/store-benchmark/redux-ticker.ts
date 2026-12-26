// The Redux Toolkit version of the ticker store, for chapter 2's comparison only. Each
// row selects its own price, the same way the Zustand rows do.
import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';

// #region c2:redux-store
const tickerSlice = createSlice({
  name: 'ticker',
  initialState: { prices: [] as number[] },
  reducers: {
    ticked: (state, action: PayloadAction<number[]>) => {
      state.prices = action.payload;
    },
  },
});

const createTickerStore = (prices: number[]) =>
  configureStore({
    reducer: { ticker: tickerSlice.reducer },
    preloadedState: { ticker: { prices } },
  });

type TickerStore = ReturnType<typeof createTickerStore>;
type TickerState = ReturnType<TickerStore['getState']>;

const useReduxTickerPrice = (index: number) =>
  useSelector((state: TickerState) => state.ticker.prices[index] ?? 0);
// #endregion c2:redux-store

const { ticked } = tickerSlice.actions;

export { createTickerStore, ticked, useReduxTickerPrice };
export type { TickerStore };
