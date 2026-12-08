import { useCallback, useRef, useState, type MutableRefObject } from 'react';
import type { ReorderOptions, ReorderStatus } from '../types/reorder.types';
import type { Move } from '../types/tree.types';
import { defaultGetItemId } from '../utils/defaults.utils';
import { createMoveQueue } from '../utils/moveQueue.utils';
import { applyMove, findChildren, invertMove } from '../utils/tree.utils';

type UseSaveQueueParams<TTree> = {
  optionsRef: MutableRefObject<ReorderOptions<TTree>>;
  queuedMovesRef: MutableRefObject<Move[]>;
  getCurrentTree: () => TTree;
  showTree: (tree: TTree, move: Move) => void;
};

type DeferredFailure = { droppedMoves: Move[]; error: unknown };

/** Sends moves to onMove one at a time and undoes the failed ones. */
export const useSaveQueue = <TTree,>({ optionsRef, queuedMovesRef, getCurrentTree, showTree }: UseSaveQueueParams<TTree>) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  const [status, setStatus] = useState<ReorderStatus>({ kind: 'idle' });
  // The order the server accepted, kept only while moves are queued (for onMove's `lists` argument).
  const savedTreeRef = useRef<TTree | null>(null);
  const isDraggingRef = useRef(false);
  const deferredFailureRef = useRef<DeferredFailure | null>(null);

  // Undo the failed moves on top of the current data, newest first, so unrelated edits made meanwhile are kept.
  const rollback = useCallback((droppedMoves: Move[], error: unknown) => {
    const { levels, getId: getItemId = defaultGetItemId, onError } = optionsRef.current;
    const restoredTree = [...droppedMoves].reverse()
      .reduce((tree, move) => applyMove(tree, invertMove(move), levels, getItemId), getCurrentTree());
    queuedMovesRef.current = [];
    savedTreeRef.current = null;
    if (droppedMoves.length) showTree(restoredTree, invertMove(droppedMoves[0]));
    setStatus({ kind: 'failed', error });
    onError?.(error, droppedMoves);
  }, [optionsRef, queuedMovesRef, getCurrentTree, showTree]);

  const queueRef = useRef<ReturnType<typeof createMoveQueue> | null>(null);
  if (!queueRef.current) queueRef.current = createMoveQueue({
    send: async move => {
      const { levels, getId: getItemId = defaultGetItemId, onMove } = optionsRef.current;
      const treeAfterMove = applyMove(savedTreeRef.current ?? getCurrentTree(), move, levels, getItemId);
      await onMove?.(move, {
        to: findChildren(treeAfterMove, move.type, move.toParentId, levels, getItemId),
        from: findChildren(treeAfterMove, move.type, move.fromParentId, levels, getItemId),
      });
      savedTreeRef.current = treeAfterMove;
      queuedMovesRef.current = queuedMovesRef.current.filter(queuedMove => queuedMove !== move);
    },
    discard: (droppedMoves, error) => {
      // A failure during another drag waits for that drop, so the list does not jump under the pointer.
      if (isDraggingRef.current) {
        deferredFailureRef.current = { droppedMoves, error };
        return;
      }
      rollback(droppedMoves, error);
    },
    onPendingChange: pendingCount => {
      if (pendingCount === 0) savedTreeRef.current = null;
      setStatus(currentStatus => {
        if (pendingCount > 0) return { kind: 'saving', pending: pendingCount };
        return currentStatus.kind === 'saving' ? { kind: 'idle' } : currentStatus;
      });
    },
  });

  const enqueueMove = useCallback((move: Move, treeBeforeMove: TTree) => {
    if (queuedMovesRef.current.length === 0) savedTreeRef.current = treeBeforeMove;
    queuedMovesRef.current.push(move);
    queueRef.current!.push(move);
  }, [queuedMovesRef]);

  /** Returns (and clears) a failure that arrived during the drag that just ended. */
  const takeDeferredFailure = useCallback((): DeferredFailure | null => {
    const deferredFailure = deferredFailureRef.current;
    deferredFailureRef.current = null;
    return deferredFailure;
  }, []);

  return { status, rollback, enqueueMove, isDraggingRef, takeDeferredFailure };
};
