import { useCallback, useEffect, useRef } from 'react';
import { closestCenter, type CollisionDetection } from '@dnd-kit/core';
import { detectReorderCollision, type IsDropTarget } from '../utils/collision.utils';
import type { DragState } from './useDragState';

type Collisions = ReturnType<CollisionDetection>;

/** A stable collision detection for DndContext, with the bounce guard after crossing into another list. */
export const useCollisionDetection = (dragState: DragState, isDropTarget: IsDropTarget) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  const isDropTargetRef = useRef(isDropTarget);
  isDropTargetRef.current = isDropTarget;

  // Right after the item moves into another list the layout shifts under a still pointer. Until it settles
  // (one frame), keep the last target, or the item would bounce between the two lists (React 19 even crashes on it).
  const lastCollisionsRef = useRef<Collisions | null>(null);
  const justCrossedListRef = useRef(false);
  useEffect(() => {
    if (!justCrossedListRef.current) return;
    const frame = requestAnimationFrame(() => { justCrossedListRef.current = false; });
    return () => cancelAnimationFrame(frame);
  }, [dragState.listOrders]);

  const { activeDragRef, listOrdersRef } = dragState;
  const collisionDetection: CollisionDetection = useCallback(args => {
    const activeDrag = activeDragRef.current;
    if (!activeDrag) return closestCenter(args);
    if (justCrossedListRef.current && lastCollisionsRef.current) return lastCollisionsRef.current;
    const collisions = detectReorderCollision(args, activeDrag, listOrdersRef.current ?? {}, isDropTargetRef.current);
    lastCollisionsRef.current = collisions;
    return collisions;
  }, [activeDragRef, listOrdersRef]);

  const markCrossedList = useCallback(() => { justCrossedListRef.current = true; }, []);
  const resetCollisions = useCallback(() => {
    lastCollisionsRef.current = null;
    justCrossedListRef.current = false;
  }, []);

  return { collisionDetection, markCrossedList, resetCollisions };
};
