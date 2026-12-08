import { useCallback, useRef } from 'react';
import type { AnyReorder } from '../types/reorder.types';
import type { ActiveDrag } from '../types/scope.types';
import type { IsDropTarget } from '../utils/collision.utils';

type UseDropRulesParams = {
  reorder: AnyReorder;
  itemsByKey: Map<string, unknown>;
};

/** Decides which droppables may receive the dragged item: same level, crossParent, and the screen's canDrop. */
export const useDropRules = ({ reorder, itemsByKey }: UseDropRulesParams) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  // canDrop answers per parent, cached for one drag (collision detection asks many times per pointer move).
  const canDropCacheRef = useRef(new Map<string, boolean>());

  const isAllowedParent = (activeDrag: ActiveDrag, parentId: string): boolean => {
    if (parentId === activeDrag.fromParentId) return true;
    if (!reorder.crossParent[activeDrag.type]) return false;
    if (!reorder.canDrop) return true;
    if (!canDropCacheRef.current.has(parentId)) {
      const item = itemsByKey.get(activeDrag.itemKey);
      canDropCacheRef.current.set(parentId, reorder.canDrop({ item, type: activeDrag.type, fromParentId: activeDrag.fromParentId, toParentId: parentId }));
    }
    return canDropCacheRef.current.get(parentId)!;
  };

  const isDropTarget: IsDropTarget = (data, activeDrag, listOrders) => {
    if (!data || data.type !== activeDrag.type) return false;
    if (!isAllowedParent(activeDrag, data.parentId)) return false;
    if (data.kind === 'item') return true;
    // A list is a target only while it is empty (or holds just the dragged item); otherwise its items are.
    const itemKeys = listOrders[data.listKey] ?? [];
    return itemKeys.length === 0 || (itemKeys.length === 1 && itemKeys[0] === activeDrag.itemKey);
  };

  const clearDropRuleCache = useCallback(() => canDropCacheRef.current.clear(), []);

  return { isDropTarget, clearDropRuleCache };
};
