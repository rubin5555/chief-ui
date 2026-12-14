// Design mockups for "הפק פקודה ממערכות מקור" (issue an order from source-system data).
// Static screens for review only, opened with ?mock=io-<screen>. Not wired into the real flows.
import { ReactNode } from 'react';
import {
  X, ChevronDown, ChevronLeft, Lock, Info, Check, Database, Hash, Calendar as CalendarIcon,
  Type as TypeIcon, List, Search, AlertTriangle, Plus, Plug, ChevronUp,
} from 'lucide-react';
import { DesignPage } from '../pages/DesignPage';
import { SystemIcon } from '../components/SystemIcon';

/* ── primitives copied from the new-document modal so the mock reads as the same dialog ── */
function FLabel({ children }: { children: ReactNode }) {
  return <label className="block text-xs font-semibold text-gray-500 mb-1 text-right">{children}</label>;
}
function FSep() { return <div className="border-t border-gray-100" />; }
function FSectionTitle({ children }: { children: ReactNode }) {
  return <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">{children}</p>;
}
function FakeSelect({ value, placeholder, open, tone }: { value?: string; placeholder?: string; open?: boolean; tone?: 'warn' }) {
  return (
    <div className={`w-full flex items-center justify-between px-4 py-2 border rounded-xl bg-white ${open ? 'ring-2 ring-[#1B3A6B]/50 border-gray-300' : tone === 'warn' ? 'border-amber-300' : 'border-gray-300'}`}>
      <span className={`text-sm flex-1 text-right ${!value ? 'text-gray-400' : 'text-gray-800'}`}>{value || placeholder}</span>
      <ChevronDown className={`w-4 h-4 text-gray-400 flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
    </div>
  );
}
function FakeInput({ value, placeholder, tone, ltr }: { value?: string; placeholder?: string; tone?: 'warn' | 'focus'; ltr?: boolean }) {
  return (
    <div className={`w-full px-4 py-2 text-sm rounded-xl border bg-white ${tone === 'warn' ? 'border-amber-300' : tone === 'focus' ? 'border-gray-300 ring-2 ring-[#1B3A6B]/50' : 'border-gray-300'} ${value ? 'text-gray-800' : 'text-gray-400'}`}
      style={{ textAlign: ltr && value ? 'left' : 'right', direction: ltr && value ? 'ltr' : 'rtl' }}>
      {value || placeholder}
    </div>
  );
}

const TYPE_BADGE = {
  text:   { Icon: TypeIcon,     bg: '#EEF1F5', fg: '#475569', label: 'טקסט' },
  number: { Icon: Hash,         bg: '#E3F2FB', fg: '#0369A1', label: 'מספר' },
  date:   { Icon: CalendarIcon, bg: '#ECEBFA', fg: '#4F46A5', label: 'תאריך' },
  list:   { Icon: List,         bg: '#E0F4F1', fg: '#0F766E', label: 'רשימה' },
} as const;
type PType = keyof typeof TYPE_BADGE;
function TypeBadge({ t }: { t: PType }) {
  const { Icon, bg, fg } = TYPE_BADGE[t];
  return <span className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0" style={{ background: bg, color: fg }}><Icon className="w-3 h-3" strokeWidth={2} /></span>;
}

/* The dialog shell, over the real home screen */
function Shell({ title, children, footer, width = 660 }: { title: string; children: ReactNode; footer: ReactNode; width?: number }) {
  return (
    <div className="relative">
      <DesignPage navigate={() => {}} onSelectDept={() => {}} />
      <div className="fixed inset-0 z-[9999] flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="bg-white rounded-3xl shadow-2xl max-w-[95vw] max-h-[94vh] flex flex-col" style={{ width }} dir="rtl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
            <h2 className="text-base font-bold text-gray-900">{title}</h2>
            <span className="p-1.5 rounded-xl text-gray-400"><X className="w-4 h-4" /></span>
          </div>
          <div className="flex-1 overflow-visible px-6 py-5 space-y-4">{children}</div>
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 flex-shrink-0">{footer}</div>
        </div>
      </div>
    </div>
  );
}

function IdentityAndDetails({ template, templateOpen, children, docName = 'פקודת שינוע — שבוע 51' }: { template: string; templateOpen?: boolean; children?: ReactNode; docName?: string }) {
  return (
    <>
      <FSectionTitle>פרטי זיהוי</FSectionTitle>
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div><FLabel>ארגון</FLabel><FakeSelect value="ארגון א׳" /></div>
        <div><FLabel>סיווג</FLabel><FakeSelect value='בלמ"ס' /></div>
        <div><FLabel>מחלקה</FLabel><FakeSelect value="לוגיסטיקה" /></div>
        <div />
      </div>
      <FSep />
      <FSectionTitle>פרטי המסמך</FSectionTitle>
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div><FLabel>סוג מסמך</FLabel><FakeSelect value="פקודה" /></div>
        <div className="relative">
          <FLabel>בחירת תבנית</FLabel>
          <FakeSelect value={template} placeholder="בחר תבנית" open={templateOpen} />
          {children}
        </div>
        <div className="col-span-2"><FLabel>שם המסמך</FLabel><FakeInput value={docName} /></div>
      </div>
    </>
  );
}

const Footer = ({ disabled, note }: { disabled?: boolean; note?: ReactNode }) => (
  <>
    <span className="px-4 py-2 text-sm text-gray-500">ביטול</span>
    <div className="flex items-center gap-3">
      {note}
      <span className="px-6 py-2 text-sm font-semibold rounded-xl text-white"
        style={{ background: disabled ? '#9CA3AF' : '#1B3A6B', boxShadow: disabled ? 'none' : '0 2px 8px rgba(27,58,107,0.3)' }}>
        יצירת מסמך
      </span>
    </div>
  </>
);

/* A parameter row inside the "data from source systems" section of the new-document dialog */
function ParamRow({ label, type, mode, value, placeholder, note, warn }: {
  label: string; type: PType; mode: 'static' | 'user' | 'system';
  value?: string; placeholder?: string; note?: ReactNode; warn?: boolean;
}) {
  return (
    <div className="grid items-center gap-3" style={{ gridTemplateColumns: '150px 1fr' }}>
      <div className="flex items-center gap-1.5 min-w-0">
        <TypeBadge t={type} />
        <span className="text-[13px] text-gray-700 truncate">{label}</span>
      </div>
      <div>
        {mode === 'static' ? (
          <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-gray-50 border border-gray-100">
            <span className="text-sm text-gray-600">{value}</span>
            <span className="flex items-center gap-1 text-[11px] text-gray-400"><Lock className="w-3 h-3" />קבוע בתבנית</span>
          </div>
        ) : type === 'list' || type === 'text' && !warn ? (
          <FakeSelect value={value} placeholder={placeholder} tone={warn ? 'warn' : undefined} />
        ) : (
          <FakeInput value={value} placeholder={placeholder} tone={warn ? 'warn' : undefined} />
        )}
        {note && <div className="mt-1">{note}</div>}
      </div>
    </div>
  );
}

function SystemCard({ name, action, children }: { name: string; action: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-gray-100 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50/80 border-b border-gray-100">
        <SystemIcon name={name} size="sm" />
        <span className="text-[13px] font-bold text-[#1B3A6B]">{name}</span>
        <span className="text-[12px] text-gray-400">·</span>
        <span className="text-[12px] text-gray-500">{action}</span>
      </div>
      <div className="px-4 py-3 space-y-2.5">{children}</div>
    </div>
  );
}

function SourceSectionTitle() {
  return (
    <div className="flex items-baseline justify-between mb-3">
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">נתונים ממערכות מקור</p>
      <span className="text-[11px] text-gray-400">הנתונים יימשכו מהמערכות ברגע יצירת המסמך</span>
    </div>
  );
}

/* ── 1. Normal UI creation: template with user-fillable dynamic params ── */
function CreateNormal() {
  return (
    <Shell title="פתיחת מסמך חדש" footer={<Footer />}>
      <IdentityAndDetails template="תבנית פקודה מבצעית" docName="פקודה מבצעית — יחידה 202" />
      <FSep />
      <SourceSectionTitle />
      <div className="space-y-3">
        <SystemCard name="UniTree" action="הבאת יחידת אב">
          <ParamRow label="יחידה" type="list" mode="user" value="יחידה 202" />
        </SystemCard>
        <SystemCard name="Ganttit" action="הבאת פרטי פעולה">
          <ParamRow label="שם הפעולה" type="list" mode="user" placeholder="בחר פעולה" />
          <ParamRow label="טווח תאריכים" type="date" mode="static" value="7 הימים הקרובים" />
        </SystemCard>
      </div>
    </Shell>
  );
}

/* ── 2. Option A: templates that need a system-only param are blocked in the UI ── */
const TEMPLATE_OPTS: { name: string; blocked?: boolean }[] = [
  { name: 'תבנית פקודה מבצעית' },
  { name: 'תבנית הוראת נהלים' },
  { name: 'תבנית פקודת שינוע שבועית', blocked: true },
  { name: 'תבנית דוח' },
  { name: 'תבנית חוזר' },
];
function OptionBlock() {
  return (
    <Shell title="פתיחת מסמך חדש" footer={<Footer disabled />}>
      <IdentityAndDetails template="" templateOpen>
        <div className="absolute bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 z-10" style={{ top: '100%', marginTop: 4, right: 0, left: 0 }} dir="rtl">
          {TEMPLATE_OPTS.map((o, i) => o.blocked ? (
            <div key={o.name} className="relative flex items-center justify-between px-4 py-2.5 bg-gray-50">
              <span className="text-sm text-gray-400">{o.name}</span>
              <Lock className="w-3.5 h-3.5 text-gray-400" />
              {/* hover tooltip */}
              <div className="absolute z-20 px-3 py-2 rounded-lg bg-gray-900 text-white text-[11px] leading-relaxed shadow-lg" style={{ right: '100%', top: '50%', transform: 'translateY(-50%)', marginRight: 10, width: 220 }}>
                תבנית זו זמינה רק ליצירה ממערכת מקור, ולא ניתן לפתוח ממנה מסמך ידנית.
                <span className="absolute border-4 border-transparent border-l-gray-900" style={{ left: '100%', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>
          ) : (
            <div key={o.name} className={`px-4 py-2.5 text-sm text-gray-700 ${i === 0 ? '' : ''}`}>{o.name}</div>
          ))}
        </div>
      </IdentityAndDetails>
      <div style={{ height: 190 }} />
    </Shell>
  );
}

/* ── 3. Option B: allowed, the user fills the system-only param ── */
function OptionAllow() {
  return (
    <Shell title="פתיחת מסמך חדש" footer={<Footer disabled note={<span className="text-[12px] text-amber-700">יש להשלים פרמטר חסר אחד</span>} />}>
      <IdentityAndDetails template="תבנית פקודת שינוע שבועית" />
      <FSep />
      <SourceSectionTitle />
      <div className="space-y-3">
        <SystemCard name="LineApp" action="הבאת פרטי משלוח">
          <ParamRow label="מספר סידורי שבועי" type="number" mode="system" placeholder="לדוגמה 2026-51-004" warn
            note={
              <div className="flex items-start gap-1.5 text-[11px] text-amber-800 leading-relaxed">
                <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>בדרך כלל LineApp שולחת ערך זה כשהיא מפיקה את הפקודה. אם יצרת את הפקודה ידנית, העתק את המספר מ-LineApp.</span>
              </div>
            } />
          <ParamRow label="מחסן" type="list" mode="static" value="מחסן ראשי א׳" />
        </SystemCard>
        <SystemCard name="UniTree" action="הבאת יחידת אב">
          <ParamRow label="יחידה" type="list" mode="user" value="יחידה 202" />
        </SystemCard>
      </div>
    </Shell>
  );
}

/* ── 4. Template editor: how a param is set as static / dynamic (system-only comes from the manifest) ── */
type PKind = 'regular' | 'dynamic' | 'system';
type PDef = { name: string; type: PType; kind: PKind; value?: string };
const LINEAPP_PARAMS: PDef[] = [
  { name: 'מספר סידורי שבועי', type: 'number', kind: 'system' },
  { name: 'תאריך משלוח', type: 'date', kind: 'dynamic' },
  { name: 'מחסן', type: 'list', kind: 'regular', value: 'מחסן ראשי א׳' },
  { name: 'סוג משלוח', type: 'list', kind: 'regular' },
];
const KIND_LABEL: Record<PKind, string> = { regular: 'רגיל', dynamic: 'דינמי', system: 'רק מערכת' };
function Seg({ kind }: { kind: PKind }) {
  return (
    <div className="flex w-full rounded-lg overflow-hidden border border-gray-200">
      {(['regular', 'dynamic', 'system'] as PKind[]).map(k => (
        <span key={k} className={`flex-1 text-center py-1 text-[11px] font-medium whitespace-nowrap ${kind === k ? 'bg-[#1B3A6B] text-white' : 'text-gray-500'}`}>{KIND_LABEL[k]}</span>
      ))}
    </div>
  );
}
function TemplateParams() {
  return (
    <div className="relative">
      <DesignPage navigate={() => {}} onSelectDept={() => {}} />
      <div className="fixed inset-0 z-[9999] flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden" style={{ width: 980 }} dir="rtl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#1B3A6B] flex items-center justify-center"><Database className="w-4 h-4 text-white" /></div>
              <div>
                <h2 className="text-[15px] font-bold text-gray-900 leading-tight">הוספת מידע ממערכות מקור</h2>
                <p className="text-[11px] text-gray-500 mt-0.5">תבנית פקודת שינוע שבועית</p>
              </div>
            </div>
            <X className="w-4 h-4 text-gray-400" />
          </div>
          <div className="flex" style={{ height: 380 }}>
            {/* systems */}
            <div className="w-40 flex-shrink-0 border-l border-gray-100">
              <p className="text-[9px] font-semibold text-gray-400 tracking-widest px-4 pt-3 pb-2 border-b border-gray-50">מערכת</p>
              {['UniTree', 'Ganttit', 'LineApp'].map(s => {
                const sel = s === 'LineApp';
                return (
                  <div key={s} className={`relative flex items-center gap-2 px-4 py-3 border-t border-gray-50 ${sel ? 'bg-gradient-to-l from-[#EEF4FF] to-[#F7F9FF]' : ''}`}>
                    {sel && <span className="absolute right-0 top-2 bottom-2 w-[3px] rounded-full bg-[#1B3A6B]" />}
                    <SystemIcon name={s} size="sm" />
                    <span className={`flex-1 text-[11px] ${sel ? 'font-bold text-[#1B3A6B]' : 'font-medium text-gray-600'}`}>{s}</span>
                    <ChevronLeft className={`w-3 h-3 ${sel ? 'text-[#1B3A6B]/50' : 'text-transparent'}`} />
                  </div>
                );
              })}
            </div>
            {/* operations + params */}
            <div className="flex-1 border-l border-gray-100 overflow-hidden">
              <p className="text-[9px] font-semibold text-gray-400 tracking-widest px-4 pt-3 pb-2 border-b border-gray-50">פעולה ופרמטרים</p>
              <div className="relative flex items-center gap-2 py-3 px-4 bg-gradient-to-l from-[#EEF4FF] to-[#F7F9FF]">
                <span className="absolute right-0 top-2 bottom-2 w-[3px] rounded-full bg-[#1B3A6B]" />
                <ChevronDown className="w-3.5 h-3.5 rotate-180 text-[#1B3A6B]" />
                <span className="flex-1 text-[12px] font-bold text-[#1B3A6B]">הבאת פרטי משלוח</span>
              </div>
              <div className="px-4 py-3 space-y-2">
                <div className="grid text-[10px] font-semibold text-gray-400 px-1" style={{ gridTemplateColumns: '1fr 190px 1fr' }}>
                  <span>פרמטר</span><span>סוג</span><span>ערך</span>
                </div>
                {LINEAPP_PARAMS.map(p => (
                  <div key={p.name} className="grid items-center gap-2 px-2 py-2 rounded-xl border border-gray-100" style={{ gridTemplateColumns: '1fr 190px 1fr' }}>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <TypeBadge t={p.type} />
                      <span className="text-[12px] font-semibold text-gray-800 truncate">{p.name}</span>
                    </div>
                    <Seg kind={p.kind} />
                    <div>
                      {p.kind === 'regular'
                        ? <div className="flex items-center justify-between px-3 py-1.5 text-[11px] rounded-lg border border-gray-200"><span className={`flex-1 text-right ${p.value ? 'text-gray-700' : 'text-gray-300'}`}>{p.value ?? 'ברירת מחדל (לא חובה)'}</span><ChevronDown className="w-3 h-3 text-gray-400" /></div>
                        : <span className="text-[11px] text-gray-400">{p.kind === 'system' ? 'רק בבקשת API מהמערכת' : 'חובה ביצירת המסמך'}</span>}
                    </div>
                  </div>
                ))}
                <div className="flex items-start gap-1.5 text-[11px] text-gray-500 pt-1 px-1 leading-relaxed">
                  <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                  <span><b className="font-semibold text-gray-600">רגיל</b>: לא חובה, ממלא המשתמש או המערכת. <b className="font-semibold text-gray-600">דינמי</b>: חובה ביצירה, ממלא המשתמש או המערכת. <b className="font-semibold text-gray-600">רק מערכת</b>: חובה, ונשלח רק בבקשה ל-API של Chief, ולכן התבנית לא זמינה ליצירה ידנית.</span>
                </div>
              </div>
              <div className="flex items-center gap-2 py-3 px-4 border-t border-gray-50">
                <ChevronDown className="w-3.5 h-3.5 text-gray-300" />
                <span className="flex-1 text-[12px] font-bold text-gray-700">הבאת פרטי אחסון</span>
              </div>
            </div>
            {/* fields */}
            <div className="w-56 flex-shrink-0">
              <p className="text-[9px] font-semibold text-gray-400 tracking-widest px-4 pt-3 pb-2 border-b border-gray-50">שדות מידע</p>
              <div className="px-3 pt-2 relative">
                <Search className="absolute right-5 top-1/2 translate-y-[2px] w-3 h-3 text-gray-300" />
                <div className="w-full pr-7 py-1.5 text-[11px] border border-gray-200 rounded-lg text-gray-300">חיפוש שדה...</div>
              </div>
              <div className="p-2 space-y-0.5">
                {[['מספר משלוח', 'number', true], ['יעד המשלוח', 'text', true], ['רשימת פריטים', 'list', true], ['תאריך יציאה', 'date', false], ['שם נהג', 'text', false]].map(([n, t, c]) => (
                  <div key={n as string} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg ${c ? 'bg-[#EEF4FF]' : ''}`}>
                    <div className={`w-3 h-3 rounded border-2 flex items-center justify-center ${c ? 'bg-[#1B3A6B] border-[#1B3A6B]' : 'border-gray-300'}`}>{c && <Check className="w-2 h-2 text-white" />}</div>
                    <span className={`flex-1 text-[11px] ${c ? 'text-[#1B3A6B] font-semibold' : 'text-gray-700'}`}>{n as string}</span>
                    <TypeBadge t={t as PType} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100">
            <span className="text-[12px] text-gray-500">3 שדות נבחרו</span>
            <span className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#1B3A6B]"><Plus className="w-3.5 h-3.5" />הוספה לתבנית</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Many params: required (dynamic) first, regular ones folded ── */
type MP = { sys: string; label: string; type: PType; value?: string; placeholder?: string };
const REQUIRED: MP[] = [
  { sys: 'UniTree', label: 'יחידה', type: 'list', value: 'יחידה 202' },
  { sys: 'Ganttit', label: 'שם הפעולה', type: 'list', placeholder: 'בחר פעולה' },
  { sys: 'LineApp', label: 'תאריך משלוח', type: 'date', placeholder: 'בחר תאריך' },
];
const OPTIONAL: MP[] = [
  { sys: 'UniTree', label: 'תת-יחידה', type: 'list', placeholder: 'כל היחידה' },
  { sys: 'UniTree', label: 'סוג כוח אדם', type: 'list', value: 'סדיר' },
  { sys: 'Ganttit', label: 'טווח תאריכים', type: 'date', value: '7 הימים הקרובים' },
  { sys: 'Ganttit', label: 'איזור', type: 'list', placeholder: 'כל האיזורים' },
  { sys: 'LineApp', label: 'מחסן', type: 'list', value: 'מחסן ראשי א׳' },
  { sys: 'LineApp', label: 'סוג משלוח', type: 'list', placeholder: 'הכל' },
  { sys: 'LineApp', label: 'עדיפות', type: 'list', placeholder: 'הכל' },
];
function MPRow({ p, required }: { p: MP; required?: boolean }) {
  return (
    <div className="grid items-center gap-3" style={{ gridTemplateColumns: '190px 1fr' }}>
      <div className="flex items-center gap-1.5 min-w-0">
        <SystemIcon name={p.sys} size="xs" />
        <span className="text-[13px] text-gray-700 truncate">{p.label}</span>
        {required && <span className="text-red-500 text-[13px]">*</span>}
      </div>
      <FakeSelect value={p.value} placeholder={p.placeholder} />
    </div>
  );
}
function CreateMany({ open }: { open?: boolean }) {
  const groups = ['UniTree', 'Ganttit', 'LineApp'];
  return (
    <Shell title="פתיחת מסמך חדש" footer={<Footer disabled note={<span className="text-[12px] text-gray-500">חסרים 2 שדות חובה</span>} />}>
      {!open && <IdentityAndDetails template="תבנית פקודה מבצעית משולבת" docName="פקודה מבצעית — שבוע 51" />}
      {!open && <FSep />}
      <div className="flex items-baseline justify-between mb-3">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">נתונים ממערכות מקור</p>
        <span className="text-[11px] text-gray-400">3 חובה · 7 נוספים</span>
      </div>
      <div className="space-y-2.5">
        {REQUIRED.map(p => <MPRow key={p.label} p={p} required />)}
      </div>
      <div className="rounded-2xl border border-gray-100 overflow-hidden mt-3">
        <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50/80">
          <span className="text-[13px] font-semibold text-gray-700">פרמטרים נוספים (7)</span>
          <span className="flex items-center gap-2 text-[11px] text-gray-400">
            {!open && 'לא חובה, ברירות המחדל של התבנית יחולו'}
            {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </div>
        {open && (
          <div className="px-4 py-3 space-y-4">
            {groups.map(g => (
              <div key={g}>
                <div className="flex items-center gap-2 mb-2">
                  <SystemIcon name={g} size="sm" />
                  <span className="text-[12px] font-bold text-[#1B3A6B]">{g}</span>
                  <span className="flex-1 h-px bg-gray-100" />
                </div>
                <div className="space-y-2">
                  {OPTIONAL.filter(p => p.sys === g).map(p => <MPRow key={p.label} p={p} />)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}

export function IssueOrderMockup({ screen }: { screen: string }) {
  if (screen === 'many') return <CreateMany />;
  if (screen === 'many-open') return <CreateMany open />;
  if (screen === 'template') return <TemplateParams />;
  if (screen === 'create') return <CreateNormal />;
  if (screen === 'block') return <OptionBlock />;
  if (screen === 'allow') return <OptionAllow />;
  return <div className="p-10"><AlertTriangle /> unknown mock</div>;
}
