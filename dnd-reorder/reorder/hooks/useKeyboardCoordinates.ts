import { useCallback, useRef } from 'react';
import type { KeyboardCoordinateGetter } from '@dnd-kit/core';
import type { DroppableData } from '../types/scope.types';
import type { IsDropTarget } from '../utils/collision.utils';
import type { DragState } from './useDragState';

/** Keyboard dragging: Up/Down jump to the previous/next target of the same level, across parents when allowed.
 *  (dnd-kit's built-in sortable keyboard navigation does not handle nested lists.) */
export const useKeyboardCoordinates = (dragState: DragState, isDropTarget: IsDropTarget): KeyboardCoordinateGetter => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  const isDropTargetRef = useRef(isDropTarget);
  isDropTargetRef.current = isDropTarget;
  const { activeDragRef, listOrdersRef } = dragState;

  return useCallback((event, { context }) => {
    const activeDrag = activeDragRef.current;
    const itemRect = context.collisionRect;
    const isVerticalArrow = event.code === 'ArrowDown' || event.code === 'ArrowUp';
    if (!activeDrag || !itemRect || !isVerticalArrow) return undefined;
    event.preventDefault();

    const listOrders = listOrdersRef.current ?? {};
    const targetRects = context.droppableContainers.getEnabled()
      .filter(container => container.id !== activeDrag.itemKey
        && isDropTargetRef.current(container.data.current as DroppableData | undefined, activeDrag, listOrders))
      .map(container => context.droppableRects.get(container.id))
      .filter((rect): rect is NonNullable<typeof rect> => Boolean(rect))
      .sort((first, second) => first.top - second.top);

    const itemMiddle = itemRect.top + itemRect.height / 2;
    const middleOf = (rect: (typeof targetRects)[number]) => rect.top + rect.height / 2;
    const nextRect = event.code === 'ArrowDown'
      ? targetRects.find(rect => middleOf(rect) > itemMiddle + 1)
      : [...targetRects].reverse().find(rect => middleOf(rect) < itemMiddle - 1);

    // Centre the item on the next target, so the collision detection picks it.
    return nextRect ? { x: itemRect.left, y: middleOf(nextRect) - itemRect.height / 2 } : undefined;
  }, [activeDragRef, listOrdersRef]);
};
