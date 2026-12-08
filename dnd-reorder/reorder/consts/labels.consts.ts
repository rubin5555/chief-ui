import type { ReorderLabels } from '../types/labels.types';

export const HEBREW_LABELS: ReorderLabels = {
  handle: itemName => `גרור כדי לשנות את הסדר של ${itemName}`,
  instructions: 'כדי להרים פריט לחץ רווח. חיצים מזיזים, רווח מניח, Escape מבטל.',
  lifted: itemName => `הורם: ${itemName}`,
  over: (itemName, targetName) => `${itemName} מעל ${targetName}`,
  outside: itemName => `${itemName} מחוץ לאזור`,
  dropped: itemName => `הונח: ${itemName}`,
  cancelled: itemName => `ההזזה בוטלה. ${itemName} חזר למקומו`,
  unnamed: 'הפריט',
};
