// The reorder service's UI layer. It owns every drag visual (handle, lifted copy, landing slot,
// target lists) so a feature only renders its item once and places {handle}. No app CSS needed.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCenter, pointerWithin, useDroppable, useSensor, useSensors,
  MeasuringStrategy, type CollisionDetection, type DragEndEvent, type DragOverEvent, type DragStartEvent, type KeyboardCoordinateGetter,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ROOT_ID, newMoveId, type Move } from './core';
import type { Reorder } from './useReorder';

type Item = any;
type Render = (item: any, h: HandleProps) => ReactNode;
type ListInfo = { listKey: string; type: string; parentId: string; ids: string[]; renderItem: Render; owner: object };
type Active = { id: string; type: string; fromParentId: string; fromListKey: string };
export type HandleProps = { handle: ReactNode; isDragging: boolean };

type ScopeApi = {
  lists: Map<string, ListInfo>;
  items: Map<string, Item>;
  override: Record<string, string[]> | null;
  active: Active | null;
  crossParent: Record<string, boolean>;
  reorder: Reorder;
};
const Scope = createContext<ScopeApi | null>(null);
/** True inside the lifted copy: nested lists render as plain, non-draggable content. */
const InPreview = createContext(false);

// ── The service's own look. Themeable through --rdnd-accent; works with no app CSS at all. ──
const STYLE_ID = 'rdnd-styles';
const STYLES = `
.rdnd-list { display: flex; flex-direction: column; border-radius: 12px; outline: 2px solid transparent; outline-offset: 4px; transition: outline-color .15s; }
.rdnd-list.rdnd-target { outline-color: color-mix(in srgb, var(--rdnd-accent, #1B3A6B) 22%, transparent); }
.rdnd-handle { flex: none; display: inline-grid; place-items: center; width: 24px; height: 28px; padding: 0; border: 0; border-radius: 6px;
  background: transparent; color: #9CA3AF; cursor: grab; touch-action: none; }
.rdnd-handle:hover { background: #EEF1F5; color: var(--rdnd-accent, #1B3A6B); }
.rdnd-handle:focus-visible { outline: 2px solid #3B82F6; outline-offset: 1px; }
.rdnd-handle.rdnd-held { cursor: grabbing; color: var(--rdnd-accent, #1B3A6B); background: #EEF1F5; }
.rdnd-slot { position: relative; }
.rdnd-slot > * { visibility: hidden; }
.rdnd-slot::after { content: ""; position: absolute; inset: 0; border-radius: 12px; border: 2px dashed color-mix(in srgb, var(--rdnd-accent, #1B3A6B) 45%, transparent);
  background: color-mix(in srgb, var(--rdnd-accent, #1B3A6B) 5%, transparent); }
.rdnd-lifted { cursor: grabbing; border-radius: 12px; box-shadow: 0 18px 36px -12px rgba(15, 23, 42, .35), 0 0 0 2px var(--rdnd-accent, #1B3A6B);
}
body.rdnd-dragging, body.rdnd-dragging * { cursor: grabbing !important; }
@media (prefers-reduced-motion: reduce) { .rdnd-list { transition: none; } }
`;
function useServiceStyles() {
  if (typeof document !== 'undefined' && !document.getElementById(STYLE_ID)) {
    const el = document.createElement('style');
    el.id = STYLE_ID;
    el.textContent = STYLES;
    document.head.appendChild(el);
  }
}

const Dots = () => (
  <svg width="10" height="16" viewBox="0 0 10 16" aria-hidden="true"><g fill="currentColor">
    <circle cx="2" cy="3" r="1.4"/><circle cx="8" cy="3" r="1.4"/><circle cx="2" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="2" cy="13" r="1.4"/><circle cx="8" cy="13" r="1.4"/>
  </g></svg>
);

/** One per screen: owns the drag context, the level rules and every drag visual. */
export function ReorderScope({ reorder, children }: { reorder: Reorder; children: ReactNode }) {
  const { crossParent } = reorder;
  useServiceStyles();
  const lists = useRef(new Map<string, ListInfo>()).current;
  const items = useRef(new Map<string, Item>()).current;
  const [override, setOverride] = useState<Record<string, string[]> | null>(null);
  const [active, setActive] = useState<Active | null>(null);
  const overrideRef = useRef(override);
  overrideRef.current = override;
  useEffect(() => () => document.body.classList.remove('rdnd-dragging'), []);

  const listOf = (id: string, ov: Record<string, string[]>) => Object.keys(ov).find(k => ov[k].includes(id));
  const activeRef = useRef(active);
  activeRef.current = active;

  // A target must be the dragged item's level; without crossParent, only its own list.
  // A list is a target only while it is empty (otherwise its items are).
  const isTarget = (d: { kind: string; type: string; parentId: string; listKey: string } | undefined, a: Active, ov: Record<string, string[]>) => {
    if (!d || d.type !== a.type) return false;
    if (!crossParent[a.type] && d.parentId !== a.fromParentId) return false;
    if (d.kind === 'list') { const ids = ov[d.listKey] ?? []; return ids.length === 0 || (ids.length === 1 && ids[0] === a.id); }
    return true;
  };

  // Within the current list: the item passes a neighbour once its leading edge (bottom going down,
  // top going up) is well into it. Works the same for short and tall items.
  // Into another list: by the pointer. Keyboard: nearest to the item.
  const collision: CollisionDetection = useCallback(args => {
    const a = activeRef.current;
    if (!a) return closestCenter(args);
    const ov = overrideRef.current ?? {};
    const targets = args.droppableContainers.filter(c => isTarget(c.data.current as never, a, ov));
    const current = listOf(a.id, ov);
    const listKeyOf = (id: unknown) => (targets.find(c => c.id === id)?.data.current as { listKey: string } | undefined)?.listKey;
    const p = args.pointerCoordinates;
    if (!p) return closestCenter({ ...args, droppableContainers: targets });

    const hits = pointerWithin({ ...args, droppableContainers: targets });
    const point = { top: p.y, left: p.x, bottom: p.y, right: p.x, width: 0, height: 0 };
    const atPointer = hits.length ? hits : closestCenter({ ...args, droppableContainers: targets, collisionRect: point });
    if (atPointer[0] && listKeyOf(atPointer[0].id) !== current) return atPointer;

    const home = args.droppableRects.get(a.id);
    const moving = args.collisionRect;
    if (!home) return atPointer;
    // A neighbour is passed when the leading edge goes past its middle, or 40px into it if it is tall.
    const rectOf = (id: unknown) => args.droppableRects.get(id as never);
    const siblings = targets.filter(c => c.id !== a.id && listKeyOf(c.id) === current && rectOf(c.id));
    const down = moving.top > home.top;
    const passed = siblings.filter(c => {
      const r = rectOf(c.id)!;
      const reach = Math.min(r.height / 2, 40);
      return down ? r.top > home.top && moving.top + moving.height > r.top + reach
                  : r.top < home.top && moving.top < r.top + r.height - reach;
    }).sort((x, y) => (down ? rectOf(y.id)!.top - rectOf(x.id)!.top : rectOf(x.id)!.top - rectOf(y.id)!.top));
    const over = passed[0] ?? targets.find(c => c.id === a.id);
    return over ? [{ id: over.id, data: { droppableContainer: over, value: 0 } }] : [];
  }, [crossParent]);

  // Keyboard: Up/Down jump to the previous/next target of the same level, across parents when allowed.
  const keyboardCoordinates: KeyboardCoordinateGetter = (event, { context }) => {
    const a = activeRef.current;
    const rect = context.collisionRect;
    if (!a || !rect || (event.code !== 'ArrowDown' && event.code !== 'ArrowUp')) return undefined;
    event.preventDefault();
    const ov = overrideRef.current ?? {};
    const targets = context.droppableContainers.getEnabled()
      .filter(c => c.id !== a.id && isTarget(c.data.current as never, a, ov))
      .map(c => context.droppableRects.get(c.id))
      .filter((r): r is NonNullable<typeof r> => !!r)
      .sort((x, y) => x.top - y.top);
    const mid = rect.top + rect.height / 2;
    const next = event.code === 'ArrowDown'
      ? targets.find(r => r.top + r.height / 2 > mid + 1)
      : [...targets].reverse().find(r => r.top + r.height / 2 < mid - 1);
    return next ? { x: rect.left, y: next.top + next.height / 2 - rect.height / 2 } : undefined;
  };
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: keyboardCoordinates }),
  );

  const onDragStart = ({ active: a }: DragStartEvent) => {
    const d = a.data.current as { type: string; parentId: string; listKey: string };
    const snapshot: Record<string, string[]> = {};
    lists.forEach(l => { if (l.type === d.type) snapshot[l.listKey] = [...l.ids]; });
    setOverride(snapshot);
    setActive({ id: String(a.id), type: d.type, fromParentId: d.parentId, fromListKey: d.listKey });
    document.body.classList.add('rdnd-dragging');
    reorder.beginDrag();
  };

  // Crossing into another list: move the id there now, so that list opens a slot for it.
  const onDragOver = ({ active: a, over }: DragOverEvent) => {
    const od = over?.data.current as { kind: string; listKey: string } | undefined;
    if (!over || !od) return;
    const id = String(a.id);
    setOverride(ov => {
      const from = ov && listOf(id, ov);
      if (!ov || !from || from === od.listKey) return ov;
      const toIds = [...ov[od.listKey]];
      toIds.splice(od.kind === 'item' ? Math.max(0, toIds.indexOf(String(over.id))) : toIds.length, 0, id);
      return { ...ov, [from]: ov[from].filter(x => x !== id), [od.listKey]: toIds };
    });
  };

  const finish = (move: Move | null) => {
    setOverride(null);
    setActive(null);
    document.body.classList.remove('rdnd-dragging');
    reorder.endDrag(move);
  };

  const onDragEnd = ({ active: a, over }: DragEndEvent) => {
    if (!override || !active) return finish(null);
    const id = String(a.id);
    const key = listOf(id, override)!;
    let ids = override[key];
    if (over && over.id !== id && ids.includes(String(over.id))) ids = arrayMove(ids, ids.indexOf(id), ids.indexOf(String(over.id)));
    const i = ids.indexOf(id);
    const afterId = i > 0 ? ids[i - 1] : null;
    const toParentId = lists.get(key)!.parentId;
    const original = lists.get(active.fromListKey)!.ids;
    const oi = original.indexOf(id);
    const fromAfterId = oi > 0 ? original[oi - 1] : null;
    if (toParentId === active.fromParentId && afterId === fromAfterId) return finish(null);
    finish({ id: newMoveId(), itemId: id, type: active.type, fromParentId: active.fromParentId, toParentId, afterId, toIndex: i, fromAfterId });
  };

  // The lifted copy is the item itself, rendered by the same renderItem, at full size.
  const lifted = active ? (() => {
    const l = lists.get(active.fromListKey);
    const item = items.get(active.id);
    if (!l || !item) return null;
    return (
      <InPreview.Provider value={true}>
        <div className="rdnd-lifted">{l.renderItem(item, { handle: <span className="rdnd-handle rdnd-held"><Dots /></span>, isDragging: true })}</div>
      </InPreview.Provider>
    );
  })() : null;

  const name = (id: unknown) => { const it = items.get(String(id)); return it ? reorder.getLabel(it) || 'הפריט' : 'הפריט'; };
  return (
    <Scope.Provider value={{ lists, items, override, active, crossParent, reorder }}>
      <DndContext
        sensors={sensors}
        collisionDetection={collision}
        measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={() => finish(null)}
        accessibility={{
          screenReaderInstructions: { draggable: 'כדי להרים פריט לחץ רווח. חיצים מזיזים, רווח מניח, Escape מבטל.' },
          announcements: {
            onDragStart: ({ active: a }) => `הורם: ${name(a.id)}`,
            onDragOver: ({ active: a, over }) => (over ? `${name(a.id)} מעל ${name(over.id)}` : `${name(a.id)} מחוץ לאזור`),
            onDragEnd: ({ active: a }) => `הונח: ${name(a.id)}`,
            onDragCancel: ({ active: a }) => `ההזזה בוטלה. ${name(a.id)} חזר למקומו`,
          },
        }}
      >
        {children}
        <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' }}>{lifted}</DragOverlay>
      </DndContext>
    </Scope.Provider>
  );
}

/** The items of one level under one parent. Pass the level type and the parent object (reorder.tree for the top level). */
export function SortableList<T = any>({ level, parent, renderItem, className, empty }: {
  level: string;
  parent: any;
  renderItem: (item: T, h: HandleProps) => ReactNode;
  className?: string;
  /** What an empty list shows. It stays the same during a drag, so nothing shifts. */
  empty?: ReactNode;
}) {
  const scope = useContext(Scope);
  if (!scope) throw new Error('SortableList must be inside <ReorderScope>');
  const { reorder } = scope;
  const def = reorder.levels.find(l => l.type === level);
  if (!def) throw new Error(`SortableList: unknown level "${level}". Add it to useReorder({ levels }).`);
  const items: T[] = parent?.[def.children] ?? [];
  const preview = useContext(InPreview);
  if (preview) {
    // Inside the lifted copy: same markup, no drag wiring.
    return (
      <div className={`rdnd-list ${className ?? ''}`}>
        {items.map(item => <div key={reorder.getId(item)}>{renderItem(item, { handle: <span className="rdnd-handle"><Dots /></span>, isDragging: false })}</div>)}
        {items.length === 0 && empty}
      </div>
    );
  }
  const parentId = parent === reorder.tree ? ROOT_ID : reorder.getId(parent);
  return <LiveList type={level} parentId={parentId} items={items} renderItem={renderItem as Render} className={className} empty={empty} />;
}

function LiveList({ type, parentId, items, renderItem, className, empty }: {
  type: string; parentId: string; items: Item[]; renderItem: Render; className?: string; empty?: ReactNode;
}) {
  const scope = useContext(Scope)!;
  const { getId, getLabel } = scope.reorder;
  const listKey = `${type}:${parentId}`;
  const baseIds = items.map(getId);
  // Registered during render so the snapshot taken at drag start is always current.
  // On unmount, remove only our own entry: a list that moved with its parent has already re-registered.
  const owner = useRef({}).current;
  const { lists } = scope;
  lists.set(listKey, { listKey, type, parentId, ids: baseIds, renderItem, owner });
  items.forEach(i => scope.items.set(getId(i), i));
  useEffect(() => () => { if (lists.get(listKey)?.owner === owner) lists.delete(listKey); }, [lists, listKey, owner]);

  const ids = scope.override?.[listKey] ?? baseIds;
  const shown = ids.map(id => scope.items.get(id)).filter(Boolean) as Item[];
  const { setNodeRef } = useDroppable({ id: `list:${listKey}`, data: { kind: 'list', type, parentId, listKey } });
  const a = scope.active;
  const target = !!a && ids.includes(a.id); // the list the item will land in

  return (
    <SortableContext id={listKey} items={ids} strategy={verticalListSortingStrategy}>
      <div ref={setNodeRef} className={`rdnd-list ${target ? 'rdnd-target ' : ''}${className ?? ''}`}>
        {shown.map(item => (
          <Row key={getId(item)} id={getId(item)} label={getLabel(item)} type={type} parentId={parentId} listKey={listKey} item={item}
            renderItem={renderItem} />
        ))}
        {shown.length === 0 && empty}
      </div>
    </SortableContext>
  );
}

function Row({ id, label, type, parentId, listKey, item, renderItem }: {
  id: string; label: string; type: string; parentId: string; listKey: string; item: Item; renderItem: Render;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id, data: { kind: 'item', type, parentId, listKey } });
  const handle = (
    <button type="button" ref={setActivatorNodeRef} className="rdnd-handle" aria-label={`גרור כדי לשנות את הסדר של ${label || 'הפריט'}`} {...attributes} {...listeners}>
      <Dots />
    </button>
  );
  return (
    <div ref={setNodeRef} className={isDragging ? 'rdnd-slot' : undefined} style={{ transform: CSS.Translate.toString(transform), transition }}>
      {renderItem(item, { handle, isDragging })}
    </div>
  );
}
