import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { RenderItem } from '../../types/scope.types';
import { DragHandle } from '../DragHandle/DragHandle';
import { StaticHandle } from '../DragHandle/StaticHandle';

type SortableRowProps = {
  itemKey: string;
  item: unknown;
  type: string;
  parentId: string;
  listKey: string;
  handleLabel: string;
  /** canDrag returned false: no handle, but the item still makes room for others. */
  isLocked: boolean;
  renderItem: RenderItem;
};

/** One item in a list: makes it sortable and hands renderItem its handle. While dragged, it is the landing slot. */
export const SortableRow = ({ itemKey, item, type, parentId, listKey, handleLabel, isLocked, renderItem }: SortableRowProps) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: itemKey,
    data: { kind: 'item', type, parentId, listKey },
    disabled: { draggable: isLocked, droppable: false },
  });

  const handle = isLocked
    ? <StaticHandle variant="locked" />
    : <DragHandle label={handleLabel} activatorRef={setActivatorNodeRef} attributes={attributes} listeners={listeners} />;

  return (
    <div ref={setNodeRef} className={isDragging ? 'rdnd-slot' : undefined} style={{ transform: CSS.Translate.toString(transform), transition }}>
      {renderItem(item, { handle, isDragging })}
    </div>
  );
};
