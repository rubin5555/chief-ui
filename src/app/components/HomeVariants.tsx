import { useState } from 'react';
import { ChevronLeft, FilePlus2, FolderPlus, Folder, X, FileText, Send } from 'lucide-react';
import { RECENT_DOCS, DISTRIBUTED_DOCS, FolderSelect } from './MainContent';

/* ── Shared tokens ───────────────────────────────────────────── */
const NAVY = '#1B3A6B';
const INK = '#1f2328';
const INK_2 = '#4b5563';
const INK_3 = '#6b7280';
const LINE = '#e3e5e8';

// A couple more drafts so the lists don't look staged with exactly three rows
const MY_DOCS = [
  ...RECENT_DOCS,
  { name: 'נוהל גיוס עובדים', organization: 'הסביבה שלי', type: 'נוהל', when: 'לפני שבועיים' },
  { name: 'תוכנית עבודה שנתית', organization: 'ארגון א׳', type: 'מסמך', when: 'לפני 3 שבועות' },
];

export interface HomeProps {
  onOpenDoc?: (doc: { name: string; organization: string }) => void;
  onNewDoc?: () => void;
}

/* ── Buttons ─────────────────────────────────────────────────── */
function PrimaryButton({ onClick, children }: { onClick?: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-2 transition-colors hover:brightness-110"
      style={{ background: NAVY, color: 'white', borderRadius: 6, padding: '8px 14px', fontSize: 14, fontWeight: 500, fontFamily: 'inherit' }}>
      {children}
    </button>
  );
}
function SecondaryButton({ onClick, children }: { onClick?: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-2 transition-colors hover:bg-gray-50"
      style={{ background: 'white', color: INK, border: `1px solid ${LINE}`, borderRadius: 6, padding: '7px 14px', fontSize: 14, fontWeight: 500, fontFamily: 'inherit' }}>
      {children}
    </button>
  );
}

/* ── New-folder modal (same fields as the original one) ─────── */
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
            <FolderSelect value={dept} onChange={setDept} />
          </div>
          <div className="flex gap-2 justify-start mt-1">
            <PrimaryButton onClick={onClose}>יצירה</PrimaryButton>
            <SecondaryButton onClick={onClose}>ביטול</SecondaryButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function useFolderModal() {
  const [open, setOpen] = useState(false);
  return { openFolder: () => setOpen(true), folderModal: open ? <NewFolderModal onClose={() => setOpen(false)} /> : null };
}

function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between" style={{ marginBottom: 10 }}>
      <h2 style={{ fontSize: 15, fontWeight: 600, color: INK }}>{children}</h2>
      {aside}
    </div>
  );
}

const th: React.CSSProperties = { fontSize: 12, fontWeight: 500, color: INK_3, textAlign: 'right', padding: '9px 16px', borderBottom: `1px solid ${LINE}`, background: '#fafafa' };
const td: React.CSSProperties = { fontSize: 13, color: INK_2, padding: '11px 16px', borderBottom: `1px solid #eef0f2`, whiteSpace: 'nowrap' };

/* ═══ Option A — "Workspace": page header + two plain tables ═════ */
export function HomeTables({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <main className="flex-1 overflow-y-auto" style={{ padding: '8px 40px 40px' }} dir="rtl">
      <div style={{ maxWidth: 1040 }}>
        <div className="flex items-center justify-between" style={{ paddingBottom: 20, marginBottom: 24, borderBottom: `1px solid ${LINE}` }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 600, color: INK }}>דף הבית</h1>
            <p style={{ fontSize: 13, color: INK_3, marginTop: 2 }}>{MY_DOCS.length} מסמכים בעבודה · {DISTRIBUTED_DOCS.length} הופצו בחודש האחרון</p>
          </div>
          <div className="flex gap-2">
            <PrimaryButton onClick={onNewDoc}><FilePlus2 className="w-4 h-4" />מסמך חדש</PrimaryButton>
            <SecondaryButton onClick={openFolder}><FolderPlus className="w-4 h-4" />תיקייה חדשה</SecondaryButton>
          </div>
        </div>

        <section style={{ marginBottom: 32 }}>
          <SectionTitle>עבדתי עליהם לאחרונה</SectionTitle>
          <div className="bg-white overflow-hidden" style={{ border: `1px solid ${LINE}`, borderRadius: 8 }}>
            <table className="w-full" style={{ borderCollapse: 'collapse' }}>
              <thead><tr><th style={th}>שם המסמך</th><th style={th}>סוג</th><th style={th}>ארגון</th><th style={th}>עריכה אחרונה</th></tr></thead>
              <tbody>
                {MY_DOCS.map(d => (
                  <tr key={d.name} className="cursor-pointer hover:bg-[#f6f8fb]" onClick={() => onOpenDoc?.(d)}>
                    <td style={{ ...td, color: INK, fontWeight: 500, width: '45%' }}>
                      <span className="flex items-center gap-2"><FileText className="w-4 h-4 flex-shrink-0" style={{ color: NAVY }} />{d.name}</span>
                    </td>
                    <td style={td}>{d.type}</td><td style={td}>{d.organization}</td><td style={td}>{d.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <SectionTitle>הופצו לאחרונה</SectionTitle>
          <div className="bg-white overflow-hidden" style={{ border: `1px solid ${LINE}`, borderRadius: 8 }}>
            <table className="w-full" style={{ borderCollapse: 'collapse' }}>
              <thead><tr><th style={th}>שם המסמך</th><th style={th}>סימוכין</th><th style={th}>מאת</th><th style={th}>אל</th><th style={th}>הופץ</th></tr></thead>
              <tbody>
                {DISTRIBUTED_DOCS.map(d => (
                  <tr key={d.name} className="cursor-pointer hover:bg-[#f6f8fb]" onClick={() => onOpenDoc?.(d)}>
                    <td style={{ ...td, color: INK, fontWeight: 500, width: '34%' }}>{d.name}</td>
                    <td style={{ ...td, fontVariantNumeric: 'tabular-nums', direction: 'ltr', textAlign: 'right' }}>{d.ref}</td>
                    <td style={td}>{d.from}</td><td style={td}>{d.to}</td><td style={td}>{d.when.replace('הופץ ', '')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      {folderModal}
    </main>
  );
}

/* ═══ Option B — "Pages": document thumbnails, like a word processor's start screen ═ */
function PageThumb({ lines = 7, title }: { lines?: number; title?: string }) {
  const widths = [92, 100, 84, 96, 70, 100, 88, 60];
  return (
    <div className="bg-white" style={{ width: '100%', aspectRatio: '0.78', border: `1px solid ${LINE}`, borderRadius: 4, padding: '14px 14px', boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
      {title && <div style={{ fontSize: 7, fontWeight: 700, color: INK, marginBottom: 8, textAlign: 'center' }}>{title}</div>}
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} style={{ height: 3, width: `${widths[i % widths.length]}%`, background: i % 4 === 0 ? '#c9ced6' : '#e6e8eb', borderRadius: 1, marginBottom: 6 }} />
      ))}
    </div>
  );
}

export function HomePages({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <main className="flex-1 overflow-y-auto" dir="rtl">
      <div style={{ background: '#eef0f3', padding: '20px 40px 28px', borderBottom: `1px solid ${LINE}` }}>
        <SectionTitle>המשך מאיפה שעצרת</SectionTitle>
        <div className="grid gap-5" style={{ gridTemplateColumns: 'repeat(6, minmax(0, 132px))' }}>
          <button onClick={onNewDoc} className="group text-right" style={{ fontFamily: 'inherit' }}>
            <div className="flex items-center justify-center bg-white group-hover:border-[#1B3A6B] transition-colors"
              style={{ aspectRatio: '0.78', border: `1px solid ${LINE}`, borderRadius: 4 }}>
              <FilePlus2 className="w-7 h-7" style={{ color: NAVY }} strokeWidth={1.5} />
            </div>
            <p style={{ fontSize: 13, fontWeight: 500, color: INK, marginTop: 8 }}>מסמך חדש</p>
            <p style={{ fontSize: 12, color: INK_3 }}>מסמך ריק</p>
          </button>
          {MY_DOCS.map(d => (
            <button key={d.name} onClick={() => onOpenDoc?.(d)} className="group text-right" style={{ fontFamily: 'inherit' }}>
              <div className="transition-transform group-hover:-translate-y-0.5"><PageThumb title={d.name} /></div>
              <p className="truncate" style={{ fontSize: 13, fontWeight: 500, color: INK, marginTop: 8 }}>{d.name}</p>
              <p className="truncate" style={{ fontSize: 12, color: INK_3 }}>{d.when}</p>
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '24px 40px 40px', maxWidth: 1000 }}>
        <SectionTitle aside={
          <button onClick={openFolder} className="flex items-center gap-1.5 hover:underline" style={{ fontSize: 13, color: NAVY, fontFamily: 'inherit' }}>
            <FolderPlus className="w-4 h-4" />תיקייה חדשה
          </button>
        }>הופצו לאחרונה</SectionTitle>
        <div>
          {DISTRIBUTED_DOCS.map(d => (
            <div key={d.name} onClick={() => onOpenDoc?.(d)}
              className="flex items-center gap-4 cursor-pointer hover:bg-white transition-colors"
              style={{ padding: '12px 12px', borderBottom: `1px solid ${LINE}`, margin: '0 -12px' }}>
              <Send className="w-4 h-4 flex-shrink-0" style={{ color: INK_3 }} />
              <div className="flex-1 min-w-0">
                <p className="truncate" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{d.name}</p>
                <p className="truncate" style={{ fontSize: 12, color: INK_3, marginTop: 1 }}>{d.from} ← {d.to}</p>
              </div>
              <span style={{ fontSize: 12, color: INK_3, direction: 'ltr', fontVariantNumeric: 'tabular-nums' }}>{d.ref}</span>
              <span style={{ fontSize: 12, color: INK_3, width: 90, textAlign: 'left' }}>{d.when.replace('הופץ ', '')}</span>
            </div>
          ))}
        </div>
      </div>
      {folderModal}
    </main>
  );
}

/* ═══ Option C — "Activity": one dated feed with a filter, actions on the side ═ */
type FeedItem = { name: string; organization: string; kind: 'edit' | 'dist'; when: string; detail: string; group: string };
function groupOf(when: string) {
  return /אתמול|היום|לפני [2-6] ימים|לפני שבוע$/.test(when) ? 'השבוע' : 'מוקדם יותר';
}

const AGE = ['היום', 'אתמול', 'לפני 3 ימים', 'לפני שבוע', 'לפני 10 ימים', 'לפני שבועיים', 'לפני 3 שבועות'];

const age = (w: string) => AGE.findIndex(a => w === a || w.startsWith(a + ','));

export function HomeFeed({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  const [filter, setFilter] = useState<'all' | 'edit' | 'dist'>('all');
  const items: FeedItem[] = [
    ...MY_DOCS.map(d => ({ name: d.name, organization: d.organization, kind: 'edit' as const, when: d.when, detail: `${d.type} · ${d.organization}`, group: groupOf(d.when) })),
    ...DISTRIBUTED_DOCS.map(d => ({ name: d.name, organization: d.organization, kind: 'dist' as const, when: d.when.replace('הופץ ', ''), detail: `${d.from} ← ${d.to}`, group: groupOf(d.when) })),
  ].filter(i => filter === 'all' || i.kind === filter)
   .sort((x, y) => age(x.when) - age(y.when));
  const groups = ['השבוע', 'מוקדם יותר'];
  const tabs: { id: typeof filter; label: string }[] = [
    { id: 'all', label: 'הכול' }, { id: 'edit', label: 'עבדתי עליהם' }, { id: 'dist', label: 'הופצו' },
  ];

  return (
    <main className="flex-1 overflow-y-auto" style={{ padding: '8px 40px 40px' }} dir="rtl">
      <div className="flex gap-10" style={{ maxWidth: 1080 }}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-6" style={{ borderBottom: `1px solid ${LINE}`, marginBottom: 8 }}>
            {tabs.map(t => (
              <button key={t.id} onClick={() => setFilter(t.id)}
                style={{ fontFamily: 'inherit', fontSize: 14, padding: '10px 0', marginBottom: -1,
                  color: filter === t.id ? INK : INK_3, fontWeight: filter === t.id ? 600 : 400,
                  borderBottom: `2px solid ${filter === t.id ? NAVY : 'transparent'}` }}>
                {t.label}
              </button>
            ))}
          </div>
          {groups.map(g => {
            const rows = items.filter(i => i.group === g);
            if (!rows.length) return null;
            return (
              <div key={g} style={{ marginTop: 18 }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: INK_3, marginBottom: 4 }}>{g}</p>
                {rows.map(i => (
                  <div key={i.kind + i.name} onClick={() => onOpenDoc?.(i)}
                    className="flex items-center gap-3 cursor-pointer hover:bg-white rounded-md transition-colors"
                    style={{ padding: '10px 10px', margin: '0 -10px' }}>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 0', width: 52, textAlign: 'center', borderRadius: 4, flexShrink: 0,
                      background: i.kind === 'edit' ? '#fdf3e1' : '#e8eef7', color: i.kind === 'edit' ? '#8a5a00' : NAVY }}>
                      {i.kind === 'edit' ? 'בעבודה' : 'הופץ'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="truncate" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{i.name}</p>
                      <p className="truncate" style={{ fontSize: 12, color: INK_3 }}>{i.detail}</p>
                    </div>
                    <span style={{ fontSize: 12, color: INK_3, flexShrink: 0 }}>{i.when}</span>
                    <ChevronLeft className="w-4 h-4 flex-shrink-0" style={{ color: '#c4c8ce' }} />
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        <aside style={{ width: 240, flexShrink: 0, paddingTop: 14 }}>
          <div className="flex flex-col gap-2">
            <PrimaryButton onClick={onNewDoc}><FilePlus2 className="w-4 h-4" />מסמך חדש</PrimaryButton>
            <SecondaryButton onClick={openFolder}><FolderPlus className="w-4 h-4" />תיקייה חדשה</SecondaryButton>
          </div>
          <div style={{ marginTop: 24, paddingTop: 16, borderTop: `1px solid ${LINE}` }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: INK_3, marginBottom: 8 }}>בקצרה</p>
            {[['בעבודה', MY_DOCS.length], ['הופצו החודש', DISTRIBUTED_DOCS.length], ['ממתינים לאישורך', 2]].map(([k, v]) => (
              <div key={k as string} className="flex justify-between" style={{ fontSize: 13, color: INK_2, padding: '4px 0' }}>
                <span>{k}</span><span style={{ fontWeight: 600, color: INK }}>{v}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
      {folderModal}
    </main>
  );
}

/* ════════════════════ Round 2: calmer home screens ════════════════════ */
const LOGO = `${import.meta.env.BASE_URL}Chief.svg`;
const RECENT3 = RECENT_DOCS.slice(0, 3);
const DIST3 = DISTRIBUTED_DOCS.slice(0, 3);

function todayLabel() {
  return new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
}
function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'לילה טוב' : h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : h < 21 ? 'ערב טוב' : 'לילה טוב';
}

function ShortList({ title, items, onOpen }: {
  title: string;
  items: { name: string; organization: string; meta: string; when: string }[];
  onOpen?: HomeProps['onOpenDoc'];
}) {
  return (
    <div className="bg-white" style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '18px 20px 8px' }}>
      <h2 style={{ fontSize: 15, fontWeight: 600, color: INK, marginBottom: 6 }}>{title}</h2>
      {items.map((d, i) => (
        <div key={d.name} onClick={() => onOpen?.(d)}
          className="flex items-center gap-3 cursor-pointer group"
          style={{ padding: '12px 0', borderTop: i ? `1px solid #eef0f2` : 'none' }}>
          <div className="flex-1 min-w-0">
            <p className="truncate group-hover:underline" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{d.name}</p>
            <p className="truncate" style={{ fontSize: 12, color: INK_3, marginTop: 2 }}>{d.meta}</p>
          </div>
          <span style={{ fontSize: 12, color: INK_3, flexShrink: 0 }}>{d.when}</span>
        </div>
      ))}
    </div>
  );
}
const recentItems = RECENT3.map(d => ({ ...d, meta: `${d.type} · ${d.organization}` }));
const distItems = DIST3.map(d => ({ ...d, meta: `${d.from} ← ${d.to}`, when: d.when.replace('הופץ ', '') }));

/* ═══ Option D — navy brand banner with the actions, two short lists below ═ */
export function HomeBanner({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <main className="flex-1 overflow-y-auto" style={{ padding: '8px 40px 40px' }} dir="rtl">
      <div style={{ maxWidth: 980, margin: '0 auto' }}>
        <div className="relative overflow-hidden" style={{ background: NAVY, borderRadius: 12, padding: '36px 40px', marginBottom: 24 }}>
          <img src={LOGO} alt="" aria-hidden
            style={{ position: 'absolute', left: -30, top: -40, width: 300, opacity: 0.09, filter: 'brightness(0) invert(1)', pointerEvents: 'none' }} />
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)' }}>{todayLabel()}</p>
          <h1 style={{ fontSize: 30, fontWeight: 600, color: 'white', marginTop: 4 }}>{greeting()}</h1>
          <div className="flex gap-3" style={{ marginTop: 28 }}>
            <button onClick={onNewDoc} className="flex items-center gap-2 hover:bg-[#f1f4f9] transition-colors"
              style={{ background: 'white', color: NAVY, borderRadius: 6, padding: '9px 16px', fontSize: 14, fontWeight: 600, fontFamily: 'inherit' }}>
              <FilePlus2 className="w-4 h-4" />מסמך חדש
            </button>
            <button onClick={openFolder} className="flex items-center gap-2 hover:bg-white/10 transition-colors"
              style={{ color: 'white', border: '1px solid rgba(255,255,255,0.45)', borderRadius: 6, padding: '8px 16px', fontSize: 14, fontWeight: 500, fontFamily: 'inherit' }}>
              <FolderPlus className="w-4 h-4" />תיקייה חדשה
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <ShortList title="עבדתי עליהם לאחרונה" items={recentItems} onOpen={onOpenDoc} />
          <ShortList title="הופצו לאחרונה" items={distItems} onOpen={onOpenDoc} />
        </div>
      </div>
      {folderModal}
    </main>
  );
}

/* ═══ Option E — one featured "continue" document + two action tiles ═ */
export function HomeFeatured({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  const [last, ...rest] = RECENT_DOCS;
  const Tile = ({ icon, title, sub, onClick }: { icon: React.ReactNode; title: string; sub: string; onClick: () => void }) => (
    <button onClick={onClick} className="flex items-center gap-4 text-right bg-white hover:border-[#1B3A6B] transition-colors"
      style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '18px 20px', fontFamily: 'inherit' }}>
      <span className="flex items-center justify-center flex-shrink-0" style={{ width: 40, height: 40, borderRadius: 8, background: '#e8eef7', color: NAVY }}>{icon}</span>
      <span>
        <span className="block" style={{ fontSize: 15, fontWeight: 600, color: INK }}>{title}</span>
        <span className="block" style={{ fontSize: 13, color: INK_3, marginTop: 2 }}>{sub}</span>
      </span>
    </button>
  );
  return (
    <main className="flex-1 overflow-y-auto flex flex-col justify-center" style={{ padding: '8px 40px 56px' }} dir="rtl">
      <div style={{ width: '100%', maxWidth: 820, margin: '0 auto' }}>
        <p style={{ fontSize: 14, color: INK_3, marginBottom: 10 }}>המשך מאיפה שעצרת</p>
        <div className="flex bg-white overflow-hidden" style={{ border: `1px solid ${LINE}`, borderRadius: 12 }}>
          <div className="flex-1 flex flex-col justify-between" style={{ padding: '26px 28px' }}>
            <div>
              <p style={{ fontSize: 12, color: INK_3 }}>{last.type} · {last.organization}</p>
              <h1 style={{ fontSize: 24, fontWeight: 600, color: INK, marginTop: 4 }}>{last.name}</h1>
              <p style={{ fontSize: 13, color: INK_3, marginTop: 6 }}>נערך לאחרונה {last.when}</p>
            </div>
            <div className="flex items-center gap-4" style={{ marginTop: 22 }}>
              <PrimaryButton onClick={() => onOpenDoc?.(last)}>המשך עריכה</PrimaryButton>
              {rest.map(d => (
                <button key={d.name} onClick={() => onOpenDoc?.(d)} className="hover:underline truncate"
                  style={{ fontSize: 13, color: NAVY, fontFamily: 'inherit', maxWidth: 170 }}>{d.name}</button>
              ))}
            </div>
          </div>
          <div style={{ width: 200, background: '#eef0f3', padding: '22px 26px 0', flexShrink: 0 }}>
            <div style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}><PageThumb title={last.name} lines={9} /></div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4" style={{ marginTop: 16 }}>
          <Tile icon={<FilePlus2 className="w-5 h-5" />} title="מסמך חדש" sub="פקודה, נוהל, הוראה או דוח" onClick={() => onNewDoc?.()} />
          <Tile icon={<FolderPlus className="w-5 h-5" />} title="תיקייה חדשה" sub="לסדר מסמכים לפי מחלקה" onClick={openFolder} />
        </div>

        <div style={{ marginTop: 32 }}>
          <p style={{ fontSize: 14, color: INK_3, marginBottom: 4 }}>הופצו לאחרונה</p>
          {DIST3.map(d => (
            <div key={d.name} onClick={() => onOpenDoc?.(d)} className="flex items-center gap-3 cursor-pointer group"
              style={{ padding: '11px 0', borderBottom: `1px solid ${LINE}` }}>
              <Send className="w-4 h-4 flex-shrink-0" style={{ color: INK_3 }} />
              <span className="flex-1 truncate group-hover:underline" style={{ fontSize: 14, color: INK, fontWeight: 500 }}>{d.name}</span>
              <span style={{ fontSize: 12, color: INK_3 }}>{d.from}</span>
              <span style={{ fontSize: 12, color: INK_3, width: 80, textAlign: 'left' }}>{d.when.replace('הופץ ', '')}</span>
            </div>
          ))}
        </div>
      </div>
      {folderModal}
    </main>
  );
}

/* ═══ Option F — the original centered layout, without the chatbot cues ═ */
export function HomeCentered({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <main className="flex-1 overflow-y-auto flex flex-col justify-center" style={{ padding: '8px 40px 64px' }} dir="rtl">
      <div style={{ width: '100%', maxWidth: 900, margin: '0 auto' }}>
        <div className="flex items-end justify-between" style={{ marginBottom: 28 }}>
          <div>
            <p style={{ fontSize: 14, color: INK_3 }}>{todayLabel()}</p>
            <h1 style={{ fontSize: 28, fontWeight: 600, color: INK, marginTop: 2 }}>{greeting()}</h1>
          </div>
          <div className="flex gap-2">
            <PrimaryButton onClick={onNewDoc}><FilePlus2 className="w-4 h-4" />מסמך חדש</PrimaryButton>
            <SecondaryButton onClick={openFolder}><FolderPlus className="w-4 h-4" />תיקייה חדשה</SecondaryButton>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <ShortList title="עבדתי עליהם לאחרונה" items={recentItems} onOpen={onOpenDoc} />
          <ShortList title="הופצו לאחרונה" items={distItems} onOpen={onOpenDoc} />
        </div>
      </div>
      {folderModal}
    </main>
  );
}

/* ════════════════════ Round 3 ════════════════════ */

/* ═══ Option G — a shelf of large pages; a blank page starts a new document ═ */
export function HomeShelf({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <main className="flex-1 overflow-y-auto flex flex-col justify-center" style={{ padding: '8px 40px 56px' }} dir="rtl">
      <div style={{ width: '100%', maxWidth: 860, margin: '0 auto' }}>
        <div className="flex items-end justify-between" style={{ marginBottom: 22 }}>
          <div>
            <p style={{ fontSize: 14, color: INK_3 }}>{todayLabel()}</p>
            <h1 style={{ fontSize: 28, fontWeight: 600, color: INK, marginTop: 2 }}>{greeting()}</h1>
          </div>
          <button onClick={openFolder} className="flex items-center gap-1.5 hover:underline" style={{ fontSize: 14, color: NAVY, fontFamily: 'inherit' }}>
            <FolderPlus className="w-4 h-4" />תיקייה חדשה
          </button>
        </div>
        <div className="grid grid-cols-4 gap-6">
          <button onClick={onNewDoc} className="group text-right" style={{ fontFamily: 'inherit' }}>
            <div className="flex flex-col items-center justify-center gap-2 group-hover:border-[#1B3A6B] group-hover:bg-white transition-colors"
              style={{ aspectRatio: '0.76', border: `1.5px dashed #c5cad3`, borderRadius: 6 }}>
              <FilePlus2 className="w-8 h-8" style={{ color: NAVY }} strokeWidth={1.4} />
            </div>
            <p style={{ fontSize: 14, fontWeight: 600, color: INK, marginTop: 10 }}>מסמך חדש</p>
            <p style={{ fontSize: 12, color: INK_3 }}>מתחילים מדף ריק</p>
          </button>
          {RECENT3.map(d => (
            <button key={d.name} onClick={() => onOpenDoc?.(d)} className="group text-right" style={{ fontFamily: 'inherit' }}>
              <div className="transition-transform group-hover:-translate-y-1" style={{ boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
                <PageThumb title={d.name} lines={10} />
              </div>
              <p className="truncate" style={{ fontSize: 14, fontWeight: 500, color: INK, marginTop: 10 }}>{d.name}</p>
              <p className="truncate" style={{ fontSize: 12, color: INK_3 }}>{d.when}</p>
            </button>
          ))}
        </div>
        <div style={{ marginTop: 36 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: INK_3, marginBottom: 2 }}>הופצו לאחרונה</p>
          {DIST3.map(d => (
            <div key={d.name} onClick={() => onOpenDoc?.(d)} className="flex items-center gap-3 cursor-pointer group"
              style={{ padding: '10px 0', borderBottom: `1px solid ${LINE}` }}>
              <span className="flex-1 truncate group-hover:underline" style={{ fontSize: 14, color: INK }}>{d.name}</span>
              <span style={{ fontSize: 12, color: INK_3 }}>{d.from}</span>
              <span style={{ fontSize: 12, color: INK_3, width: 80, textAlign: 'left' }}>{d.when.replace('הופץ ', '')}</span>
            </div>
          ))}
        </div>
      </div>
      {folderModal}
    </main>
  );
}

/* ═══ Option H — a single centered card; a toggle switches between the two lists ═ */
export function HomeCard({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  const [tab, setTab] = useState<'recent' | 'dist'>('recent');
  const items = tab === 'recent' ? recentItems : distItems;
  return (
    <main className="flex-1 overflow-y-auto flex flex-col justify-center items-center" style={{ padding: '8px 40px 64px' }} dir="rtl">
      <div className="bg-white" style={{ width: '100%', maxWidth: 640, border: `1px solid ${LINE}`, borderRadius: 14, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div style={{ padding: '28px 32px 22px', borderBottom: `1px solid ${LINE}` }}>
          <p style={{ fontSize: 13, color: INK_3 }}>{todayLabel()}</p>
          <h1 style={{ fontSize: 26, fontWeight: 600, color: INK, marginTop: 2 }}>{greeting()}</h1>
          <div className="flex gap-2" style={{ marginTop: 18 }}>
            <PrimaryButton onClick={onNewDoc}><FilePlus2 className="w-4 h-4" />מסמך חדש</PrimaryButton>
            <SecondaryButton onClick={openFolder}><FolderPlus className="w-4 h-4" />תיקייה חדשה</SecondaryButton>
          </div>
        </div>
        <div style={{ padding: '16px 32px 14px' }}>
          <div className="inline-flex" style={{ background: '#f1f2f4', borderRadius: 8, padding: 3, marginBottom: 6 }}>
            {([['recent', 'עבדתי עליהם לאחרונה'], ['dist', 'הופצו לאחרונה']] as const).map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)}
                style={{ fontFamily: 'inherit', fontSize: 13, padding: '6px 14px', borderRadius: 6,
                  background: tab === id ? 'white' : 'transparent', color: tab === id ? INK : INK_3,
                  fontWeight: tab === id ? 600 : 400, boxShadow: tab === id ? '0 1px 2px rgba(0,0,0,0.08)' : 'none' }}>
                {label}
              </button>
            ))}
          </div>
          {items.map((d, i) => (
            <div key={d.name} onClick={() => onOpenDoc?.(d)} className="flex items-center gap-3 cursor-pointer group"
              style={{ padding: '12px 0', borderTop: i ? '1px solid #eef0f2' : 'none' }}>
              <FileText className="w-4 h-4 flex-shrink-0" style={{ color: NAVY }} />
              <div className="flex-1 min-w-0">
                <p className="truncate group-hover:underline" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{d.name}</p>
                <p className="truncate" style={{ fontSize: 12, color: INK_3 }}>{d.meta}</p>
              </div>
              <span style={{ fontSize: 12, color: INK_3 }}>{d.when}</span>
            </div>
          ))}
        </div>
      </div>
      {folderModal}
    </main>
  );
}

/* ═══ Option I — a navy brand panel holds the greeting and actions ═ */
export function HomeSidePanel({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <main className="flex-1 overflow-y-auto flex items-center" style={{ padding: '8px 40px 48px' }} dir="rtl">
      <div className="flex gap-8 w-full" style={{ maxWidth: 1040, margin: '0 auto', minHeight: 440 }}>
        <div className="relative overflow-hidden flex flex-col" style={{ width: 300, flexShrink: 0, background: NAVY, borderRadius: 14, padding: '32px 28px' }}>
          <img src={LOGO} alt="" aria-hidden
            style={{ position: 'absolute', left: -60, bottom: -50, width: 260, opacity: 0.08, filter: 'brightness(0) invert(1)', pointerEvents: 'none' }} />
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)' }}>{todayLabel()}</p>
          <h1 style={{ fontSize: 30, fontWeight: 600, color: 'white', marginTop: 4 }}>{greeting()}</h1>
          <div className="flex flex-col gap-2.5" style={{ marginTop: 'auto' }}>
            <button onClick={onNewDoc} className="flex items-center gap-2 justify-center hover:bg-[#f1f4f9] transition-colors"
              style={{ background: 'white', color: NAVY, borderRadius: 8, padding: '11px 16px', fontSize: 14, fontWeight: 600, fontFamily: 'inherit' }}>
              <FilePlus2 className="w-4 h-4" />מסמך חדש
            </button>
            <button onClick={openFolder} className="flex items-center gap-2 justify-center hover:bg-white/10 transition-colors"
              style={{ color: 'white', border: '1px solid rgba(255,255,255,0.45)', borderRadius: 8, padding: '10px 16px', fontSize: 14, fontWeight: 500, fontFamily: 'inherit' }}>
              <FolderPlus className="w-4 h-4" />תיקייה חדשה
            </button>
          </div>
        </div>
        <div className="flex-1 flex flex-col gap-6 justify-center min-w-0">
          <ShortList title="עבדתי עליהם לאחרונה" items={recentItems} onOpen={onOpenDoc} />
          <ShortList title="הופצו לאחרונה" items={distItems} onOpen={onOpenDoc} />
        </div>
      </div>
      {folderModal}
    </main>
  );
}

/* ════════════════════ Round 4: refining G and I ════════════════════ */

function DocCard({ d, onOpen }: { d: typeof RECENT_DOCS[0]; onOpen?: HomeProps['onOpenDoc'] }) {
  return (
    <button onClick={() => onOpen?.(d)}
      className="flex flex-col text-right bg-white hover:border-[#9fb0c9] hover:-translate-y-0.5 transition-all"
      style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '16px 18px', minHeight: 168, fontFamily: 'inherit' }}>
      <span className="self-start" style={{ fontSize: 11, fontWeight: 600, color: NAVY, background: '#e8eef7', borderRadius: 4, padding: '2px 8px' }}>{d.type}</span>
      <span style={{ fontSize: 16, fontWeight: 600, color: INK, marginTop: 12, lineHeight: 1.35 }}>{d.name}</span>
      <span style={{ fontSize: 13, color: INK_3, marginTop: 4 }}>{d.organization}</span>
      <span className="flex items-center justify-between w-full" style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid #eef0f2', fontSize: 12, color: INK_3 }}>
        <span>נערך {d.when}</span>
        <ChevronLeft className="w-4 h-4" style={{ color: '#b8bec7' }} />
      </span>
    </button>
  );
}

function DistLines({ onOpenDoc }: { onOpenDoc?: HomeProps['onOpenDoc'] }) {
  return (
    <div style={{ marginTop: 36 }}>
      <p style={{ fontSize: 13, fontWeight: 600, color: INK_3, marginBottom: 2 }}>הופצו לאחרונה</p>
      {DIST3.map(d => (
        <div key={d.name} onClick={() => onOpenDoc?.(d)} className="flex items-center gap-3 cursor-pointer group"
          style={{ padding: '11px 0', borderBottom: `1px solid ${LINE}` }}>
          <span className="flex-1 truncate group-hover:underline" style={{ fontSize: 14, color: INK, fontWeight: 500 }}>{d.name}</span>
          <span style={{ fontSize: 12, color: INK_3 }}>{d.from}</span>
          <span style={{ fontSize: 12, color: INK_3, width: 80, textAlign: 'left' }}>{d.when.replace('הופץ ', '')}</span>
        </div>
      ))}
    </div>
  );
}

function Greeting({ size = 28 }: { size?: number }) {
  return (
    <div>
      <p style={{ fontSize: 14, color: INK_3 }}>{todayLabel()}</p>
      <h1 style={{ fontSize: size, fontWeight: 600, color: INK, marginTop: 2 }}>{greeting()}</h1>
    </div>
  );
}

/* ═══ Option J — G with document cards instead of page previews ═ */
export function HomeDocCards({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <main className="flex-1 overflow-y-auto flex flex-col justify-center" style={{ padding: '8px 40px 56px' }} dir="rtl">
      <div style={{ width: '100%', maxWidth: 900, margin: '0 auto' }}>
        <div className="flex items-end justify-between" style={{ marginBottom: 22 }}>
          <Greeting />
          <button onClick={openFolder} className="flex items-center gap-1.5 hover:underline" style={{ fontSize: 14, color: NAVY, fontFamily: 'inherit' }}>
            <FolderPlus className="w-4 h-4" />תיקייה חדשה
          </button>
        </div>
        <div className="grid grid-cols-4 gap-4">
          <button onClick={onNewDoc} className="flex flex-col items-center justify-center gap-2 hover:border-[#1B3A6B] hover:bg-white transition-colors"
            style={{ border: '1.5px dashed #c5cad3', borderRadius: 10, minHeight: 168, fontFamily: 'inherit' }}>
            <FilePlus2 className="w-7 h-7" style={{ color: NAVY }} strokeWidth={1.5} />
            <span style={{ fontSize: 15, fontWeight: 600, color: INK }}>מסמך חדש</span>
            <span style={{ fontSize: 12, color: INK_3 }}>פקודה, נוהל, הוראה או דוח</span>
          </button>
          {RECENT3.map(d => <DocCard key={d.name} d={d} onOpen={onOpenDoc} />)}
        </div>
        <DistLines onOpenDoc={onOpenDoc} />
      </div>
      {folderModal}
    </main>
  );
}

/* ═══ Option K — J + the brand color from I, carried by the "new document" card ═ */
export function HomeDocCardsNavy({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <main className="flex-1 overflow-y-auto flex flex-col justify-center" style={{ padding: '8px 40px 56px' }} dir="rtl">
      <div style={{ width: '100%', maxWidth: 900, margin: '0 auto' }}>
        <div style={{ marginBottom: 22 }}><Greeting /></div>
        <div className="grid grid-cols-4 gap-4">
          <div className="relative overflow-hidden flex flex-col" style={{ background: NAVY, borderRadius: 10, minHeight: 168, padding: '16px 18px' }}>
            <img src={LOGO} alt="" aria-hidden
              style={{ position: 'absolute', left: -40, bottom: -36, width: 150, opacity: 0.1, filter: 'brightness(0) invert(1)', pointerEvents: 'none' }} />
            <button onClick={onNewDoc} className="text-right group" style={{ fontFamily: 'inherit' }}>
              <FilePlus2 className="w-6 h-6" style={{ color: 'white' }} strokeWidth={1.6} />
              <span className="block group-hover:underline" style={{ fontSize: 16, fontWeight: 600, color: 'white', marginTop: 12 }}>מסמך חדש</span>
              <span className="block" style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>פקודה, נוהל, הוראה או דוח</span>
            </button>
            <button onClick={openFolder} className="relative flex items-center gap-1.5 hover:underline"
              style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.18)', fontSize: 13, color: 'white', fontFamily: 'inherit' }}>
              <FolderPlus className="w-4 h-4" />או תיקייה חדשה
            </button>
          </div>
          {RECENT3.map(d => <DocCard key={d.name} d={d} onOpen={onOpenDoc} />)}
        </div>
        <DistLines onOpenDoc={onOpenDoc} />
      </div>
      {folderModal}
    </main>
  );
}

/* ═══ Option L — I without the heavy boxes: a quiet column, flat lists ═ */
function FlatList({ title, items, onOpen }: { title: string; items: typeof recentItems; onOpen?: HomeProps['onOpenDoc'] }) {
  return (
    <div>
      <p style={{ fontSize: 13, fontWeight: 600, color: INK_3, marginBottom: 2 }}>{title}</p>
      {items.map(d => (
        <div key={d.name} onClick={() => onOpen?.(d)} className="flex items-center gap-3 cursor-pointer group"
          style={{ padding: '12px 0', borderBottom: `1px solid ${LINE}` }}>
          <div className="flex-1 min-w-0">
            <p className="truncate group-hover:underline" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{d.name}</p>
            <p className="truncate" style={{ fontSize: 12, color: INK_3, marginTop: 1 }}>{d.meta}</p>
          </div>
          <span style={{ fontSize: 12, color: INK_3, flexShrink: 0 }}>{d.when}</span>
        </div>
      ))}
    </div>
  );
}

export function HomeQuietColumn({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <main className="flex-1 overflow-y-auto flex items-center" style={{ padding: '8px 40px 48px' }} dir="rtl">
      <div className="flex w-full" style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div className="flex flex-col" style={{ width: 250, flexShrink: 0, paddingLeft: 36, borderLeft: `1px solid ${LINE}` }}>
          <div style={{ width: 28, height: 3, background: NAVY, borderRadius: 2, marginBottom: 18 }} />
          <Greeting size={30} />
          <div className="flex flex-col gap-2" style={{ marginTop: 32 }}>
            <PrimaryButton onClick={onNewDoc}><FilePlus2 className="w-4 h-4" />מסמך חדש</PrimaryButton>
            <SecondaryButton onClick={openFolder}><FolderPlus className="w-4 h-4" />תיקייה חדשה</SecondaryButton>
          </div>
        </div>
        <div className="flex-1 flex flex-col gap-9 min-w-0" style={{ paddingRight: 36 }}>
          <FlatList title="עבדתי עליהם לאחרונה" items={recentItems} onOpen={onOpenDoc} />
          <FlatList title="הופצו לאחרונה" items={distItems} onOpen={onOpenDoc} />
        </div>
      </div>
      {folderModal}
    </main>
  );
}

/* ════════════════════ Round 5: variations on K + wildcards ════════════════════ */

const Watermark = ({ size = 150, left = -40, bottom = -36, opacity = 0.1 }) => (
  <img src={LOGO} alt="" aria-hidden
    style={{ position: 'absolute', left, bottom, width: size, opacity, filter: 'brightness(0) invert(1)', pointerEvents: 'none' }} />
);

function NavyNewCard({ onNewDoc, onNewFolder, withGreeting = false, minHeight = 168 }: {
  onNewDoc?: () => void; onNewFolder: () => void; withGreeting?: boolean; minHeight?: number;
}) {
  return (
    <div className="relative overflow-hidden flex flex-col" style={{ background: NAVY, borderRadius: 10, minHeight, padding: withGreeting ? '22px 24px' : '16px 18px' }}>
      <Watermark size={withGreeting ? 220 : 150} left={withGreeting ? -50 : -40} bottom={withGreeting ? -60 : -36} />
      {withGreeting && (
        <div className="relative" style={{ marginBottom: 18 }}>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)' }}>{todayLabel()}</p>
          <h1 style={{ fontSize: 26, fontWeight: 600, color: 'white', marginTop: 2 }}>{greeting()}</h1>
        </div>
      )}
      <button onClick={onNewDoc} className="relative text-right group" style={{ fontFamily: 'inherit' }}>
        {!withGreeting && <FilePlus2 className="w-6 h-6" style={{ color: 'white' }} strokeWidth={1.6} />}
        <span className="flex items-center gap-2 group-hover:underline" style={{ fontSize: 16, fontWeight: 600, color: 'white', marginTop: withGreeting ? 0 : 12 }}>
          {withGreeting && <FilePlus2 className="w-5 h-5" strokeWidth={1.6} />}מסמך חדש
        </span>
        <span className="block" style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>פקודה, נוהל, הוראה או דוח</span>
      </button>
      <button onClick={onNewFolder} className="relative flex items-center gap-1.5 hover:underline"
        style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.18)', fontSize: 13, color: 'white', fontFamily: 'inherit' }}>
        <FolderPlus className="w-4 h-4" />או תיקייה חדשה
      </button>
    </div>
  );
}

function DistCard({ d, onOpen }: { d: typeof DISTRIBUTED_DOCS[0]; onOpen?: HomeProps['onOpenDoc'] }) {
  return (
    <button onClick={() => onOpen?.(d)} className="flex flex-col text-right hover:bg-white transition-colors"
      style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '14px 16px', fontFamily: 'inherit', background: 'rgba(255,255,255,0.55)' }}>
      <span className="flex items-center gap-1.5" style={{ fontSize: 12, color: INK_3 }}><Send className="w-3.5 h-3.5" />הופץ {d.when.replace('הופץ ', '')}</span>
      <span className="truncate w-full" style={{ fontSize: 14, fontWeight: 600, color: INK, marginTop: 8 }}>{d.name}</span>
      <span className="truncate w-full" style={{ fontSize: 12, color: INK_3, marginTop: 2 }}>{d.from} ← {d.to}</span>
    </button>
  );
}

const Shell = ({ children, max = 900, center = true }: { children: React.ReactNode; max?: number; center?: boolean }) => (
  <main className={`flex-1 overflow-y-auto flex flex-col ${center ? 'justify-center' : ''}`} style={{ padding: '8px 40px 56px' }} dir="rtl">
    <div style={{ width: '100%', maxWidth: max, margin: '0 auto' }}>{children}</div>
  </main>
);

/* M — K, with "distributed" as a second, lighter row of cards */
export function HomeK1({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <Shell>
      <div style={{ marginBottom: 22 }}><Greeting /></div>
      <div className="grid grid-cols-4 gap-4">
        <NavyNewCard onNewDoc={onNewDoc} onNewFolder={openFolder} />
        {RECENT3.map(d => <DocCard key={d.name} d={d} onOpen={onOpenDoc} />)}
      </div>
      <p style={{ fontSize: 13, fontWeight: 600, color: INK_3, margin: '32px 0 10px' }}>הופצו לאחרונה</p>
      <div className="grid grid-cols-3 gap-4">{DIST3.map(d => <DistCard key={d.name} d={d} onOpen={onOpenDoc} />)}</div>
      {folderModal}
    </Shell>
  );
}

/* N — K, the greeting moves into a wider navy card */
export function HomeK2({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <Shell max={960}>
      <div className="grid gap-4" style={{ gridTemplateColumns: '1.5fr 1fr 1fr 1fr' }}>
        <NavyNewCard onNewDoc={onNewDoc} onNewFolder={openFolder} withGreeting minHeight={220} />
        {RECENT3.map(d => <DocCard key={d.name} d={d} onOpen={onOpenDoc} />)}
      </div>
      <DistLines onOpenDoc={onOpenDoc} />
      {folderModal}
    </Shell>
  );
}

/* O — K, cards get a colored edge by document type instead of a tag */
const TYPE_COLOR: Record<string, string> = { 'פקודה': NAVY, 'הוראה': '#2f7d6d', 'נוהל': '#9a6b16', 'דוח': '#7a4fa0', 'מסמך': '#8b95a3' };
export function HomeK3({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <Shell>
      <div style={{ marginBottom: 22 }}><Greeting /></div>
      <div className="grid grid-cols-4 gap-4">
        <NavyNewCard onNewDoc={onNewDoc} onNewFolder={openFolder} />
        {RECENT3.map(d => (
          <button key={d.name} onClick={() => onOpenDoc?.(d)} className="relative flex flex-col text-right bg-white hover:-translate-y-0.5 transition-transform overflow-hidden"
            style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '16px 20px 16px 18px', minHeight: 168, fontFamily: 'inherit' }}>
            <span style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 4, background: TYPE_COLOR[d.type] ?? NAVY }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: TYPE_COLOR[d.type] ?? NAVY }}>{d.type}</span>
            <span style={{ fontSize: 16, fontWeight: 600, color: INK, marginTop: 6, lineHeight: 1.35 }}>{d.name}</span>
            <span style={{ fontSize: 13, color: INK_3, marginTop: 4 }}>{d.organization}</span>
            <span style={{ marginTop: 'auto', fontSize: 12, color: INK_3 }}>נערך {d.when}</span>
          </button>
        ))}
      </div>
      <div style={{ marginTop: 36 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: INK_3, marginBottom: 2 }}>הופצו לאחרונה</p>
        {DIST3.map(d => (
          <div key={d.name} onClick={() => onOpenDoc?.(d)} className="flex items-center gap-3 cursor-pointer group" style={{ padding: '11px 0', borderBottom: `1px solid ${LINE}` }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: TYPE_COLOR[d.type] ?? NAVY, flexShrink: 0 }} />
            <span className="flex-1 truncate group-hover:underline" style={{ fontSize: 14, color: INK, fontWeight: 500 }}>{d.name}</span>
            <span style={{ fontSize: 12, color: INK_3, direction: 'ltr', fontVariantNumeric: 'tabular-nums' }}>{d.ref}</span>
            <span style={{ fontSize: 12, color: INK_3, width: 80, textAlign: 'left' }}>{d.when.replace('הופץ ', '')}</span>
          </div>
        ))}
      </div>
      {folderModal}
    </Shell>
  );
}

/* P — K, two columns: cards stacked 2×2 on one side, distributed on the other */
export function HomeK4({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <Shell max={1000}>
      <div style={{ marginBottom: 22 }}><Greeting /></div>
      <div className="flex gap-8">
        <div className="grid grid-cols-2 gap-4" style={{ width: 460, flexShrink: 0 }}>
          <NavyNewCard onNewDoc={onNewDoc} onNewFolder={openFolder} minHeight={150} />
          {RECENT3.map(d => <DocCard key={d.name} d={d} onOpen={onOpenDoc} />)}
        </div>
        <div className="flex-1 min-w-0">
          <p style={{ fontSize: 13, fontWeight: 600, color: INK_3, marginBottom: 2 }}>הופצו לאחרונה</p>
          {DISTRIBUTED_DOCS.slice(0, 4).map(d => (
            <div key={d.name} onClick={() => onOpenDoc?.(d)} className="cursor-pointer group" style={{ padding: '13px 0', borderBottom: `1px solid ${LINE}` }}>
              <div className="flex justify-between gap-3">
                <span className="truncate group-hover:underline" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{d.name}</span>
                <span style={{ fontSize: 12, color: INK_3, flexShrink: 0 }}>{d.when.replace('הופץ ', '')}</span>
              </div>
              <p className="truncate" style={{ fontSize: 12, color: INK_3, marginTop: 2 }}>{d.from} ← {d.to}</p>
            </div>
          ))}
        </div>
      </div>
      {folderModal}
    </Shell>
  );
}

/* Q — K, tighter: greeting and folder action on one line, smaller horizontal cards */
export function HomeK5({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <Shell max={860}>
      <div style={{ marginBottom: 22 }}><Greeting /></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="relative overflow-hidden flex items-center gap-4" style={{ background: NAVY, borderRadius: 10, padding: '18px 20px' }}>
          <Watermark size={130} left={-30} bottom={-50} />
          <span className="relative flex items-center justify-center" style={{ width: 44, height: 44, borderRadius: 8, background: 'rgba(255,255,255,0.12)' }}><FilePlus2 className="w-5 h-5 text-white" /></span>
          <button onClick={onNewDoc} className="relative flex-1 text-right group" style={{ fontFamily: 'inherit' }}>
            <span className="block group-hover:underline" style={{ fontSize: 16, fontWeight: 600, color: 'white' }}>מסמך חדש</span>
            <span className="block" style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>פקודה, נוהל, הוראה או דוח</span>
          </button>
          <button onClick={openFolder} className="relative flex items-center gap-1.5 hover:underline" style={{ fontSize: 13, color: 'white', fontFamily: 'inherit' }}>
            <FolderPlus className="w-4 h-4" />תיקייה
          </button>
        </div>
        {RECENT3.map(d => (
          <button key={d.name} onClick={() => onOpenDoc?.(d)} className="flex items-center gap-4 text-right bg-white hover:border-[#9fb0c9] transition-colors"
            style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '18px 20px', fontFamily: 'inherit' }}>
            <span className="flex items-center justify-center flex-shrink-0" style={{ width: 44, height: 44, borderRadius: 8, background: '#e8eef7', color: NAVY, fontSize: 11, fontWeight: 700 }}>{d.type}</span>
            <span className="flex-1 min-w-0">
              <span className="block truncate" style={{ fontSize: 15, fontWeight: 600, color: INK }}>{d.name}</span>
              <span className="block truncate" style={{ fontSize: 12, color: INK_3 }}>{d.organization} · נערך {d.when}</span>
            </span>
          </button>
        ))}
      </div>
      <DistLines onOpenDoc={onOpenDoc} />
      {folderModal}
    </Shell>
  );
}

/* ═══ Wildcards ═══ */

/* R — newspaper front page ("עמוד שער" literally): distributed docs are the headlines */
const SERIF = "'Frank Ruhl Libre', 'David Libre', 'David', 'Times New Roman', serif";
export function HomeNewspaper({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  const [lead, ...others] = DISTRIBUTED_DOCS;
  return (
    <Shell max={980}>
      <div className="flex items-end justify-between" style={{ borderBottom: `3px double ${INK}`, paddingBottom: 10 }}>
        <h1 style={{ fontFamily: SERIF, fontSize: 40, fontWeight: 700, color: INK, lineHeight: 1 }}>הגיליון של היום</h1>
        <p style={{ fontSize: 13, color: INK_2 }}>{todayLabel()}</p>
      </div>
      <div className="flex gap-8" style={{ marginTop: 22 }}>
        <div className="flex-1 min-w-0">
          <p style={{ fontSize: 12, fontWeight: 700, color: '#a3241b', letterSpacing: '0.04em' }}>הופץ {lead.when.replace('הופץ ', '')}</p>
          <h2 onClick={() => onOpenDoc?.(lead)} className="cursor-pointer hover:underline" style={{ fontFamily: SERIF, fontSize: 32, fontWeight: 700, color: INK, lineHeight: 1.15, marginTop: 4 }}>{lead.name}</h2>
          <p style={{ fontFamily: SERIF, fontSize: 17, color: INK_2, marginTop: 10, lineHeight: 1.55 }}>{lead.sections[0].items[0].body}</p>
          <p style={{ fontSize: 12, color: INK_3, marginTop: 8 }}>{lead.from} ← {lead.to} · <span style={{ direction: 'ltr', display: 'inline-block' }}>{lead.ref}</span></p>
          <div className="grid grid-cols-2 gap-6" style={{ marginTop: 22, paddingTop: 18, borderTop: `1px solid ${INK}` }}>
            {others.slice(0, 2).map(d => (
              <div key={d.name}>
                <h3 onClick={() => onOpenDoc?.(d)} className="cursor-pointer hover:underline" style={{ fontFamily: SERIF, fontSize: 20, fontWeight: 700, color: INK, lineHeight: 1.25 }}>{d.name}</h3>
                <p style={{ fontFamily: SERIF, fontSize: 15, color: INK_2, marginTop: 6, lineHeight: 1.5 }}>{d.sections[0].items[0].body}</p>
              </div>
            ))}
          </div>
        </div>
        <aside style={{ width: 250, flexShrink: 0, borderRight: `1px solid ${INK}`, paddingRight: 22 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: INK, marginBottom: 8 }}>על השולחן שלך</p>
          {RECENT3.map(d => (
            <div key={d.name} onClick={() => onOpenDoc?.(d)} className="cursor-pointer group" style={{ padding: '10px 0', borderBottom: `1px solid ${LINE}` }}>
              <p className="group-hover:underline" style={{ fontFamily: SERIF, fontSize: 16, fontWeight: 700, color: INK }}>{d.name}</p>
              <p style={{ fontSize: 12, color: INK_3 }}>{d.type} · {d.when}</p>
            </div>
          ))}
          <div className="flex flex-col gap-2" style={{ marginTop: 18 }}>
            <PrimaryButton onClick={onNewDoc}><FilePlus2 className="w-4 h-4" />מסמך חדש</PrimaryButton>
            <SecondaryButton onClick={openFolder}><FolderPlus className="w-4 h-4" />תיקייה חדשה</SecondaryButton>
          </div>
        </aside>
      </div>
      {folderModal}
    </Shell>
  );
}

/* S — status board: where each document stands (draft → approval → distributed) */
const IN_APPROVAL = [
  { name: 'נוהל חירום ובטיחות - עדכון', organization: 'הסביבה שלי', type: 'נוהל', when: 'ממתין 2 ימים', who: 'אצל קצין הבטיחות' },
  { name: 'פקודת אימונים רבעון 1', organization: 'ארגון א׳', type: 'פקודה', when: 'ממתין 5 שעות', who: 'אצל מפקד הבסיס' },
];
export function HomeBoard({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  const Col = ({ title, count, accent, children }: { title: string; count: number; accent: string; children: React.ReactNode }) => (
    <div className="flex flex-col" style={{ background: '#eef0f3', borderRadius: 10, padding: 10 }}>
      <div className="flex items-center gap-2" style={{ padding: '4px 6px 10px' }}>
        <span style={{ width: 8, height: 8, borderRadius: 4, background: accent }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>{title}</span>
        <span style={{ fontSize: 12, color: INK_3 }}>{count}</span>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
  const Item = ({ name, sub, when, onClick }: { name: string; sub: string; when: string; onClick: () => void }) => (
    <button onClick={onClick} className="text-right bg-white hover:shadow-sm transition-shadow" style={{ borderRadius: 8, padding: '11px 12px', border: `1px solid ${LINE}`, fontFamily: 'inherit' }}>
      <span className="block truncate" style={{ fontSize: 14, fontWeight: 500, color: INK }}>{name}</span>
      <span className="flex justify-between" style={{ fontSize: 12, color: INK_3, marginTop: 3 }}><span className="truncate">{sub}</span><span>{when}</span></span>
    </button>
  );
  return (
    <Shell max={1000}>
      <div className="flex items-end justify-between" style={{ marginBottom: 20 }}>
        <Greeting />
        <div className="flex gap-2">
          <PrimaryButton onClick={onNewDoc}><FilePlus2 className="w-4 h-4" />מסמך חדש</PrimaryButton>
          <SecondaryButton onClick={openFolder}><FolderPlus className="w-4 h-4" />תיקייה חדשה</SecondaryButton>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 items-start">
        <Col title="בעבודה" count={RECENT3.length} accent="#d19a2a">
          {RECENT3.map(d => <Item key={d.name} name={d.name} sub={d.type} when={d.when} onClick={() => onOpenDoc?.(d)} />)}
        </Col>
        <Col title="ממתינים לאישור" count={IN_APPROVAL.length} accent="#5b7fbf">
          {IN_APPROVAL.map(d => <Item key={d.name} name={d.name} sub={d.who} when={d.when} onClick={() => onOpenDoc?.(d)} />)}
        </Col>
        <Col title="הופצו" count={DIST3.length} accent="#2f7d6d">
          {DIST3.map(d => <Item key={d.name} name={d.name} sub={d.to} when={d.when.replace('הופץ ', '')} onClick={() => onOpenDoc?.(d)} />)}
        </Col>
      </div>
      {folderModal}
    </Shell>
  );
}

/* T — full navy stage: the whole work area in brand color, white cards on top */
export function HomeNavyStage({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <main className="flex-1 overflow-y-auto relative flex flex-col justify-center" style={{ background: NAVY, borderRadius: '16px 0 0 0', padding: '8px 48px 48px' }} dir="rtl">
      <Watermark size={520} left={-120} bottom={-160} opacity={0.06} />
      <div className="relative" style={{ width: '100%', maxWidth: 900, margin: '0 auto' }}>
        <div className="flex items-end justify-between" style={{ marginBottom: 26 }}>
          <div>
            <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)' }}>{todayLabel()}</p>
            <h1 style={{ fontSize: 34, fontWeight: 600, color: 'white', marginTop: 2 }}>{greeting()}</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={onNewDoc} className="flex items-center gap-2 hover:bg-[#f1f4f9]" style={{ background: 'white', color: NAVY, borderRadius: 6, padding: '9px 16px', fontSize: 14, fontWeight: 600, fontFamily: 'inherit' }}><FilePlus2 className="w-4 h-4" />מסמך חדש</button>
            <button onClick={openFolder} className="flex items-center gap-2 hover:bg-white/10" style={{ color: 'white', border: '1px solid rgba(255,255,255,0.4)', borderRadius: 6, padding: '8px 16px', fontSize: 14, fontFamily: 'inherit' }}><FolderPlus className="w-4 h-4" />תיקייה חדשה</button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-5">
          <ShortList title="עבדתי עליהם לאחרונה" items={recentItems} onOpen={onOpenDoc} />
          <ShortList title="הופצו לאחרונה" items={distItems} onOpen={onOpenDoc} />
        </div>
      </div>
      {folderModal}
    </main>
  );
}

/* ════════════════════ Round 6: K-cards (M) × status board (S) ════════════════════ */
const STATUS = {
  work: { label: 'בעבודה', color: '#d19a2a' },
  approval: { label: 'ממתינים לאישור', color: '#5b7fbf' },
  dist: { label: 'הופצו', color: '#2f7d6d' },
};
function StatusLabel({ s, count, style }: { s: keyof typeof STATUS; count: number; style?: React.CSSProperties }) {
  return (
    <div className="flex items-center gap-2" style={style}>
      <span style={{ width: 8, height: 8, borderRadius: 4, background: STATUS[s].color }} />
      <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>{STATUS[s].label}</span>
      <span style={{ fontSize: 12, color: INK_3 }}>{count}</span>
    </div>
  );
}
function ApprovalCard({ d, onOpen }: { d: typeof IN_APPROVAL[0]; onOpen?: HomeProps['onOpenDoc'] }) {
  return (
    <button onClick={() => onOpen?.(d)} className="flex flex-col text-right bg-white hover:border-[#9fb0c9] transition-colors"
      style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '14px 16px', fontFamily: 'inherit' }}>
      <span style={{ fontSize: 12, color: INK_3 }}>{d.when}</span>
      <span className="truncate w-full" style={{ fontSize: 14, fontWeight: 600, color: INK, marginTop: 8 }}>{d.name}</span>
      <span className="truncate w-full" style={{ fontSize: 12, color: INK_3, marginTop: 2 }}>{d.who}</span>
    </button>
  );
}

/* U — rows: each status is a row of cards; the navy card opens the "in work" row */
export function HomeStatusRows({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  return (
    <Shell>
      <div style={{ marginBottom: 20 }}><Greeting /></div>
      <StatusLabel s="work" count={RECENT3.length} style={{ marginBottom: 10 }} />
      <div className="grid grid-cols-4 gap-4">
        <NavyNewCard onNewDoc={onNewDoc} onNewFolder={openFolder} minHeight={150} />
        {RECENT3.map(d => <DocCard key={d.name} d={d} onOpen={onOpenDoc} />)}
      </div>
      <div className="grid grid-cols-2 gap-6" style={{ marginTop: 28 }}>
        <div>
          <StatusLabel s="approval" count={IN_APPROVAL.length} style={{ marginBottom: 10 }} />
          <div className="flex flex-col gap-3">{IN_APPROVAL.map(d => <ApprovalCard key={d.name} d={d} onOpen={onOpenDoc} />)}</div>
        </div>
        <div>
          <StatusLabel s="dist" count={2} style={{ marginBottom: 10 }} />
          <div className="flex flex-col gap-3">{DIST3.slice(0, 2).map(d => <DistCard key={d.name} d={d} onOpen={onOpenDoc} />)}</div>
        </div>
      </div>
      {folderModal}
    </Shell>
  );
}

/* V — columns: the board from S, built from M's cards; navy card heads "in work" */
export function HomeStatusColumns({ onOpenDoc, onNewDoc }: HomeProps) {
  const { openFolder, folderModal } = useFolderModal();
  const Small = ({ d }: { d: typeof RECENT_DOCS[0] }) => (
    <button onClick={() => onOpenDoc?.(d)} className="flex flex-col text-right bg-white hover:border-[#9fb0c9] transition-colors"
      style={{ border: `1px solid ${LINE}`, borderRadius: 10, padding: '14px 16px', fontFamily: 'inherit' }}>
      <span className="flex justify-between w-full" style={{ fontSize: 12, color: INK_3 }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: NAVY, background: '#e8eef7', borderRadius: 4, padding: '1px 7px' }}>{d.type}</span>
        <span>{d.when}</span>
      </span>
      <span className="truncate w-full" style={{ fontSize: 14, fontWeight: 600, color: INK, marginTop: 8 }}>{d.name}</span>
      <span className="truncate w-full" style={{ fontSize: 12, color: INK_3, marginTop: 2 }}>{d.organization}</span>
    </button>
  );
  return (
    <Shell max={1000}>
      <div style={{ marginBottom: 20 }}><Greeting /></div>
      <div className="grid grid-cols-3 gap-5 items-start">
        <div className="flex flex-col gap-3">
          <StatusLabel s="work" count={RECENT3.length} />
          <NavyNewCard onNewDoc={onNewDoc} onNewFolder={openFolder} minHeight={156} />
          {RECENT3.map(d => <Small key={d.name} d={d} />)}
        </div>
        <div className="flex flex-col gap-3">
          <StatusLabel s="approval" count={IN_APPROVAL.length} />
          {IN_APPROVAL.map(d => <ApprovalCard key={d.name} d={d} onOpen={onOpenDoc} />)}
        </div>
        <div className="flex flex-col gap-3">
          <StatusLabel s="dist" count={DIST3.length} />
          {DIST3.map(d => <DistCard key={d.name} d={d} onOpen={onOpenDoc} />)}
        </div>
      </div>
      {folderModal}
    </Shell>
  );
}
