import { newId } from './new-id';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('newId', () => {
  const realCrypto = globalThis.crypto;
  afterEach(() => {
    Object.defineProperty(globalThis, 'crypto', { value: realCrypto, configurable: true });
  });

  it('uses crypto.randomUUID when the runtime has it', () => {
    Object.defineProperty(globalThis, 'crypto', {
      value: { randomUUID: () => 'from-crypto' },
      configurable: true,
    });
    expect(newId()).toBe('from-crypto');
  });

  it('falls back to a v4-shaped id without crypto', () => {
    Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true });
    expect(newId(() => 0)).toBe('00000000-0000-4000-8000-000000000000');
    expect(newId(() => 0.99)).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff');
    const ids = new Set(Array.from({ length: 200 }, () => newId()));
    expect(ids.size).toBe(200);
    ids.forEach((id) => expect(id).toMatch(UUID_V4));
  });
});
