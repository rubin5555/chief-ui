// Example: subjects → sections → subsections. Copy this shape for any reorderable list.
// The package owns every drag visual and the optimistic order. You render items and place {handle}.
import { ReorderScope, SortableList, useReorder, ROOT_ID, type Level } from '../reorder';

// 1. The levels, top to bottom. `children` = the field on the parent that holds that level's items.
//    Use your real field names. Keep this outside the component.
const LEVELS: Level[] = [
  { type: 'subject', children: 'subjects' },
  { type: 'section', children: 'sections' },
  { type: 'subsection', children: 'subsections' },
];

type Subsection = { id: string; title: string };
type Section = { id: string; title: string; subsections: Subsection[] };
type Subject = { id: string; title: string; sections: Section[] };
type Doc = { id: string; subjects: Subject[] };

export function DocumentOutline({ doc, saveMove, showErrorToast }: {
  doc: Doc;                                                         // your data, as you already load it
  saveMove: (input: { itemId: string; parentId: string; afterId: string | null; index: number }) => Promise<unknown>;
  showErrorToast: (text: string) => void;
}) {
  // 2. The engine. It shows every move at once and saves them in the background, one at a time.
  const reorder = useReorder({
    data: doc,
    levels: LEVELS,
    crossParent: { section: true, subsection: true },   // a section may move to another subject
    onMove: move => saveMove({
      itemId: move.itemId,
      parentId: move.toParentId === ROOT_ID ? doc.id : move.toParentId,   // the top level's parent is the root
      afterId: move.afterId,
      index: move.toIndex,
    }),
    onError: () => showErrorToast('לא הצלחנו לשמור את הסדר. השינויים הוחזרו.'),
  });

  // 3. Render from reorder.tree (not from doc). Nest one SortableList per level.
  return (
    <ReorderScope reorder={reorder}>
      <SortableList<Subject> level="subject" parent={reorder.tree} className="subjects"
        renderItem={(subject, { handle }) => (
          <div className="subject">
            <div className="row">{handle}<span>{subject.title}</span></div>
            <SortableList<Section> level="section" parent={subject} className="sections"
              empty={<div className="muted">אין סעיפים</div>}
              renderItem={(section, { handle }) => (
                <div className="section">
                  <div className="row">{handle}<span>{section.title}</span></div>
                  <SortableList<Subsection> level="subsection" parent={section} className="subsections"
                    renderItem={(sub, { handle }) => <div className="row">{handle}<span>{sub.title}</span></div>} />
                </div>
              )} />
          </div>
        )} />
    </ReorderScope>
  );
}

/* Other modes, same JSX:
 *
 *   Stateless (your state owns the data):
 *     const [doc, setDoc] = useState(initialDoc);
 *     const reorder = useReorder({ data: doc, levels: LEVELS, onChange: setDoc, onMove: save, onError: toast });
 *
 *   No server yet (the order changes on screen only):
 *     const reorder = useReorder({ data: doc, levels: LEVELS, onChange: setDoc });
 */
