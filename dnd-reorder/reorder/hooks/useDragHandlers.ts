import { useEffect } from 'react';
import type { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';
import { DRAGGING_BODY_CLASS } from '../consts/drag.consts';
import type { AnyReorder } from '../types/reorder.types';
import type { Move } from '../types/tree.types';
import type { DroppableData, ListOrders, RegisteredList } from '../types/scope.types';
import { findListKeyOfItem } from '../utils/itemKey.utils';
import { buildDropMove } from '../utils/move.utils';
import type { DragState } from './useDragState';

type UseDragHandlersParams = {
  dragState: DragState;
  registeredLists: Map<string, RegisteredList>;
  reorder: AnyReorder;
  /** Called when a drag starts, to reset per-drag caches. */
  onDragStarted: () => void;
  /** Called when the item moves into another list. */
  onCrossedList: () => void;
};

/** The DndContext handlers: start, move between lists, drop, cancel. */
export const useDragHandlers = ({ dragState, registeredLists, reorder, onDragStarted, onCrossedList }: UseDragHandlersParams) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  const { listOrders, setListOrders, activeDrag, setActiveDrag } = dragState;
  useEffect(() => () => document.body.classList.remove(DRAGGING_BODY_CLASS), []);

  const finishDrag = (move: Move | null) => {
    setListOrders(null);
    setActiveDrag(null);
    document.body.classList.remove(DRAGGING_BODY_CLASS);
    reorder.endDrag(move);
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    const activeData = active.data.current as DroppableData;
    // Snapshot the order of every list of the dragged level; the drag works on this copy until the drop.
    const snapshot: ListOrders = {};
    registeredLists.forEach(list => {
      if (list.type === activeData.type) snapshot[list.listKey] = [...list.itemKeys];
    });
    onDragStarted();
    setListOrders(snapshot);
    setActiveDrag({ itemKey: String(active.id), type: activeData.type, fromParentId: activeData.parentId, fromListKey: activeData.listKey });
    document.body.classList.add(DRAGGING_BODY_CLASS);
    reorder.beginDrag();
  };

  // Crossing into another list: move the item key there now, so that list opens a slot for it.
  // Reordering inside one list is handled by dnd-kit's transforms and settled on drop.
  const handleDragOver = ({ active, over }: DragOverEvent) => {
    const overData = over?.data.current as DroppableData | undefined;
    if (!over || !overData) return;
    const itemKey = String(active.id);
    setListOrders(currentOrders => {
      const fromListKey = currentOrders && findListKeyOfItem(itemKey, currentOrders);
      if (!currentOrders || !fromListKey || fromListKey === overData.listKey) return currentOrders;
      const targetOrder = [...currentOrders[overData.listKey]];
      const insertIndex = overData.kind === 'item' ? Math.max(0, targetOrder.indexOf(String(over.id))) : targetOrder.length;
      targetOrder.splice(insertIndex, 0, itemKey);
      onCrossedList();
      return { ...currentOrders, [fromListKey]: currentOrders[fromListKey].filter(key => key !== itemKey), [overData.listKey]: targetOrder };
    });
  };

  const handleDragEnd = ({ over }: DragEndEvent) => {
    if (!listOrders || !activeDrag) return finishDrag(null);
    finishDrag(buildDropMove({ activeDrag, listOrders, overItemKey: over ? String(over.id) : null, registeredLists }));
  };

  const handleDragCancel = () => finishDrag(null);

  return { handleDragStart, handleDragOver, handleDragEnd, handleDragCancel };
};
