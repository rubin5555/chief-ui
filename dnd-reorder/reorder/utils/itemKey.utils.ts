import { ITEM_KEY_SEPARATOR } from '../consts/drag.consts';
import type { ListOrders } from '../types/scope.types';

// Inside the package every item is keyed by level + id (section 5 and subsection 5 may coexist).
// Moves handed to the screen carry raw ids again.

export const toItemKey = (levelType: string, itemId: string): string => `${levelType}${ITEM_KEY_SEPARATOR}${itemId}`;

export const toRawItemId = (itemKey: string): string => itemKey.slice(itemKey.indexOf(ITEM_KEY_SEPARATOR) + 1);

export const toListKey = (levelType: string, parentId: string): string => `${levelType}:${parentId}`;

/** The list that currently holds the item, during a drag. */
export const findListKeyOfItem = (itemKey: string, listOrders: ListOrders): string | undefined =>
  Object.keys(listOrders).find(listKey => listOrders[listKey].includes(itemKey));
