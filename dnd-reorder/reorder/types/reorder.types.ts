import type { GetItemId, Level, Move } from './tree.types';
import type { ReorderLabels } from './labels.types';

export type ReorderStatus =
  | { kind: 'idle' }
  | { kind: 'saving'; pending: number }
  | { kind: 'failed'; error: unknown };

/** The target and source lists right after one move, for servers that want a list's full order. */
export type MoveLists<TItem = unknown> = { to: TItem[]; from: TItem[] };

/** What canDrop receives. */
export type DropCheck<TItem = unknown> = { item: TItem | undefined; type: string; fromParentId: string; toParentId: string };

/**
 * TTree: your data. TItem: the item types of all levels (for example Subject | Section | Subsection).
 * TItem is inferred from your callbacks; without callbacks it stays unknown.
 */
export type ReorderOptions<TTree, TItem = unknown> = {
  /** Your data, in any shape. The root object holds the first level. */
  data: TTree;
  /** The levels from top to bottom. */
  levels: Level[];
  /** Stateless mode: called with the new tree on every drop and on rollback. Store it in your state.
   *  Without it, the package keeps the tree itself (reorder.tree). */
  onChange?: (tree: TTree, move: Move) => void;
  /** Save one move (return your mutation's Promise). Runs in a queue, one at a time, in order. Without it, nothing is saved. */
  onMove?: (move: Move, lists: MoveLists<TItem>) => Promise<unknown> | unknown;
  /** A save failed: the failed move and everything queued after it were undone. Show your toast here. */
  onError?: (error: unknown, undoneMoves: Move[]) => void;
  /** Per level type: may an item move to another parent of the same level? Default: no. */
  crossParent?: Record<string, boolean>;
  /** Item id. Default: item.id */
  getId?: GetItemId<TItem>;
  /** Item name for screen readers. Default: item.title ?? item.name */
  getLabel?: (item: TItem) => string;
  /** Your rule: may this item be dragged at all? (for example a locked section). Default: yes. */
  canDrag?: (item: TItem, type: string) => boolean;
  /** Your rule: may this item land under this parent? Checked on top of the level and crossParent rules. */
  canDrop?: (check: DropCheck<TItem>) => boolean;
  /** Texts for the handle and screen readers. Default: Hebrew. */
  labels?: Partial<ReorderLabels>;
};

/** What useReorder returns. Pass it to <ReorderScope reorder={...}> and render from `tree`. */
export type Reorder<TTree = unknown, TItem = unknown> = {
  /** Render from this. */
  tree: TTree;
  status: ReorderStatus;
  levels: Level[];
  crossParent: Record<string, boolean>;
  getId: GetItemId<TItem>;
  getLabel: (item: TItem) => string;
  canDrag?: (item: TItem, type: string) => boolean;
  canDrop?: (check: DropCheck<TItem>) => boolean;
  labels: ReorderLabels;
  /** Called by ReorderScope. */
  beginDrag: () => void;
  /** Called by ReorderScope with the move, or null when nothing changed. */
  endDrag: (move: Move | null) => void;
};

/** The same object with item types erased, as the package's internals use it (they never look inside items). */
export type AnyReorder = Reorder<unknown, unknown>;
