// Engine orchestrator: the tree (useReorderTree) + the save queue (useSaveQueue) + the drop entry point.
// No UI. The screen provides data and logic through ReorderOptions.
import { useCallback, useMemo, useRef } from 'react';
import { HEBREW_LABELS } from '../consts/labels.consts';
import type { Reorder, ReorderOptions } from '../types/reorder.types';
import type { Move } from '../types/tree.types';
import { defaultGetItemId, defaultGetItemLabel } from '../utils/defaults.utils';
import { applyMove, findChildren } from '../utils/tree.utils';
import { useReorderTree } from './useReorderTree';
import { useSaveQueue } from './useSaveQueue';

/** Drag-and-drop engine. Pass the result to <ReorderScope reorder={...}> and render from reorder.tree. */
export const useReorder = <TTree, TItem = unknown>(typedOptions: ReorderOptions<TTree, TItem>): Reorder<TTree, TItem> => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  // Inside the engine items are opaque (they are only handed back to your callbacks), so their type is erased once, here.
  const options = typedOptions as unknown as ReorderOptions<TTree>;
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const getItemId = options.getId ?? defaultGetItemId;
  const getItemLabel = options.getLabel ?? defaultGetItemLabel;
  const queuedMovesRef = useRef<Move[]>([]);

  const { tree, getCurrentTree, showTree } = useReorderTree({ options, optionsRef, getItemId, queuedMovesRef });
  const { status, rollback, enqueueMove, isDraggingRef, takeDeferredFailure } =
    useSaveQueue({ optionsRef, queuedMovesRef, getCurrentTree, showTree });

  const beginDrag = useCallback(() => { isDraggingRef.current = true; }, [isDraggingRef]);

  const endDrag = useCallback((move: Move | null) => {
    isDraggingRef.current = false;
    // A save failed during this drag: this drop was made on an order that is being undone, so it is dropped too.
    const deferredFailure = takeDeferredFailure();
    if (deferredFailure) {
      rollback(deferredFailure.droppedMoves, deferredFailure.error);
      return;
    }
    if (!move) return;

    const { levels, getId: latestGetItemId = defaultGetItemId, canDrop, onMove } = optionsRef.current;
    const treeBeforeMove = getCurrentTree();
    if (canDrop) {
      // Safety net: the UI already refuses lists that canDrop rejects.
      const item = findChildren(treeBeforeMove, move.type, move.fromParentId, levels, latestGetItemId)
        .find(child => latestGetItemId(child) === move.itemId);
      if (!canDrop({ item, type: move.type, fromParentId: move.fromParentId, toParentId: move.toParentId })) return;
    }
    showTree(applyMove(treeBeforeMove, move, levels, latestGetItemId), move);
    if (!onMove) return; // No server: the move is done.
    enqueueMove(move, treeBeforeMove);
  }, [isDraggingRef, takeDeferredFailure, rollback, getCurrentTree, showTree, enqueueMove]);

  const labels = useMemo(() => ({ ...HEBREW_LABELS, ...options.labels }), [options.labels]);

  return useMemo(() => ({
    tree,
    status,
    levels: options.levels,
    crossParent: options.crossParent ?? {},
    getId: getItemId,
    getLabel: getItemLabel,
    canDrag: options.canDrag,
    canDrop: options.canDrop,
    labels,
    beginDrag,
    endDrag,
  }) as unknown as Reorder<TTree, TItem>, [tree, status, options.levels, options.crossParent, getItemId, getItemLabel, options.canDrag, options.canDrop, labels, beginDrag, endDrag]);
};
