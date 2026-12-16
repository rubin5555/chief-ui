import { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronLeft, CircleCheck, FilePlus2, FolderPlus, Folder, Library, Search, Send, X } from 'lucide-react';

/* ── Tokens ──────────────────────────────────────────────────── */
const NAVY = '#1B3A6B';
const INK = '#1f2328';
const INK_2 = '#4b5563';
const INK_3 = '#6b7280';
const LINE = '#e3e5e8';
const LOGO = `${import.meta.env.BASE_URL}Chief.svg`;

/* ── Mock data ───────────────────────────────────────────────── */
const IN_WORK = [
  { name: 'מסמך נהלי עבודה',      organization: 'ארגון א׳',   type: 'פקודה', when: 'אתמול, 14:32' },
  { name: 'פקודת בטיחות מרחב א׳', organization: 'הסביבה שלי', type: 'הוראה', when: 'לפני 3 ימים' },
  { name: 'חוזה העסקה',           organization: 'ארגון א׳',   type: 'מסמך',  when: 'לפני שבוע' },
];

/** Documents in an approval round: `mine` = sent by the user; otherwise it is waiting on the user's approval */
const IN_APPROVAL = [
  { name: 'נוהל חירום ובטיחות - עדכון', organization: 'הסביבה שלי', when: 'ממתין 2 ימים',  who: 'ממתין לאישור שלך',      mine: false },
  { name: 'פקודת אימונים רבעון 1',     organization: 'ארגון א׳',   when: 'ממתין 5 שעות', who: 'שלחת · אצל מפקד הבסיס', mine: true },
];

const DISTRIBUTED = [
  { name: 'פקודת מבצע קיץ 2026',    organization: 'הסביבה שלי', when: 'אתמול',       from: 'לוח הפצה',        to: 'לוח תפוצה' },
  { name: 'נוהל אבטחת מידע מעודכן', organization: 'ארגון א׳',   when: 'לפני 3 ימים', from: 'קצין ביטחון ראשי', to: 'כלל הדרגים' },
  { name: 'דוח רבעוני Q2 2026',     organization: 'ארגון ב׳',   when: 'לפני שבוע',   from: 'מחלקת מבצעים',    to: 'מפקד הארגון' },
];

/** What a view-only user opened recently (they have no documents "in work") */
const RECENTLY_VIEWED = [
  { name: 'נוהל אבטחת מידע מעודכן', organization: 'ארגון א׳',   type: 'נוהל',  when: 'היום, 09:12' },
  { name: 'פקודת מבצע קיץ 2026',    organization: 'הסביבה שלי', type: 'פקודה', when: 'אתמול' },
  { name: 'הוראת קבע שנתית 2026',   organization: 'ארגון ג׳',   type: 'הוראה', when: 'לפני 4 ימים' },
];

/**
 * What the user may do, which decides what the home screen shows:
 *  - viewer:   reads documents only — no creating, nothing in work or in approval
 *  - editor:   creates and edits; sees the approval rounds of documents they sent
 *  - approver: editor + documents waiting on their approval
 */
export type HomeRole = 'viewer' | 'editor' | 'approver';

const DEPARTMENTS = ['מחלקת משאבי אנוש', 'מחלקת כספים', 'מחלקת טכנולוגיה', 'מחלקת תפעול', 'הסביבה שלי'];

const STATUS = {
  work:     { label: 'בעבודה',         color: '#d19a2a' },
  viewed:   { label: 'נצפו לאחרונה',   color: '#8b95a3' },
  approval: { label: 'ממתינים לאישור', color: '#5b7fbf' },
  dist:     { label: 'הופצו',          color: '#2f7d6d' },
};

type OpenDoc = (doc: { name: string; organization: string }) => void;

function todayLabel() {
  return new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
}
function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'לילה טוב' : h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : h < 21 ? 'ערב טוב' : 'לילה טוב';
}

/* ── New folder ──────────────────────────────────────────────── */
function DepartmentSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const trigRef = useRef<HTMLButtonElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (trigRef.current?.contains(e.target as Node) || dropRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);

  const toggle = () => {
    if (trigRef.current) {
      const r = trigRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 4, left: r.left, width: r.width });
    }
    setOpen(v => !v);
  };

  return (
    <>
      <button ref={trigRef} type="button" onClick={toggle}
        className="w-full flex items-center justify-between px-3 py-2.5 bg-white hover:border-gray-400 focus:outline-none transition-colors"
        style={{ border: `1px solid ${LINE}`, borderRadius: 6, fontFamily: 'inherit' }}>
        <ChevronDown className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
        <span className={`text-sm flex-1 text-right ${!value ? 'text-gray-400' : 'text-gray-800'}`}>{value || 'בחר מחלקה...'}</span>
      </button>
      {open && pos && (
        <div ref={dropRef} className="fixed bg-white shadow-lg py-1 overflow-y-auto"
          style={{ top: pos.top, left: pos.left, width: pos.width, maxHeight: 240, zIndex: 99999, border: `1px solid ${LINE}`, borderRadius: 8 }} dir="rtl">
          {DEPARTMENTS.map(opt => (
            <button key={opt} type="button" onClick={() => { onChange(opt); setOpen(false); }}
              className={`w-full text-right px-3 py-2 text-sm hover:bg-gray-50 ${value === opt ? 'text-[#1B3A6B] font-medium bg-[#EEF4FF]' : 'text-gray-700'}`}
              style={{ fontFamily: 'inherit' }}>
              {opt}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

function NewFolderModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [dept, setDept] = useState('');
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }} onClick={onClose}>
      <div className="bg-white shadow-xl" style={{ width: 400, borderRadius: 10 }} onClick={e => e.stopPropagation()} dir="rtl">
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${LINE}` }}>
          <div className="flex items-center gap-2">
            <Folder className="w-4 h-4" style={{ color: NAVY }} />
            <p style={{ fontSize: 15, fontWeight: 600, color: INK }}>תיקייה חדשה</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-md text-gray-500"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-5 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span style={{ fontSize: 13, fontWeight: 500, color: INK_2 }}>שם התיקייה</span>
            <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="לדוגמה: נהלי בטיחות"
              className="w-full px-3 py-2.5 text-right text-sm focus:outline-none focus:border-[#1B3A6B]"
              style={{ border: `1px solid ${LINE}`, borderRadius: 6, fontFamily: 'inherit', color: INK }} dir="rtl" />
          </label>
          <div className="flex flex-col gap-1.5">
            <span style={{ fontSize: 13, fontWeight: 500, color: INK_2 }}>חיבור למחלקה</span>
            <DepartmentSelect value={dept} onChange={setDept} />
          </div>
          <div className="flex gap-2 mt-1">
            <button onClick={onClose} disabled={!name.trim()}
              className="hover:brightness-110 disabled:opacity-40"
              style={{ background: NAVY, color: 'white', borderRadius: 6, padding: '8px 16px', fontSize: 14, fontWeight: 500, fontFamily: 'inherit' }}>
              יצירה
            </button>
            <button onClick={onClose} className="hover:bg-gray-50"
              style={{ color: INK, border: `1px solid ${LINE}`, borderRadius: 6, padding: '7px 16px', fontSize: 14, fontFamily: 'inherit' }}>
              ביטול
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Pieces ──────────────────────────────────────────────────── */
function StatusLabel({ s, count }: { s: keyof typeof STATUS; count: number }) {
  return (
    <div className="flex items-center gap-2" style={{ marginBottom: 10 }}>
      <span style={{ width: 8, height: 8, borderRadius: 4, background: STATUS[s].color }} />
      <h2 style={{ fontSize: 13, fontWeight: 600, color: INK }}>{STATUS[s].label}</h2>
      <span style={{ fontSize: 12, color: INK_3 }}>{count}</span>
    </div>
  );
}

function NewDocCard({ onNewDoc, onNewFolder }: { onNewDoc?: () => void; onNewFolder: () => void }) {
  return (
    <div className="relative overflow-hidden flex flex-col" style={{ background: NAVY, borderRadius: 10, minHeight: 150, padding: '16px 18px' }}>
      <img src={LOGO} alt="" aria-hidden
        style={{ position: 'absolute', left: -40, bottom: -36, width: 150, opacity: 0.1, filter: 'brightness(0) invert(1)', pointerEvents: 'none' }} />
      <button onClick={onNewDoc} className="relative text-right group" style={{ fontFamily: 'inherit' }}>
        <FilePlus2 className="w-6 h-6 text-white" strokeWidth={1.6} />
        <span className="block group-hover:underline" style={{ fontSize: 16, fontWeight: 600, color: 'white', marginTop: 12 }}>מסמך חדש</span>
        <span className="block" style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>פקודה, נוהל, הוראה או דוח</span>
      </button>
      <button onClick={onNewFolder} className="relative flex items-center gap-1.5 hover:underline"
        style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.18)', fontSize: 13, color: 'white', fontFamily: 'inherit' }}>
        <FolderPlus className="w-4 h-4" />או תיקייה חדשה
      </button>
    </div>
  );
}

/** The viewer's counterpart of the new-document card: a way into the full catalog */
function BrowseAllCard({ onBrowseAll }: { onBrowseAll?: () => void }) {
  return (
    <button onClick={onBrowseAll} className="relative overflow-hidden flex flex-col text-right group"
      style={{ background: NAVY, borderRadius: 10, minHeight: 150, padding: '16px 18px', fontFamily: 'inherit' }}>
      <img src={LOGO} alt="" aria-hidden
        style={{ position: 'absolute', left: -40, bottom: -36, width: 150, opacity: 0.1, filter: 'brightness(0) invert(1)', pointerEvents: 'none' }} />
      <Library className="relative w-6 h-6 text-white" strokeWidth={1.6} />
      <span className="relative block group-hover:underline" style={{ fontSize: 16, fontWeight: 600, color: 'white', marginTop: 12 }}>כל המסמכים</span>
      <span className="relative block" style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>כל מה שיש לך גישה אליו, לפי סביבה ומחלקה</span>
      <span className="relative flex items-center gap-1" style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.18)', fontSize: 13, color: 'white' }}>
        מעבר לקטלוג<ChevronLeft className="w-4 h-4" />
      </span>
    </button>
  );
}

function WorkCard({ d, onOpen, verb = 'נערך' }: { d: typeof IN_WORK[0]; onOpen?: OpenDoc; verb?: string }) {
  return (
    <button onClick={() => onOpen?.(d)}
      className="flex flex-col text-right bg-white hover:border-[#9fb0c9] hover:-translate-y-0.5 transition-all"
      style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '16px 18px', minHeight: 150, fontFamily: 'inherit' }}>
      <span className="self-start" style={{ fontSize: 11, fontWeight: 600, color: NAVY, background: '#e8eef7', borderRadius: 4, padding: '2px 8px' }}>{d.type}</span>
      <span style={{ fontSize: 16, fontWeight: 600, color: INK, marginTop: 12, lineHeight: 1.35 }}>{d.name}</span>
      <span style={{ fontSize: 13, color: INK_3, marginTop: 4 }}>{d.organization}</span>
      <span className="flex items-center justify-between w-full" style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid #eef0f2', fontSize: 12, color: INK_3 }}>
        <span>{verb} {d.when}</span>
        <ChevronLeft className="w-4 h-4" style={{ color: '#b8bec7' }} />
      </span>
    </button>
  );
}

function RowCard({ top, name, sub, faded, onClick }: { top: React.ReactNode; name: string; sub: string; faded?: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex flex-col text-right hover:bg-white hover:border-[#9fb0c9] transition-colors"
      style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '14px 16px', fontFamily: 'inherit', background: faded ? 'rgba(255,255,255,0.55)' : 'white' }}>
      <span className="flex items-center gap-1.5" style={{ fontSize: 12, color: INK_3 }}>{top}</span>
      <span className="truncate w-full" style={{ fontSize: 14, fontWeight: 600, color: INK, marginTop: 8 }}>{name}</span>
      <span className="truncate w-full" style={{ fontSize: 12, color: INK_3, marginTop: 2 }}>{sub}</span>
    </button>
  );
}

function EmptyState({ title, sub, centered }: { title: string; sub: string; centered?: boolean }) {
  return (
    <div className={`flex-1 flex gap-3 ${centered ? 'items-center justify-center' : 'items-start'}`} style={{ border: `1px dashed #cfd4db`, borderRadius: 10, padding: '16px 16px' }}>
      <CircleCheck className="w-5 h-5 flex-shrink-0" style={{ color: '#9aa3ae', marginTop: 1 }} />
      <div>
        <p style={{ fontSize: 14, fontWeight: 500, color: INK_2 }}>{title}</p>
        <p style={{ fontSize: 12, color: INK_3, marginTop: 2 }}>{sub}</p>
      </div>
    </div>
  );
}

/** Hands the query to the "all documents" catalog, which does the actual search */
function HomeSearch({ onSearch }: { onSearch?: (q: string) => void }) {
  const [q, setQ] = useState('');
  return (
    <form role="search" onSubmit={e => { e.preventDefault(); if (q.trim()) onSearch?.(q.trim()); }}
      className="relative" style={{ width: 300 }}>
      <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: INK_3 }} />
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="חיפוש בכל המסמכים"
        aria-label="חיפוש בכל המסמכים"
        className="w-full bg-white text-right text-sm focus:outline-none focus:border-[#1B3A6B] transition-colors"
        style={{ border: `1px solid ${LINE}`, borderRadius: 6, padding: '9px 36px 9px 12px', fontFamily: 'inherit', color: INK }} dir="rtl" />
    </form>
  );
}

/* ── Home screen ─────────────────────────────────────────────── */
export function HomeScreen({
  role = 'approver', onOpenDoc, onNewDoc, onSearch, onBrowseAll,
  inWork = IN_WORK, approvals = IN_APPROVAL, distributed = DISTRIBUTED, recentlyViewed = RECENTLY_VIEWED,
}: {
  role?: HomeRole;
  onOpenDoc?: OpenDoc;
  onNewDoc?: () => void;
  onSearch?: (q: string) => void;
  onBrowseAll?: () => void;
  inWork?: typeof IN_WORK;
  approvals?: typeof IN_APPROVAL;
  distributed?: typeof DISTRIBUTED;
  recentlyViewed?: typeof RECENTLY_VIEWED;
}) {
  const [showNewFolder, setShowNewFolder] = useState(false);
  const canEdit = role !== 'viewer';
  // An editor who can't approve still follows the rounds of documents they sent
  const myApprovals = role === 'approver' ? approvals : approvals.filter(d => d.mine);
  const showApprovals = canEdit;
  const topRow = canEdit ? inWork : recentlyViewed;

  return (
    <main className="flex-1 overflow-y-auto flex flex-col justify-center" style={{ padding: '8px 40px 56px' }} dir="rtl">
      <div style={{ width: '100%', maxWidth: 900, margin: '0 auto' }}>
        <div className="flex items-end justify-between gap-6" style={{ marginBottom: 20 }}>
          <div>
            <p style={{ fontSize: 14, color: INK_3 }}>{todayLabel()}</p>
            <h1 style={{ fontSize: 28, fontWeight: 600, color: INK, marginTop: 2 }}>{greeting()}</h1>
          </div>
          <HomeSearch onSearch={onSearch} />
        </div>

        <StatusLabel s={canEdit ? 'work' : 'viewed'} count={topRow.length} />
        <div className="grid grid-cols-4 gap-4">
          {canEdit
            ? <NewDocCard onNewDoc={onNewDoc} onNewFolder={() => setShowNewFolder(true)} />
            : <BrowseAllCard onBrowseAll={onBrowseAll} />}
          {topRow.length === 0
            ? <div className="col-span-3 flex">
                <EmptyState centered
                  title={canEdit ? 'אין מסמכים בעבודה' : 'עוד לא פתחת מסמכים'}
                  sub={canEdit ? 'מסמך שתיצור או שתערוך יופיע כאן, כדי שתוכל לחזור אליו' : 'מסמכים שתפתח יופיעו כאן, כדי שיהיה קל לחזור אליהם'} />
              </div>
            : topRow.slice(0, 3).map(d => <WorkCard key={d.name} d={d} onOpen={onOpenDoc} verb={canEdit ? 'נערך' : 'נצפה'} />)}
        </div>

        <div className={showApprovals ? 'grid grid-cols-2 gap-6' : ''} style={{ marginTop: 28 }}>
          {showApprovals && (
            <section>
              <StatusLabel s="approval" count={myApprovals.length} />
              <div className="flex flex-col gap-3">
                {myApprovals.length === 0
                  ? <EmptyState title="אין מסמכים שממתינים לאישור"
                      sub={role === 'approver' ? 'מסמכים ששלחת לאישור, או שממתינים לאישור שלך, יופיעו כאן' : 'כשתשלח מסמך לסבב אישורים, תוכל לעקוב אחריו כאן'} />
                  : myApprovals.map(d => <RowCard key={d.name} top={d.when} name={d.name} sub={d.who} onClick={() => onOpenDoc?.(d)} />)}
              </div>
            </section>
          )}
          <section>
            <StatusLabel s="dist" count={Math.min(distributed.length, showApprovals ? 2 : 3)} />
            <div className={showApprovals ? 'flex flex-col gap-3' : 'grid grid-cols-3 gap-4'}>
              {distributed.length === 0
                ? <div className={showApprovals ? '' : 'col-span-3'}><EmptyState title="אין מסמכים שהופצו לאחרונה" sub="מסמכים שיופצו אליך יופיעו כאן" /></div>
                : distributed.slice(0, showApprovals ? 2 : 3).map(d => (
                    <RowCard key={d.name} faded top={<><Send className="w-3.5 h-3.5" />הופץ {d.when}</>}
                      name={d.name} sub={`${d.from} ← ${d.to}`} onClick={() => onOpenDoc?.(d)} />
                  ))}
            </div>
          </section>
        </div>
      </div>
      {canEdit && showNewFolder && <NewFolderModal onClose={() => setShowNewFolder(false)} />}
    </main>
  );
}
