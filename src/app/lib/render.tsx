import { memo, useCallback, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';

/** A callback whose identity never changes but always runs the latest version, so memo() children can skip. */
export function useStableCallback<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
  const latest = useRef(fn);
  useLayoutEffect(() => { latest.current = fn; });
  return useCallback((...args: A) => latest.current(...args), []);
}

/**
 * Re-renders its content only when a value in `deps` changes.
 * `deps` must list every state/prop value the content reads, including values its handlers read directly.
 */
export const MemoBlock = memo(
  function MemoBlock({ children }: { deps: readonly unknown[]; children: () => ReactNode }) {
    return <>{children()}</>;
  },
  (prev, next) => prev.deps.length === next.deps.length && prev.deps.every((d, i) => Object.is(d, next.deps[i])),
);

/** A textarea that grows with its text. Measures only when the text changes, not on every render. */
export function AutoTextarea(props: ComponentPropsWithoutRef<'textarea'>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }, [props.value]);
  return <textarea {...props} ref={ref} />;
}
