import { arrayMove } from '@dnd-kit/sortable';
import type { Move } from '../types/tree.types';
import type { ActiveDrag, ListOrders, RegisteredList } from '../types/scope.types';
import { findListKeyOfItem, toRawItemId } from './itemKey.utils';

let moveSequence = 0;
export const createMoveId = (): string => `move-${++moveSequence}`;

type BuildDropMoveParams = {
  activeDrag: ActiveDrag;
  listOrders: ListOrders;
  /** The item key under the drop, if any. */
  overItemKey: string | null;
  registeredLists: Map<string, RegisteredList>;
};

/** Turns the end of a drag into a Move, or null when the item was dropped where it was. */
export const buildDropMove = ({ activeDrag, listOrders, overItemKey, registeredLists }: BuildDropMoveParams): Move | null => {
  const targetListKey = findListKeyOfItem(activeDrag.itemKey, listOrders);
  if (!targetListKey) return null;

  // Inside the target list the item still has to take the position of the item it is over.
  let finalOrder = listOrders[targetListKey];
  if (overItemKey && overItemKey !== activeDrag.itemKey && finalOrder.includes(overItemKey)) {
    finalOrder = arrayMove(finalOrder, finalOrder.indexOf(activeDrag.itemKey), finalOrder.indexOf(overItemKey));
  }
  const toIndex = finalOrder.indexOf(activeDrag.itemKey);
  const afterId = toIndex > 0 ? toRawItemId(finalOrder[toIndex - 1]) : null;
  const toParentId = registeredLists.get(targetListKey)!.parentId;

  const originalOrder = registeredLists.get(activeDrag.fromListKey)!.itemKeys;
  const originalIndex = originalOrder.indexOf(activeDrag.itemKey);
  const fromAfterId = originalIndex > 0 ? toRawItemId(originalOrder[originalIndex - 1]) : null;

  const isSamePlace = toParentId === activeDrag.fromParentId && afterId === fromAfterId;
  if (isSamePlace) return null;

  return {
    id: createMoveId(),
    type: activeDrag.type,
    itemId: toRawItemId(activeDrag.itemKey),
    fromParentId: activeDrag.fromParentId,
    toParentId,
    afterId,
    toIndex,
    fromAfterId,
  };
};
