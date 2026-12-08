# reorder: generic drag-and-drop for nested lists

A self-contained unit that adds drag-and-drop reordering to any screen. It does not know your data, your server or your design system. The screen supplies the data, the rules and the save call; the package supplies the drag behaviour, the visuals and the save queue.

- **Who reads what:** agents implementing a screen read [`implementation.md`](implementation.md). Staged prompts for running a migration with an agent are in [`agent-prompts.md`](agent-prompts.md). This file is for the developers who own the package.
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

| File | Role | Depends on |
| --- | --- | --- |
| `reorder/core.ts` | `Move`, `Level`, `applyMove`, `invertMove`, `childrenOf`. Pure, immutable tree operations. | nothing |
| `reorder/queue.ts` | Serial save queue. A failure drops the rest. | nothing |
| `reorder/useReorder.ts` | The engine: modes, optimistic updates, queue, undo, rules. | React, core, queue |
| `reorder/dnd.tsx` | `ReorderScope`, `SortableList`: drag behaviour, collision rules, keyboard, visuals, own CSS. | dnd-kit, engine |
| `reorder/labels.ts` | All user-facing texts. | nothing |
| `reorder/index.ts` | The only public entry point. | |
| `example/outline.css` | The product look of the subject/section/subsection cards. Not part of the package. | nothing |

Each layer only uses the one below it. To change the save behaviour, look at `useReorder.ts`. To change how dragging feels or looks, look at `dnd.tsx`. Neither needs the other's internals.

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
| A different look for a product | Prefer `--rdnd-accent`. A real redesign is a change to `STYLES` in `dnd.tsx`, made once for everyone. |
| Horizontal lists, a free tree (items change level), or virtualization | A new feature in `dnd.tsx` and `core.ts`. Keep the public API backwards compatible. |

## Migrating from the existing HTML5 implementation

The existing implementation works: three levels, moves across parents, server saves. What it lacks is what this package adds: optimistic updates with a queue and undo, a clear drag visual, keyboard and screen-reader support, and reuse on other screens. Migration keeps the existing data and the existing save call:

1. **Levels:** describe the three levels with their real field names.
2. **`onMove`:** wrap the existing save call. Most HTML5 implementations send either "item, new parent, position" (use `move.toParentId` and `move.toIndex` or `move.afterId`) or "the new order of a list" (use `lists.to`).
3. **Render:** wrap the existing item JSX in `SortableList` and put `{handle}` where the old handle was.
4. **Remove the old drag code:** delete the HTML5 handlers, the drag-index state and the drag CSS.

Step by step, for agents: [`implementation.md`](implementation.md).
