'use no memo'; // React Compiler: leave this file as written (it is tested without compiler rewrites).
// Engine: holds or hands out the tree, applies drops, saves them in a queue and undoes failed ones.
// No UI and no dependency besides React. The screen provides data and logic through ReorderOptions.
import { useCallback, useMemo, useRef, useState } from 'react';
import { applyMove, childrenOf, invertMove, type Level, type Move } from './core';
import { createMoveQueue } from './queue';
import { HEBREW_LABELS, type ReorderLabels } from './labels';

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
  /** Stateless mode: called with the new tree on every drop (and on rollback). Store it in your state.
   *  Without it, the package keeps the tree itself (reorder.tree). */
  onChange?: (tree: T, move: Move) => void;
  /** Optional. Save one move (return your mutation's Promise). Runs in a queue, one at a time, in order.
   *  `lists` = the target and source lists right after this move, for servers that want a full order. */
  onMove?: (move: Move, lists: MoveLists) => Promise<unknown> | unknown;
  /** A save failed: the failed move and everything queued after it were undone. Show your toast here. */
  onError?: (error: unknown, undoneMoves: Move[]) => void;
  /** Per level type: may an item move to another parent of the same level? Default: no. */
  crossParent?: Record<string, boolean>;
  /** Item id. Default: item.id */
  getId?: (item: any) => string;
  /** Item name for screen readers. Default: item.title ?? item.name */
  getLabel?: (item: any) => string;
  /** Your rule: may this item be dragged at all? (e.g. a locked section). Default: yes. */
  canDrag?: (item: any, type: string) => boolean;
  /** Your rule: may this item land under this parent? Checked on top of the level and crossParent rules. */
  canDrop?: (check: DropCheck) => boolean;
  /** Texts for the handle and screen readers. Default: Hebrew. */
  labels?: Partial<ReorderLabels>;
};

export type DropCheck = { item: any; type: string; fromParentId: string; toParentId: string };

const defaultId = (x: any) => String(x.id);
const defaultLabel = (x: any) => String(x?.title ?? x?.name ?? '');

/** Drag-and-drop engine. Pass the result to <ReorderScope reorder={...}> and render from reorder.tree. */
export function useReorder<T>(opts: ReorderOptions<T>) {
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const getId = opts.getId ?? defaultId;
  const getLabel = opts.getLabel ?? defaultLabel;
  const stateless = typeof opts.onChange === 'function';

  // Without onChange the package holds the order. When the screen passes new data (e.g. a refetch),
  // it becomes the base again, with moves that are still being saved shown on top of it.
  const queued = useRef<Move[]>([]);
  const [own, setOwn] = useState(opts.data);
  const [lastData, setLastData] = useState(opts.data);
  if (lastData !== opts.data) {
    setLastData(opts.data);
    setOwn(queued.current.reduce((t, m) => applyMove(t, m, opts.levels, getId), opts.data));
  }
  const ownRef = useRef(own);
  ownRef.current = own;

  const [status, setStatus] = useState<ReorderStatus>({ kind: 'idle' });
  const tree = stateless ? opts.data : own;
  const current = () => (typeof optsRef.current.onChange === 'function' ? optsRef.current.data : ownRef.current);

  // Show a new tree: hand it to the screen (stateless) or keep it (package-held).
  const show = useCallback((next: T, move: Move) => {
    const o = optsRef.current;
    if (typeof o.onChange === 'function') o.onChange(next, move);
    else { ownRef.current = next; setOwn(next); }
  }, []);

  // Saving: the order the server accepted, kept only while moves are queued (for the `lists` argument).
  const savedRef = useRef<T | null>(null);
  const dragging = useRef(false);
  const deferred = useRef<{ moves: Move[]; error: unknown } | null>(null);

  // Undo the failed moves on top of the current data, newest first, so unrelated edits are kept.
  const rollback = useCallback((moves: Move[], error: unknown) => {
    const { levels, getId: gid = defaultId } = optsRef.current;
    let t = current();
    for (const m of [...moves].reverse()) t = applyMove(t, invertMove(m), levels, gid);
    queued.current = [];
    savedRef.current = null;
    if (moves.length) show(t, invertMove(moves[0]));
    setStatus({ kind: 'failed', error });
    optsRef.current.onError?.(error, moves);
  }, [show]);

  const queue = useRef<ReturnType<typeof createMoveQueue> | null>(null);
  if (!queue.current) queue.current = createMoveQueue({
    send: async move => {
      const { levels, getId: gid = defaultId } = optsRef.current;
      const after = applyMove(savedRef.current ?? current(), move, levels, gid);
      await optsRef.current.onMove?.(move, {
        to: childrenOf(after, move.type, move.toParentId, levels, gid),
        from: childrenOf(after, move.type, move.fromParentId, levels, gid),
      });
      savedRef.current = after;
      queued.current = queued.current.filter(m => m !== move);
    },
    discard: (moves, error) => {
      // A failure during another drag waits for that drop (the list must not jump under the pointer).
      if (dragging.current) { deferred.current = { moves, error }; return; }
      rollback(moves, error);
    },
    onChange: n => {
      if (n === 0) savedRef.current = null;
      setStatus(s => (n > 0 ? { kind: 'saving', pending: n } : s.kind === 'saving' ? { kind: 'idle' } : s));
    },
  });

  const beginDrag = useCallback(() => { dragging.current = true; }, []);

  const endDrag = useCallback((move: Move | null) => {
    dragging.current = false;
    const o = optsRef.current;
    if (deferred.current) {
      // A save failed during this drag. Its drop was made on an order being undone, so it is not applied.
      const { moves, error } = deferred.current;
      deferred.current = null;
      rollback(moves, error);
      return;
    }
    if (!move) return;
    const before = current();
    if (o.canDrop) {
      // Safety net: the UI already hides lists your rule refuses.
      const item = childrenOf(before, move.type, move.fromParentId, o.levels, o.getId ?? defaultId).find(x => (o.getId ?? defaultId)(x) === move.itemId);
      if (!o.canDrop({ item, type: move.type, fromParentId: move.fromParentId, toParentId: move.toParentId })) return;
    }
    show(applyMove(before, move, o.levels, o.getId ?? defaultId), move);
    if (!o.onMove) return;                                   // no server: done
    if (queued.current.length === 0) savedRef.current = before;
    queued.current.push(move);
    queue.current!.push(move);
  }, [rollback, show]);

  const labels = useMemo(() => ({ ...HEBREW_LABELS, ...opts.labels }), [opts.labels]);
  return useMemo(() => ({
    /** Render from this. */
    tree,
    /** idle / saving (with how many are queued) / failed. */
    status,
    levels: opts.levels,
    crossParent: opts.crossParent ?? {},
    getId,
    getLabel,
    canDrag: opts.canDrag,
    canDrop: opts.canDrop,
    labels,
    beginDrag,
    endDrag,
  }), [tree, status, opts.levels, opts.crossParent, getId, getLabel, opts.canDrag, opts.canDrop, labels, beginDrag, endDrag]);
}

export type Reorder = ReturnType<typeof useReorder<any>>;
