// Chapter 2's price ticker as plain functions: a seeded random source, the prices, one
// update step and the maths that turns raw counters into per-second rates. No React here,
// so every mode runs the exact same updates and the tests can check them.
// #region Modes and types
const MODES = ['state', 'zustand', 'redux', 'shared'] as const;

type Mode = (typeof MODES)[number];

const MODE_LABELS: Record<Mode, string> = {
  state: 'useState',
  zustand: 'Zustand',
  redux: 'Redux Toolkit',
  shared: 'Shared value',
};

const ROW_COUNT = 100;
const MAX_PRICE = 200;
const SEED = 42;

type Changes = 'one' | 'all';

type BenchConfig = { rate: number; changes: Changes };

type Counters = {
  jsFrames: number;
  uiFrames: number;
  rowCommits: number;
  reactMs: number;
  profiled: boolean;
  ticks: number;
};

type Rates = {
  jsFps: number;
  uiFps: number;
  rowRendersPerSecond: number;
  ticksPerSecond: number;
  reactMsPerSecond: number | null;
};
// #endregion

// #region c2:ticker
const createRandom = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const initialPrices = (count: number, random: () => number) =>
  Array.from({ length: count }, () => Math.round((20 + random() * 160) * 100) / 100);

const nudge = (price: number, random: () => number) => {
  const next = price * (1 + (random() - 0.5) / 50);
  return Math.min(MAX_PRICE, Math.max(1, Math.round(next * 100) / 100));
};

const nextPrices = (prices: number[], changes: Changes, random: () => number) => {
  if (changes === 'all') return prices.map((price) => nudge(price, random));
  const index = Math.floor(random() * prices.length);
  const next = prices.slice();
  next[index] = nudge(prices[index], random);
  return next;
};
// #endregion c2:ticker

// #region Worklets
// Marked 'worklet' so the shared-value rows can call them on the UI thread too.
const formatTick = (price: number) => {
  'worklet';
  return `$${price.toFixed(2)}`;
};

const barScale = (price: number) => {
  'worklet';
  return price / MAX_PRICE;
};
// #endregion

// #region Rates

const perSecond = (count: number, ms: number) => (ms > 0 ? Math.round((count * 1000) / ms) : 0);

// #region c2:rates
const toRates = (from: Counters, to: Counters, ms: number): Rates => ({
  jsFps: perSecond(to.jsFrames - from.jsFrames, ms),
  uiFps: perSecond(to.uiFrames - from.uiFrames, ms),
  rowRendersPerSecond: perSecond(to.rowCommits - from.rowCommits, ms),
  ticksPerSecond: perSecond(to.ticks - from.ticks, ms),
  reactMsPerSecond: to.profiled
    ? Math.round(((to.reactMs - from.reactMs) * 1000 * 10) / ms) / 10
    : null,
});
// #endregion c2:rates
// #endregion

export {
  barScale,
  createRandom,
  formatTick,
  initialPrices,
  MAX_PRICE,
  MODE_LABELS,
  MODES,
  nextPrices,
  ROW_COUNT,
  SEED,
  toRates,
};
export type { BenchConfig, Counters, Mode, Rates };
