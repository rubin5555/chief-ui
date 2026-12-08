import type { Active, Announcements, Over, ScreenReaderInstructions } from '@dnd-kit/core';
import type { ReorderLabels } from '../types/labels.types';

/** Screen-reader instructions and announcements, from the labels. */
export const buildAccessibility = (labels: ReorderLabels, getItemName: (droppableId: unknown) => string) => {
  const screenReaderInstructions: ScreenReaderInstructions = { draggable: labels.instructions };
  const announcements: Announcements = {
    onDragStart: ({ active }: { active: Active }) => labels.lifted(getItemName(active.id)),
    onDragOver: ({ active, over }: { active: Active; over: Over | null }) =>
      (over ? labels.over(getItemName(active.id), getItemName(over.id)) : labels.outside(getItemName(active.id))),
    onDragEnd: ({ active }: { active: Active }) => labels.dropped(getItemName(active.id)),
    onDragCancel: ({ active }: { active: Active }) => labels.cancelled(getItemName(active.id)),
  };
  return { screenReaderInstructions, announcements };
};
