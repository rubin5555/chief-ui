import type { ReactNode } from 'react';
import type { AnyReorder } from './reorder.types';

/** What renderItem receives besides the item. */
export type HandleProps = {
  /** Put it where the user grabs the item. */
  handle: ReactNode;
  isDragging: boolean;
};

export type RenderItem = (item: unknown, handleProps: HandleProps) => ReactNode;

/** Item order per list during a drag, by list key. Item ids here are item keys (level + id). */
export type ListOrders = Record<string, string[]>;

/** A list as it registered itself in the last render. */
export type RegisteredList = {
  listKey: string;
  type: string;
  parentId: string;
  itemKeys: string[];
  renderItem: RenderItem;
  /** The component instance that registered it (see useListRegistration). */
  owner: object;
};

/** The item being dragged. */
export type ActiveDrag = {
  itemKey: string;
  type: string;
  fromParentId: string;
  fromListKey: string;
};

/** Data attached to every droppable: an item, or a list (a list is a target only while empty). */
export type DroppableData = {
  kind: 'item' | 'list';
  type: string;
  parentId: string;
  listKey: string;
};

export type ReorderScopeValue = {
  registeredLists: Map<string, RegisteredList>;
  /** Mounted SortableList instances per list key (see useIntegrationChecks). */
  mountedListOwners: Map<string, Set<object>>;
  itemsByKey: Map<string, unknown>;
  listOrders: ListOrders | null;
  activeDrag: ActiveDrag | null;
  reorder: AnyReorder;
};
