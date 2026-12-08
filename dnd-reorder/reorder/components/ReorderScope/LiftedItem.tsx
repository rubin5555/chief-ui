import { PreviewContext } from '../../context/reorderScope.context';
import type { ActiveDrag, RegisteredList } from '../../types/scope.types';
import { StaticHandle } from '../DragHandle/StaticHandle';

type LiftedItemProps = {
  activeDrag: ActiveDrag | null;
  registeredLists: Map<string, RegisteredList>;
  itemsByKey: Map<string, unknown>;
};

/** The copy that follows the pointer: the item itself, rendered by its own renderItem, at full size. */
export const LiftedItem = ({ activeDrag, registeredLists, itemsByKey }: LiftedItemProps) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  if (!activeDrag) return null;
  const sourceList = registeredLists.get(activeDrag.fromListKey);
  const item = itemsByKey.get(activeDrag.itemKey);
  if (!sourceList || !item) return null;

  return (
    <PreviewContext.Provider value={true}>
      <div className="rdnd-lifted">
        {sourceList.renderItem(item, { handle: <StaticHandle variant="held" />, isDragging: true })}
      </div>
    </PreviewContext.Provider>
  );
};
