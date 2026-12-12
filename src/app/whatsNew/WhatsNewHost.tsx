import { useCallback, useEffect, useState } from 'react';
import { WhatsNewDialog } from './WhatsNewDialog';
import { isDue, KIND_ORDER, loadContent, markSeen, onContentChange, type Announcement } from './store';

/**
 * Mounted once at the app root, so announcements pop on whatever screen the user is on.
 * Each kind ("הודעת מערכת", "מה חדש") shows once per user while "now" is inside its own
 * start–end window. When both are due, the system message comes first and the other follows it.
 */
export function WhatsNewHost() {
  const [current, setCurrent] = useState<Announcement | null>(null);

  const check = useCallback(() => {
    const next = KIND_ORDER.map(loadContent).find(a => isDue(a)) ?? null;
    setCurrent(cur => {
      // Don't swap a dialog the user is reading for another one.
      if (cur) {
        const live = loadContent(cur.kind);
        if (live.revision === cur.revision && isDue(live)) return cur;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    // Let the screen render first, then pop.
    const first = window.setTimeout(check, 600);
    // Picks up a start time that arrives while the app is open.
    const timer = window.setInterval(check, 60_000);
    const off = onContentChange(check);
    return () => { window.clearTimeout(first); window.clearInterval(timer); off(); };
  }, [check]);

  const close = useCallback(() => {
    if (current) markSeen(current);
    setCurrent(null);
    // The next announcement, if any, after a short pause.
    window.setTimeout(check, 400);
  }, [current, check]);

  if (!current) return null;
  return <WhatsNewDialog key={`${current.kind}-${current.revision}`} kind={current.kind} body={current.body} onClose={close} />;
}
