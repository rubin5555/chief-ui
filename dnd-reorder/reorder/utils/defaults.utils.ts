type DefaultFields = { id?: unknown; title?: unknown; name?: unknown };

/** Default item id: item.id as a string. */
export const defaultGetItemId = (item: unknown): string => String((item as DefaultFields).id);

/** Default item name for screen readers: item.title, else item.name. */
export const defaultGetItemLabel = (item: unknown): string => {
  const fields = (item ?? {}) as DefaultFields;
  return String(fields.title ?? fields.name ?? '');
};
