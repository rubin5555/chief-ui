import { useEffect, useMemo, useRef } from 'react';
import type { RenderItem, ReorderScopeValue } from '../types/scope.types';
import { toItemKey, toListKey } from '../utils/itemKey.utils';

type UseListRegistrationParams = {
  scope: ReorderScopeValue;
  type: string;
  parentId: string;
  items: unknown[];
  renderItem: RenderItem;
};

/** Registers a list with its scope and returns the item keys and items to show (the drag order while dragging). */
export const useListRegistration = ({ scope, type, parentId, items, renderItem }: UseListRegistrationParams) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  const { registeredLists, mountedListOwners, itemsByKey, listOrders, reorder } = scope;
  const listKey = toListKey(type, parentId);
  const baseItemKeys = items.map(item => toItemKey(type, reorder.getId(item)));

  // Registered during render, so the snapshot taken at drag start is always current.
  // On unmount, remove only our own entry: a list that moved with its parent has already re-registered itself.
  const owner = useRef({}).current;
  const registration = { listKey, type, parentId, itemKeys: baseItemKeys, renderItem, owner };
  registeredLists.set(listKey, registration);
  const registrationRef = useRef(registration);
  registrationRef.current = registration;
  items.forEach(item => itemsByKey.set(toItemKey(type, reorder.getId(item)), item));
  // Mounted instances per list key, so a list rendered twice for the same parent can be reported.
  useEffect(() => {
    const listOwners = mountedListOwners.get(listKey) ?? new Set<object>();
    listOwners.add(owner);
    mountedListOwners.set(listKey, listOwners);
    return () => { listOwners.delete(owner); };
  }, [mountedListOwners, listKey, owner]);
  useEffect(() => {
    // Register again on mount: StrictMode (dev) runs this cleanup once right after the first mount, and a list
    // that does not re-render would stay unregistered, so the first drag would not see it as a target.
    registeredLists.set(listKey, registrationRef.current);
    return () => {
      if (registeredLists.get(listKey)?.owner === owner) registeredLists.delete(listKey);
    };
  }, [registeredLists, listKey, owner]);

  // Keep the same array while the order is the same: dnd-kit re-measures whenever `items` changes identity,
  // and under React 19 a new array on every render loops (Maximum update depth exceeded).
  const currentItemKeys = listOrders?.[listKey] ?? baseItemKeys;
  const orderSignature = currentItemKeys.join('\n');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const itemKeys = useMemo(() => currentItemKeys, [orderSignature]);
  const shownItems = itemKeys.map(itemKey => itemsByKey.get(itemKey)).filter(Boolean);

  return { listKey, itemKeys, shownItems };
};
