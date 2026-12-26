// A random id made on the device when the user acts. It names one write for its whole life:
// the optimistic copy, the queued copy that survives a restart, and the request the server
// sees, so a replay can be recognised and applied once.
type CryptoLike = { randomUUID?: () => string };

// #region c1:new-id
const newId = (random: () => number = Math.random): string =>
  (globalThis as { crypto?: CryptoLike }).crypto?.randomUUID?.() ??
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const nibble = Math.floor(random() * 16);
    return (char === 'x' ? nibble : (nibble % 4) + 8).toString(16);
  });
// #endregion c1:new-id

export { newId };
