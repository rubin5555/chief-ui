// Pure core: no React. Works on any nested data shape described by `levels`.

/** One level of the tree. `children` is the field on the PARENT that holds this level's items. */
export type Level = { type: string; children: string };

export type Move = {
  id: string;               // unique per move
  type: string;             // the level type, e.g. 'section'
  itemId: string;
  fromParentId: string;     // ROOT_ID for the top level
  toParentId: string;
  afterId: string | null;   // null = first in the list
  toIndex: number;          // position in the target list after the move
  fromAfterId: string | null; // the item's previous neighbour before the move (used to undo it)
};

export const ROOT_ID = '__root__';

let seq = 0;
export const newMoveId = () => `move-${++seq}`;

/** Insert `id` right after `afterId` (or first when null). */
export function insertAfter(ids: string[], id: string, afterId: string | null): string[] {
  const rest = ids.filter(x => x !== id);
  const at = afterId === null ? 0 : rest.indexOf(afterId) + 1;
  return [...rest.slice(0, at), id, ...rest.slice(at)];
}

type AnyNode = Record<string, any>;

/** Apply a move to the tree immutably. Only the two parents and their ancestors are copied. */
export function applyMove<T>(root: T, move: Move, levels: Level[], getId: (item: any) => string): T {
  const depth = levels.findIndex(l => l.type === move.type);
  if (depth < 0) return root;
  const field = levels[depth].children;
  const idOf = (node: AnyNode, d: number) => (d === 0 ? ROOT_ID : getId(node));

  // 1. find the moved item
  let moved: AnyNode | undefined;
  const find = (node: AnyNode, d: number) => {
    if (moved) return;
    if (d === depth) {
      if (idOf(node, d) === move.fromParentId) moved = (node[field] ?? []).find((x: AnyNode) => getId(x) === move.itemId);
      return;
    }
    for (const child of node[levels[d].children] ?? []) find(child, d + 1);
  };
  find(root as AnyNode, 0);
  if (!moved) return root;

  // 2. rebuild only the affected branches
  const update = (node: AnyNode, d: number): AnyNode => {
    if (d === depth) {
      const id = idOf(node, d);
      if (id !== move.fromParentId && id !== move.toParentId) return node;
      let list: AnyNode[] = (node[field] ?? []).filter((x: AnyNode) => getId(x) !== move.itemId);
      if (id === move.toParentId) {
        const order = insertAfter(list.map(getId), move.itemId, move.afterId);
        const pool = new Map([...list, moved!].map(x => [getId(x), x]));
        list = order.map(i => pool.get(i)!);
      }
      return { ...node, [field]: list };
    }
    const kidsField = levels[d].children;
    const kids: AnyNode[] = node[kidsField] ?? [];
    let changed = false;
    const next = kids.map(k => { const u = update(k, d + 1); if (u !== k) changed = true; return u; });
    return changed ? { ...node, [kidsField]: next } : node;
  };
  return update(root as AnyNode, 0) as T;
}

/** The items of one level under one parent (ROOT_ID for the top level). */
export function childrenOf(root: unknown, type: string, parentId: string, levels: Level[], getId: (item: any) => string): any[] {
  const depth = levels.findIndex(l => l.type === type);
  if (depth < 0) return [];
  const field = levels[depth].children;
  let found: any[] | undefined;
  const walk = (node: AnyNode, d: number) => {
    if (found) return;
    if (d === depth) { if ((d === 0 ? ROOT_ID : getId(node)) === parentId) found = node[field] ?? []; return; }
    for (const child of node[levels[d].children] ?? []) walk(child, d + 1);
  };
  walk(root as AnyNode, 0);
  return found ?? [];
}

/** The move that puts the item back where it was. */
export const invertMove = (m: Move): Move => ({
  ...m, id: `${m.id}-undo`, fromParentId: m.toParentId, toParentId: m.fromParentId, afterId: m.fromAfterId, fromAfterId: m.afterId,
});
