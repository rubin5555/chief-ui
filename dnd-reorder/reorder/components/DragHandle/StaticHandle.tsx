import { HandleDots } from './HandleDots';

type StaticHandleProps = {
  /** held: on the lifted copy. idle: on items nested inside the lifted copy. locked: canDrag returned false (no dots). */
  variant: 'held' | 'idle' | 'locked';
};

/** A handle that does nothing, so layouts stay identical where dragging is not possible. */
export const StaticHandle = ({ variant }: StaticHandleProps) => {
  'use no memo'; // React Compiler: keep as written (refs are read and written during render).
  if (variant === 'locked') return <span className="rdnd-handle rdnd-locked" aria-hidden="true" />;
  return (
    <span className={variant === 'held' ? 'rdnd-handle rdnd-held' : 'rdnd-handle'} aria-hidden="true">
      <HandleDots />
    </span>
  );
};
