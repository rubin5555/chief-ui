// Visual mockups only (not wired): ways to split the crowded "הרשאות מסמך" dialog.
// Open with ?pm=a … ?pm=f
import { type ReactNode } from 'react';
import { CLAUSE_MOCKS } from './PermClauseMockups';
import { X, Search, Plus, MoreHorizontal, User, Users, Layers, List, Eye, Network, PenLine, UserCheck, Inbox, ChevronLeft, ChevronDown, ArrowRight, Info, Check, Phone, Clock } from 'lucide-react';

const NAVY = '#1B3A6B';

type P = { name: string; id: string; org: string; via: string; viaKind: 'direct' | 'miraz' | 'list' };
const VIEWERS: P[] = [
  { name: 'דני אברהם', id: '078901234', org: 'ארגון ד׳', via: 'ישיר', viaKind: 'direct' },
  { name: 'אורן שמש', id: '090123456', org: 'ארגון א׳', via: 'ישיר', viaKind: 'direct' },
  { name: 'אבי כהן', id: '012345678', org: 'ארגון א׳', via: "מיראז' קרבי", viaKind: 'miraz' },
  { name: 'מירי פרץ', id: '067890123', org: 'ארגון א׳', via: "מיראז' קרבי", viaKind: 'miraz' },
  { name: 'יעקב בן-דוד', id: '112345678', org: 'ארגון א׳', via: "מיראז' קרבי", viaKind: 'miraz' },
  { name: 'שרה לוי', id: '023456789', org: 'ארגון ב׳', via: 'רשימת הפצה — מטה מבצעי', viaKind: 'list' },
  { name: 'משה ישראלי', id: '034567890', org: 'ארגון א׳', via: 'רשימת הפצה — מטה מבצעי', viaKind: 'list' },
];
const VIA_ICON = { direct: User, miraz: Layers, list: List } as const;
const VIA_COLOR = { direct: ['#EEF1F5', '#475569'], miraz: ['#E6ECF5', NAVY], list: ['#E0F4F1', '#0F766E'] } as const;

function ViaCell({ p }: { p: P }) {
  const I = VIA_ICON[p.viaKind]; const [bg, fg] = VIA_COLOR[p.viaKind];
  return (
    <span className="flex items-center gap-1.5 min-w-0">
      <span className="w-[22px] h-[22px] rounded-md flex items-center justify-center flex-shrink-0" style={{ background: bg, color: fg }}><I className="w-3 h-3" /></span>
      <span className="text-[11px] text-gray-600 truncate">{p.via}</span>
    </span>
  );
}

function PeopleTable({ rows = VIEWERS, via = true, extra }: { rows?: P[]; via?: boolean; extra?: (p: P) => ReactNode }) {
  const cols = `1fr 110px 90px ${via ? '200px ' : ''}${extra ? '170px ' : ''}28px`;
  return (
    <div className="flex-1 overflow-hidden">
      <div className="grid items-center px-6 py-2 text-[11px] font-semibold text-gray-400 border-b border-gray-100" style={{ gridTemplateColumns: cols, columnGap: 10 }}>
        <span>שם</span><span className="text-center">תעודת זהות</span><span className="text-center">ארגון</span>{via && <span>מקור</span>}{extra && <span>הרשאה</span>}<span />
      </div>
      {rows.map(p => (
        <div key={p.id + p.name} className="grid items-center px-6 py-2.5 border-b border-gray-50" style={{ gridTemplateColumns: cols, columnGap: 10 }}>
          <span className="text-[13px] font-medium text-gray-800 truncate">{p.name}</span>
          <span className="text-center text-xs text-gray-500 tabular-nums">{p.id}</span>
          <span className="text-center text-xs text-gray-500">{p.org}</span>
          {via && <ViaCell p={p} />}
          {extra && extra(p)}
          <span className="flex justify-center text-gray-300"><X className="w-3.5 h-3.5" /></span>
        </div>
      ))}
    </div>
  );
}

function Shell({ title, w = 1100, h = 640, children, footer = true, back }: { title: ReactNode; w?: number; h?: number; children: ReactNode; footer?: boolean; back?: string }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.45)', zIndex: 99999 }}>
      <div className="relative bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col" dir="rtl" style={{ width: w, height: h }}>
        <div className="flex items-center justify-between px-6 h-14 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            {back && <><span className="flex items-center gap-1 text-sm text-gray-400"><ArrowRight className="w-4 h-4" />{back}</span><span className="text-gray-300">/</span></>}
            <h2 className="text-[15px] font-semibold text-gray-900">{title}</h2>
          </div>
          <X className="w-4 h-4 text-gray-400" />
        </div>
        <div className="flex-1 flex flex-col min-h-0">{children}</div>
        {footer && (
          <div className="border-t border-gray-100 px-6 py-3 flex items-center justify-between flex-shrink-0">
            <span className="text-sm text-gray-400 px-2">ביטול</span>
            <span className="px-6 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: NAVY }}>אישור</span>
          </div>
        )}
      </div>
    </div>
  );
}

const AddBtn = ({ label = 'הוספה' }: { label?: string }) => (
  <span className="flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold text-white whitespace-nowrap" style={{ background: NAVY }}><Plus className="w-3.5 h-3.5" />{label}</span>
);
const SearchBox = ({ w = 180, ph = 'חיפוש...' }: { w?: number; ph?: string }) => (
  <span className="relative flex items-center" style={{ width: w }}>
    <Search className="absolute right-2.5 w-3.5 h-3.5 text-gray-400" />
    <span className="w-full pr-8 pl-2 py-1.5 border border-gray-200 rounded-xl text-xs text-gray-400">{ph}</span>
  </span>
);
const More = () => <span className="p-2 rounded-xl text-gray-400 border border-gray-200"><MoreHorizontal className="w-4 h-4" /></span>;
const Count = ({ n, dark }: { n: number; dark?: boolean }) => (
  <span className={`text-[10px] min-w-[18px] h-[18px] px-1.5 rounded-full inline-flex items-center justify-center font-semibold ${dark ? 'text-white' : 'bg-gray-100 text-gray-500'}`} style={dark ? { background: NAVY } : undefined}>{n}</span>
);

function TopTabs({ tabs, active }: { tabs: { label: string; n?: number; badge?: boolean }[]; active: number }) {
  return (
    <div className="flex gap-6 px-6 border-b border-gray-100 flex-shrink-0">
      {tabs.map((t, i) => (
        <span key={t.label} className={`relative py-3 text-sm flex items-center gap-1.5 ${i === active ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>
          {t.label}{t.n !== undefined && <Count n={t.n} dark={t.badge || i === active} />}
          {i === active && <span className="absolute bottom-0 inset-x-0 h-0.5 rounded-full" style={{ background: NAVY }} />}
        </span>
      ))}
    </div>
  );
}

function Pills({ items, active }: { items: string[]; active: number }) {
  return (
    <span className="inline-flex bg-gray-100 rounded-[10px] p-[3px] gap-0.5">
      {items.map((t, i) => <span key={t} className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap ${i === active ? 'bg-white font-semibold shadow-sm' : 'text-gray-500'}`} style={i === active ? { color: NAVY } : undefined}>{t}</span>)}
    </span>
  );
}

/* A — three tabs by purpose */
function VariantA() {
  return (
    <Shell title="הרשאות מסמך">
      <TopTabs active={0} tabs={[{ label: 'מי צופה', n: 8 }, { label: 'מי עורך ומאשר', n: 4 }, { label: 'בקשות הרשאה', n: 4, badge: true }]} />
      <div className="flex items-center justify-between px-6 py-3.5 flex-shrink-0">
        <Pills items={['אחרי הפצה · 7', 'לפני הפצה · 1']} active={0} />
        <div className="flex items-center gap-2"><SearchBox /><More /><AddBtn /></div>
      </div>
      <PeopleTable />
    </Shell>
  );
}

/* B — overview cards, then one focused screen per card */
function Card({ Icon, title, desc, n, names, note }: { Icon: typeof Eye; title: string; desc: string; n: number; names: string[]; note?: string }) {
  return (
    <div className="rounded-2xl border border-gray-200 p-5 flex flex-col gap-3 hover:border-gray-300">
      <div className="flex items-center gap-2.5">
        <span className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#EEF4FF]" style={{ color: NAVY }}><Icon className="w-4 h-4" /></span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900">{title}</p>
          <p className="text-[11px] text-gray-500 truncate">{desc}</p>
        </div>
        <ChevronLeft className="w-4 h-4 text-gray-300" />
      </div>
      <div className="flex items-baseline gap-1.5"><span className="text-2xl font-bold tabular-nums" style={{ color: NAVY }}>{n}</span><span className="text-xs text-gray-500">אנשים{note ? ` · ${note}` : ''}</span></div>
      <p className="text-[11.5px] text-gray-500 truncate">{names.join(', ')}{n > names.length ? ` ועוד ${n - names.length}` : ''}</p>
    </div>
  );
}
function VariantB() {
  return (
    <Shell title="הרשאות מסמך" h={600}>
      <div className="px-6 pt-5 flex-shrink-0">
        <div className="flex items-center gap-3 rounded-2xl px-4 py-3 bg-[#FFF8EB] border border-[#F4E2BC]">
          <Inbox className="w-4 h-4 text-amber-700" />
          <span className="text-sm text-amber-900 flex-1"><b>4 בקשות הרשאה</b> ממתינות לטיפול</span>
          <span className="text-xs font-semibold text-amber-800 flex items-center gap-0.5">לטיפול<ChevronLeft className="w-3.5 h-3.5" /></span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 p-6">
        <Card Icon={Eye} title="צפייה לאחר הפצה" desc="רואים את הפקודה אחרי שהופצה" n={7} names={['דני אברהם', 'אורן שמש', 'אבי כהן']} />
        <Card Icon={Eye} title="צפייה לפני הפצה" desc="רואים טיוטות ומייצאים ל-Word/PDF" n={1} names={['משה ישראלי']} />
        <Card Icon={Network} title="ניהול פקודה" desc="עורכים ומאשרים הכל, משנים סדר" n={2} names={['יונתן מור (אני)', 'אבי כהן']} />
        <Card Icon={PenLine} title="עורכי סעיפים" desc="עורכים סעיפים מסוימים" n={2} note="3 סעיפים" names={['שרה לוי', 'מירי פרץ']} />
        <Card Icon={UserCheck} title="מאשרי סעיף" desc="מאשרים סעיפים מסוימים" n={1} note="סעיף 3" names={['אבי כהן']} />
        <div className="rounded-2xl border border-dashed border-gray-200 p-5 flex flex-col items-center justify-center gap-1.5 text-center">
          <Users className="w-5 h-5 text-gray-300" />
          <p className="text-sm font-semibold text-gray-700">כל האנשים במסמך</p>
          <p className="text-[11px] text-gray-500">8 אנשים · רשימה אחת עם כל ההרשאות של כל אחד</p>
        </div>
      </div>
    </Shell>
  );
}
function VariantB2() {
  return (
    <Shell title="צפייה לאחר הפצה" back="הרשאות מסמך" h={600}>
      <div className="flex items-center justify-between px-6 py-3.5 flex-shrink-0">
        <p className="text-xs text-gray-500">7 אנשים יכולים לצפות בתוכן הפקודה לאחר הפצתה.</p>
        <div className="flex items-center gap-2"><SearchBox /><More /><AddBtn /></div>
      </div>
      <PeopleTable />
    </Shell>
  );
}

/* C — split into separate entry points from the toolbar */
function VariantC() {
  return (
    <div className="fixed inset-0" style={{ zIndex: 99999 }}>
      <div className="absolute inset-0 bg-black/10" />
      <div className="absolute bg-white rounded-2xl shadow-xl border border-gray-100 w-[290px] p-1.5" dir="rtl" style={{ top: 58, left: 800 }}>
        <p className="px-3 pt-2 pb-1.5 text-[11px] font-semibold text-gray-400">הרשאות</p>
        {[
          { I: Eye, t: 'מי יכול לצפות', s: '8 אנשים · אחרי הפצה ולפני הפצה' },
          { I: PenLine, t: 'מי עורך ומאשר', s: 'ניהול פקודה, עורכים ומאשרים לפי סעיף' },
          { I: Inbox, t: 'בקשות הרשאה', s: 'ממתינות לטיפול', n: 4 },
        ].map(({ I, t, s, n }) => (
          <div key={t} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 first:bg-gray-50">
            <span className="w-8 h-8 rounded-lg bg-[#EEF4FF] flex items-center justify-center" style={{ color: NAVY }}><I className="w-4 h-4" /></span>
            <div className="flex-1 min-w-0"><p className="text-sm font-medium text-gray-800">{t}</p><p className="text-[11px] text-gray-500 truncate">{s}</p></div>
            {n && <Count n={n} dark />}
          </div>
        ))}
      </div>
    </div>
  );
}
function VariantC2() {
  return (
    <Shell title="מי עורך ומאשר" w={980} h={600}>
      <TopTabs active={1} tabs={[{ label: 'ניהול פקודה', n: 2 }, { label: 'עורכי סעיפים', n: 2 }, { label: 'מאשרי סעיף', n: 1 }]} />
      <div className="flex items-center justify-between px-6 py-3.5 flex-shrink-0">
        <p className="text-xs text-gray-500">עורכים רק את הסעיפים שקיבלו, כשהפקודה ״בהכנה״.</p>
        <div className="flex items-center gap-2"><SearchBox /><AddBtn /></div>
      </div>
      <div className="px-6 flex flex-col gap-2.5 overflow-hidden">
        {[
          { num: '1', t: 'כללי', ch: 'מבוא', ppl: ['שרה לוי'] },
          { num: '2', t: 'אחריות', ch: 'מבוא', ppl: ['מירי פרץ'] },
          { num: '3', t: 'נהלים', ch: 'הוראות ביצוע', ppl: ['שרה לוי'] },
          { num: '4', t: 'דיווח', ch: 'הוראות ביצוע', ppl: [] },
          { num: '5', t: 'טפסים', ch: 'נספחים', ppl: [] },
        ].map(r => (
          <div key={r.num} className="flex items-center gap-3 rounded-xl border border-gray-100 px-4 py-3">
            <span className="text-sm font-bold tabular-nums w-5" style={{ color: r.ppl.length ? NAVY : '#9ca3af' }}>{r.num}</span>
            <div className="w-40"><p className={`text-sm ${r.ppl.length ? 'font-semibold text-gray-800' : 'text-gray-400'}`}>{r.t}</p><p className="text-[11px] text-gray-400">{r.ch}</p></div>
            <div className="flex-1 flex flex-wrap gap-1.5">
              {r.ppl.length ? r.ppl.map(n => <span key={n} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 text-xs text-gray-700">{n}<X className="w-3 h-3 text-gray-400" /></span>)
                : <span className="text-xs text-gray-400">אין עורכים</span>}
            </div>
            <span className="text-xs font-semibold flex items-center gap-1" style={{ color: NAVY }}><Plus className="w-3.5 h-3.5" />עורך</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* D — one matrix for sections (editors + approvers together) */
function Chip({ n, tone = 'gray' }: { n: string; tone?: 'gray' | 'blue' }) {
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11.5px] ${tone === 'blue' ? 'bg-[#EEF4FF] text-[#1B3A6B]' : 'bg-gray-100 text-gray-700'}`}>{n}</span>;
}
function VariantD() {
  const rows = [
    { ch: 'מבוא' },
    { num: '1', t: 'כללי', ed: ['שרה לוי'], ap: [] },
    { num: '2', t: 'אחריות', ed: ['מירי פרץ'], ap: [] },
    { ch: 'הוראות ביצוע' },
    { num: '3', t: 'נהלים', ed: ['שרה לוי'], ap: ['אבי כהן'] },
    { num: '4', t: 'דיווח', ed: [], ap: [] },
    { ch: 'נספחים' },
    { num: '5', t: 'טפסים', ed: [], ap: [] },
  ] as ({ ch: string } | { num: string; t: string; ed: string[]; ap: string[] })[];
  const cols = '220px 1fr 1fr';
  return (
    <Shell title="הרשאות מסמך">
      <TopTabs active={2} tabs={[{ label: 'צפייה', n: 8 }, { label: 'ניהול פקודה', n: 2 }, { label: 'עריכה ואישור סעיפים', n: 3 }, { label: 'בקשות', n: 4, badge: true }]} />
      <div className="flex items-center justify-between px-6 py-3.5 flex-shrink-0">
        <p className="text-xs text-gray-500">לכל סעיף: מי עורך ומי מאשר. מאשר יכול גם לערוך.</p>
        <SearchBox ph="חיפוש סעיף או אדם..." w={220} />
      </div>
      <div className="mx-6 rounded-2xl border border-gray-100 overflow-hidden">
        <div className="grid px-5 py-2 text-[11px] font-semibold text-gray-400 bg-gray-50 border-b border-gray-100" style={{ gridTemplateColumns: cols }}>
          <span>סעיף</span><span className="flex items-center gap-1"><PenLine className="w-3 h-3" />עורכים</span><span className="flex items-center gap-1"><UserCheck className="w-3 h-3" />מאשרים</span>
        </div>
        {rows.map((r, i) => 'ch' in r ? (
          <div key={i} className="px-5 pt-3 pb-1 text-[11px] font-bold" style={{ color: NAVY }}>{r.ch}</div>
        ) : (
          <div key={i} className="grid items-center px-5 py-2.5 border-b border-gray-50 last:border-0" style={{ gridTemplateColumns: cols }}>
            <span className="flex items-center gap-2"><span className="text-sm font-bold tabular-nums w-4" style={{ color: NAVY }}>{r.num}</span><span className="text-sm text-gray-800">{r.t}</span></span>
            <span className="flex flex-wrap items-center gap-1.5">{r.ed.map(n => <Chip key={n} n={n} />)}<span className="w-6 h-6 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400"><Plus className="w-3 h-3" /></span></span>
            <span className="flex flex-wrap items-center gap-1.5">{r.ap.map(n => <Chip key={n} n={n} tone="blue" />)}<span className="w-6 h-6 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400"><Plus className="w-3 h-3" /></span></span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* E — one people list, role per person (share-dialog pattern) */
function VariantE() {
  const ppl: { n: string; sub: string; role: string; me?: boolean }[] = [
    { n: 'יונתן מור', sub: 'ארגון א׳ · ישיר', role: 'מנהל פקודה', me: true },
    { n: 'אבי כהן', sub: "ארגון א׳ · מיראז' קרבי", role: 'מנהל פקודה' },
    { n: 'שרה לוי', sub: 'ארגון ב׳ · רשימת הפצה — מטה מבצעי', role: 'עורכת · סעיפים 1, 3' },
    { n: 'מירי פרץ', sub: "ארגון א׳ · מיראז' קרבי", role: 'עורכת · סעיף 2' },
    { n: 'משה ישראלי', sub: 'ארגון א׳ · רשימת הפצה — מטה מבצעי', role: 'צופה לפני הפצה' },
    { n: 'דני אברהם', sub: 'ארגון ד׳ · ישיר', role: 'צופה' },
    { n: 'אורן שמש', sub: 'ארגון א׳ · ישיר', role: 'צופה' },
  ];
  return (
    <Shell title="הרשאות מסמך" w={780} h={720}>
      <div className="px-6 pt-5 pb-3 flex items-center gap-2 flex-shrink-0">
        <span className="relative flex-1 flex items-center">
          <Search className="absolute right-3 w-4 h-4 text-gray-400" />
          <span className="w-full pr-9 pl-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-400">הוספת אנשים, קבוצות או רשימות...</span>
        </span>
        <span className="flex items-center gap-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 whitespace-nowrap">צופה<ChevronDown className="w-3.5 h-3.5 text-gray-400" /></span>
        <AddBtn />
      </div>
      <div className="mx-6 mb-3 flex items-center gap-2 rounded-xl px-3.5 py-2.5 bg-[#F6F8FC] flex-shrink-0">
        <Inbox className="w-4 h-4" style={{ color: NAVY }} />
        <span className="text-[13px] text-gray-700 flex-1">4 אנשים ביקשו גישה לצפייה</span>
        <span className="text-xs font-semibold" style={{ color: NAVY }}>הצגה</span>
      </div>
      <div className="px-6 pb-2 flex items-center gap-1.5 flex-shrink-0">
        {['הכל 8', 'צופים 7', 'מנהלים 2', 'עורכים 2', 'מאשרים 1'].map((t, i) => (
          <span key={t} className={`px-3 py-1 rounded-full text-xs ${i === 0 ? 'text-white font-semibold' : 'bg-gray-100 text-gray-600'}`} style={i === 0 ? { background: NAVY } : undefined}>{t}</span>
        ))}
      </div>
      <div className="flex-1 overflow-hidden px-3">
        {ppl.map(p => (
          <div key={p.n} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50">
            <span className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-600">{p.n[0]}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 flex items-center gap-1.5">{p.n}{p.me && <span className="px-1.5 rounded text-[10px] font-semibold bg-[#EEF4FF]" style={{ color: NAVY }}>אני</span>}</p>
              <p className="text-[11px] text-gray-400 truncate">{p.sub}</p>
            </div>
            <span className="flex items-center gap-1 text-[13px] text-gray-700">{p.role}<ChevronDown className="w-3.5 h-3.5 text-gray-400" /></span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

/* F — same structure, lighter: tabs on top, one-line toolbar */
function VariantF() {
  return (
    <Shell title="הרשאות מסמך">
      <TopTabs active={0} tabs={[{ label: 'צפייה אחרי הפצה', n: 7 }, { label: 'צפייה לפני הפצה', n: 1 }, { label: 'ניהול', n: 2 }, { label: 'עורכי סעיפים', n: 2 }, { label: 'מאשרי סעיף', n: 1 }, { label: 'בקשות', n: 4, badge: true }]} />
      <div className="flex items-center justify-between px-6 py-3.5 flex-shrink-0">
        <span className="flex items-center gap-1.5 text-xs text-gray-500"><Info className="w-3.5 h-3.5 text-gray-400" />רואים את הפקודה אחרי שהופצה</span>
        <div className="flex items-center gap-2"><SearchBox /><More /><AddBtn /></div>
      </div>
      <PeopleTable />
      <div className="absolute left-14 top-[164px] bg-white rounded-xl shadow-lg border border-gray-100 py-1 w-44 text-xs text-gray-700">
        {['תצוגה לפי מקור', 'בחירה מרובה להסרה', 'כל האנשים במסמך', 'ייצוא ל-Word', 'ייצוא ל-Excel'].map((t, i) => (
          <div key={t} className={`px-3 py-2 ${i === 3 ? 'border-t border-gray-100' : ''}`}>{t}</div>
        ))}
      </div>
    </Shell>
  );
}

/* G — wizard-like: requests split out, viewing and editing each a step */
function VariantG() {
  return (
    <Shell title="הרשאות מסמך" w={1100}>
      <div className="flex flex-1 min-h-0">
        <nav className="w-[220px] border-l border-gray-100 bg-gray-50/60 p-3 flex flex-col gap-4">
          {[
            { g: 'צפייה', items: [['אחרי הפצה', 7, true], ['לפני הפצה', 1]] },
            { g: 'עריכה', items: [['ניהול פקודה', 2], ['עורכי סעיפים', 2], ['מאשרי סעיף', 1]] },
          ].map(sec => (
            <div key={sec.g}>
              <p className="px-2 pb-1 text-[11px] font-semibold text-gray-400">{sec.g}</p>
              {sec.items.map(([t, n, on]) => (
                <div key={t as string} className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-sm ${on ? 'bg-white shadow-sm font-semibold' : 'text-gray-600'}`} style={on ? { color: NAVY } : undefined}>
                  {t}<span className="text-[11px] text-gray-400 tabular-nums">{n as number}</span>
                </div>
              ))}
            </div>
          ))}
          <div className="mt-auto rounded-xl border border-gray-200 bg-white px-3 py-2.5 flex items-center gap-2">
            <Inbox className="w-4 h-4" style={{ color: NAVY }} /><span className="text-sm text-gray-700 flex-1">בקשות הרשאה</span><Count n={4} dark />
          </div>
        </nav>
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between px-6 py-3.5 flex-shrink-0">
            <div><p className="text-sm font-semibold text-gray-900">צפייה אחרי הפצה</p><p className="text-[11px] text-gray-500">רואים את תוכן הפקודה אחרי שהופצה</p></div>
            <div className="flex items-center gap-2"><SearchBox /><More /><AddBtn /></div>
          </div>
          <PeopleTable />
        </div>
      </div>
    </Shell>
  );
}

// requests as its own simple screen (used with C / A)
export function RequestsScreen() {
  return (
    <Shell title="בקשות הרשאה" w={820} h={560} footer={false}>
      <div className="p-6 flex flex-col gap-2.5">
        {[['רחל דוד', 'קצינת לוגיסטיקה', 'היום, 09:42'], ['עמי שלו', 'רמ״ד תכנון', 'היום, 08:15']].map(([n, r, d]) => (
          <div key={n} className="rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
            <div className="flex-1"><p className="text-sm font-semibold">{n} <span className="text-xs font-normal text-gray-500">· {r}</span></p>
              <p className="text-[11px] text-gray-400 flex items-center gap-2 mt-0.5"><Phone className="w-3 h-3" />050-1234567<Clock className="w-3 h-3" />{d}</p></div>
            <span className="px-3 py-1.5 rounded-xl text-xs border border-gray-200 text-gray-600">דחייה</span>
            <span className="px-3 py-1.5 rounded-xl text-xs text-white flex items-center gap-1" style={{ background: NAVY }}><Check className="w-3.5 h-3.5" />אישור</span>
          </div>
        ))}
      </div>
    </Shell>
  );
}

export function PermMockup({ v }: { v: string }) {
  const M: Record<string, () => ReactNode> = { a: VariantA, b: VariantB, b2: VariantB2, c: VariantC, c2: VariantC2, d: VariantD, e: VariantE, f: VariantF, g: VariantG, ...CLAUSE_MOCKS };
  const C = M[v];
  return C ? <C /> : null;
}
