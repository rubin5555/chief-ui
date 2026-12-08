import type { ReactNode } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useListRegistration } from '../../hooks/useListRegistration';
import type { RenderItem, ReorderScopeValue } from '../../types/scope.types';
import { toItemKey } from '../../utils/itemKey.utils';
import { SortableRow } from '../SortableRow/SortableRow';

type LiveSortableListProps = {
  scope: ReorderScopeValue;
  type: string;
  parentId: string;
  items: unknown[];
  renderItem: RenderItem;
  className?: string;
  empty?: ReactNode;
};

/** A draggable list: registers itself, is a drop target while empty, and renders its rows. */
export const LiveSortableList = ({ scope, type, parentId, items, renderItem, className, empty }: LiveSortableListProps) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  const { getId: getItemId, getLabel: getItemLabel, canDrag, labels } = scope.reorder;
  const { listKey, itemKeys, shownItems } = useListRegistration({ scope, type, parentId, items, renderItem });
  const { setNodeRef } = useDroppable({ id: `list:${listKey}`, data: { kind: 'list', type, parentId, listKey } });
  // Outline only the list the dragged item will land in.
  const isTargetList = Boolean(scope.activeDrag) && itemKeys.includes(scope.activeDrag!.itemKey);

  return (
    <SortableContext id={listKey} items={itemKeys} strategy={verticalListSortingStrategy}>
      <div ref={setNodeRef} className={`rdnd-list ${isTargetList ? 'rdnd-target ' : ''}${className ?? ''}`}>
        {shownItems.map(item => (
          <SortableRow
            key={getItemId(item)}
            itemKey={toItemKey(type, getItemId(item))}
            item={item}
            type={type}
            parentId={parentId}
            listKey={listKey}
            handleLabel={labels.handle(getItemLabel(item) || labels.unnamed)}
            isLocked={canDrag ? !canDrag(item, type) : false}
            renderItem={renderItem}
          />
        ))}
        {shownItems.length === 0 && empty}
      </div>
    </SortableContext>
  );
};
