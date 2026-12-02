import { useState } from 'react';
import { Lock, FileText, PenLine, UserCog, Info, Send, ShieldOff, ShieldCheck, Mail, Phone, KeyRound, Clock } from 'lucide-react';

export type NoPermVariant = 1 | 2 | 3 | 4;

export const NO_PERM_VARIANTS: Array<{ id: NoPermVariant; label: string }> = [
  { id: 1, label: 'כרטיס מלא' },
  { id: 2, label: 'מינימלי' },
  { id: 3, label: 'תצוגה נעולה' },
  { id: 4, label: 'מפוצל' },
];

type Props = { onRequestAccess: () => void };

const KEYFRAMES = `
  @keyframes np-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
  @keyframes np-pulse { 0% { transform: scale(.85); opacity:.55 } 100% { transform: scale(1.35); opacity:0 } }
  @keyframes np-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
`;

const FEATURES = [
  { Icon: FileText, label: 'תבניות', desc: 'יצירה וניהול תבניות פקודה' },
  { Icon: PenLine, label: 'חתימות', desc: 'חתימות מאשר, מפיץ ואישיות' },
  { Icon: UserCog, label: 'רשימות תפוצה', desc: 'ניהול נמענים להפצה' },
];

/* Placeholder contact for the environment admin — replace with real data. */
const ADMIN = { name: 'מנהל/ת הסביבה', unit: "ארגון א'", phone: '03-0000000', mail: 'admin@example.org' };

/** Shown in the personal area when the user has no permissions to see templates, signatures or lists. */
export function NoPermissionsState({ variant = 1, onRequestAccess }: Props & { variant?: NoPermVariant }) {
  const V = { 1: VariantCard, 2: VariantMinimal, 3: VariantLockedPreview, 4: VariantSplit }[variant] ?? VariantCard;
  return (
    <div className="flex-1 flex" style={{ animation: 'np-in .35s ease-out' }} key={variant}>
      <style>{KEYFRAMES}</style>
      <V onRequestAccess={onRequestAccess} />
    </div>
  );
}

/* ── Variant 1: full card with illustration, locked tiles and steps ── */
function VariantCard({ onRequestAccess }: { onRequestAccess: () => void }) {
  const locked = [
    { Icon: FileText, label: 'תבניות', desc: 'יצירה וניהול תבניות פקודה' },
    { Icon: PenLine, label: 'חתימות', desc: 'חתימות מאשר, מפיץ ואישיות' },
    { Icon: UserCog, label: 'רשימות תפוצה', desc: 'ניהול נמענים להפצה' },
  ];
  const steps = [
    'פנה למנהל הסביבה בארגון שלך לקבלת הרשאות',
    'או שלח בקשה לפתיחת סביבה משלך',
    'לאחר האישור, התבניות, החתימות והרשימות יופיעו כאן',
  ];
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="w-full rounded-3xl border border-[#E8E8E8] bg-white/70 backdrop-blur-md shadow-sm px-10 py-12 flex flex-col items-center text-center">
        {/* Illustration */}
        <div className="relative w-44 h-36 mb-6">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="absolute w-24 h-24 rounded-full bg-[#1B3A6B]/10" style={{ animation: 'np-pulse 2.6s ease-out infinite' }} />
            <span className="absolute w-28 h-28 rounded-full border border-dashed border-[#1B3A6B]/20" />
            <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#24497F] to-[#1B3A6B] shadow-lg flex items-center justify-center">
              <Lock className="w-9 h-9 text-white" strokeWidth={1.75} />
            </div>
          </div>
          {[
            { Icon: FileText, cls: 'top-1 right-0', delay: '0s' },
            { Icon: PenLine, cls: 'bottom-1 right-3', delay: '.8s' },
            { Icon: UserCog, cls: 'top-6 left-0', delay: '1.6s' },
          ].map(({ Icon, cls, delay }, i) => (
            <div key={i} className={`absolute ${cls} w-10 h-10 rounded-xl bg-white border border-gray-200 shadow-sm flex items-center justify-center`}
              style={{ animation: `np-float 3.4s ease-in-out ${delay} infinite` }}>
              <Icon className="w-5 h-5 text-gray-300" strokeWidth={1.5} />
            </div>
          ))}
        </div>

        <h2 className="text-xl font-bold text-gray-900 mb-2">אין לך הרשאות לצפייה באיזור זה</h2>
        <p className="text-sm text-gray-500 max-w-md leading-relaxed mb-8">
          התבניות, החתימות ורשימות התפוצה זמינות רק למשתמשים בעלי הרשאות מתאימות.
          כרגע לא שויכו לחשבונך הרשאות, ולכן אין תוכן להצגה.
        </p>

        {/* Locked features */}
        <div className="grid grid-cols-3 gap-4 w-full max-w-2xl mb-8">
          {locked.map(({ Icon, label, desc }) => (
            <div key={label} className="relative rounded-2xl border border-[#E0E0E0] bg-gray-50/60 px-4 py-5 flex flex-col items-center gap-2 select-none">
              <span className="absolute top-2.5 left-2.5 w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center">
                <Lock className="w-3 h-3 text-gray-400" />
              </span>
              <Icon className="w-7 h-7 text-gray-300" strokeWidth={1.5} />
              <span className="text-sm font-medium text-gray-400">{label}</span>
              <span className="text-[11px] text-gray-400/80 leading-snug">{desc}</span>
            </div>
          ))}
        </div>

        {/* How to get access */}
        <div className="w-full max-w-2xl rounded-2xl bg-[#1B3A6B]/[0.04] border border-[#1B3A6B]/10 px-6 py-5 text-right mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-[#1B3A6B]" />
            <span className="text-sm font-semibold text-[#1B3A6B]">איך מקבלים גישה?</span>
          </div>
          <ol className="space-y-2.5">
            {steps.map((s, i) => (
              <li key={i} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-white border border-[#1B3A6B]/20 text-[11px] font-semibold text-[#1B3A6B] flex items-center justify-center flex-shrink-0">{i + 1}</span>
                <span className="text-sm text-gray-700">{s}</span>
              </li>
            ))}
          </ol>
        </div>

        <button onClick={onRequestAccess}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#1B3A6B] text-white rounded-xl text-sm font-medium hover:bg-[#152e54] transition-colors shadow-md">
          <Send className="w-4 h-4" />
          <span>שלח בקשה לסביבה</span>
        </button>
      </div>
    </div>
  );
}


/* ── Variant 2: minimal, no container — quiet and calm ── */
function VariantMinimal({ onRequestAccess }: Props) {
  const [showContact, setShowContact] = useState(false);
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
      <div className="w-16 h-16 rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center justify-center mb-6">
        <ShieldOff className="w-8 h-8 text-[#1B3A6B]" strokeWidth={1.5} />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-3">אין כאן מה להציג... עדיין</h2>
      <p className="text-sm text-gray-500 max-w-sm leading-relaxed mb-2">
        לחשבונך לא שויכו הרשאות לתבניות, לחתימות או לרשימות תפוצה.
      </p>
      <p className="text-sm text-gray-500 max-w-sm leading-relaxed mb-8">
        ברגע שיינתנו לך הרשאות, הן יופיעו כאן אוטומטית.
      </p>
      <div className="flex items-center gap-3">
        <button onClick={onRequestAccess}
          className="px-5 py-2.5 bg-[#1B3A6B] text-white rounded-xl text-sm font-medium hover:bg-[#152e54] transition-colors">
          שלח בקשת הרשאה
        </button>
        <button onClick={() => setShowContact(v => !v)}
          className="px-5 py-2.5 rounded-xl text-sm font-medium text-[#1B3A6B] border border-[#1B3A6B]/25 hover:bg-[#1B3A6B]/5 transition-colors">
          פנייה למנהל הסביבה
        </button>
      </div>
      {showContact && (
        <div className="mt-5 flex items-center gap-5 rounded-xl bg-white border border-gray-200 px-5 py-3 text-sm text-gray-700" style={{ animation: 'np-in .25s ease-out' }}>
          <span className="font-medium">{ADMIN.name}</span>
          <span className="flex items-center gap-1.5 text-gray-500"><Phone className="w-3.5 h-3.5" />{ADMIN.phone}</span>
          <span className="flex items-center gap-1.5 text-gray-500"><Mail className="w-3.5 h-3.5" />{ADMIN.mail}</span>
        </div>
      )}
    </div>
  );
}

/* ── Variant 3: the real layout, locked and blurred behind a glass overlay ── */
function VariantLockedPreview({ onRequestAccess }: Props) {
  const fakeRows = ['w-48', 'w-36', 'w-56', 'w-40', 'w-44', 'w-32'];
  return (
    <div className="flex-1 flex flex-col">
      <div className="grid grid-cols-3 gap-4 mb-6">
        {FEATURES.map(({ Icon, label }) => (
          <div key={label} title="אין לך הרשאה"
            className="relative rounded-2xl p-4 h-24 flex flex-col items-center justify-center gap-2 border border-[#E0E0E0] bg-transparent cursor-not-allowed select-none">
            <span className="absolute top-2.5 left-2.5 w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center">
              <Lock className="w-3 h-3 text-gray-400" />
            </span>
            <Icon className="w-8 h-8 text-gray-300" strokeWidth={1.5} />
            <span className="text-sm font-medium text-gray-400">{label}</span>
          </div>
        ))}
      </div>
      <div className="relative flex-1 min-h-[420px] rounded-2xl overflow-hidden">
        {/* fake content */}
        <div className="absolute inset-0 p-1 pointer-events-none" style={{ filter: 'blur(3px)', opacity: .7 }} aria-hidden>
          <div className="flex items-center gap-4 mb-4">
            <div className="h-9 w-32 rounded-xl bg-[#1B3A6B]/30" />
            <div className="h-9 flex-1 rounded-xl bg-white border border-gray-200" />
          </div>
          <div className="bg-white rounded-2xl border border-gray-100">
            {fakeRows.map((w, i) => (
              <div key={i} className={`flex items-center justify-between px-4 py-4 ${i ? 'border-t border-gray-100' : ''}`}>
                <div className={`h-3 ${w} rounded-full bg-gray-200`} />
                <div className="flex gap-2"><div className="w-4 h-4 rounded bg-gray-200" /><div className="w-4 h-4 rounded bg-gray-200" /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/40 to-white/70" />
        {/* overlay */}
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-3xl bg-white/85 backdrop-blur-xl border border-white shadow-2xl px-8 py-8 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#1B3A6B] flex items-center justify-center mb-4 shadow-lg">
              <Lock className="w-7 h-7 text-white" strokeWidth={1.75} />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">התוכן נעול עבורך</h2>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              כדי לצפות בתבניות, בחתימות וברשימות התפוצה נדרשות הרשאות מתאימות. כרגע אין לחשבונך הרשאות באיזור זה.
            </p>
            <button onClick={onRequestAccess}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#1B3A6B] text-white rounded-xl text-sm font-medium hover:bg-[#152e54] transition-colors">
              <KeyRound className="w-4 h-4" />
              <span>בקש גישה</span>
            </button>
            <p className="text-[11px] text-gray-400 mt-3">הבקשה תועבר לאישור מנהל הסביבה</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Variant 4: split — explanation and benefits next to a navy illustration panel ── */
function VariantSplit({ onRequestAccess }: Props) {
  return (
    <div className="flex-1 flex items-stretch">
      <div className="w-full grid grid-cols-[1.15fr_1fr] rounded-3xl overflow-hidden border border-[#E8E8E8] bg-white shadow-sm min-h-[520px]">
        {/* text side (right in RTL) */}
        <div className="px-10 py-10 flex flex-col justify-center text-right">
          <span className="self-start inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium px-3 py-1 mb-5">
            <Clock className="w-3.5 h-3.5" />
            ממתין להרשאות
          </span>
          <h2 className="text-2xl font-bold text-gray-900 mb-3 leading-snug">עוד אין לך גישה<br />לכלים של האיזור האישי</h2>
          <p className="text-sm text-gray-500 leading-relaxed mb-7 max-w-md">
            האיזור האישי מרכז את הכלים לעבודה עם פקודות. הגישה אליהם ניתנת לפי הרשאות, ולחשבונך עדיין לא שויכו כאלה.
          </p>
          <p className="text-xs font-semibold text-gray-400 mb-3">עם הרשאות תוכל:</p>
          <ul className="space-y-3 mb-8">
            {FEATURES.map(({ Icon, label, desc }) => (
              <li key={label} className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#1B3A6B]/[0.06] flex items-center justify-center flex-shrink-0">
                  <Icon className="w-[18px] h-[18px] text-[#1B3A6B]" strokeWidth={1.75} />
                </span>
                <span className="text-sm text-gray-800"><b className="font-semibold">{label}</b> <span className="text-gray-500">· {desc}</span></span>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4">
            <button onClick={onRequestAccess}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#1B3A6B] text-white rounded-xl text-sm font-medium hover:bg-[#152e54] transition-colors shadow-md">
              <Send className="w-4 h-4" />
              <span>שלח בקשה</span>
            </button>
            <span className="text-xs text-gray-400">או פנה ל{ADMIN.name} · {ADMIN.phone}</span>
          </div>
        </div>
        {/* illustration side (left in RTL) */}
        <div className="relative overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(160deg, #24497F 0%, #1B3A6B 55%, #132B52 100%)' }}>
          <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-white/5" />
          <div className="absolute -bottom-20 -right-10 w-72 h-72 rounded-full bg-white/5" />
          <div className="relative w-64 h-64">
            {[
              { r: '-8deg', x: 24, y: 30, Icon: UserCog, d: '1.2s' },
              { r: '6deg', x: 70, y: 10, Icon: PenLine, d: '.6s' },
              { r: '-2deg', x: 46, y: 60, Icon: FileText, d: '0s' },
            ].map(({ r, x, y, Icon, d }, i) => (
              <div key={i} className="absolute w-36 h-44 rounded-2xl bg-white/95 shadow-xl p-4 flex flex-col gap-2.5"
                style={{ left: x, top: y, transform: `rotate(${r})`, animation: `np-float 4s ease-in-out ${d} infinite` }}>
                <Icon className="w-5 h-5 text-[#1B3A6B]/40" strokeWidth={1.75} />
                <div className="h-2 w-20 rounded-full bg-gray-200" />
                <div className="h-2 w-24 rounded-full bg-gray-100" />
                <div className="h-2 w-16 rounded-full bg-gray-100" />
                <div className="h-2 w-20 rounded-full bg-gray-100" />
              </div>
            ))}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 translate-y-6 w-16 h-16 rounded-full bg-amber-400 border-4 border-[#1B3A6B] shadow-xl flex items-center justify-center">
              <Lock className="w-7 h-7 text-[#1B3A6B]" strokeWidth={2.25} />
            </div>
          </div>
          <p className="absolute bottom-6 inset-x-0 text-center text-xs text-white/60 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            הגישה מנוהלת על ידי מנהל הסביבה
          </p>
        </div>
      </div>
    </div>
  );
}
