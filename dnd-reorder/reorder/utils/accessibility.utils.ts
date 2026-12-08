import type { Announcements, ScreenReaderInstructions } from '@dnd-kit/core';
import type { ReorderLabels } from '../types/labels.types';

/** Screen-reader instructions and announcements, from the labels. */
export const buildAccessibility = (labels: ReorderLabels, getItemName: (droppableId: unknown) => string) => {
  const screenReaderInstructions: ScreenReaderInstructions = { draggable: labels.instructions };
  const announcements: Announcements = {
    onDragStart: ({ active }) => labels.lifted(getItemName(active.id)),
    onDragOver: ({ active, over }) => (over ? labels.over(getItemName(active.id), getItemName(over.id)) : labels.outside(getItemName(active.id))),
    onDragEnd: ({ active }) => labels.dropped(getItemName(active.id)),
    onDragCancel: ({ active }) => labels.cancelled(getItemName(active.id)),
  };
  return { screenReaderInstructions, announcements };
};
