import { discounted, formatAgo, formatIn, formatPrice, makerLabel } from './format';

const NOW = 1_800_000_000_000;

describe('formatAgo', () => {
  it.each([
    [0, 'just now'],
    [4_000, 'just now'],
    [5_000, '5s ago'],
    [59_000, '59s ago'],
    [60_000, '1m ago'],
    [59 * 60_000, '59m ago'],
    [60 * 60_000, '1h ago'],
    [5 * 60 * 60_000, '5h ago'],
  ])('%d ms ago reads "%s"', (ago, label) => {
    expect(formatAgo(NOW - ago, NOW)).toBe(label);
  });

  it('never reads a future timestamp as negative', () => {
    expect(formatAgo(NOW + 30_000, NOW)).toBe('just now');
  });
});

describe('discounted', () => {
  it('applies the percentage and rounds to cents', () => {
    expect(discounted(100, 10)).toBe(90);
    expect(discounted(19.99, 12.5)).toBe(17.49);
  });
});

describe('formatPrice', () => {
  it('formats US dollars with cents', () => {
    expect(formatPrice(1234.5)).toBe('$1,234.50');
  });
});

describe('makerLabel', () => {
  it('prefers the brand and falls back to the category in words', () => {
    expect(makerLabel({ brand: 'Acme', category: 'home-decoration' })).toBe('Acme');
    expect(makerLabel({ category: 'home-decoration' })).toBe('home decoration');
  });
});

describe('formatIn', () => {
  it('counts down in seconds, then minutes', () => {
    expect(formatIn(12_000, 0)).toBe('in 12s');
    expect(formatIn(12_001, 0)).toBe('in 13s');
    expect(formatIn(90_000, 0)).toBe('in 2m');
    expect(formatIn(0, 5_000)).toBe('now');
  });
});
