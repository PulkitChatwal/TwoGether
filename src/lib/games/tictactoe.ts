import type { GameDefinition, GameStatus } from "./types";

export type Cell = "X" | "O" | null;
export type TicTacToeState = {
  cells: Cell[]; // length 9, row-major
  turn: "X" | "O";
};
/** A move is which cell index (0–8) to play. */
export type TicTacToeMove = { index: number };

const LINES: readonly [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function winnerOf(cells: Cell[]): "X" | "O" | null {
  for (const [a, b, c] of LINES) {
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return cells[a] as "X" | "O";
    }
  }
  return null;
}

export const ticTacToe: GameDefinition<TicTacToeState, TicTacToeMove> = {
  id: "tic-tac-toe",
  name: "Tic-Tac-Toe",
  seats: ["X", "O"],

  createInitialState() {
    return { cells: Array<Cell>(9).fill(null), turn: "X" };
  },

  currentSeat(state) {
    return this.status(state).done ? null : state.turn;
  },

  isValidMove(state, move, seat) {
    if (this.status(state).done) return false;
    if (seat !== state.turn) return false;
    return move.index >= 0 && move.index < 9 && state.cells[move.index] === null;
  },

  applyMove(state, move, seat) {
    if (!this.isValidMove(state, move, seat)) return state;
    const cells = state.cells.slice();
    cells[move.index] = seat as Cell;
    return { cells, turn: seat === "X" ? "O" : "X" };
  },

  status(state): GameStatus {
    const winner = winnerOf(state.cells);
    if (winner) return { done: true, winner, draw: false };
    const full = state.cells.every((c) => c !== null);
    return { done: full, winner: null, draw: full };
  },
};
