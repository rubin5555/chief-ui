# Implementing drag-and-drop reordering

You are adding drag-and-drop reordering to a screen. **Use this package. It is the only reordering mechanism allowed in the project.** It is generic: topics, sections, sub-sections, table rows, list items, anything whose order the user changes. Do not write drag code of your own.

Read this file to the end before you start. The work per screen is about 30 lines of JSX and one config object.

## The rules

1. **Never** write drag logic: no `draggable`, `onDragStart`, `onDrop`, `dataTransfer`, `splice` for reordering, and no other drag library.
2. **Never** style the drag: no opacity, no placeholder, no preview, no handle styles. The package owns every drag visual so it looks the same everywhere. You render the item and place `{handle}`. That is all.
3. **Never** edit the files in `reorder/`. If something you need is missing, stop and report it. Do not work around it.
4. One `type` per level (`'topic'`, `'section'`, `'subsection'`). A type is never used at two levels. An item can only land in a list of its own type, so a sub-section can never become a section.
5. Numbering (1, 1.2, 1.2.3) is derived from the position when rendering. Never store it.
6. IDs must be stable and unique across the whole screen.

## What is in the folder

| Path | What it is |
| --- | --- |
| `reorder/` | The package. Copy it as is. Import only from `reorder/index.ts`. |
| `reorder/dnd.tsx` | `ReorderScope`, `SortableList`. Drag UI, level rules, keyboard, screen reader, all drag visuals. |
| `reorder/apollo.ts` | `useApolloReorder`: optimistic save, serial queue, rollback on failure. |
| `reorder/local.ts` | `useLocalReorder`, `moveItem`: for screens with no server yet. |
| `reorder/SaveStatus.tsx` | The save indicator ("שומר…", "הסדר נשמר", error). |
| `reorder/queue.ts`, `reorder/core.ts` | Internals. |
| `example/TemplateOutline.tsx` | A complete, working three-level example. Start from it. |
| `example/server-contract.graphql` | The mutation the server must provide. |

## One-time setup (once per project)

1. Dependencies. In a closed network, make sure these exact versions exist in the internal npm registry:
   - `@dnd-kit/core` 6.3.1
   - `@dnd-kit/sortable` 10.0.0
   - `@dnd-kit/utilities` 3.2.2
   - `@apollo/client` 3.x (tested with 3.14.1), `graphql` 16.x, `react` 18.x
2. Copy `reorder/` to `src/shared/reorder/`.
3. In the Apollo `InMemoryCache`, register the parent interface (see the contract): `possibleTypes: { ReorderParent: ['Template', 'Topic', 'Section'] }`. Add every new parent type here.
4. Optional: set the accent colour once in global CSS: `:root { --rdnd-accent: #1B3A6B; }`.

## Adding reordering to a screen

### 1. Server

The server needs one mutation per tree type, exactly as in `example/server-contract.graphql`:

- Input: `{ nodeId, toParentId, afterId, expectedVersion }`. `afterId: null` means first.
- It returns the affected parents with their children IDs in the final order. Apollo updates the cache from that by itself.
- Errors use `extensions.code`: `INVALID_MOVE`, `NOT_FOUND`, `FORBIDDEN`, `CONFLICT`.
- The server must validate the level and the permissions too. Never trust the client.

If the mutation already exists for this tree type, reuse it.

### 2. Describe where each level lives in the cache

```ts
// Outside the component, so the reference is stable.
const LISTS: ListsConfig = {
  topic:      { parentType: 'Template', field: 'topics',   typename: 'Topic' },
  section:    { parentType: 'Topic',    field: 'sections', typename: 'Section' },
};
```

`parentType.field` must be the exact field your query reads, and `typename` the GraphQL type of its items.

### 3. Wire the screen

```tsx
const reorder = useApolloReorder({ mutation: MOVE, lists: LISTS });

<ReorderScope reorder={reorder} crossParent={{ section: true }}>
  <SaveStatus status={reorder.status} />
  <SortableList type="topic" parentId={template.id} items={topics} className="topics"
    renderItem={(topic, { handle }) => (
      <TopicCard topic={topic} handle={handle}>
        <SortableList type="section" parentId={topic.id} items={topic.sections} className="sections"
          empty={<p>אין סעיפים</p>}
          renderItem={(section, { handle }) => <SectionCard section={section} handle={handle} />} />
      </TopicCard>
    )} />
</ReorderScope>
```

- One `ReorderScope` per screen, around everything that is reorderable.
- One `SortableList` per list. Nested levels go inside `renderItem`.
- `crossParent`: per level, may an item move to another parent of the same level (a section to another topic)? Default: no. Ask the product owner if the task does not say.
- `className` is for spacing only (gap, padding).
- `empty` is what an empty list shows. It does not change during a drag.
- `{handle}` goes where the user should grab the item, usually at the start of its header row. Only the handle starts a drag, so text inside the item stays selectable and editable.
- Put `SaveStatus` once, near the header.

### 4. Screens with no server yet

For example, a new template before it is first saved. Same JSX, a different hook:

```ts
const reorder = useLocalReorder(move => setTopics(prev => applyMove(prev, move)));
```

`applyMove` is yours: find the source and target arrays by `move.fromParentId` and `move.toParentId`, and use `moveItem(fromArray, toArray, move)` from the package to produce both new arrays.

### 5. Remove the old code

Search the screen for `draggable`, `onDragStart`, `onDragOver`, `onDrop`, `dragIdx` and manual `splice` reordering. Delete all of it.

## What the package does for you (do not re-implement)

- **Moving the item:** it is dragged at full size, as it looks. A dashed slot marks where it will land, and the target list is highlighted.
- **Optimistic save:** the item moves immediately. Saves run one at a time, in order.
- **Failure:** the failed move and everything queued after it are undone. The order is reloaded from the server, and `SaveStatus` shows the reason.
- **Failure during another drag:** the rollback waits for that drag to end, and that drop is cancelled.
- **Concurrent editing:** pass `versionCheck: true` to `useApolloReorder`. The server then rejects stale moves with `CONFLICT`.
- **Tall items:** in the same list, an item passes a neighbour when its leading edge is well into it. Into another list, it goes where the pointer is.
- **Keyboard:** Tab to the handle, Space to lift, arrows to move, Space to drop, Escape to cancel. Hebrew screen-reader announcements are built in.
- **Logging:** optional `onEvent` on `useApolloReorder` (moved, sent, saved, failed) for logging or analytics.

## Check before you finish

Test each item in the browser:

- [ ] Reorder within a list. It moves at once, and the status shows "שומר…" then "הסדר נשמר".
- [ ] Reload the page. The new order is still there.
- [ ] Try to drop an item into a list of another level. It must not go in.
- [ ] If `crossParent` is on: move an item to another parent, including an empty one.
- [ ] Make the mutation fail (block the request in dev tools). The order returns and an error shows.
- [ ] Do it with the keyboard only.
- [ ] No drag code or drag styling of your own remains in the screen.

## If something does not work

| Symptom | Cause |
| --- | --- |
| The item jumps back on drop and moves only when the server answers | The `LISTS` field or typename does not match the query, so the optimistic update hits nothing. |
| The request succeeds but the order does not change | The mutation's response is missing `id`, `version`, or the children list of each parent. |
| Apollo warns about fragment matching on `ReorderParent`, or the order does not update | `possibleTypes` is missing from the cache config, or a parent type is not listed in it. |
| Dropping never targets another parent | `crossParent` for that level is not `true`. |
| Text inside the item cannot be selected | Something other than `{handle}` has the drag listeners. Only `{handle}` may. |
