// How long a saved query lives. gcTime must be at least the persister's maxAge, or Query
// would drop an unused entry from memory (and so from disk) before its day is up.
const PERSIST_MAX_AGE = 24 * 60 * 60_000;

const persisted = { meta: { persist: true }, gcTime: PERSIST_MAX_AGE } as const;

export { persisted, PERSIST_MAX_AGE };
