import { useEffect, useRef } from 'react';
import type { ListOrders, RegisteredList } from '../types/scope.types';
import { findIntegrationProblems } from '../utils/integrationChecks.utils';

type UseIntegrationChecksParams = {
  registeredLists: Map<string, RegisteredList>;
  mountedListOwners: Map<string, Set<object>>;
  /** Checks run only between drags, when the registration matches the data. */
  listOrders: ListOrders | null;
};

/** Reports integration mistakes in the console once each, with the cause and the fix. */
export const useIntegrationChecks = ({ registeredLists, mountedListOwners, listOrders }: UseIntegrationChecksParams) => {
  'use no memo'; // React Compiler: keep as written (runs after every commit on purpose).
  const reportedProblemsRef = useRef(new Set<string>());

  // No dependency list: the registration changes on every render of any list.
  useEffect(() => {
    if (listOrders) return;
    findIntegrationProblems(registeredLists, mountedListOwners)
      .filter(problem => !reportedProblemsRef.current.has(problem))
      .forEach(problem => {
        reportedProblemsRef.current.add(problem);
        console.error(`[dnd-reorder] ${problem}`);
      });
  });
};
