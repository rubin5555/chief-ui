import type { ReactNode } from 'react';
import type { RenderItem } from '../../types/scope.types';
import { StaticHandle } from '../DragHandle/StaticHandle';

type PreviewSortableListProps = {
  items: unknown[];
  getItemId: (item: unknown) => string;
  renderItem: RenderItem;
  className?: string;
  empty?: ReactNode;
};

/** A list nested inside the lifted copy: the same markup, no drag wiring. */
export const PreviewSortableList = ({ items, getItemId, renderItem, className, empty }: PreviewSortableListProps) => (
  <div className={`rdnd-list ${className ?? ''}`}>
    {items.map(item => (
      <div key={getItemId(item)}>{renderItem(item, { handle: <StaticHandle variant="idle" />, isDragging: false })}</div>
    ))}
    {items.length === 0 && empty}
  </div>
);
