const PERSIST_MAX_AGE = 24 * 60 * 60_000;

const persisted = { meta: { persist: true }, gcTime: PERSIST_MAX_AGE } as const;

export { persisted, PERSIST_MAX_AGE };
