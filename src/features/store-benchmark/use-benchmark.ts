// Runs chapter 2's benchmark: a live readout every half second, and "Run all", which
// warms up and measures each mode in turn with the same settings.
import { useEffect, useRef, useState } from 'react';

import { snapshot, useJsFrameCounter, useUiFrameCounter } from './meters';
import { MODES, toRates, type BenchConfig, type Mode, type Rates } from './ticker';

const WARMUP_MS = 1000;
const MEASURE_MS = 4000;
const LIVE_WINDOW_MS = 500;

const DEFAULT_CONFIG: BenchConfig = { rate: 60, changes: 'one' };

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const useBenchmark = () => {
  const [mode, setMode] = useState<Mode>('state');
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [active, setActive] = useState(false);
  const [runningAll, setRunningAll] = useState(false);
  const [live, setLive] = useState<Rates | null>(null);
  const [results, setResults] = useState<Partial<Record<Mode, Rates>>>({});
  const unmounted = useRef(false);

  useJsFrameCounter();
  const uiFrames = useUiFrameCounter();

  // #region Live readout
  useEffect(() => {
    let from = snapshot(uiFrames.get());
    let startedAt = performance.now();
    const timer = setInterval(() => {
      const to = snapshot(uiFrames.get());
      const now = performance.now();
      setLive(toRates(from, to, now - startedAt));
      from = to;
      startedAt = now;
    }, LIVE_WINDOW_MS);
    return () => clearInterval(timer);
  }, [uiFrames]);
  // #endregion

  // runAll awaits for seconds at a time; this stops it writing state after the screen closes.
  useEffect(
    () => () => {
      unmounted.current = true;
    },
    [],
  );

  // #region c2:run-all
  const runAll = async () => {
    setRunningAll(true);
    setResults({});
    setActive(true);
    for (const next of MODES) {
      setMode(next);
      await sleep(WARMUP_MS);
      if (unmounted.current) return;
      const from = snapshot(uiFrames.get());
      const startedAt = performance.now();
      await sleep(MEASURE_MS);
      if (unmounted.current) return;
      const rates = toRates(from, snapshot(uiFrames.get()), performance.now() - startedAt);
      setResults((done) => ({ ...done, [next]: rates }));
    }
    setActive(false);
    setRunningAll(false);
  };
  // #endregion c2:run-all

  return {
    mode,
    config,
    active,
    runningAll,
    live,
    results,
    modeChanged: setMode,
    configChanged: (patch: Partial<BenchConfig>) =>
      setConfig((current) => ({ ...current, ...patch })),
    activeToggled: () => setActive((current) => !current),
    runAll,
  };
};

export { MEASURE_MS, useBenchmark };
