import { canMove } from './reservation-rules';

describe('canMove (who may change a reservation status)', () => {
  it('lets a buyer cancel a pending or confirmed reservation', () => {
    expect(canMove('BUYER', 'PENDING', 'CANCELLED')).toBe(true);
    expect(canMove('BUYER', 'CONFIRMED', 'CANCELLED')).toBe(true);
  });

  it('does not let a buyer confirm or collect', () => {
    expect(canMove('BUYER', 'PENDING', 'CONFIRMED')).toBe(false);
    expect(canMove('BUYER', 'CONFIRMED', 'COLLECTED')).toBe(false);
  });

  it('lets a vendor confirm, then collect, in that order', () => {
    expect(canMove('VENDOR', 'PENDING', 'CONFIRMED')).toBe(true);
    expect(canMove('VENDOR', 'CONFIRMED', 'COLLECTED')).toBe(true);
    expect(canMove('VENDOR', 'PENDING', 'COLLECTED')).toBe(false);
  });

  it('does not let anyone change a finished reservation', () => {
    expect(canMove('BUYER', 'COLLECTED', 'CANCELLED')).toBe(false);
    expect(canMove('VENDOR', 'CANCELLED', 'CONFIRMED')).toBe(false);
  });
});
