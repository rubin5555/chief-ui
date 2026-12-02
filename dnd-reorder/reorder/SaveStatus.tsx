import type { SaveStatus as Status } from './apollo';

const LOOK: Record<Status['kind'], { color: string; background: string }> = {
  idle: { color: '#6B7280', background: '#F3F4F6' },
  saving: { color: 'var(--rdnd-accent, #1B3A6B)', background: '#EEF4FF' },
  saved: { color: '#15803D', background: '#ECFDF3' },
  failed: { color: '#B42318', background: '#FEF3F2' },
};

/** The save indicator. Place it once near the list's header. */
export function SaveStatus({ status }: { status: Status }) {
  const text =
    status.kind === 'idle' ? 'כל השינויים נשמרו'
    : status.kind === 'saving' ? `שומר…${status.pending > 1 ? ` (${status.pending} בתור)` : ''}`
    : status.kind === 'saved' ? '✓ הסדר נשמר'
    : status.message;
  return (
    <span role={status.kind === 'failed' ? 'alert' : 'status'}
      style={{ ...LOOK[status.kind], display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, padding: '6px 12px', borderRadius: 999 }}>
      {text}
    </span>
  );
}
