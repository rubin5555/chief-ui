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
