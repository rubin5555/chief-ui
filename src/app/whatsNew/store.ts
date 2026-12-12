// "What's new" content and per-user seen state.
// Prototype only: everything lives in localStorage (no backend). In the real system
// the content is stored on the server, and "seen" is recorded per user on the server
// so it holds across tabs and computers.

import importFieldsImg from '../../assets/whats-new/import-fields.jpg';
import docTypesImg from '../../assets/whats-new/doc-types.jpg';
import archiveAlertImg from '../../assets/whats-new/archive-alert.jpg';

export interface WhatsNewMedia {
  kind: 'image' | 'video';
  /** data: URL of the uploaded file, or a bundled asset URL */
  url: string;
  name: string;
}

export interface WhatsNewStep {
  id: string;
  title: string;
  /** Rich text (HTML): bold, italic, underline and lists only. */
  desc: string;
  media?: WhatsNewMedia;
}

/**
 * The same mechanism carries two kinds of announcement, each published and scheduled on its own
 * (both can run at the same time):
 *  - whatsNew: product updates, usually with an image per step.
 *  - system:   system messages (maintenance, outages, notices), usually plain free text.
 */
export type AnnouncementKind = 'whatsNew' | 'system';

export interface WhatsNewContent {
  /** Set by loadContent. Optional so a dialog preview can pass just the steps. */
  kind?: AnnouncementKind;
  /** No steps = nothing published for this kind. */
  steps: WhatsNewStep[];
  /** ISO local date-time, "YYYY-MM-DDTHH:mm" */
  start: string;
  end: string;
  /** Changes on every save. A user who saw an older revision sees the new one. */
  revision: string;
}

export const MAX_STEPS = 5;

export interface KindConfig {
  label: string;
  /** Heading of the dialog users see. */
  heading: string;
  /** Plain-text characters per step, formatting not counted. */
  maxDesc: number;
  /** A step with no image: show the default art (true) or text only (false). */
  placeholderArt: boolean;
}

/** Order of the tabs, and the order in which announcements pop when both are due. */
export const KIND_ORDER: AnnouncementKind[] = ['system', 'whatsNew'];

export const KINDS: Record<AnnouncementKind, KindConfig> = {
  whatsNew: { label: 'מה חדש', heading: 'מה חדש ב-Chief', maxDesc: 300, placeholderArt: true },
  system: { label: 'הודעת מערכת', heading: 'הודעת מערכת', maxDesc: 1000, placeholderArt: false },
};

export function kindOf(content: Pick<WhatsNewContent, 'kind'>): AnnouncementKind {
  return content.kind === 'system' ? 'system' : 'whatsNew';
}

const CONTENT_KEY: Record<AnnouncementKind, string> = { whatsNew: 'chief-whats-new', system: 'chief-system-message' };
const SEEN_KEY: Record<AnnouncementKind, string> = { whatsNew: 'chief-whats-new-seen', system: 'chief-system-message-seen' };
const CHANGE_EVENT = 'chief-whats-new-change';

function isoLocal(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function newStepId(): string {
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function emptyContent(kind: AnnouncementKind): WhatsNewContent {
  const now = new Date();
  return { kind, steps: [], start: isoLocal(now), end: isoLocal(new Date(now.getTime() + 3 * 24 * 3600 * 1000)), revision: 'empty' };
}

/** Demo: "what's new" starts with three example steps; there is no system message. */
function defaultContent(kind: AnnouncementKind): WhatsNewContent {
  if (kind === 'system') return emptyContent(kind);
  const now = new Date();
  const start = new Date(now.getTime() - 24 * 3600 * 1000);
  const end = new Date(now.getTime() + 14 * 24 * 3600 * 1000);
  return {
    start: isoLocal(start),
    end: isoLocal(end),
    kind: 'whatsNew',
    revision: 'demo-3',
    steps: [
      {
        id: 'demo-1',
        title: 'הפק פקודה: ייבוא שדות ממערכות מקור',
        desc: 'בדיאלוג התבניות אפשר עכשיו <b>לייבא שדות ישירות ממערכות המקור</b>.<ul><li>בוחרים מערכת מקור ואת השדה הרלוונטי</li><li>השדה נכנס לתבנית ומתמלא בכל הפקת פקודה</li></ul>',
        media: { kind: 'image', url: importFieldsImg, name: 'import-fields.jpg' },
      },
      {
        id: 'demo-2',
        title: 'סוגי מסמכים חדשים',
        desc: 'ביצירת מסמך חדש נוספו <b>סוגי מסמכים</b> לבחירה, כך שקל יותר לבחור את הסוג שמתאים למסמך.',
        media: { kind: 'image', url: docTypesImg, name: 'doc-types.jpg' },
      },
      {
        id: 'demo-3',
        title: 'התראה על מסמך שנכנס לארכיון',
        desc: 'כשמסמך עובר לארכיון, <b>תופיע על כך התראה בפעמון</b>, כך שתדעו על השינוי בלי לחפש.',
        media: { kind: 'image', url: archiveAlertImg, name: 'archive-alert.jpg' },
      },
    ],
  };
}

export function loadContent(kind: AnnouncementKind): WhatsNewContent {
  try {
    const raw = localStorage.getItem(CONTENT_KEY[kind]);
    if (raw) {
      const parsed = JSON.parse(raw) as WhatsNewContent;
      if (Array.isArray(parsed.steps)) return { ...parsed, kind };
    }
  } catch { /* fall through to the demo content */ }
  return defaultContent(kind);
}

/**
 * Saves the content of one kind as a new revision; empty steps unpublish it.
 * Throws if the browser storage is full (large media).
 */
export function saveContent(kind: AnnouncementKind, content: Omit<WhatsNewContent, 'revision' | 'kind'>): WhatsNewContent {
  const next: WhatsNewContent = { ...content, kind, revision: `r-${Date.now()}` };
  localStorage.setItem(CONTENT_KEY[kind], JSON.stringify(next));
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return next;
}

export function hasSeen(content: WhatsNewContent): boolean {
  try { return localStorage.getItem(SEEN_KEY[kindOf(content)]) === content.revision; } catch { return false; }
}

export function markSeen(content: WhatsNewContent): void {
  try { localStorage.setItem(SEEN_KEY[kindOf(content)], content.revision); } catch { /* ignore */ }
}

/** Whether this user should see the content now. */
export function isDue(content: WhatsNewContent, now = new Date()): boolean {
  return content.steps.length > 0 && isInWindow(content, now) && !hasSeen(content);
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
