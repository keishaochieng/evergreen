// Who may move a reservation from one status to the next.
export type Actor = 'BUYER' | 'VENDOR';

const MOVES: Record<Actor, Record<string, string[]>> = {
  BUYER: { PENDING: ['CANCELLED'], CONFIRMED: ['CANCELLED'] },
  VENDOR: { PENDING: ['CONFIRMED'], CONFIRMED: ['COLLECTED'] },
};

export function canMove(actor: Actor, from: string, to: string): boolean {
  return MOVES[actor][from]?.includes(to) ?? false;
}
