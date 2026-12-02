// Pure core: no React, no Apollo.
export type Move = {
  id: string;               // unique per move; also the optimistic layer id
  itemId: string;
  type: string;             // 'topic' | 'section' | 'subsection'
  fromParentId: string;
  toParentId: string;
  afterId: string | null;   // null = first in the list
};

let seq = 0;
export const newMoveId = () => `move-${++seq}`;

/** Insert `id` right after `afterId` (or first when null). */
export function insertAfter(ids: string[], id: string, afterId: string | null): string[] {
  const rest = ids.filter(x => x !== id);
  const at = afterId === null ? 0 : rest.indexOf(afterId) + 1;
  return [...rest.slice(0, at), id, ...rest.slice(at)];
}
