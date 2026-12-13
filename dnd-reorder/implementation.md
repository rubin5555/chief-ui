# Drag-and-drop reordering: implementation guide

**This package is the only way to reorder anything in this project.** It is generic: any data shape, any field names, any number of levels (for example subjects → sections → subsections). Every screen where the user changes an order uses it.

Your job on a screen is mechanical: describe the levels, choose the mode, and render the lists. Do not design anything. Do not invent APIs: everything that exists is listed in this file.

## The whole API

From `reorder/index.ts`, nothing else:

| Name | What it is |
| --- | --- |
| `useReorder(options)` | The engine. Returns `reorder`. |
| `<ReorderScope reorder={reorder} className?>` | Wraps everything that can be reordered on the screen. One per screen. `className` goes on the wrapper and on the lifted card. |
| `<SortableList level parent renderItem className? empty?>` | The items of one level under one parent. |
| `ROOT_ID` | The parent id the package uses for the top level. |
| `applyMove(tree, move, levels, getId)` | Apply a move to a tree yourself (rarely needed). |
| `HEBREW_LABELS` | The default texts. |
| Types | `Level`, `Move`, `ReorderStatus`, `HandleProps`, `Reorder`, `ReorderOptions`, `MoveLists`, `DropCheck`, `ReorderLabels` |

### `useReorder` options

| Option | Required | Meaning |
| --- | --- | --- |
| `data` | yes | Your data object as you already have it. Its top-level list is in `data[levels[0].children]`. |
| `levels` | yes | `[{ type, children }]` from top to bottom. `type` is a name you choose. `children` is the field **on the parent** that holds that level's items. |
| `onChange(tree, move)` | no | Stateless mode: called with the new tree on every drop and on rollback. Store it in your state. Without it, the package keeps the tree itself. |
| `onMove(move, lists)` | no | Save one move to the server. Return a Promise (your mutation). Throw or reject on failure. `lists.to` / `lists.from` = the target and source lists right after this move. Without it, nothing is saved. |
| `onError(error, undoneMoves)` | no | A save failed and its moves were undone. Show your error toast here. Nothing else to do. |
| `crossParent` | no | `{ [type]: true }` lets that level move to another parent of the same level (a section to another subject). Default: no. |
| `getId(item)` | no | Default `item.id`. |
| `getLabel(item)` | no | Name for screen readers. Default `item.title ?? item.name`. |
| `canDrag(item, type)` | no | Your rule: return `false` to lock an item (no handle). Default: every item can be dragged. |
| `canDrop({ item, type, fromParentId, toParentId })` | no | Your rule: return `false` to refuse that parent. Checked on top of the level and `crossParent` rules. |
| `labels` | no | Texts for the handle and screen readers. Default: Hebrew. See `reorder/types/labels.types.ts`. |

**Types:** `useReorder<TTree, TItem>`. `TTree` is your data. `TItem` is the union of your item types, for example `Subject | Section | Subsection`. Both are usually inferred. Pass them explicitly if a callback's `item` would otherwise be `unknown`. Never use `any`.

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

## Choose the mode

| Your situation | Pass | Behaviour |
| --- | --- | --- |
| Your data is in your own state (`useState`, store) | `onChange` | Stateless. On every drop you get the new tree and store it. The package keeps nothing. |
| Your data comes from a query you do not set yourself | no `onChange` | The package keeps the order on top of your data and shows it in `reorder.tree`. New `data` (a refetch) becomes the base again. |
| The order is saved to the server per move | `onMove` | Works with either of the above. |
| Nothing is saved yet (a new, unsaved document) | no `onMove` | The order only changes on screen. Save it with the rest of the document. |

## What happens at runtime (do not re-implement)

1. The user drops an item. The screen shows the new order immediately.
2. With `onMove`: saves run in the background, one at a time, in the order the user made them. The user can keep dragging.
3. If a save fails, that move and every move queued after it are undone, and `onError` is called. Undoing works on top of the current data, so other edits the user made meanwhile (a title, for example) are kept.
4. A failure that arrives while the user is dragging waits for the drop, and that drop is cancelled too.

The package also owns every drag visual: the handle, the lifted item at full size, the dashed landing slot, keyboard dragging and screen-reader announcements.

## Steps for a screen

### The current product case

Three levels. Subsections move between sections, sections move between subjects, and subjects only reorder among themselves. That is exactly:

```ts
crossParent: { section: true, subsection: true }   // 'subject' is not listed: it stays in the root list
```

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

### Other modes

```ts
// Stateless: your state owns the data.
const [doc, setDoc] = useState(initialDoc);
const reorder = useReorder({ data: doc, levels: LEVELS, onChange: setDoc, onMove: save, onError: toastError });

// No server yet: the order changes on screen only.
const reorder = useReorder({ data: doc, levels: LEVELS, onChange: setDoc });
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

## Design of the outline (subjects → sections → subsections)

The product look for these lists is fixed. Copy it exactly, do not redesign it:

1. Copy `example/outline.css` into the project and import it once.
2. Put `className="outline"` on `ReorderScope`, not on a wrapper div. The package also puts it on the lifted card, which renders in `<body>`, so the card keeps its design while dragged.
3. Use exactly the markup and class names of `example/DocumentOutline.tsx`:

| Element | Class | Contents, in this order |
| --- | --- | --- |
| Subjects list | `outline-subjects` on `SortableList` | |
| Subject card | `outline-subject` | header row, then the sections list |
| Subject header | `outline-subject-head` | `{handle}`, number `outline-num` (1), title `outline-subject-title`, count `outline-count` ("3 סעיפים", "סעיף אחד") |
| Sections list | `outline-sections` on `SortableList`, `empty` = `<div className="outline-empty">אין סעיפים בנושא</div>` | |
| Section card | `outline-section` | header row, then the subsections list |
| Section header | `outline-section-head` | `{handle}`, number `outline-num` (1.2), title `outline-section-title` |
| Subsections list | `outline-subsections` on `SortableList` | |
| Subsection row | `outline-subsection` | `{handle}`, number `outline-num` (1.2.3), title |

- **Numbers:** computed from the position in the list while rendering (`findIndex + 1`). Never stored.
- **Colours:** change them only through the tokens at the top of `outline.css`. `--outline-accent` also sets the drag accent.
- **The split:** the drag visuals (handle, lifted card, dashed slot, list outline) come from the package. The cards come from `outline.css`. Do not mix them.

## Rules

1. **No drag code of your own:** never write drag logic (`draggable`, `onDrop`, `dataTransfer`, manual `splice`), and never add another drag library.
2. **No drag styling of your own:** no opacity, placeholder, preview or handle CSS. The package owns them so every screen looks the same.
3. **The package is read-only:** never edit `reorder/`. If something is missing, stop and report it instead of working around it.
4. **Stable ids:** ids must be stable, and unique within their level. Section 5 and subsection 5 may coexist.
5. **No `any`:** type your callbacks through `useReorder<TTree, TItem>`. The project does not allow `any`.
6. **Levels stay levels:** an item never changes level. The package enforces this. The server must enforce it too.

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
| Stateless mode: the order jumps back on the next render | `onChange` does not store the tree it receives. |
| The order jumps back only after a refetch | The server did not save it, or saved a different position. Check the mutation's arguments. |
| An item cannot move to another parent | `crossParent` for that level is not `true`. |
| The list does not move immediately | You render from your own data instead of `reorder.tree`. |
| Console: `[dnd-reorder] ... has no id` | `getId` for that level returns nothing. Pass `getId` with the real id field. |
| Console: `[dnd-reorder] ... appears more than once` | Ids repeat within a level (for example subsections numbered 1, 2, 3 under every section). Return a value unique per level from `getId`, such as `${parentId}-${id}`. |
| Console: `[dnd-reorder] Two or more SortableList ...` | The same level and parent is rendered twice, or `parent` has no id. Pass the item itself as `parent`. |
| Error "ReorderScope inside another ReorderScope" | Use one `ReorderScope` per screen, around all levels. |
| "Maximum update depth exceeded" while dragging | Fix every `[dnd-reorder]` console message first. Then check that no old drag props or handlers (`draggable`, `onDragOver`, a `setState` on hover) remain on the rows. |

## Dependencies

`react` 18 or 19, `@dnd-kit/core` 6.3.1, `@dnd-kit/sortable` 10.0.0, `@dnd-kit/utilities` 3.2.2. Nothing else.
