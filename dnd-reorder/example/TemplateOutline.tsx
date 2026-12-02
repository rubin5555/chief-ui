// Example: topics → sections → sub-sections, saved to the server.
// Copy this shape for any reorderable list. The service owns every drag visual; you render the item and place {handle}.
import { gql, useQuery } from '@apollo/client';
import { ReorderScope, SortableList, SaveStatus, useApolloReorder, type ListsConfig } from '../reorder';

const TEMPLATE = gql`
  query TemplateOutline($id: ID!) {
    template(id: $id) {
      id version
      topics { id title version sections { id title version subsections { id title } } }
    }
  }
`;

const MOVE = gql`
  mutation MoveTemplateNode($input: MoveNodeInput!) {
    moveTemplateNode(input: $input) {
      parents {
        id version
        ... on Template { topics { id } }
        ... on Topic { sections { id } }
        ... on Section { subsections { id } }
      }
    }
  }
`;

// Where each level lives in the Apollo cache. Keep it outside the component (stable reference).
const LISTS: ListsConfig = {
  topic:      { parentType: 'Template', field: 'topics',      typename: 'Topic' },
  section:    { parentType: 'Topic',    field: 'sections',    typename: 'Section' },
  subsection: { parentType: 'Section',  field: 'subsections', typename: 'Subsection' },
};
const CROSS_PARENT = { section: true, subsection: true }; // decided per screen

type Sub = { id: string; title: string };
type Section = { id: string; title: string; subsections: Sub[] };
type Topic = { id: string; title: string; sections: Section[] };

export function TemplateOutline({ templateId }: { templateId: string }) {
  const { data } = useQuery(TEMPLATE, { variables: { id: templateId } });
  const reorder = useApolloReorder({ mutation: MOVE, lists: LISTS });
  const topics: Topic[] = data?.template?.topics ?? [];

  return (
    <ReorderScope reorder={reorder} crossParent={CROSS_PARENT}>
      <SaveStatus status={reorder.status} />
      <SortableList<Topic> type="topic" parentId={templateId} items={topics} className="topics"
        renderItem={(topic, { handle }) => (
          <div className="topic">
            <div className="row">{handle}<span>{topic.title}</span></div>
            <SortableList<Section> type="section" parentId={topic.id} items={topic.sections} className="sections"
              empty={<div className="muted">אין סעיפים בנושא</div>}
              renderItem={(section, { handle }) => (
                <div className="section">
                  <div className="row">{handle}<span>{section.title}</span></div>
                  <SortableList<Sub> type="subsection" parentId={section.id} items={section.subsections} className="subsections"
                    renderItem={(sub, { handle }) => <div className="row">{handle}<span>{sub.title}</span></div>} />
                </div>
              )} />
          </div>
        )} />
    </ReorderScope>
  );
}

/* Unsaved screen (no server yet), same JSX:
 *
 *   const reorder = useLocalReorder(move => setTopics(prev => applyMyMove(prev, move)));
 *
 * where applyMyMove finds the two parent arrays and uses moveItem(fromArray, toArray, move).
 */
