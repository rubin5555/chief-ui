import { useCallback, useEffect, useState } from 'react';
import { WhatsNewDialog } from './WhatsNewDialog';
import { hasSeen, isInWindow, loadContent, markSeen, onContentChange, type WhatsNewContent } from './store';

/**
 * Mounted once at the app root, so the dialog pops on whatever screen the user is on.
 * It shows the current content once per user while "now" is inside its start–end window.
 */
export function WhatsNewHost({ navigate }: { navigate: (path: string) => void }) {
  const [content, setContent] = useState<WhatsNewContent | null>(null);

  const check = useCallback(() => {
    const c = loadContent();
    setContent(c.steps.length > 0 && isInWindow(c) && !hasSeen(c) ? c : null);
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
  }, [content]);

  if (!content) return null;
  return <WhatsNewDialog content={content} onClose={close} onNavigate={navigate} />;
}
