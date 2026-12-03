import { edibleNeedsDate } from './listing-rules';

describe('edibleNeedsDate (food safety rule)', () => {
  it('refuses edible food with no best-before date', () => {
    expect(edibleNeedsDate('EDIBLE', undefined)).toBe(false);
    expect(edibleNeedsDate('EDIBLE', null)).toBe(false);
  });

  it('accepts edible food that has a best-before date', () => {
    expect(edibleNeedsDate('EDIBLE', '2026-12-31T00:00:00.000Z')).toBe(true);
  });

  it('does not ask compost for a date', () => {
    expect(edibleNeedsDate('COMPOST', undefined)).toBe(true);
  });
});
