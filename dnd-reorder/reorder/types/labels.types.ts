/** Every text the package shows or announces. Pass `labels` to useReorder to translate or reword. */
export type ReorderLabels = {
  /** aria-label of a drag handle. */
  handle: (itemName: string) => string;
  /** Screen-reader instructions read when a handle gets focus. */
  instructions: string;
  lifted: (itemName: string) => string;
  over: (itemName: string, targetName: string) => string;
  outside: (itemName: string) => string;
  dropped: (itemName: string) => string;
  cancelled: (itemName: string) => string;
  /** Used when an item has no name (see getLabel). */
  unnamed: string;
};
