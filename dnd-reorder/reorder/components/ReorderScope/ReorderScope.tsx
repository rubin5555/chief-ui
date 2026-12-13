// Orchestrator of the UI layer: composes the drag hooks with dnd-kit's DndContext.
// It owns every drag visual (handle, lifted copy, landing slot, target list), so a screen only renders its items.
import { useContext, useMemo, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { DndContext, DragOverlay, KeyboardSensor, MeasuringStrategy, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { ACTIVATION_DISTANCE_PX, DROP_ANIMATION } from '../../consts/drag.consts';
import { ReorderScopeContext } from '../../context/reorderScope.context';
import { useIntegrationChecks } from '../../hooks/useIntegrationChecks';
import { useCollisionDetection } from '../../hooks/useCollisionDetection';
import { useDragHandlers } from '../../hooks/useDragHandlers';
import { useDragState } from '../../hooks/useDragState';
import { useDropRules } from '../../hooks/useDropRules';
import { useKeyboardCoordinates } from '../../hooks/useKeyboardCoordinates';
import { useServiceStyles } from '../../hooks/useServiceStyles';
import type { AnyReorder, Reorder } from '../../types/reorder.types';
import type { RegisteredList } from '../../types/scope.types';
import { buildAccessibility } from '../../utils/accessibility.utils';
import { LiftedItem } from './LiftedItem';

type ReorderScopeProps<TTree, TItem> = {
  reorder: Reorder<TTree, TItem>;
  /** Class for the wrapper. Also put on the lifted copy (rendered in <body>), so your design applies to both. */
  className?: string;
  children: ReactNode;
};

/** One per screen. Wraps everything that can be reordered. */
export const ReorderScope = <TTree, TItem>({ reorder: typedReorder, className, children }: ReorderScopeProps<TTree, TItem>) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  // Inside the package items are opaque: they are only passed back to your own callbacks.
  const reorder = typedReorder as unknown as AnyReorder;
  if (useContext(ReorderScopeContext)) {
    throw new Error('[dnd-reorder] ReorderScope inside another ReorderScope. Use one ReorderScope per screen, around all levels.');
  }
  useServiceStyles();
  // Filled by every SortableList during render (see useListRegistration).
  const registeredLists = useRef(new Map<string, RegisteredList>()).current;
  const itemsByKey = useRef(new Map<string, unknown>()).current;
  const mountedListOwners = useRef(new Map<string, Set<object>>()).current;

  const dragState = useDragState();
  useIntegrationChecks({ registeredLists, mountedListOwners, listOrders: dragState.listOrders });
  const { isDropTarget, clearDropRuleCache } = useDropRules({ reorder, itemsByKey });
  const { collisionDetection, markCrossedList, resetCollisions } = useCollisionDetection(dragState, isDropTarget);
  const keyboardCoordinates = useKeyboardCoordinates(dragState, isDropTarget);
  const { handleDragStart, handleDragOver, handleDragEnd, handleDragCancel } = useDragHandlers({
    dragState,
    registeredLists,
    reorder,
    onDragStarted: () => { clearDropRuleCache(); resetCollisions(); },
    onCrossedList: markCrossedList,
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: ACTIVATION_DISTANCE_PX } }),
    useSensor(KeyboardSensor, { coordinateGetter: keyboardCoordinates }),
  );
  const getItemName = (itemKey: unknown) => {
    const item = itemsByKey.get(String(itemKey));
    return (item !== undefined && reorder.getLabel(item)) || reorder.labels.unnamed;
  };

  const { listOrders, activeDrag } = dragState;
  const scopeValue = useMemo(
    () => ({ registeredLists, mountedListOwners, itemsByKey, listOrders, activeDrag, reorder }),
    [registeredLists, mountedListOwners, itemsByKey, listOrders, activeDrag, reorder],
  );

  return (
    <ReorderScopeContext.Provider value={scopeValue}>
      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
        accessibility={buildAccessibility(reorder.labels, getItemName)}
      >
        <div className={className}>{children}</div>
        {/* Rendered in <body>, so a transformed ancestor (for example a centred modal) cannot misplace it. */}
        {typeof document !== 'undefined' && createPortal(
          <div className={className}>
            <DragOverlay dropAnimation={DROP_ANIMATION}>
              <LiftedItem activeDrag={activeDrag} registeredLists={registeredLists} itemsByKey={itemsByKey} />
            </DragOverlay>
          </div>,
          document.body,
        )}
      </DndContext>
    </ReorderScopeContext.Provider>
  );
};
