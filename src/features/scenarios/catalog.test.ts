import { scenarioById, scenarios } from './catalog';

// The app's tsconfig has no Node types, so fs comes through Jest with just what's needed.
// Jest runs from the repo root, and `source` paths are relative to it.
const fs: { existsSync: (path: string) => boolean } = jest.requireActual('fs');

describe('scenario catalog', () => {
  it.each(scenarios.map((s) => [s.id, s.source]))(
    '%s points "Read the code" at a file that exists (%s)',
    (_id, source) => {
      expect(fs.existsSync(source)).toBe(true);
    },
  );

  it('gives every scenario its own id', () => {
    const ids = scenarios.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('finds a scenario by id and nothing for an unknown one', () => {
    expect(scenarioById('refetch-error')?.source).toBe('src/queries/auto-retry.ts');
    expect(scenarioById('nope')).toBeUndefined();
  });
});
