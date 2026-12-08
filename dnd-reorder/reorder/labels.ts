/** Every text the package shows or announces. Pass `labels` to useReorder to translate or reword. */
export type ReorderLabels = {
  /** aria-label of a drag handle. */
  handle: (name: string) => string;
  /** Screen-reader instructions read when a handle gets focus. */
  instructions: string;
  lifted: (name: string) => string;
  over: (name: string, target: string) => string;
  outside: (name: string) => string;
  dropped: (name: string) => string;
  cancelled: (name: string) => string;
  /** Used when an item has no name (see getLabel). */
  unnamed: string;
};

export const HEBREW_LABELS: ReorderLabels = {
  handle: name => `גרור כדי לשנות את הסדר של ${name}`,
  instructions: 'כדי להרים פריט לחץ רווח. חיצים מזיזים, רווח מניח, Escape מבטל.',
  lifted: name => `הורם: ${name}`,
  over: (name, target) => `${name} מעל ${target}`,
  outside: name => `${name} מחוץ לאזור`,
  dropped: name => `הונח: ${name}`,
  cancelled: name => `ההזזה בוטלה. ${name} חזר למקומו`,
  unnamed: 'הפריט',
};
