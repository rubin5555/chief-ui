# Overnight task: migrate the subjects / sections / subsections drag-and-drop to `dnd-reorder`

You work alone until the task is done. Nobody will answer questions. Work through the phases below **in order**. Do not skip a phase and do not start the next one until the current one's "Done when" is true.

Everything you learn and decide goes into one file, `MIGRATION_NOTES.md` at the project root. Your human reads it in the morning, so write it as you go, not at the end.

## Ground rules (read twice)

1. **Branch and commits:**
   - Work on a new git branch `dnd-reorder-migration` and never touch `main` / `master`. Do not push unless the project's normal workflow pushes branches.
   - Commit after every step that builds, with a message starting `dnd-reorder:`.
2. **Never guess the server:** if you cannot find what the save call sends or expects, stop (see "Stop rules").
3. **Read-only package:** never edit anything inside `dnd-reorder/reorder/` (or its copy). If something seems missing, stop.
4. **Two drag systems never run at once:** when an element gets the new drag, its old drag props are removed in the same change.
5. **Only reorder drag:** never delete drag-and-drop that is not reordering subjects, sections or subsections, for example dragging fields into text. List it in the notes and leave it alone.
6. **Build after every change:** if a build fails, fix it, at most 3 attempts per step. If it still fails, `git reset --hard` to the last commit and stop.
7. **Do not invent APIs:** everything the package offers is listed in `dnd-reorder/implementation.md`. If it is not listed there, it does not exist.
8. **No `any`:** not in new code, not in casts. Type items through `useReorder<TTree, TItem>` (see `implementation.md`).
9. **Keep it small:** the logic already exists, so this is a migration, not a rewrite. Touch only the files that hold the old drag code, the screen that renders the three lists, and its styles.

## Phase 0: environment

Record in `MIGRATION_NOTES.md` under `## 0. Environment`:

- **Versions:** the exact installed versions of react, react-dom, typescript, @dnd-kit/core, @dnd-kit/sortable and @dnd-kit/utilities (from the lock file).
- **Build setup:** the bundler and its version, and tsconfig `target` and `jsx`.
- **Build commands:** the commands that build and type-check the project. Run them once on the untouched code and record the result. If the build is broken before you start, stop.

**Done when:** all three dnd-kit packages are installed (6.3.1 / 10.0.0 / 3.2.2) and the untouched project builds. If dnd-kit is missing, install exactly those versions from the registry. If that fails, stop.

## Phase 1: understand the package

Read only these, in order: `dnd-reorder/README.md`, `dnd-reorder/implementation.md`, `dnd-reorder/reorder/index.ts`, `dnd-reorder/example/DocumentOutline.tsx`.

Under `## 1. Understanding`, answer in at most 2 lines each:

1. Which three exports build a screen?
2. Write LEVELS for subjects → sections → subsections (use generic names for now).
3. The exact `crossParent` value when sections move between subjects, subsections move between sections, and subjects only reorder.
4. What must `onMove` return, and what happens if it rejects?
5. Which moves are undone when a save fails?
6. What is `ROOT_ID`, and what do you do with it before calling the server?
7. What do you render from: your data or something else? Why?
8. What changes when you pass `onChange` vs. not?
9. Where does `{handle}` go?
10. Which visuals does the package own, and which come from `outline.css`?
11. Where does `className="outline"` go?
12. Which files must you never edit?

Then check yourself against this key. Fix any answer that disagrees, and write `Self-check: all 12 match` under the answers.

- **1.** `useReorder`, `ReorderScope`, `SortableList`.
- **3.** `{ section: true, subsection: true }`.
- **4.** The request's Promise. A rejection undoes that move and every queued move after it, then calls `onError`.
- **5.** The failed move and all moves queued after it.
- **6.** The parent id of the top level. Replace it with the document/root id.
- **7.** `reorder.tree`, because it includes moves that are not saved yet.
- **8.** With `onChange` your state holds the tree. Without it the package holds it.
- **9.** Where the user grabs the item, usually at the start of the header row.
- **10.** The package owns the handle, lifted card, dashed slot and list outline. `outline.css` owns the cards, numbers and spacing.
- **11.** On `ReorderScope`.
- **12.** Everything inside `reorder/`.

**Done when:** the self-check line is written.

## Phase 2: analyse the existing drag-and-drop

Search the code for: `draggable`, `onDragStart`, `onDragOver`, `onDragEnter`, `onDragLeave`, `onDrop`, `onDragEnd`, `dataTransfer`, `dragIdx`, `dragOver`, `splice`.

Under `## 2. Existing implementation`, fill every item. Use `file:line` everywhere.

- **A. Reorder drag code:** files and line ranges.
- **B. Data:**
  - Where the tree comes from: state, query or store.
  - The real field names: root → subjects, subject → sections, section → subsections.
  - The id field of each level.
- **C. What can move where today:** one line per level.
- **D. The save call:** this one decides everything.
  1. The function or mutation name and its file.
  2. The call itself, copied exactly.
  3. When it is called.
  4. What it sends: item + new parent + position, or a list's full order.
  5. Whether the position is 0-based or 1-based. Prove it from the code: the server handler, the API type, or how the old code computes it.
  6. What happens on failure today.
- **E. Drag-only state:** names and locations.
- **F. Drag-only CSS:** class names and files.
- **G. Other drag-and-drop on the same screen that is not reordering:** write "none found" if there is none.
- **H. Anything uncertain.**

**Done when:** A–G are filled. D.1–D.5 must be facts found in code, not guesses. If D.4 or D.5 cannot be determined from code, stop.

## Phase 3: plan

Under `## 3. Plan`, write the exact plan:

1. **`LEVELS`:** with the real field names, as code.
2. **`crossParent`:** as code. It must match C.
3. **Mode:** if the tree comes from your own state, use `onChange: setTheState`. Otherwise use no `onChange`. Give one line of reason.
4. **`onMove`:** as code, mapping the old save call from D.
   - `move.itemId` / `move.toParentId` (`ROOT_ID` → root id) / `move.afterId` / `move.toIndex` (`+ 1` if 1-based) / `lists.to` (if the server wants a full order).
   - Return the Promise. No `try/catch` inside.
5. **`onError`:** the existing toast function, with the text `לא הצלחנו לשמור את הסדר. השינויים הוחזרו.`
6. **Rendering:** for each level, the existing JSX that becomes `renderItem`, and the `file:line` where `{handle}` replaces the old handle.
7. **Design:**
   - Copy `outline.css` next to the screen.
   - Put `className="outline"` on `ReorderScope`.
   - Use the class names from the table in `implementation.md`.
8. **Deletions:** every range from A, E and F.
9. **Untouched:** everything from G.
10. **Files to change:** a list. Expected: very few.

Before continuing, re-read your plan against the rules. Write `Plan check: rules 1–9 respected`.

## Phase 4: implement in one pass, committing after each step

Do these in order. Build after each, and commit when it builds.

1. Copy `dnd-reorder/reorder/` to `src/shared/reorder/`, and `dnd-reorder/example/outline.css` next to the screen. Commit.
2. Add `LEVELS` (outside the component) and the `useReorder` call from the plan. Do not change the rendering yet. Commit.
3. Replace the three lists' rendering with `ReorderScope` + `SortableList`, rendering from `reorder.tree`, with the outline markup and classes. Remove the old drag props from those elements in the same change. Commit.
4. Delete the old drag state, handlers and CSS from plan item 8. Do not touch item 9. Commit.
5. Search the changed files for `draggable`, `onDrop`, `dataTransfer` and `dragIdx`. Only plan item 9 may remain. Record the result.

## Phase 5: verify

If the project has a way to run it (a dev server, tests, or a browser tool you can use), check each item below. Otherwise check it by reading the code and say so.

Under `## 5. Verification`, mark each one `passed`, `failed`, or `not run` with the reason:

- [ ] Reorder within a list. It moves immediately, then saves.
- [ ] A section moves to another subject, including an empty one.
- [ ] A subsection moves to another section.
- [ ] A subject only reorders among subjects.
- [ ] A subsection cannot be dropped among sections.
- [ ] A failing save (simulate it, for example by making `onMove` reject once) undoes the move and shows the toast.
- [ ] Keyboard: Tab to the handle, Space, arrows, Space.
- [ ] The cards look like `example/DocumentOutline.tsx` with `outline.css`.
- [ ] No old reorder drag code remains, and G is untouched.

## Stop rules

Stop immediately, leave the code at the last commit that builds, and write `## STOPPED` at the top of `MIGRATION_NOTES.md` with what blocked you and what you need, when:

- the save call's arguments, or whether its position is 0-based or 1-based, cannot be found in code;
- a build fails 3 times in one step;
- the package seems to be missing something you need;
- the existing behaviour (C) cannot be expressed with `crossParent` / `canDrag` / `canDrop`.

## When finished

At the top of `MIGRATION_NOTES.md`, write `## DONE`, the branch name, the list of commits, the changed files, and anything your human should check by hand in the morning.
