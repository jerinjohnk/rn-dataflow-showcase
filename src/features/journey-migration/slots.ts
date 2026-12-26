// The delivery slots a user can pick. Shared by both versions of the journey.
const SLOTS = ['morning', 'afternoon', 'evening'] as const;

type Slot = (typeof SLOTS)[number];

const SLOT_LABELS: Record<Slot, string> = {
  morning: 'Morning 8–12',
  afternoon: 'Afternoon 12–4',
  evening: 'Evening 4–8',
};

export { SLOT_LABELS, SLOTS };
export type { Slot };
