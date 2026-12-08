import { useRef, useState } from 'react';
import type { ActiveDrag, ListOrders } from '../types/scope.types';

/** The state of the drag in progress. Refs mirror the state for dnd-kit callbacks that must stay stable. */
export const useDragState = () => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  // Item order per list while dragging (null when not dragging). Lists are only touched by this during a drag.
  const [listOrders, setListOrders] = useState<ListOrders | null>(null);
  const [activeDrag, setActiveDrag] = useState<ActiveDrag | null>(null);

  const listOrdersRef = useRef(listOrders);
  listOrdersRef.current = listOrders;
  const activeDragRef = useRef(activeDrag);
  activeDragRef.current = activeDrag;

  return { listOrders, setListOrders, listOrdersRef, activeDrag, setActiveDrag, activeDragRef };
};

export type DragState = ReturnType<typeof useDragState>;
