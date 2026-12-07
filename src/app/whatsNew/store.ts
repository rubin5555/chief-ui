// "What's new" content and per-user seen state.
// Prototype only: everything lives in localStorage (no backend). In the real system
// the content is stored on the server, and "seen" is recorded per user on the server
// so it holds across tabs and computers.

export interface WhatsNewMedia {
  kind: 'image' | 'video';
  /** data: URL of the uploaded file */
  url: string;
  name: string;
}

export interface WhatsNewStep {
  id: string;
  title: string;
  desc: string;
  media?: WhatsNewMedia;
  /** Route the "הראו לי" button opens. Empty = no button. */
  link?: string;
}

export interface WhatsNewContent {
  steps: WhatsNewStep[];
  /** ISO local date-time, "YYYY-MM-DDTHH:mm" */
  start: string;
  end: string;
  /** Changes on every save. A user who saw an older revision sees the new one. */
  revision: string;
}

export const MAX_STEPS = 5;
export const MAX_DESC = 140;

export const LINK_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'ללא כפתור' },
  { value: '/', label: 'מסך ראשי' },
  { value: '/catalog', label: 'קטלוג' },
  { value: '/edit', label: 'מסך עריכה' },
  { value: '/personal', label: 'אזור אישי' },
];

const CONTENT_KEY = 'chief-whats-new';
const SEEN_KEY = 'chief-whats-new-seen';
const CHANGE_EVENT = 'chief-whats-new-change';

function isoLocal(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function newStepId(): string {
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function defaultContent(): WhatsNewContent {
  const now = new Date();
  const start = new Date(now.getTime() - 24 * 3600 * 1000);
  const end = new Date(now.getTime() + 14 * 24 * 3600 * 1000);
  return {
    start: isoLocal(start),
    end: isoLocal(end),
    revision: 'demo-1',
    steps: [
      { id: 'demo-1', title: 'הפצה חוזרת בלי כפילויות', desc: 'בהפצה של פקודה שכבר הופצה, מחליפים את הגרסה הקיימת אצל הנמענים — במקום שיקבלו עותק נוסף.', link: '/edit' },
      { id: 'demo-2', title: 'הרשאות לכל סעיף בתבנית', desc: 'קובעים מי מאשר ומי עורך כל סעיף, ישירות מתוך עורך התבניות — בלי לפתוח בקשה נפרדת.', link: '/personal' },
      { id: 'demo-3', title: 'גרירה ממערכות מקור', desc: 'שדות במסמך מתמלאים בגרירה ממערכות המקור ונשארים מקושרים. אפשר לבטל ולמלא ידנית בכל רגע.', link: '/edit' },
    ],
  };
}

export function loadContent(): WhatsNewContent {
  try {
    const raw = localStorage.getItem(CONTENT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WhatsNewContent;
      if (Array.isArray(parsed.steps)) return parsed;
    }
  } catch { /* fall through to the demo content */ }
  return defaultContent();
}

/** Saves the content as a new revision. Throws if the browser storage is full (large media). */
export function saveContent(content: Omit<WhatsNewContent, 'revision'>): WhatsNewContent {
  const next: WhatsNewContent = { ...content, revision: `r-${Date.now()}` };
  localStorage.setItem(CONTENT_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return next;
}

export function hasSeen(content: WhatsNewContent): boolean {
  try { return localStorage.getItem(SEEN_KEY) === content.revision; } catch { return false; }
}

export function markSeen(content: WhatsNewContent): void {
  try { localStorage.setItem(SEEN_KEY, content.revision); } catch { /* ignore */ }
}

export function isInWindow(content: WhatsNewContent, now = new Date()): boolean {
  const s = new Date(content.start);
  const e = new Date(content.end);
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return false;
  return now >= s && now <= e;
}

export function onContentChange(cb: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} · ${p(d.getHours())}:${p(d.getMinutes())}`;
}
