/** Any object in the tree: the root or an item. The package never assumes field names, so values are unknown. */
export type TreeNode = Record<string, unknown>;

/** One level of the tree. `children` is the field on the PARENT that holds this level's items. */
export type Level = {
  type: string;
  children: string;
};

/** Returns an item's id. Ids only need to be unique within their level. */
export type GetItemId<TItem = unknown> = (item: TItem) => string;

/** One drop, described by ids. The same object updates the screen, is sent to the server and is used to undo. */
export type Move = {
  /** Unique per move. */
  id: string;
  /** The level type, for example 'section'. */
  type: string;
  itemId: string;
  /** ROOT_ID for the top level. */
  fromParentId: string;
  /** ROOT_ID for the top level. */
  toParentId: string;
  /** The item's new previous neighbour. null = first in the list. */
  afterId: string | null;
  /** Position in the target list after the move (0-based). */
  toIndex: number;
  /** The item's previous neighbour before the move. Used to undo it. */
  fromAfterId: string | null;
};
