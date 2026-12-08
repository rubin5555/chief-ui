import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { applyMove, childrenOf, type Level, type Move } from './core';
import { createMoveQueue } from './queue';

export type ReorderStatus =
  | { kind: 'idle' }
  | { kind: 'saving'; pending: number }
  | { kind: 'failed'; error: unknown };

export type MoveLists = { to: any[]; from: any[] };

export type ReorderOptions<T> = {
  /** Your data, in any shape. The root object holds the first level. */
  data: T;
  /** The levels from top to bottom. `children` = the field on the parent that holds that level's items. */
  levels: Level[];
  /** Save one move (call your mutation and return its Promise). Runs in a queue, one at a time, in order.
   *  `lists` = the target and source lists right after this move (without later queued moves),
   *  for servers that want a list's full order. */
  onMove: (move: Move, lists: MoveLists) => Promise<unknown> | unknown;
  /** A save failed. The queue was dropped and the view went back to the last saved order. Show your toast here. */
  onError?: (error: unknown, droppedMoves: Move[]) => void;
  /** A move was saved. Use it to keep your own state in sync when the server response does not update `data`. */
  onSaved?: (tree: T, move: Move) => void;
  /** Per level type: may an item move to another parent of the same level? Default: no. */
  crossParent?: Record<string, boolean>;
  /** Item id. Default: item.id */
  getId?: (item: any) => string;
  /** Item name for screen readers. Default: item.title ?? item.name */
  getLabel?: (item: any) => string;
};

const defaultId = (x: any) => String(x.id);
const defaultLabel = (x: any) => String(x?.title ?? x?.name ?? '');

/** The engine: optimistic tree + save queue + rollback. Pass the result to <ReorderScope reorder={...}>. */
export function useReorder<T>(opts: ReorderOptions<T>) {
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const getId = opts.getId ?? defaultId;
  const getLabel = opts.getLabel ?? defaultLabel;

  // `saved` = last order the server accepted. It follows `data` whenever the screen passes new data.
  const [saved, setSaved] = useState(opts.data);
  const [lastData, setLastData] = useState(opts.data);
  if (lastData !== opts.data) { setLastData(opts.data); setSaved(opts.data); }
  const savedRef = useRef(saved);
  savedRef.current = saved;

  const [pending, setPending] = useState<Move[]>([]);
  const [status, setStatus] = useState<ReorderStatus>({ kind: 'idle' });

  // What the user sees: the saved order + every move still waiting in the queue.
  const tree = useMemo(
    () => pending.reduce((t, m) => applyMove(t, m, opts.levels, getId), saved),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [saved, pending, opts.levels],
  );

  const dragging = useRef(false);
  const deferred = useRef<{ moves: Move[]; error: unknown } | null>(null);

  const rollback = useCallback((moves: Move[], error: unknown) => {
    setPending([]);
    setStatus({ kind: 'failed', error });
    optsRef.current.onError?.(error, moves);
  }, []);

  const queue = useRef<ReturnType<typeof createMoveQueue>>();
  queue.current ??= createMoveQueue({
    send: async move => {
      const { levels, getId: gid = defaultId } = optsRef.current;
      const next = applyMove(savedRef.current, move, levels, gid);
      await optsRef.current.onMove(move, {
        to: childrenOf(next, move.type, move.toParentId, levels, gid),
        from: childrenOf(next, move.type, move.fromParentId, levels, gid),
      });
      // Apply on top of the latest saved state: `data` may have changed while we waited.
      const saved = applyMove(savedRef.current, move, levels, gid);
      savedRef.current = saved;
      setSaved(saved);
      setPending(p => p.slice(1));
      optsRef.current.onSaved?.(saved, move);
    },
    discard: (moves, error) => {
      // A failure during another drag waits for that drag to end (the list must not jump under the pointer).
      if (dragging.current) { deferred.current = { moves, error }; return; }
      rollback(moves, error);
    },
    onChange: n => setStatus(s => (n > 0 ? { kind: 'saving', pending: n } : s.kind === 'saving' ? { kind: 'idle' } : s)),
  });

  const beginDrag = useCallback(() => { dragging.current = true; }, []);
  const endDrag = useCallback((move: Move | null) => {
    dragging.current = false;
    if (deferred.current) {
      // That drop was made on an order that is being rolled back, so it is dropped too.
      const { moves, error } = deferred.current;
      deferred.current = null;
      rollback(move ? [...moves, move] : moves, error);
      return;
    }
    if (!move) return;
    setPending(p => [...p, move]);
    queue.current!.push(move);
  }, [rollback]);

  useEffect(() => () => { dragging.current = false; }, []);

  return {
    tree,
    status,
    levels: opts.levels,
    crossParent: opts.crossParent ?? {},
    getId,
    getLabel,
    beginDrag,
    endDrag,
  };
}

export type Reorder = ReturnType<typeof useReorder<any>>;
