import { closestCenter, pointerWithin, type CollisionDetection } from '@dnd-kit/core';
import { PASS_REACH_PX } from '../consts/drag.consts';
import type { ActiveDrag, DroppableData, ListOrders } from '../types/scope.types';
import { findListKeyOfItem } from './itemKey.utils';

type CollisionArgs = Parameters<CollisionDetection>[0];
type Collisions = ReturnType<CollisionDetection>;
type DroppableContainer = CollisionArgs['droppableContainers'][number];
export type IsDropTarget = (data: DroppableData | undefined, activeDrag: ActiveDrag, listOrders: ListOrders) => boolean;

// Rule: into another list, the pointer decides. Within the current list, the item passes a neighbour once
// its leading edge (bottom going down, top going up) is well into it. The second rule keeps tall items
// (a section with subsections) natural: the pointer stays inside their own area long after they cover a neighbour.

const dataOf = (container: DroppableContainer) => container.data.current as DroppableData | undefined;

/** The neighbour in the current list that the dragged item has passed, by its leading edge. */
const findPassedNeighbour = (args: CollisionArgs, activeDrag: ActiveDrag, siblings: DroppableContainer[]) => {
  const homeRect = args.droppableRects.get(activeDrag.itemKey);
  const movingRect = args.collisionRect;
  if (!homeRect) return undefined;
  const rectOf = (container: DroppableContainer) => args.droppableRects.get(container.id)!;
  const isMovingDown = movingRect.top > homeRect.top;

  const passedSiblings = siblings.filter(sibling => {
    const siblingRect = rectOf(sibling);
    const reach = Math.min(siblingRect.height / 2, PASS_REACH_PX);
    return isMovingDown
      ? siblingRect.top > homeRect.top && movingRect.top + movingRect.height > siblingRect.top + reach
      : siblingRect.top < homeRect.top && movingRect.top < siblingRect.top + siblingRect.height - reach;
  });
  // The furthest passed sibling in the direction of the drag.
  passedSiblings.sort((first, second) => (isMovingDown ? rectOf(second).top - rectOf(first).top : rectOf(first).top - rectOf(second).top));
  return passedSiblings[0];
};

export const detectReorderCollision = (args: CollisionArgs, activeDrag: ActiveDrag, listOrders: ListOrders, isDropTarget: IsDropTarget): Collisions => {
  const targets = args.droppableContainers.filter(container => isDropTarget(dataOf(container), activeDrag, listOrders));
  const currentListKey = findListKeyOfItem(activeDrag.itemKey, listOrders);

  // Keyboard drag: no pointer, nearest target to the item.
  const pointer = args.pointerCoordinates;
  if (!pointer) return closestCenter({ ...args, droppableContainers: targets });

  const underPointer = pointerWithin({ ...args, droppableContainers: targets });
  const pointerRect = { top: pointer.y, left: pointer.x, bottom: pointer.y, right: pointer.x, width: 0, height: 0 };
  const atPointer = underPointer.length ? underPointer : closestCenter({ ...args, droppableContainers: targets, collisionRect: pointerRect });
  const pointerTarget = atPointer[0] && targets.find(container => container.id === atPointer[0].id);
  if (pointerTarget && dataOf(pointerTarget)?.listKey !== currentListKey) return atPointer;

  const siblings = targets.filter(container =>
    container.id !== activeDrag.itemKey && dataOf(container)?.listKey === currentListKey && args.droppableRects.get(container.id));
  const over = findPassedNeighbour(args, activeDrag, siblings) ?? targets.find(container => container.id === activeDrag.itemKey);
  return over ? [{ id: over.id, data: { droppableContainer: over, value: 0 } }] : [];
};
