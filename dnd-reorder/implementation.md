# Drag-and-drop reordering: implementation guide

**This package is the only way to reorder anything in this project.** It is generic: any data shape, any field names, any number of levels (for example subjects → sections → subsections). Every screen where the user changes an order uses it.

Your job on a screen is mechanical: describe the levels, write one `onMove` that saves, and render the lists. Do not design anything. Do not invent APIs: everything that exists is listed in this file.

## The whole API

From `reorder/index.ts`, nothing else:

| Name | What it is |
| --- | --- |
| `useReorder(options)` | The engine. Returns `reorder`. |
| `<ReorderScope reorder={reorder}>` | Wraps everything that can be reordered on the screen. One per screen. |
| `<SortableList level parent renderItem className? empty?>` | The items of one level under one parent. |
| `ROOT_ID` | The parent id the package uses for the top level. |
| Types | `Level`, `Move`, `ReorderStatus`, `HandleProps`, `Reorder`, `ReorderOptions` |

### `useReorder` options

| Option | Required | Meaning |
| --- | --- | --- |
| `data` | yes | Your data object as you already have it. Its top-level list is in `data[levels[0].children]`. |
| `levels` | yes | `[{ type, children }]` from top to bottom. `type` is a name you choose. `children` is the field **on the parent** that holds that level's items. |
| `onMove(move, lists)` | yes | Save one move. Return a Promise (call your mutation). Throw or reject on failure. `lists.to` / `lists.from` = the target and source lists right after this move. |
| `onError(error, droppedMoves)` | no | A save failed. Show your error toast here. Nothing else to do. |
| `onSaved(tree, move)` | no | A move was saved. Use it only if your data is in your own state (see "Local data"). |
| `crossParent` | no | `{ [type]: true }` lets that level move to another parent of the same level (a section to another subject). Default: no. |
| `getId(item)` | no | Default `item.id`. |
| `getLabel(item)` | no | Name for screen readers. Default `item.title ?? item.name`. |

`useReorder` returns `reorder` with: `tree` (render from this), `status` (`idle` / `saving` / `failed`), and internals for `ReorderScope`.

### The `move` passed to `onMove`

```ts
{
  type: 'section',         // the level
  itemId: 'sec-7',
  fromParentId: 'subj-1',  // ROOT_ID for the top level
  toParentId: 'subj-2',    // ROOT_ID for the top level
  afterId: 'sec-3',        // null = first in the list
  toIndex: 1,              // position in the new list
  id: 'move-12',           // unique id of this move
}
```

## What happens at runtime (do not re-implement)

1. The user drops an item. The screen shows the new order immediately.
2. `onMove` runs in the background. Moves are queued and sent one at a time, in the order the user made them. The user can keep dragging.
3. If an `onMove` fails, the whole queue is dropped and the screen returns to the last order the server accepted. Then `onError` is called.
4. A failure that arrives while the user is dragging waits for the drop, and that drop is cancelled too.
5. When `data` changes (for example after a refetch), it becomes the new saved order. Moves still in the queue are shown on top of it.

The package also owns every drag visual: the handle, the lifted item at full size, the dashed landing slot, keyboard dragging and screen-reader announcements.

## Steps for a screen

### 1. Levels

```ts
// Outside the component.
const LEVELS: Level[] = [
  { type: 'subject',    children: 'subjects' },     // data.subjects
  { type: 'section',    children: 'sections' },     // subject.sections
  { type: 'subsection', children: 'subsections' },  // section.subsections
];
```

Use the real field names from your data. Each `type` is used once.

### 2. The engine

```ts
const reorder = useReorder({
  data: doc,
  levels: LEVELS,
  crossParent: { section: true, subsection: true },
  onMove: move => saveMoveMutation({
    itemId: move.itemId,
    parentId: move.toParentId === ROOT_ID ? doc.id : move.toParentId,
    afterId: move.afterId,
  }),
  onError: () => toast.error('לא הצלחנו לשמור את הסדר. השינויים הוחזרו.'),
});
```

- **The top level:** its parent is `ROOT_ID`. Replace it with your root id (the document id) before calling the server, as above.
- **`onMove` must return the Promise of the request:** do not `await` inside and swallow errors. A rejected Promise is what triggers the rollback.

### 3. Render

```tsx
<ReorderScope reorder={reorder}>
  <SortableList level="subject" parent={reorder.tree} className="subjects"
    renderItem={(subject, { handle }) => (
      <SubjectCard subject={subject} handle={handle}>
        <SortableList level="section" parent={subject} className="sections"
          empty={<p>אין סעיפים</p>}
          renderItem={(section, { handle }) => (
            <SectionCard section={section} handle={handle}>
              <SortableList level="subsection" parent={section}
                renderItem={(sub, { handle }) => <SubsectionRow sub={sub} handle={handle} />} />
            </SectionCard>
          )} />
      </SubjectCard>
    )} />
</ReorderScope>
```

- **The top level:** gets `parent={reorder.tree}`. Every other level gets the item it is nested in.
- **Render from `reorder.tree`:** not from your own data. Otherwise the user will not see the new order immediately.
- **`{handle}`:** goes where the user grabs the item, usually at the start of its header row. Only the handle starts a drag.
- **`className`:** spacing only (gap, padding).
- **`empty`:** what an empty list shows.
- **Numbering (1, 1.2, 1.2.3):** compute it from the position when rendering. Never store it.

A complete, compiling version of this screen is in `example/DocumentOutline.tsx`.

### Local data (no server yet)

```ts
const reorder = useReorder({ data: doc, levels: LEVELS, onMove: () => {}, onSaved: tree => setDoc(tree) });
```

## Replacing an existing HTML5 drag implementation

1. Find the old drag code on the screen and delete it all. Search for: `draggable`, `onDragStart`, `onDragOver`, `onDragEnter`, `onDragLeave`, `onDrop`, `onDragEnd`, `dataTransfer`, `dragIdx`, `dragOver`, and any `splice` that reorders an array. Also delete the states that held drag indexes, and the CSS for drag states (opacity, placeholder, drop line).
2. Keep the save call the old code made after a drop. It becomes the body of `onMove`. If it took indexes, use `move.toIndex`. If it took the full new order of a list, see "If the server wants the full order" below.
3. Keep the item JSX (subject card, section card, row). Wrap each list in `SortableList` as in step 3, and put `{handle}` where the old drag handle was.
4. Replace the old variable you rendered from with `reorder.tree`.
5. Run the checks below.

### If the server wants the full order of a list

`onMove` gets a second argument with the target and source lists right after this move:

```ts
onMove: (move, lists) => saveOrder(move.toParentId, lists.to.map(item => item.id)),
```

Use `lists`, never `reorder.tree`: the tree also contains later moves that are still waiting in the queue.

## Rules

1. **No drag code of your own:** never write drag logic (`draggable`, `onDrop`, `dataTransfer`, manual `splice`), and never add another drag library.
2. **No drag styling of your own:** no opacity, placeholder, preview or handle CSS. The package owns them so every screen looks the same.
3. **The package is read-only:** never edit `reorder/`. If something is missing, stop and report it instead of working around it.
4. **Unique ids:** ids must be unique and stable across the whole screen.
5. **Levels stay levels:** an item never changes level. The package enforces this. The server must enforce it too.

## Check before you finish

- [ ] Drag within a list. It moves immediately.
- [ ] Reload the page. The order is saved.
- [ ] If `crossParent` is on: move an item to another parent, including an empty one.
- [ ] Try to drop a subsection among sections. It must not go in.
- [ ] Make the save fail (block the request in dev tools), then drag twice quickly. Both moves are undone and the toast shows.
- [ ] Keyboard only: Tab to the handle, Space, arrows, Space.
- [ ] Search the screen: no `draggable`, `onDrop`, `dataTransfer` or drag CSS left.

## If something does not work

| Symptom | Cause |
| --- | --- |
| Nothing renders | `parent={reorder.tree}` is missing on the top list, or `levels[0].children` is not the field on your root. |
| Error "unknown level" | `level` on a `SortableList` is not a `type` in `levels`. |
| The order changes and then jumps back after a second | `onMove` rejected. Check the request in dev tools. |
| The order jumps back only after a refetch | The server did not save it, or saved a different position. Check the mutation's arguments. |
| An item cannot move to another parent | `crossParent` for that level is not `true`. |
| The list does not move immediately | You render from your own data instead of `reorder.tree`. |

## Dependencies

`react` 18, `@dnd-kit/core` 6.3.1, `@dnd-kit/sortable` 10.0.0, `@dnd-kit/utilities` 3.2.2. Nothing else.
