import type { useSortable } from '@dnd-kit/sortable';
import { HandleDots } from './HandleDots';

type SortableResult = ReturnType<typeof useSortable>;

type DragHandleProps = {
  /** aria-label, from labels.handle. */
  label: string;
  activatorRef: SortableResult['setActivatorNodeRef'];
  attributes: SortableResult['attributes'];
  listeners: SortableResult['listeners'];
};

/** The live handle: the only element that starts a drag. */
export const DragHandle = ({ label, activatorRef, attributes, listeners }: DragHandleProps) => (
  <button type="button" ref={activatorRef} className="rdnd-handle" aria-label={label} {...attributes} {...listeners}>
    <HandleDots />
  </button>
);
