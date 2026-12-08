import { useContext, type ReactNode } from 'react';
import { ROOT_ID } from '../../consts/tree.consts';
import { PreviewContext, useReorderScope } from '../../context/reorderScope.context';
import type { HandleProps, RenderItem } from '../../types/scope.types';
import { LiveSortableList } from './LiveSortableList';
import { PreviewSortableList } from './PreviewSortableList';

type SortableListProps<TItem> = {
  /** A `type` from useReorder's `levels`. */
  level: string;
  /** reorder.tree for the top level; otherwise the item this list is nested in. */
  parent: unknown;
  /** Your item. Place {handle} where the user grabs it. */
  renderItem: (item: TItem, handleProps: HandleProps) => ReactNode;
  /** Spacing only (gap, padding). Drag visuals come from the package. */
  className?: string;
  /** What an empty list shows. It stays the same during a drag, so nothing shifts. */
  empty?: ReactNode;
};

/** Orchestrator: the items of one level under one parent. Live inside the page, static inside the lifted copy. */
export const SortableList = <TItem = unknown,>({ level, parent, renderItem, className, empty }: SortableListProps<TItem>) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  const scope = useReorderScope('SortableList');
  const isInPreview = useContext(PreviewContext);
  const { reorder } = scope;
  const levelDefinition = reorder.levels.find(definedLevel => definedLevel.type === level);
  if (!levelDefinition) throw new Error(`SortableList: unknown level "${level}". Add it to useReorder({ levels }).`);
  const childrenValue = (parent as Record<string, unknown> | null | undefined)?.[levelDefinition.children];
  const items = (Array.isArray(childrenValue) ? childrenValue : []) as TItem[];

  if (isInPreview) {
    return <PreviewSortableList items={items} getItemId={reorder.getId} renderItem={renderItem as RenderItem} className={className} empty={empty} />;
  }
  const parentId = parent === reorder.tree ? ROOT_ID : reorder.getId(parent);
  return (
    <LiveSortableList scope={scope} type={level} parentId={parentId} items={items} renderItem={renderItem as RenderItem}
      className={className} empty={empty} />
  );
};
