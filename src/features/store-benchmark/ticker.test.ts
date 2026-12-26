import { getSessionState } from '@/store/session-store';

import { createTickerStore, ticked } from './redux-ticker';
import {
  barScale,
  createRandom,
  formatTick,
  initialPrices,
  MAX_PRICE,
  nextPrices,
  toRates,
  type Counters,
} from './ticker';

const counters = (overrides: Partial<Counters> = {}): Counters => ({
  jsFrames: 0,
  uiFrames: 0,
  rowCommits: 0,
  reactMs: 0,
  profiled: false,
  ticks: 0,
  ...overrides,
});

describe('the ticker data', () => {
  it('is the same for the same seed, so every store gets identical work', () => {
    expect(initialPrices(5, createRandom(42))).toEqual(initialPrices(5, createRandom(42)));
    expect(initialPrices(5, createRandom(42))).not.toEqual(initialPrices(5, createRandom(7)));
  });

  it('"one row" changes exactly one price and keeps the rest', () => {
    const random = createRandom(1);
    const before = initialPrices(50, random);
    const after = nextPrices(before, 'one', random);
    const changed = after.filter((price, index) => price !== before[index]);
    expect(after).not.toBe(before);
    expect(changed.length).toBeLessThanOrEqual(1);
    expect(after.length).toBe(50);
  });

  it('"every row" moves every price by at most 1%, within bounds', () => {
    const random = createRandom(3);
    const before = initialPrices(50, random);
    const after = nextPrices(before, 'all', random);
    after.forEach((price, index) => {
      expect(Math.abs(price - before[index])).toBeLessThanOrEqual(before[index] * 0.01 + 0.01);
      expect(price).toBeGreaterThanOrEqual(1);
      expect(price).toBeLessThanOrEqual(MAX_PRICE);
    });
  });

  it('formats and scales a price for the row', () => {
    expect(formatTick(12.5)).toBe('$12.50');
    expect(barScale(MAX_PRICE / 2)).toBe(0.5);
  });
});

describe('toRates', () => {
  it('turns counter deltas over a window into per-second rates', () => {
    const rates = toRates(
      counters({ jsFrames: 100, uiFrames: 200, rowCommits: 10, ticks: 5 }),
      counters({ jsFrames: 130, uiFrames: 260, rowCommits: 70, ticks: 35 }),
      500,
    );
    expect(rates).toEqual({
      jsFps: 60,
      uiFps: 120,
      rowRendersPerSecond: 120,
      ticksPerSecond: 60,
      reactMsPerSecond: null,
    });
  });

  it('reports React time only when the Profiler actually ran', () => {
    const rates = toRates(
      counters({ profiled: true, reactMs: 10 }),
      counters({ profiled: true, reactMs: 22.5 }),
      1000,
    );
    expect(rates.reactMsPerSecond).toBe(12.5);
  });
});

describe('the two stores hold the same prices', () => {
  it('Redux Toolkit: ticked replaces the prices', () => {
    const store = createTickerStore([1, 2]);
    store.dispatch(ticked([3, 4]));
    expect(store.getState().ticker.prices).toEqual([3, 4]);
  });

  it('Zustand: ticked replaces the prices and keeps the actions', () => {
    const { actions } = getSessionState().ticker;
    actions.ticked([5, 6]);
    expect(getSessionState().ticker.prices).toEqual([5, 6]);
    expect(getSessionState().ticker.actions).toBe(actions);
  });
});
