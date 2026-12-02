import type { Move } from './core';

/** Serial queue: one request per scope at a time, in the order the user made them.
 *  When one fails, it and everything queued after it is discarded. */
export function createMoveQueue(opts: {
  send: (move: Move) => Promise<void>;
  discard: (moves: Move[], error: unknown) => void;
  onChange: (pending: number) => void;
}) {
  const pending: Move[] = [];
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    while (pending.length) {
      const move = pending[0];
      try {
        await opts.send(move);
        pending.shift();
        if (pending.length) opts.onChange(pending.length);
      } catch (err) {
        const dropped = pending.splice(0);
        running = false;
        opts.onChange(0);
        opts.discard(dropped, err);
        return;
      }
    }
    running = false;
    opts.onChange(0);
  };
  return {
    push(move: Move) { pending.push(move); opts.onChange(pending.length); void run(); },
  };
}
