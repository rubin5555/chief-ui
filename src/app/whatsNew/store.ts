// Announcements ("מה חדש" and "הודעת מערכת"): content and per-user seen state.
// Prototype only: everything lives in localStorage (no backend). In the real system
// the content is stored on the server, and "seen" is recorded per user on the server
// so it holds across tabs and computers.

/**
 * Two kinds of announcement, each published and scheduled on its own (both can run at the same time).
 * The content of each is one free-text body written in the rich text editor, as in the system today.
 */
export type AnnouncementKind = 'whatsNew' | 'system';

export interface Announcement {
  kind: AnnouncementKind;
  /** Rich text (HTML). Empty = nothing published for this kind. */
  body: string;
  /** ISO local date-time, "YYYY-MM-DDTHH:mm" */
  start: string;
  end: string;
  /** Changes on every save. A user who saw an older revision sees the new one. */
  revision: string;
}

/** Order of the tabs, and the order in which announcements pop when both are due. */
export const KIND_ORDER: AnnouncementKind[] = ['system', 'whatsNew'];

export const KINDS: Record<AnnouncementKind, { label: string; /** Heading of the dialog users see. */ heading: string }> = {
  whatsNew: { label: 'מה חדש', heading: 'מה חדש ב-Chief' },
  system: { label: 'הודעת מערכת', heading: 'הודעת מערכת' },
};

const CONTENT_KEY: Record<AnnouncementKind, string> = { whatsNew: 'chief-whats-new', system: 'chief-system-message' };
const SEEN_KEY: Record<AnnouncementKind, string> = { whatsNew: 'chief-whats-new-seen', system: 'chief-system-message-seen' };
const CHANGE_EVENT = 'chief-whats-new-change';
const DAY = 24 * 3600 * 1000;

function isoLocal(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Demo: "what's new" starts with an example; there is no system message. */
function defaultContent(kind: AnnouncementKind): Announcement {
  const now = new Date();
  if (kind === 'system') {
    return { kind, body: '', start: isoLocal(now), end: isoLocal(new Date(now.getTime() + 3 * DAY)), revision: 'empty' };
  }
  return {
    kind,
    start: isoLocal(new Date(now.getTime() - DAY)),
    end: isoLocal(new Date(now.getTime() + 14 * DAY)),
    revision: 'demo-4',
    body:
      '<p>כמה חידושים שנכנסו למערכת:</p>' +
      '<ul>' +
      '<li><b>הפק פקודה:</b> בדיאלוג התבניות אפשר עכשיו לייבא שדות ישירות ממערכות המקור. בוחרים מערכת ושדה, והשדה מתמלא בכל הפקת פקודה.</li>' +
      '<li><b>סוגי מסמכים חדשים:</b> ביצירת מסמך חדש נוספו סוגי מסמכים לבחירה.</li>' +
      '<li><b>התראה על מסמך שנכנס לארכיון:</b> כשמסמך עובר לארכיון תופיע על כך התראה בפעמון.</li>' +
      '</ul>',
  };
}

export function loadContent(kind: AnnouncementKind): Announcement {
  try {
    const raw = localStorage.getItem(CONTENT_KEY[kind]);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Announcement>;
      if (typeof p.body === 'string' && p.start && p.end && p.revision) {
        return { kind, body: p.body, start: p.start, end: p.end, revision: p.revision };
      }
    }
  } catch { /* fall through to the demo content */ }
  return defaultContent(kind);
}

/** Saves one kind as a new revision; an empty body unpublishes it. Throws if the browser storage is full. */
export function saveContent(kind: AnnouncementKind, content: Pick<Announcement, 'body' | 'start' | 'end'>): Announcement {
  const next: Announcement = { ...content, kind, revision: `r-${Date.now()}` };
  localStorage.setItem(CONTENT_KEY[kind], JSON.stringify(next));
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return next;
}

export function hasSeen(a: Announcement): boolean {
  try { return localStorage.getItem(SEEN_KEY[a.kind]) === a.revision; } catch { return false; }
}

export function markSeen(a: Announcement): void {
  try { localStorage.setItem(SEEN_KEY[a.kind], a.revision); } catch { /* ignore */ }
}

export function isInWindow(a: Pick<Announcement, 'start' | 'end'>, now = new Date()): boolean {
  const s = new Date(a.start);
  const e = new Date(a.end);
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return false;
  return now >= s && now <= e;
}

/** Whether this user should see the announcement now. */
export function isDue(a: Announcement, now = new Date()): boolean {
  return a.body.trim() !== '' && isInWindow(a, now) && !hasSeen(a);
}

export function onContentChange(cb: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}
