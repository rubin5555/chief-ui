# reorder: generic drag-and-drop for nested lists

A self-contained unit that adds drag-and-drop reordering to any screen. It does not know your data, your server or your design system. The screen supplies the data, the rules and the save call; the package supplies the drag behaviour, the visuals and the save queue.

- **Who reads what:** agents implementing a screen read [`implementation.md`](implementation.md). Staged prompts for running a migration with an agent are in [`agent-prompts.md`](agent-prompts.md); for an unattended run, give the agent [`agent-overnight.md`](agent-overnight.md). This file is for the developers who own the package.
- **Dependencies:** `react` 18 or 19, `@dnd-kit/core` 6.3.1, `@dnd-kit/sortable` 10.0.0, `@dnd-kit/utilities` 3.2.2. Nothing else: no Apollo, no state library, no app CSS. Tested with React 18 and 19, TypeScript target ES2017, and the vite and rspack 2.1.1 bundlers.

## What it supports

| Need | How |
| --- | --- |
| Any data shape and field names | `levels: [{ type, children }]` describes where each level's items live. |
| Any number of fixed levels | One entry per level. An item never changes level. |
| Moving to another parent of the same level | `crossParent: { [type]: true }`, per level. |
| Business rules | `canDrag(item, type)`, `canDrop({ item, type, fromParentId, toParentId })`. |
| Saving to a server | `onMove(move, lists)` returns a Promise. Saves are queued, optimistic, and undone on failure. |
| State owned by the screen (stateless) | `onChange(tree)`. Without it, the package keeps the tree. |
| No server yet | Omit `onMove`. |
| Texts and theming | `labels` (default Hebrew), CSS variable `--rdnd-accent`. |
| Ids that repeat across levels | Supported. Ids only need to be unique within their level. |
| Lists inside a transformed container (a modal) | Supported. The lifted card renders in `<body>` and carries `ReorderScope`'s `className`. |
| Older browsers | `color-mix()` has an rgba fallback, and the code avoids `??=`. |

### The current product case

Three levels. Level 3 moves between level-2 parents, level 2 moves between level-1 parents, and level 1 only reorders among itself:

```ts
const LEVELS = [
  { type: 'subject',    children: 'subjects' },
  { type: 'section',    children: 'sections' },
  { type: 'subsection', children: 'subsections' },
];
useReorder({ data, levels: LEVELS, crossParent: { section: true, subsection: true }, onMove, onError });
```

`subject` is not in `crossParent`, so it only reorders within the root list.

## Structure

Domain folder `reorder/`. Every file has one job and stays under 150 lines. Arrow functions only.

```
reorder/
  index.ts                         the only public entry point
  types/                           tree.types, reorder.types, scope.types, labels.types
  consts/                          tree (ROOT_ID), drag (thresholds), labels (Hebrew), styles (the package CSS)
  utils/                           pure functions, no React
    tree.utils.ts                    insertAfter, findChildren, applyMove, invertMove
    moveQueue.utils.ts               the serial save queue
    move.utils.ts                    turns a drop into a Move
    collision.utils.ts               the drop-target rule (pointer between lists, leading edge within a list)
    itemKey.utils.ts                 level + id keys
    accessibility.utils.ts           screen-reader texts
    defaults.utils.ts                default getId / getLabel
    integrationChecks.utils.ts       finds those mistakes
  context/reorderScope.context.ts  scope and preview contexts
  hooks/
    useReorder.ts                    ORCHESTRATOR of the engine: tree + queue + drop entry point
    useReorderTree.ts                where the tree lives (stateless or package-held)
    useSaveQueue.ts                  optimistic queue and rollback
    useDragState.ts                  the drag in progress
    useDropRules.ts                  level, crossParent and canDrop
    useCollisionDetection.ts         dnd-kit collision detection + bounce guard
    useKeyboardCoordinates.ts        arrow-key navigation across nested lists
    useDragHandlers.ts               drag start / over / end / cancel
    useListRegistration.ts           a list registers its items with the scope
    useServiceStyles.ts              injects the package CSS once
    useIntegrationChecks.ts          logs integration mistakes (missing / duplicate ids, duplicate lists)
  components/
    ReorderScope/ReorderScope.tsx    ORCHESTRATOR of the UI: composes the drag hooks with DndContext
    ReorderScope/LiftedItem.tsx      the full-size copy that follows the pointer
    SortableList/SortableList.tsx    ORCHESTRATOR of one list: live or preview
    SortableList/LiveSortableList.tsx
    SortableList/PreviewSortableList.tsx
    SortableRow/SortableRow.tsx      one item, its handle and its landing slot
    DragHandle/DragHandle.tsx, StaticHandle.tsx, HandleDots.tsx
```

| To change… | Look at |
| --- | --- |
| How saving and rollback behave | `hooks/useSaveQueue.ts`, `hooks/useReorder.ts` |
| Where an item lands | `utils/collision.utils.ts`, `consts/drag.consts.ts` |
| What a drop produces | `utils/move.utils.ts` |
| How dragging looks | `consts/styles.consts.ts` |
| Who may move where | `hooks/useDropRules.ts` (the screen's rules come through `canDrag` / `canDrop`) |
| Tree operations | `utils/tree.utils.ts` |

**Conventions:**
- Full variable names, arrow functions only, no `any`. Items are `unknown` inside the package, and the public API is generic (`useReorder<TTree, TItem>`), so the screen's types reach its callbacks.
- One component per file, PascalCase (`SortableRow.tsx`), in a folder named after the component.
- Hooks, types, consts and utils in their own folders, named `x.types.ts`, `x.consts.ts`, `x.utils.ts`, `useX.ts`.
- A comment wherever the reason is not obvious from the code.

## Design decisions

- **Moves, not snapshots:** every drop becomes a `Move { type, itemId, fromParentId, toParentId, afterId, fromAfterId, toIndex }`. The same object drives the screen update, the server call and the undo (`invertMove`), so there is one source of truth for "what happened".
- **Undo by inverting moves:** on failure the package inverts the failed and queued moves on top of the current data, newest first. Edits the user made meanwhile (a renamed title) survive. It does not snapshot and restore the whole tree.
- **Queue, one at a time:** the server receives moves in the order the user made them. The first failure drops the rest, because later moves were made on top of it.
- **`afterId` rather than index:** the position is "after item X", which stays correct when others add or remove items in the same list. `toIndex` is also provided for servers that want it.
- **Visuals belong to the package:** the handle, the full-size lifted item, the dashed landing slot and the target outline are injected once as CSS with an `rdnd-` prefix. Every screen looks and behaves the same, and a screen cannot get it wrong.
- **Pointer vs. body rules:** inside the same list, an item passes a neighbour when its leading edge is well into it (the middle, or 40px into a tall neighbour), which works for tall items. Into another list, the pointer decides.

## UX

- **Immediate feedback:** the item moves the moment it is dropped. Saving happens in the background, so the user can keep dragging.
- **Clear dragging:** the item is lifted at full size with a frame and shadow, with no transparency. A dashed slot of the same size shows where it lands, and only the list it will land in is outlined.
- **No layout jumps:** empty lists do not open drop zones in advance. A list opens a slot only when the item enters it.
- **Grabbing:** only the handle starts a drag, after 5px of movement, so text inside items stays selectable and editable.
- **Keyboard:** Tab to the handle, Space to lift, arrows to move (across parents when allowed), Space to drop, Escape to cancel. Screen-reader announcements are configurable through `labels`.
- **Locked items:** `canDrag` returning false shows no handle, but the item still makes room for others.

## Performance

- **During a drag:** moving the pointer only changes CSS transforms. React re-renders only when the drag starts, crosses into another list, or ends.
- **The lifted copy:** the full item is rendered once at drag start. Nested lists inside it render as plain content, with no drag wiring.
- **Applying a move:** it copies only the two affected parents and their ancestors. The rest of the tree keeps its identity.
- **`canDrop`:** its answers are cached per parent for the length of one drag.
- **Scale:** comfortable up to hundreds of items per screen. Thousands would need virtualization, which is not built in.

## Extending

| You want to… | Change |
| --- | --- |
| A new rule about who can move what | Nothing in the package. Pass `canDrag` / `canDrop`. |
| A new level | Nothing in the package. Add an entry to `levels`. |
| Another language | Nothing in the package. Pass `labels`. |
| A different look for a product | Prefer `--rdnd-accent`. A real redesign is a change to `consts/styles.consts.ts`, made once for everyone. |
| Horizontal lists, a free tree (items change level), or virtualization | A new feature in `utils/collision.utils.ts`, `utils/tree.utils.ts` and the list components. Keep the public API backwards compatible. |

## Migrating from the existing HTML5 implementation

The existing implementation works: three levels, moves across parents, server saves. What it lacks is what this package adds: optimistic updates with a queue and undo, a clear drag visual, keyboard and screen-reader support, and reuse on other screens. Migration keeps the existing data and the existing save call:

1. **Levels:** describe the three levels with their real field names.
2. **`onMove`:** wrap the existing save call. Most HTML5 implementations send either "item, new parent, position" (use `move.toParentId` and `move.toIndex` or `move.afterId`) or "the new order of a list" (use `lists.to`).
3. **Render:** wrap the existing item JSX in `SortableList` and put `{handle}` where the old handle was.
4. **Remove the old drag code:** delete the HTML5 handlers, the drag-index state and the drag CSS.

Step by step, for agents: [`implementation.md`](implementation.md).
