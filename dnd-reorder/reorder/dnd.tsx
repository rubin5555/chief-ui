'use no memo'; // React Compiler: leave this file as written (it is tested without compiler rewrites).
// UI layer: <ReorderScope> and <SortableList>, built on dnd-kit.
// It owns every drag visual (handle, lifted copy, landing slot, target list) and its own CSS,
// so a screen only renders its items and places {handle}. Behaviour rules come from useReorder.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCenter, pointerWithin, useDroppable, useSensor, useSensors,
  MeasuringStrategy, type CollisionDetection, type DragEndEvent, type DragOverEvent, type DragStartEvent, type KeyboardCoordinateGetter,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ROOT_ID, newMoveId, type Move } from './core';
import type { Reorder } from './useReorder';

/** Pointer must move this far before a drag starts, so a click on the handle stays a click. */
const ACTIVATION_DISTANCE_PX = 5;
/** Within a list, an item passes a neighbour when its leading edge reaches the neighbour's middle, or this far into a tall one. */
const PASS_REACH_PX = 40;
const DROP_ANIMATION = { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' };

type Item = any;
// Internally every item is keyed by level + id, so ids only need to be unique within their level
// (section 5 and subsection 5 may coexist). Moves handed to the screen carry the raw ids.
const SEP = '\u241F';
const keyOf = (type: string, id: string) => `${type}${SEP}${id}`;
const rawOf = (key: string) => key.slice(key.indexOf(SEP) + 1);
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
.rdnd-list.rdnd-target { outline-color: rgba(27, 58, 107, .22); outline-color: color-mix(in srgb, var(--rdnd-accent, #1B3A6B) 22%, transparent); }
.rdnd-handle { flex: none; display: inline-grid; place-items: center; width: 24px; height: 28px; padding: 0; border: 0; border-radius: 6px;
  background: transparent; color: #9CA3AF; cursor: grab; touch-action: none; }
.rdnd-handle:hover { background: #EEF1F5; color: var(--rdnd-accent, #1B3A6B); }
.rdnd-handle:focus-visible { outline: 2px solid #3B82F6; outline-offset: 1px; }
.rdnd-handle.rdnd-locked { cursor: default; background: transparent; }
.rdnd-handle.rdnd-held { cursor: grabbing; color: var(--rdnd-accent, #1B3A6B); background: #EEF1F5; }
.rdnd-slot { position: relative; }
.rdnd-slot > * { visibility: hidden; }
.rdnd-slot::after { content: ""; position: absolute; inset: 0; border-radius: 12px;
  border: 2px dashed rgba(27, 58, 107, .45); border-color: color-mix(in srgb, var(--rdnd-accent, #1B3A6B) 45%, transparent);
  background: rgba(27, 58, 107, .05); background: color-mix(in srgb, var(--rdnd-accent, #1B3A6B) 5%, transparent); }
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
export function ReorderScope({ reorder, className, children }: {
  reorder: Reorder;
  /** Class for the wrapper. It is also put on the lifted copy (rendered in <body>), so your design applies to both. */
  className?: string;
  children: ReactNode;
}) {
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

  // A target must be the dragged item's level; without crossParent, only its own list; and the screen's canDrop must agree.
  // A list is a target only while it is empty (otherwise its items are).
  const dropRule = useRef(new Map<string, boolean>()); // canDrop answers, cached per parent for one drag
  const allowedParent = (a: Active, parentId: string) => {
    if (parentId === a.fromParentId) return true;
    if (!crossParent[a.type]) return false;
    if (!reorder.canDrop) return true;
    if (!dropRule.current.has(parentId)) {
      dropRule.current.set(parentId, reorder.canDrop({ item: items.get(a.id), type: a.type, fromParentId: a.fromParentId, toParentId: parentId }));
    }
    return dropRule.current.get(parentId)!;
  };
  const isTarget = (d: { kind: string; type: string; parentId: string; listKey: string } | undefined, a: Active, ov: Record<string, string[]>) => {
    if (!d || d.type !== a.type) return false;
    if (!allowedParent(a, d.parentId)) return false;
    if (d.kind === 'list') { const ids = ov[d.listKey] ?? []; return ids.length === 0 || (ids.length === 1 && ids[0] === a.id); }
    return true;
  };

  // Within the current list: the item passes a neighbour once its leading edge (bottom going down,
  // top going up) is well into it. Works the same for short and tall items.
  // Into another list: by the pointer. Keyboard: nearest to the item.
  // Right after an item moves to another list the layout shifts under a still pointer. Until it settles
  // (one frame), keep the last target, or the item would bounce between the two lists.
  const lastHit = useRef<ReturnType<CollisionDetection> | null>(null);
  const justMoved = useRef(false);
  useEffect(() => {
    if (!justMoved.current) return;
    const f = requestAnimationFrame(() => { justMoved.current = false; });
    return () => cancelAnimationFrame(f);
  }, [override]);

  const collision: CollisionDetection = useCallback(args => {
    const a = activeRef.current;
    if (!a) return closestCenter(args);
    if (justMoved.current && lastHit.current) return lastHit.current;
    const hit = detect(args, a);
    lastHit.current = hit;
    return hit;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crossParent, reorder.canDrop]);

  const detect = (args: Parameters<CollisionDetection>[0], a: Active): ReturnType<CollisionDetection> => {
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
      const reach = Math.min(r.height / 2, PASS_REACH_PX);
      return down ? r.top > home.top && moving.top + moving.height > r.top + reach
                  : r.top < home.top && moving.top < r.top + r.height - reach;
    }).sort((x, y) => (down ? rectOf(y.id)!.top - rectOf(x.id)!.top : rectOf(x.id)!.top - rectOf(y.id)!.top));
    const over = passed[0] ?? targets.find(c => c.id === a.id);
    return over ? [{ id: over.id, data: { droppableContainer: over, value: 0 } }] : [];
  };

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
    useSensor(PointerSensor, { activationConstraint: { distance: ACTIVATION_DISTANCE_PX } }),
    useSensor(KeyboardSensor, { coordinateGetter: keyboardCoordinates }),
  );

  const onDragStart = ({ active: a }: DragStartEvent) => {
    const d = a.data.current as { type: string; parentId: string; listKey: string };
    const snapshot: Record<string, string[]> = {};
    lists.forEach(l => { if (l.type === d.type) snapshot[l.listKey] = [...l.ids]; });
    setOverride(snapshot);
    dropRule.current.clear();
    lastHit.current = null;
    justMoved.current = false;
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
      justMoved.current = true;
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
    const afterId = i > 0 ? rawOf(ids[i - 1]) : null;
    const toParentId = lists.get(key)!.parentId;
    const original = lists.get(active.fromListKey)!.ids;
    const oi = original.indexOf(id);
    const fromAfterId = oi > 0 ? rawOf(original[oi - 1]) : null;
    if (toParentId === active.fromParentId && afterId === fromAfterId) return finish(null);
    finish({ id: newMoveId(), itemId: rawOf(id), type: active.type, fromParentId: active.fromParentId, toParentId, afterId, toIndex: i, fromAfterId });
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

  const { labels } = reorder;
  const name = (id: unknown) => { const it = items.get(String(id)); return (it && reorder.getLabel(it)) || labels.unnamed; };
  const scope = useMemo(() => ({ lists, items, override, active, crossParent, reorder }), [lists, items, override, active, crossParent, reorder]);
  return (
    <Scope.Provider value={scope}>
      <DndContext
        sensors={sensors}
        collisionDetection={collision}
        measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={() => finish(null)}
        accessibility={{
          screenReaderInstructions: { draggable: labels.instructions },
          announcements: {
            onDragStart: ({ active: a }) => labels.lifted(name(a.id)),
            onDragOver: ({ active: a, over }) => (over ? labels.over(name(a.id), name(over.id)) : labels.outside(name(a.id))),
            onDragEnd: ({ active: a }) => labels.dropped(name(a.id)),
            onDragCancel: ({ active: a }) => labels.cancelled(name(a.id)),
          },
        }}
      >
        <div className={className}>{children}</div>
        {/* In <body>, so a transformed ancestor (e.g. a centred modal) cannot misplace it. */}
        {typeof document !== 'undefined' && createPortal(
          <div className={className}><DragOverlay dropAnimation={DROP_ANIMATION}>{lifted}</DragOverlay></div>,
          document.body,
        )}
      </DndContext>
    </Scope.Provider>
  );
}

/**
 * The items of one level under one parent.
 * - `level`: a `type` from useReorder's `levels`.
 * - `parent`: reorder.tree for the top level, otherwise the item this list is nested in.
 * - `renderItem(item, { handle, isDragging })`: your item. Place {handle} where the user grabs it.
 */
export function SortableList<T = any>({ level, parent, renderItem, className, empty }: {
  level: string;
  parent: any;
  renderItem: (item: T, h: HandleProps) => ReactNode;
  /** Spacing only (gap, padding). Drag visuals come from the package. */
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
  const { getId, getLabel, canDrag, labels } = scope.reorder;
  const listKey = `${type}:${parentId}`;
  const baseIds = items.map(i => keyOf(type, getId(i)));
  // Registered during render so the snapshot taken at drag start is always current.
  // On unmount, remove only our own entry: a list that moved with its parent has already re-registered.
  const owner = useRef({}).current;
  const { lists } = scope;
  lists.set(listKey, { listKey, type, parentId, ids: baseIds, renderItem, owner });
  items.forEach(i => scope.items.set(keyOf(type, getId(i)), i));
  useEffect(() => () => { if (lists.get(listKey)?.owner === owner) lists.delete(listKey); }, [lists, listKey, owner]);

  // Same array while the order is the same: dnd-kit re-measures when `items` changes identity,
  // and under React 19 a new array on every render loops (Maximum update depth exceeded).
  const currentIds = scope.override?.[listKey] ?? baseIds;
  const idsKey = currentIds.join('\n');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ids = useMemo(() => currentIds, [idsKey]);
  const shown = ids.map(id => scope.items.get(id)).filter(Boolean) as Item[];
  const { setNodeRef } = useDroppable({ id: `list:${listKey}`, data: { kind: 'list', type, parentId, listKey } });
  const a = scope.active;
  const target = !!a && ids.includes(a.id); // the list the item will land in

  return (
    <SortableContext id={listKey} items={ids} strategy={verticalListSortingStrategy}>
      <div ref={setNodeRef} className={`rdnd-list ${target ? 'rdnd-target ' : ''}${className ?? ''}`}>
        {shown.map(item => (
          <Row key={getId(item)} id={keyOf(type, getId(item))} label={labels.handle(getLabel(item) || labels.unnamed)} type={type} parentId={parentId}
            listKey={listKey} item={item} renderItem={renderItem} locked={canDrag ? !canDrag(item, type) : false} />
        ))}
        {shown.length === 0 && empty}
      </div>
    </SortableContext>
  );
}

function Row({ id, label, type, parentId, listKey, item, renderItem, locked }: {
  id: string; label: string; type: string; parentId: string; listKey: string; item: Item; renderItem: Render; locked: boolean;
}) {
  // A locked item (canDrag = false) cannot be dragged but still makes room for others.
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id, data: { kind: 'item', type, parentId, listKey }, disabled: { draggable: locked, droppable: false } });
  const handle = locked
    ? <span className="rdnd-handle rdnd-locked" aria-hidden="true" />
    : (
      <button type="button" ref={setActivatorNodeRef} className="rdnd-handle" aria-label={label} {...attributes} {...listeners}>
        <Dots />
      </button>
    );
  return (
    <div ref={setNodeRef} className={isDragging ? 'rdnd-slot' : undefined} style={{ transform: CSS.Translate.toString(transform), transition }}>
      {renderItem(item, { handle, isDragging })}
    </div>
  );
}
