"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useLocalParticipant,
  useParticipants,
} from "@livekit/components-react";
import { useTypedChannel } from "@/hooks/useTypedChannel";
import { TOPIC } from "@/lib/realtime/topics";
import { ticTacToe, type TicTacToeState } from "@/lib/games/tictactoe";

// Single game for v1; all logic flows through the definition so swapping in
// another GameDefinition is a localized change (see src/lib/games/types.ts).
const game = ticTacToe;
type State = TicTacToeState;
type Move = { index: number };

type WireMsg =
  | { kind: "state"; state: State; v: number }
  | { kind: "sync-request" };

type GameCtx = {
  state: State;
  status: ReturnType<typeof game.status>;
  /** Seat key ("X"/"O") assigned to the local user, or null if spectating. */
  mySeat: string | null;
  /** Whose turn it is (seat key), or null when the game's over. */
  currentSeat: string | null;
  /** identity → seat key, for showing who's who. */
  seatOf: Record<string, string>;
  makeMove: (move: Move) => void;
  reset: () => void;
};

const Ctx = createContext<GameCtx | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();
  const [state, setState] = useState<State>(() => game.createInitialState());
  const version = useRef(0);

  // Deterministic seat assignment: sort identities, map first N onto seats.
  // Every client computes the same mapping with no negotiation.
  const seatOf = useMemo(() => {
    const identities = participants
      .map((p) => p.identity)
      .sort((a, b) => a.localeCompare(b));
    const map: Record<string, string> = {};
    game.seats.forEach((seat, i) => {
      const id = identities[i];
      if (id) map[id] = seat;
    });
    return map;
  }, [participants]);

  const mySeat = seatOf[localParticipant.identity] ?? null;

  const publish = useTypedChannel<WireMsg>(TOPIC.GAME, (msg) => {
    if (msg.kind === "state") {
      // Accept same-or-newer versions (last write wins on ties).
      if (msg.v >= version.current) {
        version.current = msg.v;
        setState(msg.state);
      }
    } else if (msg.kind === "sync-request") {
      // Someone just opened the game — send them the current state.
      publish({ kind: "state", state, v: version.current });
    }
  });

  // On mount, ask for any in-progress state (late-join sync).
  useEffect(() => {
    publish({ kind: "sync-request" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const broadcast = useCallback(
    (next: State) => {
      version.current += 1;
      setState(next);
      publish({ kind: "state", state: next, v: version.current });
    },
    [publish],
  );

  const makeMove = useCallback(
    (move: Move) => {
      if (!mySeat) return;
      if (!game.isValidMove(state, move, mySeat)) return;
      broadcast(game.applyMove(state, move, mySeat));
    },
    [mySeat, state, broadcast],
  );

  const reset = useCallback(() => {
    broadcast(game.createInitialState());
  }, [broadcast]);

  const value: GameCtx = {
    state,
    status: game.status(state),
    mySeat,
    currentSeat: game.currentSeat(state),
    seatOf,
    makeMove,
    reset,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useGame must be used inside <GameProvider>");
  return ctx;
}
