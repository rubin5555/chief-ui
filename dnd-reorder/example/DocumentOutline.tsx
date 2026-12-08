// Example: subjects → sections → subsections. Copy this shape for any reorderable list.
// The package owns every drag visual and the optimistic order. You render items and place {handle}.
import { ReorderScope, SortableList, useReorder, ROOT_ID, type Level } from '../reorder';
import './outline.css';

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

type DocumentOutlineProps = {
  /** Your data, as you already load it. */
  doc: Doc;
  saveMove: (input: { itemId: string; parentId: string; afterId: string | null; index: number }) => Promise<unknown>;
  showErrorToast: (text: string) => void;
};

export const DocumentOutline = ({ doc, saveMove, showErrorToast }: DocumentOutlineProps) => {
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
  //    Markup and class names follow outline.css (the product design). Numbers are computed from the position.
  const subjects: Subject[] = reorder.tree.subjects;
  return (
    <ReorderScope reorder={reorder} className="outline">
        <SortableList<Subject> level="subject" parent={reorder.tree} className="outline-subjects"
          renderItem={(subject, { handle }) => {
            const subjectNumber = subjects.findIndex(other => other.id === subject.id) + 1;
            return (
              <section className="outline-subject">
                <div className="outline-subject-head">
                  {handle}
                  <span className="outline-num">{subjectNumber}</span>
                  <span className="outline-subject-title">{subject.title}</span>
                  <span className="outline-count">{subject.sections.length === 1 ? 'סעיף אחד' : `${subject.sections.length} סעיפים`}</span>
                </div>
                <SortableList<Section> level="section" parent={subject} className="outline-sections"
                  empty={<div className="outline-empty">אין סעיפים בנושא</div>}
                  renderItem={(section, { handle }) => {
                    const sectionNumber = subject.sections.findIndex(other => other.id === section.id) + 1;
                    return (
                      <div className="outline-section">
                        <div className="outline-section-head">
                          {handle}
                          <span className="outline-num">{subjectNumber}.{sectionNumber}</span>
                          <span className="outline-section-title">{section.title}</span>
                        </div>
                        <SortableList<Subsection> level="subsection" parent={section} className="outline-subsections"
                          renderItem={(subsection, { handle }) => {
                            const subsectionNumber = section.subsections.findIndex(other => other.id === subsection.id) + 1;
                            return (
                              <div className="outline-subsection">
                                {handle}
                                <span className="outline-num">{subjectNumber}.{sectionNumber}.{subsectionNumber}</span>
                                <span>{subsection.title}</span>
                              </div>
                            );
                          }} />
                      </div>
                    );
                  }} />
              </section>
            );
          }} />
    </ReorderScope>
  );
};

/* Other modes, same JSX:
 *
 *   Stateless (your state owns the data):
 *     const [doc, setDoc] = useState(initialDoc);
 *     const reorder = useReorder({ data: doc, levels: LEVELS, onChange: setDoc, onMove: save, onError: toast });
 *
 *   No server yet (the order changes on screen only):
 *     const reorder = useReorder({ data: doc, levels: LEVELS, onChange: setDoc });
 */
