// The counters behind chapter 2's numbers: JS frames, UI frames, row renders, React
// render time and ticks. Plain module variables, not state, because counting must not
// cause the renders it is counting.
import { useEffect, type ProfilerOnRenderCallback } from 'react';
import { useFrameCallback, useSharedValue } from 'react-native-reanimated';

import type { Counters } from './ticker';

const counters: Omit<Counters, 'uiFrames'> = {
  jsFrames: 0,
  rowCommits: 0,
  reactMs: 0,
  profiled: false,
  ticks: 0,
};

// #region c2:frame-meters
const useJsFrameCounter = () => {
  useEffect(() => {
    let frame = requestAnimationFrame(function count() {
      counters.jsFrames += 1;
      frame = requestAnimationFrame(count);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
};

const useUiFrameCounter = () => {
  const uiFrames = useSharedValue(0);
  useFrameCallback(() => {
    uiFrames.set(uiFrames.get() + 1);
  });
  return uiFrames;
};
// #endregion c2:frame-meters

// #region c2:render-meters
const useRowCommitCounter = () => {
  useEffect(() => {
    counters.rowCommits += 1;
  });
};

const onListRender: ProfilerOnRenderCallback = (_id, _phase, actualDuration) => {
  counters.profiled = true;
  counters.reactMs += actualDuration;
};
// #endregion c2:render-meters

const countTick = () => {
  counters.ticks += 1;
};

const snapshot = (uiFrames: number): Counters => ({ ...counters, uiFrames });

export {
  countTick,
  onListRender,
  snapshot,
  useJsFrameCounter,
  useRowCommitCounter,
  useUiFrameCounter,
};
