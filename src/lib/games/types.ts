/**
 * Generic, pluggable game module contract.
 *
 * A game is a pure state machine: it never touches the network or React. The
 * shared GameContext handles syncing state over the LiveKit data channel and
 * assigning participants to seats. To add a second game later, implement this
 * interface and register it — no changes to the sync layer or UI shell.
 */
export interface GameDefinition<S, M> {
  id: string;
  name: string;
  /** Seat keys in play order, e.g. ["X", "O"]. Participants map onto these. */
  seats: string[];
  /** Fresh game state. */
  createInitialState(): S;
  /** Whose turn it is (a seat key), or null if the game is over. */
  currentSeat(state: S): string | null;
  /** Is this move legal for `seat` given the current state? */
  isValidMove(state: S, move: M, seat: string): boolean;
  /** Apply a (valid) move, returning the next state. Must be pure. */
  applyMove(state: S, move: M, seat: string): S;
  /** Terminal status of the game. */
  status(state: S): GameStatus;
}

export type GameStatus = {
  done: boolean;
  /** Winning seat key, or null (not won — could be draw or ongoing). */
  winner: string | null;
  draw: boolean;
};
