import { useCallback, useEffect, useState } from 'react';
import { WhatsNewDialog } from './WhatsNewDialog';
import { isDue, kindOf, KIND_ORDER, loadContent, markSeen, onContentChange, type WhatsNewContent } from './store';

/**
 * Mounted once at the app root, so announcements pop on whatever screen the user is on.
 * Each kind ("הודעת מערכת", "מה חדש") shows once per user while "now" is inside its own
 * start–end window. When both are due, the system message comes first and the other follows it.
 */
export function WhatsNewHost() {
  const [content, setContent] = useState<WhatsNewContent | null>(null);

  const check = useCallback(() => {
    const next = KIND_ORDER.map(loadContent).find(c => isDue(c)) ?? null;
    // Don't swap a dialog the user is reading for another one.
    setContent(cur => {
      if (cur) {
        const live = loadContent(kindOf(cur));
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
    if (content) markSeen(content);
    setContent(null);
    // The next announcement, if any, after a short pause.
    window.setTimeout(check, 400);
  }, [content, check]);

  if (!content) return null;
  // key: a new dialog (fresh step state) for each announcement.
  return <WhatsNewDialog key={`${content.kind}-${content.revision}`} content={content} onClose={close} />;
}
