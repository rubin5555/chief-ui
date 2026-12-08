import { createContext, useContext } from 'react';
import type { ReorderScopeValue } from '../types/scope.types';

export const ReorderScopeContext = createContext<ReorderScopeValue | null>(null);

/** True inside the lifted copy: nested lists render as plain content, with no drag wiring. */
export const PreviewContext = createContext(false);

export const useReorderScope = (componentName: string): ReorderScopeValue => {
  const scopeValue = useContext(ReorderScopeContext);
  if (!scopeValue) throw new Error(`${componentName} must be inside <ReorderScope>`);
  return scopeValue;
};
