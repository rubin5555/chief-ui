import type { Move } from '../types/tree.types';

type MoveQueueOptions = {
  send: (move: Move) => Promise<void>;
  /** Called with the failed move and every move queued after it. */
  discard: (droppedMoves: Move[], error: unknown) => void;
  /** Called with how many moves are waiting (0 when the queue is empty). */
  onPendingChange: (pendingCount: number) => void;
};

/** Serial queue: one request at a time, in the order the user made the moves.
 *  The first failure drops everything after it, because those moves were made on top of it. */
export const createMoveQueue = ({ send, discard, onPendingChange }: MoveQueueOptions) => {
  const pendingMoves: Move[] = [];
  let isRunning = false;

  const run = async () => {
    if (isRunning) return;
    isRunning = true;
    while (pendingMoves.length) {
      try {
        await send(pendingMoves[0]);
        pendingMoves.shift();
        if (pendingMoves.length) onPendingChange(pendingMoves.length);
      } catch (error) {
        const droppedMoves = pendingMoves.splice(0);
        isRunning = false;
        onPendingChange(0);
        discard(droppedMoves, error);
        return;
      }
    }
    isRunning = false;
    onPendingChange(0);
  };

  const push = (move: Move) => {
    pendingMoves.push(move);
    onPendingChange(pendingMoves.length);
    void run();
  };

  return { push };
};
