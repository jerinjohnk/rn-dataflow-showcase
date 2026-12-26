import { act, renderHook } from '@testing-library/react-native';

import {
  countRender,
  formatCounts,
  readCounts,
  resetCounts,
  useCountsAfterCommit,
  useRenderCount,
} from './render-counts';

beforeEach(() => resetCounts());

describe('the render counters', () => {
  it('count each variant, part and row on its own', () => {
    countRender('destructured', 'row', 1);
    countRender('destructured', 'row', 1);
    countRender('destructured', 'card', 1);
    countRender('wholeObject', 'row', 1);
    countRender('destructured', 'row', 2);

    expect(readCounts('destructured', [1, 2, 3])).toEqual([
      { id: 1, row: 2, card: 1 },
      { id: 2, row: 1, card: 0 },
      { id: 3, row: 0, card: 0 },
    ]);
    expect(readCounts('wholeObject', [1])).toEqual([{ id: 1, row: 1, card: 0 }]);
  });

  it('start again from zero after a reset', () => {
    countRender('memoRow', 'card', 4);
    resetCounts();
    expect(readCounts('memoRow', [4])).toEqual([{ id: 4, row: 0, card: 0 }]);
  });

  it('format one number per row, in list order', () => {
    const rows = [
      { id: 1, row: 6, card: 1 },
      { id: 2, row: 5, card: 2 },
    ];
    expect(formatCounts(rows, 'row')).toBe('6 · 5');
    expect(formatCounts(rows, 'card')).toBe('1 · 2');
  });
});

describe('useRenderCount', () => {
  it('counts once per commit of the component that calls it', async () => {
    const { rerender } = await renderHook(() => useRenderCount('inlineCallback', 'row', 7));
    await rerender({});
    await rerender({});
    expect(readCounts('inlineCallback', [7])).toEqual([{ id: 7, row: 3, card: 0 }]);
  });
});

describe('useCountsAfterCommit', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('reads the counters a tick after the version changes, not before', async () => {
    const ids = [1];
    countRender('destructured', 'row', 1);
    const { result, rerender } = await renderHook(
      ({ version }: { version: string }) => useCountsAfterCommit('destructured', ids, version),
      { initialProps: { version: '0.0' } },
    );
    expect(result.current).toEqual([]);

    await act(() => jest.runOnlyPendingTimers());
    expect(result.current).toEqual([{ id: 1, row: 1, card: 0 }]);

    countRender('destructured', 'row', 1);
    await act(() => jest.runOnlyPendingTimers());
    expect(result.current).toEqual([{ id: 1, row: 1, card: 0 }]);

    await rerender({ version: '0.1' });
    await act(() => jest.runOnlyPendingTimers());
    expect(result.current).toEqual([{ id: 1, row: 2, card: 0 }]);
  });
});
