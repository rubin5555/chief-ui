// Round 2 mockups (not wired): simpler "עורכי סעיפים / מאשרי סעיף" screen + fewer top-left buttons.
// Open with ?pm=r2a … r2f, r2t
import { type ReactNode } from 'react';
import { X, Search, Plus, MoreHorizontal, User, Layers, List, Eye, Network, PenLine, UserCheck, Inbox, LayoutGrid, ChevronDown, ListChecks, Download, Trash2, SlidersHorizontal } from 'lucide-react';

const NAVY = '#1B3A6B';
type Ed = { name: string; id: string; org: string; via: string; kind: 'direct' | 'miraz' | 'list' };
const ED: Record<string, Ed[]> = {
  s1: [{ name: 'שרה לוי', id: '023456789', org: 'ארגון ב׳', via: 'ישיר', kind: 'direct' }, { name: 'אורן שמש', id: '090123456', org: 'ארגון א׳', via: "מיראז' קרבי", kind: 'miraz' }],
  s2: [{ name: 'מירי פרץ', id: '067890123', org: 'ארגון א׳', via: 'ישיר', kind: 'direct' }],
  s3: [{ name: 'שרה לוי', id: '023456789', org: 'ארגון ב׳', via: 'ישיר', kind: 'direct' }, { name: 'דני אברהם', id: '078901234', org: 'ארגון ד׳', via: "מיראז' קרבי", kind: 'miraz' }, { name: 'נועה גרין', id: '101234567', org: 'ארגון ג׳', via: 'רשימת הפצה — מטה מבצעי', kind: 'list' }],
  s4: [], s5: [],
};
const CL = [
  { ch: 'מבוא', items: [{ id: 's1', num: '1', t: 'כללי' }, { id: 's2', num: '2', t: 'אחריות' }] },
  { ch: 'הוראות ביצוע', items: [{ id: 's3', num: '3', t: 'נהלים' }, { id: 's4', num: '4', t: 'דיווח' }] },
  { ch: 'נספחים', items: [{ id: 's5', num: '5', t: 'טפסים' }] },
];
const ALL = CL.flatMap(c => c.items.map(i => ({ ...i, ch: c.ch })));
const VIA_I = { direct: User, miraz: Layers, list: List } as const;
const VIA_C = { direct: ['#EEF1F5', '#475569'], miraz: ['#E6ECF5', NAVY], list: ['#E0F4F1', '#0F766E'] } as const;
const Via = ({ e, label = true }: { e: Ed; label?: boolean }) => {
  const I = VIA_I[e.kind]; const [bg, fg] = VIA_C[e.kind];
  return <span className="flex items-center gap-1.5 min-w-0"><span className="w-[20px] h-[20px] rounded-md flex items-center justify-center flex-shrink-0" style={{ background: bg, color: fg }}><I className="w-3 h-3" /></span>{label && <span className="text-[11px] text-gray-500 truncate">{e.via}</span>}</span>;
};

function Rail({ active = 4 }: { active?: number }) {
  const items: [typeof Eye, string, number, boolean?][] = [[LayoutGrid, 'כל ההרשאות', 9], [Eye, 'צפייה אחרי הפצה', 7], [Eye, 'צפייה לפני הפצה', 1], [Network, 'ניהול פקודה', 2], [PenLine, 'עורכי סעיפים', 5], [UserCheck, 'מאשרי סעיף', 1], [Inbox, 'בקשות הרשאה', 4, true]];
  return (
    <nav className="w-[96px] flex-shrink-0 border-l border-gray-100 bg-gray-50/60 flex flex-col gap-0.5 p-1.5">
      {items.map(([I, l, n, badge], i) => (
        <div key={l}>
          {(i === 1 || i === 6) && <div className="h-px bg-gray-200 mx-3 my-1" />}
          <div className={`flex flex-col items-center gap-1 px-1 py-2 rounded-xl ${i === active ? 'bg-white shadow-sm' : ''}`}>
            <span className={`relative w-8 h-8 rounded-[10px] flex items-center justify-center ${i === active ? 'bg-[#EEF4FF] text-[#1B3A6B]' : 'text-gray-400'}`}>
              <I className="w-4 h-4" />
              <span className={`absolute -top-1.5 -left-2 min-w-[16px] h-4 px-1 rounded-full text-[9.5px] font-bold flex items-center justify-center ${i === active || badge ? 'bg-[#1B3A6B] text-white' : 'bg-gray-200 text-gray-600'}`}>{n}</span>
            </span>
            <span className={`text-[10.5px] leading-tight text-center ${i === active ? 'font-bold text-gray-900' : 'font-medium text-gray-500'}`}>{l}</span>
          </div>
        </div>
      ))}
    </nav>
  );
}

function Frame({ children, toolbar, title = 'עורכי סעיפים', sub = 'עורכים את הסעיף שקיבלו, כשהפקודה ״בהכנה״.', menu }: { children: ReactNode; toolbar: ReactNode; title?: string; sub?: string; menu?: ReactNode }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.45)', zIndex: 99999 }}>
      <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col" dir="rtl" style={{ width: 1200, height: 660 }}>
        <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 flex-shrink-0">
          <h2 className="text-sm font-semibold text-gray-900">הרשאות מסמך</h2><X className="w-4 h-4 text-gray-400" />
        </div>
        <div className="flex flex-1 min-h-0">
          <Rail />
          <div className="relative flex-1 flex flex-col min-w-0">
            <div className="flex items-center justify-between gap-4 px-5 py-3 border-b border-gray-100 flex-shrink-0">
              <div className="min-w-0"><p className="text-sm font-semibold text-gray-900">{title}</p><p className="text-[11px] text-gray-500 mt-0.5">{sub}</p></div>
              <div className="flex items-center gap-2 flex-shrink-0">{toolbar}</div>
            </div>
            {children}
            {menu}
          </div>
        </div>
        <div className="border-t border-gray-100 px-6 py-3 flex items-center justify-between flex-shrink-0">
          <span className="px-2 py-2 text-sm text-gray-400">ביטול</span>
          <span className="px-6 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: NAVY }}>אישור</span>
        </div>
      </div>
    </div>
  );
}

const Srch = ({ w = 170, ph = 'חיפוש אדם או סעיף...' }: { w?: number; ph?: string }) => (
  <span className="relative flex items-center" style={{ width: w }}><Search className="absolute right-2.5 w-3.5 h-3.5 text-gray-400" /><span className="w-full pr-8 pl-2 py-1.5 border border-gray-200 rounded-xl text-xs text-gray-400 truncate">{ph}</span></span>
);
const Add = ({ l = 'הוספת עורכים' }: { l?: string }) => <span className="flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold text-white whitespace-nowrap" style={{ background: NAVY }}><Plus className="w-3.5 h-3.5" />{l}</span>;
const Dots = () => <span className="p-2 rounded-xl text-gray-500 border border-gray-200"><MoreHorizontal className="w-4 h-4" /></span>;
const Menu = ({ top = 58 }: { top?: number }) => (
  <div className="absolute left-5 bg-white rounded-xl shadow-lg border border-gray-100 py-1 w-48 text-xs text-gray-700 z-10" style={{ top }}>
    {[[Layers, 'תצוגה לפי מקור'], [ListChecks, 'בחירה מרובה להסרה'], [Download, 'ייצוא ל-Word'], [Download, 'ייצוא ל-Excel']].map(([I, t], i) => {
      const Ic = I as typeof Layers;
      return <div key={t as string} className={`flex items-center gap-2 px-3 py-2 ${i === 2 ? 'border-t border-gray-100' : ''}`}><Ic className="w-3.5 h-3.5 text-gray-400" />{t as string}</div>;
    })}
  </div>
);
const Chip = ({ e, x = true }: { e: Ed; x?: boolean }) => (
  <span className="inline-flex items-center gap-1.5 pr-1 pl-2 py-0.5 rounded-full bg-gray-100 text-xs text-gray-700"><Via e={e} label={false} />{e.name}{x && <X className="w-3 h-3 text-gray-400" />}</span>
);

/* r2a — accordion: one list of sections, open shows people; no tree, no checkboxes */
function R2A() {
  return (
    <Frame toolbar={<><Srch /><Add /></>}>
      <div className="flex-1 overflow-hidden px-5 py-3">
        {CL.map(c => (
          <div key={c.ch} className="mb-2">
            <p className="text-[11px] font-bold px-1 pb-1.5" style={{ color: NAVY }}>{c.ch}</p>
            {c.items.map(s => {
              const ppl = ED[s.id]; const open = s.id === 's3';
              return (
                <div key={s.id} className="rounded-xl border border-gray-100 mb-1.5 overflow-hidden">
                  <div className={`flex items-center gap-3 px-4 py-2.5 ${open ? 'bg-[#F7F9FC]' : ''}`}>
                    <ChevronDown className={`w-3.5 h-3.5 text-gray-400 ${open ? '' : 'rotate-90'}`} />
                    <span className="text-sm font-bold tabular-nums w-4" style={{ color: ppl.length ? NAVY : '#9ca3af' }}>{s.num}</span>
                    <span className={`text-sm ${ppl.length ? 'text-gray-800 font-medium' : 'text-gray-400'}`}>{s.t}</span>
                    <span className="flex-1 text-[12px] text-gray-500 truncate">{!open && (ppl.length ? ppl.map(p => p.name).join(', ') : 'אין עורכים')}</span>
                    <span className="text-[11px] text-gray-400 tabular-nums">{ppl.length || ''}</span>
                  </div>
                  {open && ppl.map(p => (
                    <div key={p.id} className="grid items-center pr-14 pl-4 py-2 border-t border-gray-50" style={{ gridTemplateColumns: '1fr 100px 80px 200px 24px' }}>
                      <span className="text-xs font-medium text-gray-800">{p.name}</span><span className="text-xs text-gray-500 tabular-nums">{p.id}</span><span className="text-xs text-gray-500">{p.org}</span><Via e={p} /><Trash2 className="w-3.5 h-3.5 text-gray-300" />
                    </div>
                  ))}
                  {open && <div className="pr-14 py-2 border-t border-gray-50 text-xs font-semibold flex items-center gap-1" style={{ color: NAVY }}><Plus className="w-3.5 h-3.5" />הוספה לסעיף 3</div>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* r2b — section rows with name chips (all visible at once) */
function R2B({ menu }: { menu?: boolean }) {
  return (
    <Frame toolbar={<><Srch /><Dots /><Add /></>} menu={menu ? <Menu /> : undefined}>
      <div className="flex-1 overflow-hidden px-5 py-3">
        {CL.map(c => (
          <div key={c.ch}>
            <p className="text-[11px] font-bold px-1 pt-2 pb-1" style={{ color: NAVY }}>{c.ch}</p>
            {c.items.map(s => {
              const ppl = ED[s.id];
              return (
                <div key={s.id} className="flex items-center gap-3 px-3 py-2.5 border-b border-gray-50">
                  <span className="text-sm font-bold tabular-nums w-4" style={{ color: ppl.length ? NAVY : '#9ca3af' }}>{s.num}</span>
                  <span className={`w-28 text-sm ${ppl.length ? 'text-gray-800 font-medium' : 'text-gray-400'}`}>{s.t}</span>
                  <span className="flex-1 flex flex-wrap gap-1.5">{ppl.length ? ppl.map(p => <Chip key={p.id} e={p} />) : <span className="text-xs text-gray-400">אין עורכים</span>}</span>
                  <span className="w-7 h-7 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400"><Plus className="w-3.5 h-3.5" /></span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </Frame>
  );
}

/* r2c — keep side list, but quiet: no checkboxes/dots/banner; add sits in the detail header */
function R2C() {
  const focus = ALL[2];
  return (
    <Frame toolbar={<><Srch w={190} /><Dots /></>}>
      <div className="flex-1 flex min-h-0">
        <div className="w-[260px] flex-shrink-0 border-l border-gray-100 py-2 overflow-hidden">
          {CL.map(c => (
            <div key={c.ch}>
              <p className="px-5 pt-3 pb-1 text-[11px] font-semibold text-gray-400">{c.ch}</p>
              {c.items.map(s => {
                const n = ED[s.id].length; const on = s.id === focus.id;
                return (
                  <div key={s.id} className={`mx-2 flex items-center gap-2.5 px-3 py-2 rounded-lg ${on ? 'bg-[#EEF4FF]' : ''}`}>
                    <span className="text-xs font-bold tabular-nums w-3" style={{ color: on || n ? NAVY : '#9ca3af' }}>{s.num}</span>
                    <span className={`flex-1 text-[13px] ${on ? 'font-semibold' : n ? 'text-gray-700' : 'text-gray-400'}`} style={on ? { color: NAVY } : undefined}>{s.t}</span>
                    <span className="text-[11px] text-gray-400 tabular-nums">{n || '—'}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between px-5 py-3.5">
            <p className="text-sm font-bold text-gray-900"><span className="tabular-nums" style={{ color: NAVY }}>3</span> נהלים <span className="font-normal text-xs text-gray-500">· 3 עורכים</span></p>
            <Add l="הוספה לסעיף" />
          </div>
          <div className="grid px-5 py-2 text-[11px] font-semibold text-gray-400 border-y border-gray-100" style={{ gridTemplateColumns: '1fr 100px 80px 200px 24px' }}><span>שם</span><span>תעודת זהות</span><span>ארגון</span><span>מקור</span><span /></div>
          {ED.s3.map(p => (
            <div key={p.id} className="grid items-center px-5 py-2.5 border-b border-gray-50" style={{ gridTemplateColumns: '1fr 100px 80px 200px 24px' }}>
              <span className="text-[13px] font-medium text-gray-800">{p.name}</span><span className="text-xs text-gray-500 tabular-nums">{p.id}</span><span className="text-xs text-gray-500">{p.org}</span><Via e={p} /><Trash2 className="w-3.5 h-3.5 text-gray-300" />
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* r2d — by person: one table, sections as small number tags */
function R2D() {
  const people: { e: Ed; s: string[] }[] = [
    { e: ED.s1[0], s: ['1', '3'] }, { e: ED.s1[1], s: ['1'] }, { e: ED.s2[0], s: ['2'] }, { e: ED.s3[1], s: ['3'] }, { e: ED.s3[2], s: ['3'] },
  ];
  const cols = '1fr 100px 80px 200px 220px 24px';
  return (
    <Frame toolbar={<><Srch /><Add /></>}>
      <div className="px-5 py-2.5 flex items-center gap-2 text-xs text-gray-500 border-b border-gray-100">
        <span className="px-2.5 py-1 rounded-full font-semibold text-white" style={{ background: NAVY }}>כל הסעיפים</span>
        {ALL.map(s => <span key={s.id} className={`px-2.5 py-1 rounded-full ${ED[s.id].length ? 'bg-gray-100 text-gray-700' : 'text-gray-300'}`}>{s.num}. {s.t}</span>)}
      </div>
      <div className="grid px-5 py-2 text-[11px] font-semibold text-gray-400 border-b border-gray-100" style={{ gridTemplateColumns: cols }}><span>שם</span><span>תעודת זהות</span><span>ארגון</span><span>מקור</span><span>סעיפים</span><span /></div>
      {people.map(({ e, s }) => (
        <div key={e.id} className="grid items-center px-5 py-2.5 border-b border-gray-50" style={{ gridTemplateColumns: cols }}>
          <span className="text-[13px] font-medium text-gray-800">{e.name}</span><span className="text-xs text-gray-500 tabular-nums">{e.id}</span><span className="text-xs text-gray-500">{e.org}</span><Via e={e} />
          <span className="flex gap-1">{s.map(n => <span key={n} className="min-w-[22px] h-[22px] px-1.5 rounded-md text-[11px] font-bold flex items-center justify-center bg-[#EEF4FF]" style={{ color: NAVY }}>{n}</span>)}</span>
          <Trash2 className="w-3.5 h-3.5 text-gray-300" />
        </div>
      ))}
    </Frame>
  );
}

/* r2e — editors + approvers merged into one "סעיפים" tab, a two-column table */
function R2E() {
  const AP: Record<string, string[]> = { s3: ['אבי כהן'] };
  const cols = '190px 1fr 1fr';
  return (
    <Frame title="עורכים ומאשרים לפי סעיף" sub="מאשר סעיף יכול גם לערוך אותו." toolbar={<><Srch /><Dots /></>}>
      <div className="grid px-6 py-2 text-[11px] font-semibold text-gray-400 border-b border-gray-100" style={{ gridTemplateColumns: cols }}>
        <span>סעיף</span><span className="flex items-center gap-1"><PenLine className="w-3 h-3" />עורכים</span><span className="flex items-center gap-1"><UserCheck className="w-3 h-3" />מאשרים</span>
      </div>
      {CL.map(c => (
        <div key={c.ch}>
          <p className="px-6 pt-3 pb-1 text-[11px] font-bold" style={{ color: NAVY }}>{c.ch}</p>
          {c.items.map(s => (
            <div key={s.id} className="grid items-center px-6 py-2.5 border-b border-gray-50" style={{ gridTemplateColumns: cols }}>
              <span className="flex items-center gap-2"><span className="text-sm font-bold tabular-nums w-4" style={{ color: NAVY }}>{s.num}</span><span className="text-sm text-gray-800">{s.t}</span></span>
              <span className="flex flex-wrap items-center gap-1.5">{ED[s.id].map(p => <span key={p.id} className="px-2 py-0.5 rounded-full bg-gray-100 text-xs text-gray-700">{p.name}</span>)}<span className="w-6 h-6 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400"><Plus className="w-3 h-3" /></span></span>
              <span className="flex flex-wrap items-center gap-1.5">{(AP[s.id] ?? []).map(n => <span key={n} className="px-2 py-0.5 rounded-full bg-[#EEF4FF] text-xs" style={{ color: NAVY }}>{n}</span>)}<span className="w-6 h-6 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400"><Plus className="w-3 h-3" /></span></span>
            </div>
          ))}
        </div>
      ))}
    </Frame>
  );
}

/* r2f — chips view + the ⋯ menu open, to show where the removed buttons went */
function R2F() { return <R2B menu />; }

/* r2t — toolbar options side by side */
function R2T() {
  const Row = ({ k, label, children }: { k: string; label: string; children: ReactNode }) => (
    <div className="flex items-center gap-6 px-6 py-5 border-b border-gray-100">
      <span className="w-6 text-sm font-bold" style={{ color: NAVY }}>{k}</span>
      <span className="w-56 text-xs text-gray-500">{label}</span>
      <span className="flex-1 flex items-center justify-end gap-2" dir="rtl">{children}</span>
    </div>
  );
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-100" style={{ zIndex: 99999 }}>
      <div className="bg-white rounded-3xl shadow-xl w-[1100px]" dir="rtl">
        <p className="px-6 pt-5 pb-2 text-sm font-semibold text-gray-900">שורת הכפתורים בשמאל למעלה, עורכי סעיפים</p>
        <Row k="—" label="היום: 5 פקדים">
          <span className="inline-flex bg-gray-100 rounded-[10px] p-[3px] gap-0.5"><span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs bg-white font-semibold shadow-sm" style={{ color: NAVY }}><List className="w-3 h-3" />כל האנשים</span><span className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-gray-500"><Layers className="w-3 h-3" />לפי מקור</span></span>
          <Srch w={160} ph="חיפוש..." />
          <span className="p-2 text-gray-400"><Download className="w-4 h-4" /></span>
          <span className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-gray-200 text-gray-700"><ListChecks className="w-3.5 h-3.5" />בחירה</span>
          <Add l="הוספה ל־1" />
        </Row>
        <Row k="1" label="חיפוש + הוספה. השאר בתפריט ⋯"><Srch /><Dots /><Add /></Row>
        <Row k="2" label="רק הוספה. החיפוש עובר לאייקון שנפתח"><span className="p-2 rounded-xl text-gray-500 border border-gray-200"><Search className="w-4 h-4" /></span><Dots /><Add /></Row>
        <Row k="3" label="חיפוש + כפתור תצוגה אחד (מקור, בחירה, ייצוא)"><Srch /><span className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border border-gray-200 text-gray-700"><SlidersHorizontal className="w-3.5 h-3.5" />תצוגה<ChevronDown className="w-3 h-3 text-gray-400" /></span><Add /></Row>
        <Row k="4" label="הוספה ליד כל סעיף. למעלה רק חיפוש"><Srch w={240} /></Row>
        <Row k="5" label="בחירה מופיעה רק כשמסמנים שורה (פס פעולות מתחתית)"><Srch /><Add /><span className="mr-6 flex items-center gap-3 px-4 py-2 rounded-xl text-xs text-white" style={{ background: '#111827' }}>2 נבחרו<span className="flex items-center gap-1"><Trash2 className="w-3.5 h-3.5" />הסרה</span><X className="w-3.5 h-3.5 text-gray-400" /></span></Row>
        <div className="h-3" />
      </div>
    </div>
  );
}

export const CLAUSE_MOCKS: Record<string, () => ReactNode> = { r2a: R2A, r2b: R2B, r2c: R2C, r2d: R2D, r2e: R2E, r2f: R2F, r2t: R2T };
