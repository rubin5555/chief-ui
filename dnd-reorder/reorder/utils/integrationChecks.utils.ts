import type { RegisteredList } from '../types/scope.types';
import { toRawItemId } from './itemKey.utils';

// Integration mistakes that dnd-kit does not report, and that end in mixed-up items or render loops
// ("Maximum update depth exceeded"). Each returns a message that names the cause and the fix.

const MISSING_ID_VALUES = new Set(['undefined', 'null', '']);

const findMissingIds = (lists: RegisteredList[]): string[] => lists
  .filter(list => list.itemKeys.some(itemKey => MISSING_ID_VALUES.has(toRawItemId(itemKey))))
  .map(list => `Level "${list.type}": an item has no id (getId returned "${toRawItemId(list.itemKeys.find(itemKey => MISSING_ID_VALUES.has(toRawItemId(itemKey)))!)}"). `
    + 'Pass getId to useReorder with the real id field, for example getId: item => item.subsectionId.');

const findDuplicateIds = (lists: RegisteredList[]): string[] => {
  const listCountByItemKey = new Map<string, number>();
  lists.forEach(list => list.itemKeys.forEach(itemKey => listCountByItemKey.set(itemKey, (listCountByItemKey.get(itemKey) ?? 0) + 1)));
  return [...listCountByItemKey]
    .filter(([itemKey, count]) => count > 1 && !MISSING_ID_VALUES.has(toRawItemId(itemKey)))
    .map(([itemKey]) => {
      const levelType = lists.find(list => list.itemKeys.includes(itemKey))!.type;
      return `Level "${levelType}": id "${toRawItemId(itemKey)}" appears more than once. Ids must be unique within a level across the whole screen `
        + '(numbering per parent is not enough). Return a unique value from getId, for example a combination of the parent id and the item id.';
    });
};

const findDuplicateLists = (mountedListOwners: Map<string, Set<object>>): string[] => [...mountedListOwners]
  .filter(([, owners]) => owners.size > 1)
  .map(([listKey]) => {
    // List keys are "level:parentId" (see toListKey).
    const [levelType, parentId] = [listKey.slice(0, listKey.indexOf(':')), listKey.slice(listKey.indexOf(':') + 1)];
    return `Two or more SortableList components render level "${levelType}" for the same parent ("${parentId}"). `
      + 'Each list must render once, and each parent must have its own id. Check the `parent` prop (pass the item itself, not a new object).';
  });

/** All problems in the current registration. Empty when the integration is correct. */
export const findIntegrationProblems = (registeredLists: Map<string, RegisteredList>, mountedListOwners: Map<string, Set<object>>): string[] => {
  const lists = [...registeredLists.values()];
  return [...findMissingIds(lists), ...findDuplicateIds(lists), ...findDuplicateLists(mountedListOwners)];
};
