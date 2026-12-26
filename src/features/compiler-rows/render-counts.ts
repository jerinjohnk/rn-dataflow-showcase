// Chapter 3's counters: how many times each row function ran and how many times its card
// rendered, per list variant. A plain module Map, not state or a ref written in render: counting
// must not cause the renders it counts, and React Compiler skips a component that writes to a
// module variable or a ref during render, which would measure uncompiled code.
import { useEffect, useState } from 'react';

// #region Variants
const VARIANTS = ['destructured', 'wholeObject', 'memoRow', 'inlineCallback'] as const;

type Variant = (typeof VARIANTS)[number];

const VARIANT_INFO: Record<Variant, { label: string; caption: string }> = {
  destructured: {
    label: 'A · no memo, const { mutate }',
    caption: 'The row reads the stable mutate function and builds onSave from it.',
  },
  wholeObject: {
    label: 'B · no memo, mutation.mutate(id)',
    caption: 'The row closes over the whole useMutation result, which is new every render.',
  },
  memoRow: {
    label: 'C · memo(Row), mutation.mutate(id)',
    caption: 'Row B wrapped in memo: it skips the row, so the trap never runs.',
  },
  inlineCallback: {
    label: 'D · memo(Row), inline arrow from renderItem',
    caption: 'The list passes onSave={() => mutate(item.id)}: a new prop every call.',
  },
};
// #endregion Variants

// #region Counting
type Part = 'row' | 'card';

type RowCount = { id: number; row: number; card: number };

const counts = new Map<string, number>();

const keyOf = (variant: Variant, part: Part, id: number) => `${variant}/${part}/${id}`;

const countRender = (variant: Variant, part: Part, id: number) => {
  const key = keyOf(variant, part, id);
  counts.set(key, (counts.get(key) ?? 0) + 1);
};

const readCounts = (variant: Variant, ids: readonly number[]): RowCount[] =>
  ids.map((id) => ({
    id,
    row: counts.get(keyOf(variant, 'row', id)) ?? 0,
    card: counts.get(keyOf(variant, 'card', id)) ?? 0,
  }));

const resetCounts = () => counts.clear();

// "6 · 6 · 6": one number per row, in list order.
const formatCounts = (rows: readonly RowCount[], part: Part) =>
  rows.map((row) => row[part]).join(' · ');
// #endregion Counting

// #region Hooks
// #region c3:count-hook
// No dependency list on purpose: the effect runs after every commit of the component
// that calls it, and only then, so a skipped component is never counted.
const useRenderCount = (variant: Variant, part: Part, id: number) => {
  useEffect(() => {
    countRender(variant, part, id);
  });
};
// #endregion c3:count-hook

// Reads the counters one tick after `version` changes, when every row's effect has run.
// Only the readout re-renders; the rows never hear about it.
const useCountsAfterCommit = (variant: Variant, ids: readonly number[], version: string) => {
  const [rows, setRows] = useState<RowCount[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => setRows(readCounts(variant, ids)), 0);
    return () => clearTimeout(timer);
  }, [variant, ids, version]);
  return rows;
};
// #endregion Hooks

export {
  countRender,
  formatCounts,
  readCounts,
  resetCounts,
  useCountsAfterCommit,
  useRenderCount,
  VARIANT_INFO,
  VARIANTS,
};
export type { Part, RowCount, Variant };
