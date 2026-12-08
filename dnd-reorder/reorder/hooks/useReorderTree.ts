import { useCallback, useRef, useState, type MutableRefObject } from 'react';
import type { ReorderOptions } from '../types/reorder.types';
import type { GetItemId, Move } from '../types/tree.types';
import { applyMove } from '../utils/tree.utils';

type UseReorderTreeParams<TTree> = {
  options: ReorderOptions<TTree>;
  optionsRef: MutableRefObject<ReorderOptions<TTree>>;
  getItemId: GetItemId;
  /** Moves sent to the server and not confirmed yet. */
  queuedMovesRef: MutableRefObject<Move[]>;
};

const isStatelessMode = <TTree,>(options: ReorderOptions<TTree>) => typeof options.onChange === 'function';

/** Where the tree lives: the screen's state (stateless mode, onChange) or the package (no onChange). */
export const useReorderTree = <TTree,>({ options, optionsRef, getItemId, queuedMovesRef }: UseReorderTreeParams<TTree>) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  // Package-held mode. When the screen passes new data (for example after a refetch) it becomes the base again,
  // with the moves that are still being saved applied on top of it.
  const [heldTree, setHeldTree] = useState(options.data);
  const [lastData, setLastData] = useState(options.data);
  if (lastData !== options.data) {
    setLastData(options.data);
    setHeldTree(queuedMovesRef.current.reduce((tree, move) => applyMove(tree, move, options.levels, getItemId), options.data));
  }
  const heldTreeRef = useRef(heldTree);
  heldTreeRef.current = heldTree;

  /** The tree as the user sees it right now. */
  const getCurrentTree = useCallback(
    (): TTree => (isStatelessMode(optionsRef.current) ? optionsRef.current.data : heldTreeRef.current),
    [optionsRef],
  );

  /** Shows a new tree: hands it to the screen (stateless) or keeps it (package-held). */
  const showTree = useCallback((nextTree: TTree, move: Move) => {
    const latestOptions = optionsRef.current;
    if (isStatelessMode(latestOptions)) {
      latestOptions.onChange!(nextTree, move);
      return;
    }
    heldTreeRef.current = nextTree;
    setHeldTree(nextTree);
  }, [optionsRef]);

  return { tree: isStatelessMode(options) ? options.data : heldTree, getCurrentTree, showTree };
};
