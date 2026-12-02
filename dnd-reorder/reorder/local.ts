import { useCallback, useMemo } from 'react';
import { insertAfter, type Move } from './core';
import type { ReorderLike } from './dnd';

/** Unsaved screens (e.g. a template before "צור תבנית"): no server, no queue. Apply the move to your own state. */
export function useLocalReorder(onMove: (move: Move) => void): ReorderLike {
  const endDrag = useCallback((move: Move | null) => { if (move) onMove(move); }, [onMove]);
  return useMemo(() => ({ beginDrag: () => {}, endDrag }), [endDrag]);
}

/** Helper for local state: move an item between two arrays (or within one) by id. */
export function moveItem<T extends { id: string }>(from: T[], to: T[], move: Move): { from: T[]; to: T[] } {
  const item = from.find(x => x.id === move.itemId);
  if (!item) return { from, to };
  const rest = from.filter(x => x.id !== move.itemId);
  const target = move.fromParentId === move.toParentId ? rest : to;
  const ids = insertAfter(target.map(x => x.id), item.id, move.afterId);
  const pool = new Map([...target, item].map(x => [x.id, x]));
  const next = ids.map(id => pool.get(id)!);
  return move.fromParentId === move.toParentId ? { from: next, to: next } : { from: rest, to: next };
}
