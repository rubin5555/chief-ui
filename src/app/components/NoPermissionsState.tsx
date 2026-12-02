import { useState, type ReactNode } from 'react';
import { Lock, FileText, PenLine, UserCog, Send, Check, Plus, Building2, ShieldCheck, ArrowLeft, User, Clock, Sparkles } from 'lucide-react';

/**
 * What the personal area shows when the user can't see templates, signatures or lists.
 *  - 'has-env': the user belongs to an environment but has no admin permissions on it
 *               → ask the environment's admins for permissions.
 *  - 'no-env':  the user has no environment at all → request a new one.
 */
export type NoPermScenario = 'has-env' | 'no-env';
export type NoPermVariant = 1 | 2 | 3;

export const NO_PERM_SCENARIOS: Array<{ id: NoPermScenario; label: string }> = [
  { id: 'has-env', label: 'יש סביבה, אין הרשאות' },
  { id: 'no-env', label: 'אין סביבה' },
];
export const NO_PERM_VARIANTS: Array<{ id: NoPermVariant; label: string }> = [
  { id: 1, label: 'כרטיס סביבה' },
  { id: 2, label: 'מסלול גישה' },
  { id: 3, label: 'תצוגה מקדימה' },
];

/* Demo data — replace with the real environment and its admins. */
const ENV = { name: "סביבת ארגון א'", initial: 'א', role: 'משתמש', members: 24 };
const ADMINS = [
  { name: 'ישראל ישראלי', title: 'מנהל סביבה' },
  { name: 'נועה כהן', title: 'מנהלת סביבה' },
];

const FEATURES = [
  { Icon: FileText, label: 'תבניות', desc: 'יצירה וניהול של תבניות פקודה' },
  { Icon: PenLine, label: 'חתימות', desc: 'חתימות מאשר, מפיץ ואישיות' },
  { Icon: UserCog, label: 'רשימות תפוצה', desc: 'ניהול נמענים להפצה' },
];

const KEYFRAMES = `
  @keyframes np-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
  @keyframes np-ring { 0% { box-shadow: 0 0 0 0 rgba(27,58,107,.35) } 100% { box-shadow: 0 0 0 12px rgba(27,58,107,0) } }
`;

type Props = { scenario: NoPermScenario; onRequestEnvironment: () => void };

export function NoPermissionsState({ scenario, variant = 1, onRequestEnvironment }: Props & { variant?: NoPermVariant }) {
  const V = { 1: EnvCardVariant, 2: JourneyVariant, 3: PreviewVariant }[variant] ?? EnvCardVariant;
  return (
    <div className="flex-1 flex" style={{ animation: 'np-in .35s ease-out' }} key={`${variant}-${scenario}`}>
      <style>{KEYFRAMES}</style>
      <V scenario={scenario} onRequestEnvironment={onRequestEnvironment} />
    </div>
  );
}

/* ───────────────────────── shared bits ───────────────────────── */

const PRIMARY_BTN = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1B3A6B] text-white rounded-xl text-sm font-medium hover:bg-[#152e54] transition-colors shadow-sm';

function Avatar({ name, size = 9 }: { name: string; size?: number }) {
  const initials = name.trim()[0];
  return (
    <span className="rounded-full bg-[#1B3A6B]/10 text-[#1B3A6B] text-sm font-semibold flex items-center justify-center flex-shrink-0"
      style={{ width: size * 4, height: size * 4 }}>
      {initials}
    </span>
  );
}

function EnvLogo({ className = 'w-12 h-12 text-lg' }: { className?: string }) {
  return (
    <span className={`${className} rounded-2xl bg-gradient-to-br from-[#2A5490] to-[#1B3A6B] text-white font-bold flex items-center justify-center flex-shrink-0 shadow-sm`}>
      {ENV.initial}
    </span>
  );
}

/** Request permissions from the environment admins, with a "sent" state. */
function useAccessRequest() {
  const [sent, setSent] = useState(false);
  return { sent, send: () => setSent(true) };
}

function SentNotice({ children }: { children?: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-right" style={{ animation: 'np-in .3s ease-out' }}>
      <span className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
      </span>
      <div>
        <p className="text-sm font-semibold text-emerald-800">הבקשה נשלחה למנהלי הסביבה</p>
        <p className="text-xs text-emerald-700/80 mt-0.5">{children ?? 'נעדכן אותך בהתראה ברגע שההרשאות יאושרו.'}</p>
      </div>
    </div>
  );
}

/* ───────────── Variant 1: environment card front and center ───────────── */

function EnvCardVariant({ scenario, onRequestEnvironment }: Props) {
  const req = useAccessRequest();
  return (
    <div className="flex-1 flex items-center justify-center py-8">
      <div className="w-full max-w-xl text-center">
        {scenario === 'has-env' ? (
          <>
            {/* environment card */}
            <div className="relative rounded-3xl bg-white border border-gray-200 shadow-[0_8px_30px_rgba(27,58,107,0.08)] p-5 mb-8 text-right">
              <div className="flex items-center gap-4">
                <EnvLogo />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-gray-400 mb-0.5">הסביבה שלך</p>
                  <p className="text-base font-bold text-gray-900">{ENV.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{ENV.members} חברים בסביבה</p>
                </div>
              </div>
              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">ההרשאה שלך</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 text-gray-600 text-xs font-medium px-2.5 py-1">
                    <User className="w-3 h-3" />{ENV.role}
                  </span>
                </div>
                <ArrowLeft className="w-4 h-4 text-gray-300" />
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">נדרש</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1B3A6B]/30 text-[#1B3A6B] text-xs font-medium px-2.5 py-1">
                    <Lock className="w-3 h-3" />הרשאות ניהול
                  </span>
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-gray-900 mb-2">אין לך הרשאות ניהול בסביבה</h2>
            <p className="text-sm text-gray-500 leading-relaxed mb-7 max-w-md mx-auto">
              את התבניות, החתימות ורשימות התפוצה של {ENV.name} יכולים לראות רק בעלי הרשאות ניהול.
              מנהלי הסביבה יכולים להוסיף לך אותן.
            </p>

            <div className="rounded-2xl bg-white/70 border border-gray-200 text-right mb-6">
              <p className="px-4 pt-3 pb-1 text-xs font-medium text-gray-400">מנהלי הסביבה</p>
              {ADMINS.map((a, i) => (
                <div key={a.name} className={`flex items-center gap-3 px-4 py-3 ${i ? 'border-t border-gray-100' : ''}`}>
                  <Avatar name={a.name} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{a.name}</p>
                    <p className="text-xs text-gray-400">{a.title}</p>
                  </div>
                  <ShieldCheck className="w-4 h-4 text-[#1B3A6B]/40" />
                </div>
              ))}
            </div>

            {req.sent ? <SentNotice /> : (
              <button onClick={req.send} className={`${PRIMARY_BTN} w-full`}>
                <Send className="w-4 h-4" />בקש הרשאות ניהול
              </button>
            )}
          </>
        ) : (
          <>
            {/* empty environment slot */}
            <div className="rounded-3xl border-2 border-dashed border-gray-300 bg-white/40 p-5 mb-8 flex items-center gap-4 text-right">
              <span className="w-12 h-12 rounded-2xl border-2 border-dashed border-gray-300 flex items-center justify-center flex-shrink-0">
                <Plus className="w-5 h-5 text-gray-400" />
              </span>
              <div className="flex-1">
                <p className="text-base font-semibold text-gray-400">הסביבה שלך תופיע כאן</p>
                <p className="text-xs text-gray-400 mt-0.5">תבניות, חתימות ורשימות תפוצה — במקום אחד</p>
              </div>
            </div>

            <h2 className="text-xl font-bold text-gray-900 mb-2">עדיין אין לך סביבה</h2>
            <p className="text-sm text-gray-500 leading-relaxed mb-8 max-w-md mx-auto">
              סביבה היא המקום שבו יוצרים ומנהלים תבניות, חתימות ורשימות תפוצה.
              אפשר לבקש לפתוח סביבה חדשה — זה לוקח כמה דקות למלא.
            </p>

            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { n: 1, t: 'ממלאים בקשה', d: 'שם, גוף ומאשרים' },
                { n: 2, t: 'הבקשה מאושרת', d: 'על ידי גורם מוסמך' },
                { n: 3, t: 'מתחילים לעבוד', d: 'הסביבה מופיעה כאן' },
              ].map(s => (
                <div key={s.n} className="rounded-2xl bg-white border border-gray-200 px-3 py-4">
                  <span className="mx-auto mb-2 w-7 h-7 rounded-full bg-[#1B3A6B]/[0.07] text-[#1B3A6B] text-xs font-bold flex items-center justify-center">{s.n}</span>
                  <p className="text-sm font-semibold text-gray-800">{s.t}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{s.d}</p>
                </div>
              ))}
            </div>

            <button onClick={onRequestEnvironment} className={`${PRIMARY_BTN} w-full`}>
              <Plus className="w-4 h-4" />פתיחת בקשה לסביבה חדשה
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ───────────── Variant 2: access journey — where you are and what's next ───────────── */

function JourneyVariant({ scenario, onRequestEnvironment }: Props) {
  const req = useAccessRequest();
  const hasEnv = scenario === 'has-env';
  type S = 'done' | 'current' | 'locked';
  const steps: Array<{ title: string; sub: string; state: S }> = [
    { title: 'משתמש מחובר', sub: 'שם המשתמש', state: 'done' },
    { title: 'סביבה', sub: hasEnv ? ENV.name : 'טרם נפתחה', state: hasEnv ? 'done' : 'current' },
    { title: 'הרשאות ניהול', sub: hasEnv ? (req.sent ? 'ממתין לאישור' : 'חסר') : '—', state: hasEnv ? 'current' : 'locked' },
    { title: 'תבניות, חתימות ורשימות', sub: 'זמינים לעבודה', state: 'locked' },
  ];
  return (
    <div className="flex-1 flex flex-col justify-center">
      <div className="rounded-3xl bg-white border border-[#E8E8E8] shadow-sm overflow-hidden">
        {/* stepper */}
        <div className="px-10 pt-10 pb-8 bg-gradient-to-b from-[#1B3A6B]/[0.035] to-transparent">
          <p className="text-xs font-medium text-gray-400 mb-6 text-center">הדרך שלך לאיזור האישי</p>
          <div className="flex items-start">
            {steps.map((s, i) => (
              <div key={s.title} className="flex-1 flex flex-col items-center relative">
                {i < steps.length - 1 && (
                  // RTL: the next step sits to the left, so the connector runs from this center leftward.
                  <span className={`absolute top-5 h-0.5 ${steps[i + 1].state !== 'locked' ? 'bg-[#1B3A6B]' : 'bg-gray-200'}`}
                    style={{ left: '-50%', right: '50%' }} />
                )}
                <span className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center ${
                  s.state === 'done' ? 'bg-[#1B3A6B] text-white'
                  : s.state === 'current' ? 'bg-white border-2 border-[#1B3A6B] text-[#1B3A6B]'
                  : 'bg-gray-100 text-gray-300'}`}
                  style={s.state === 'current' && !req.sent ? { animation: 'np-ring 1.6s ease-out infinite' } : undefined}>
                  {s.state === 'done' ? <Check className="w-5 h-5" strokeWidth={2.5} />
                    : s.state === 'current' ? (req.sent && hasEnv ? <Clock className="w-4 h-4" /> : <span className="w-2.5 h-2.5 rounded-full bg-[#1B3A6B]" />)
                    : <Lock className="w-4 h-4" />}
                </span>
                <p className={`mt-3 text-sm font-semibold text-center ${s.state === 'locked' ? 'text-gray-400' : 'text-gray-900'}`}>{s.title}</p>
                <p className={`text-xs mt-0.5 text-center ${s.state === 'current' ? 'text-[#1B3A6B] font-medium' : 'text-gray-400'}`}>{s.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* next action */}
        <div className="mx-10 mb-10 rounded-2xl border border-gray-200 bg-gray-50/60 px-6 py-6 flex items-center gap-6">
          <div className="flex-1 text-right">
            <p className="text-[11px] font-semibold text-[#1B3A6B] mb-1">השלב הבא</p>
            <h2 className="text-lg font-bold text-gray-900 mb-1">
              {hasEnv ? 'לקבל הרשאות ניהול בסביבה' : 'לפתוח סביבה משלך'}
            </h2>
            <p className="text-sm text-gray-500 leading-relaxed max-w-lg">
              {hasEnv
                ? `את/ה חבר/ה ב${ENV.name}, אבל בלי הרשאות ניהול אין גישה לתבניות, לחתימות ולרשימות התפוצה. הבקשה תישלח ל${ADMINS.map(a => a.name).join(' ול')}.`
                : 'כדי להשתמש בתבניות, בחתימות וברשימות תפוצה צריך סביבה. שולחים בקשה, ולאחר האישור הסביבה תופיע כאן עם כל הכלים.'}
            </p>
          </div>
          <div className="flex-shrink-0 w-64">
            {hasEnv
              ? (req.sent ? <SentNotice>נעדכן אותך כשיאושר.</SentNotice> : (
                <button onClick={req.send} className={`${PRIMARY_BTN} w-full`}><Send className="w-4 h-4" />בקש הרשאות ניהול</button>
              ))
              : <button onClick={onRequestEnvironment} className={`${PRIMARY_BTN} w-full`}><Plus className="w-4 h-4" />פתיחת בקשה לסביבה</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── Variant 3: preview of what's waiting + a slim status bar ───────────── */

function MiniTemplate() {
  return (
    <div className="space-y-1.5">
      <div className="h-2 w-16 rounded-full bg-[#1B3A6B]/25 mx-auto mb-2" />
      {['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3'].map((w, i) => <div key={i} className={`h-1.5 ${w} rounded-full bg-gray-200`} />)}
    </div>
  );
}
function MiniSignature() {
  return (
    <div className="flex flex-col items-center gap-2">
      <svg viewBox="0 0 120 40" className="w-28 h-10 text-[#1B3A6B]/40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M5 30c10-18 18-22 22-12s-6 16 2 8 10-20 18-14-4 16 6 12 12-14 20-10 6 10 14 6 16-8 28-6" />
      </svg>
      <div className="h-px w-24 bg-gray-300" />
      <div className="h-1.5 w-14 rounded-full bg-gray-200" />
    </div>
  );
}
function MiniList() {
  return (
    <div className="space-y-2">
      {[0, 1, 2].map(i => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-4 h-4 rounded-full bg-[#1B3A6B]/15 flex-shrink-0" />
          <div className={`h-1.5 rounded-full bg-gray-200 ${['w-20', 'w-14', 'w-16'][i]}`} />
        </div>
      ))}
    </div>
  );
}

function PreviewVariant({ scenario, onRequestEnvironment }: Props) {
  const req = useAccessRequest();
  const hasEnv = scenario === 'has-env';
  const minis = [MiniTemplate, MiniSignature, MiniList];
  return (
    <div className="flex-1 flex flex-col justify-center">
      {/* status bar */}
      <div className="rounded-2xl bg-white border border-gray-200 shadow-sm px-5 py-4 mb-6 flex items-center gap-4">
        {hasEnv ? <EnvLogo className="w-11 h-11 text-base" /> : (
          <span className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-amber-600" />
          </span>
        )}
        <div className="flex-1 text-right min-w-0">
          <p className="text-sm font-bold text-gray-900">
            {hasEnv ? <>אין לך הרשאות ניהול ב{ENV.name}</> : 'אין לך עדיין סביבה'}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {hasEnv ? 'בקש ממנהלי הסביבה הרשאות כדי לפתוח את הכלים שלמטה' : 'פתח בקשה לסביבה כדי להתחיל לעבוד עם הכלים שלמטה'}
          </p>
        </div>
        {hasEnv ? (
          req.sent ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium px-4 py-2">
              <Check className="w-4 h-4" />הבקשה נשלחה
            </span>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2 space-x-reverse">
                {ADMINS.map(a => <span key={a.name} className="ring-2 ring-white rounded-full"><Avatar name={a.name} size={8} /></span>)}
              </div>
              <button onClick={req.send} className={PRIMARY_BTN}><Send className="w-4 h-4" />בקש הרשאות</button>
            </div>
          )
        ) : (
          <button onClick={onRequestEnvironment} className={PRIMARY_BTN}><Plus className="w-4 h-4" />בקשה לסביבה</button>
        )}
      </div>

      {/* what's waiting */}
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-[#1B3A6B]/50" />
        <p className="text-xs font-medium text-gray-500">{hasEnv ? 'מה יחכה לך כאן אחרי האישור' : 'מה תקבל עם סביבה משלך'}</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {FEATURES.map(({ Icon, label, desc }, i) => {
          const Mini = minis[i];
          return (
            <div key={label} className="group rounded-2xl bg-white/70 border border-gray-200 overflow-hidden">
              <div className="relative h-36 bg-gradient-to-b from-gray-50 to-white flex items-center justify-center px-8">
                <div className="w-full max-w-[150px] rounded-xl bg-white border border-gray-100 shadow-sm p-3 opacity-80">
                  <Mini />
                </div>
                <span className="absolute top-3 left-3 w-7 h-7 rounded-full bg-white/90 border border-gray-200 shadow-sm flex items-center justify-center">
                  <Lock className="w-3.5 h-3.5 text-gray-400" />
                </span>
              </div>
              <div className="px-4 py-3.5 flex items-center gap-3 border-t border-gray-100 text-right">
                <span className="w-8 h-8 rounded-lg bg-[#1B3A6B]/[0.06] flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-[#1B3A6B]" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{label}</p>
                  <p className="text-[11px] text-gray-400">{desc}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
