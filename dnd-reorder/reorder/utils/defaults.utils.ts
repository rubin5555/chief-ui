/** Default item id: item.id as a string. */
export const defaultGetItemId = (item: any): string => String(item.id);

/** Default item name for screen readers: item.title, else item.name. */
export const defaultGetItemLabel = (item: any): string => String(item?.title ?? item?.name ?? '');
