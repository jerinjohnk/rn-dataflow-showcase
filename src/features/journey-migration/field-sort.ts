// Rule zero of the migration, as data: every field of the old Redux slice gets a kind, and
// the kind alone decides where it goes. Only two kinds survive; the rest are deleted.

// #region c4:field-sort
type FieldKind =
  'server-read' | 'user-choice' | 'status-flag' | 'derived' | 'cache-bookkeeping' | 'one-screen';

type Destination = 'query' | 'zustand' | 'deleted';

type LegacyField = { name: string; kind: FieldKind; replacedBy: string };

const destinationOf = (kind: FieldKind): Destination => {
  if (kind === 'server-read') return 'query';
  if (kind === 'user-choice') return 'zustand';
  return 'deleted';
};

const sortFields = (fields: LegacyField[]) => {
  const sorted: Record<Destination, LegacyField[]> = { query: [], zustand: [], deleted: [] };
  for (const field of fields) sorted[destinationOf(field.kind)].push(field);
  return sorted;
};
// #endregion c4:field-sort

// #region c4:legacy-fields
// The old slice in src/features/journey-migration/before/legacy-store.ts, field by field.
const LEGACY_FIELDS: LegacyField[] = [
  { name: 'ordersById', kind: 'server-read', replacedBy: 'useQuery, one key per order' },
  { name: 'customersById', kind: 'server-read', replacedBy: 'useQuery, depends on the order' },
  { name: 'selectedOrderId', kind: 'user-choice', replacedBy: 'Zustand: delivery.orderId' },
  { name: 'deliverySlot', kind: 'user-choice', replacedBy: 'Zustand: delivery.slot' },
  { name: 'leaveAtDoor', kind: 'user-choice', replacedBy: 'Zustand: delivery.leaveAtDoor' },
  { name: 'orderStatus', kind: 'status-flag', replacedBy: 'isPending / isError' },
  { name: 'customerLoading', kind: 'status-flag', replacedBy: 'isPending' },
  { name: 'errorMessage', kind: 'status-flag', replacedBy: 'error' },
  { name: 'fetchedAt', kind: 'cache-bookkeeping', replacedBy: 'dataUpdatedAt + staleTime' },
  { name: 'itemCount', kind: 'derived', replacedBy: 'select: summarizeOrder' },
  { name: 'totalLabel', kind: 'derived', replacedBy: 'select: summarizeOrder' },
  { name: 'hasSeenSlotHint', kind: 'one-screen', replacedBy: 'useState in the screen' },
];
// #endregion c4:legacy-fields

const DESTINATION_LABELS: Record<Destination, string> = {
  query: 'TanStack Query',
  zustand: 'Zustand slice',
  deleted: 'Deleted',
};

export { DESTINATION_LABELS, destinationOf, LEGACY_FIELDS, sortFields };
export type { Destination, FieldKind, LegacyField };
