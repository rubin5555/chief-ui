// Pure, immutable operations on any nested data shape described by `levels`. No React.
import { ROOT_ID } from '../consts/tree.consts';
import type { GetItemId, Level, Move, TreeNode } from '../types/tree.types';

/** Returns the ids with `movedId` placed right after `afterId` (or first when afterId is null). */
export const insertAfter = (ids: string[], movedId: string, afterId: string | null): string[] => {
  const otherIds = ids.filter(id => id !== movedId);
  const insertIndex = afterId === null ? 0 : otherIds.indexOf(afterId) + 1;
  return [...otherIds.slice(0, insertIndex), movedId, ...otherIds.slice(insertIndex)];
};

/** The array in `field`, or empty. Values in the tree are unknown, so this is the one place that reads them as nodes. */
const childrenOf = (node: TreeNode, field: string): TreeNode[] => (Array.isArray(node[field]) ? (node[field] as TreeNode[]) : []);

/** The root has no id of its own: it is ROOT_ID. */
const getParentId = (node: TreeNode, depth: number, getItemId: GetItemId): string =>
  depth === 0 ? ROOT_ID : getItemId(node);

/** The items of one level under one parent (ROOT_ID for the top level). Empty when not found. */
export const findChildren = <TItem = unknown,>(root: unknown, levelType: string, parentId: string, levels: Level[], getItemId: GetItemId): TItem[] => {
  const levelDepth = levels.findIndex(level => level.type === levelType);
  if (levelDepth < 0) return [];
  const childrenField = levels[levelDepth].children;
  let foundChildren: TItem[] | undefined;

  // Walk down level by level until reaching the parents of `levelType`.
  const walk = (node: TreeNode, depth: number) => {
    if (foundChildren) return;
    if (depth === levelDepth) {
      if (getParentId(node, depth, getItemId) === parentId) foundChildren = childrenOf(node, childrenField) as TItem[];
      return;
    }
    for (const child of childrenOf(node, levels[depth].children)) walk(child, depth + 1);
  };
  walk(root as TreeNode, 0);
  return foundChildren ?? [];
};

/** Applies a move immutably. Only the two parents and their ancestors are copied; everything else keeps its identity. */
export const applyMove = <TTree,>(root: TTree, move: Move, levels: Level[], getItemId: GetItemId): TTree => {
  const levelDepth = levels.findIndex(level => level.type === move.type);
  if (levelDepth < 0) return root;
  const childrenField = levels[levelDepth].children;
  const movedItem = findChildren<TreeNode>(root, move.type, move.fromParentId, levels, getItemId).find(item => getItemId(item) === move.itemId);
  if (!movedItem) return root;

  const rebuild = (node: TreeNode, depth: number): TreeNode => {
    if (depth === levelDepth) {
      const parentId = getParentId(node, depth, getItemId);
      if (parentId !== move.fromParentId && parentId !== move.toParentId) return node;
      let children = childrenOf(node, childrenField).filter(item => getItemId(item) !== move.itemId);
      if (parentId === move.toParentId) {
        const orderedIds = insertAfter(children.map(getItemId), move.itemId, move.afterId);
        const itemsById = new Map([...children, movedItem].map(item => [getItemId(item), item]));
        children = orderedIds.map(id => itemsById.get(id)!);
      }
      return { ...node, [childrenField]: children };
    }
    const nestedField = levels[depth].children;
    const nestedItems = childrenOf(node, nestedField);
    let hasChanged = false;
    const rebuiltItems = nestedItems.map(item => {
      const rebuiltItem = rebuild(item, depth + 1);
      if (rebuiltItem !== item) hasChanged = true;
      return rebuiltItem;
    });
    return hasChanged ? { ...node, [nestedField]: rebuiltItems } : node;
  };
  return rebuild(root as TreeNode, 0) as TTree;
};

/** The move that puts the item back where it was. */
export const invertMove = (move: Move): Move => ({
  ...move,
  id: `${move.id}-undo`,
  fromParentId: move.toParentId,
  toParentId: move.fromParentId,
  afterId: move.fromAfterId,
  fromAfterId: move.afterId,
});
