import { useState } from 'react';
import { Lock, Check, Plus, Building2, ArrowLeft, User, Copy, KeyRound } from 'lucide-react';

/**
 * What the personal area shows when the user can't see templates, signatures or lists.
 *  - 'has-env': the user belongs to an environment (e.g. the one above their org) but has no
 *               admin permissions on it → either get permissions from that environment's admin
 *               (we don't know who that is, so we just guide them and let them copy their details),
 *               or request a new environment for their own org.
 *  - 'no-env':  the user has no environment at all → request a new one.
 */
export type NoPermScenario = 'has-env' | 'no-env';

export const NO_PERM_SCENARIOS: Array<{ id: NoPermScenario; label: string }> = [
  { id: 'has-env', label: 'יש סביבה, אין הרשאות' },
  { id: 'no-env', label: 'אין סביבה' },
];

/* Demo data — replace with the real user and environment. */
const ENV = { name: "סביבת ארגון א'", initial: 'א', role: 'משתמש' };
const USER = { name: 'שם המשתמש', id: '123456789', org: "ארגון א'" };

const KEYFRAMES = `
  @keyframes np-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
`;

type Props = { scenario: NoPermScenario; onRequestEnvironment: () => void };

export function NoPermissionsState({ scenario, onRequestEnvironment }: Props) {
  return (
    <div className="flex-1 flex" style={{ animation: 'np-in .35s ease-out' }} key={scenario}>
      <style>{KEYFRAMES}</style>
      <EnvCardView scenario={scenario} onRequestEnvironment={onRequestEnvironment} />
    </div>
  );
}

/* ───────────────────────── shared bits ───────────────────────── */

const PRIMARY_BTN = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1B3A6B] text-white rounded-xl text-sm font-medium hover:bg-[#152e54] transition-colors shadow-sm';

const SECONDARY_BTN = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-[#1B3A6B] bg-white border border-[#1B3A6B]/25 hover:bg-[#1B3A6B]/5 transition-colors';

function EnvLogo({ className = 'w-12 h-12 text-lg' }: { className?: string }) {
  return (
    <span className={`${className} rounded-2xl bg-gradient-to-br from-[#2A5490] to-[#1B3A6B] text-white font-bold flex items-center justify-center flex-shrink-0 shadow-sm`}>
      {ENV.initial}
    </span>
  );
}

/** Copies the user's identifying details, so they can paste them in a message to their environment admin. */
function CopyDetailsButton({ className = SECONDARY_BTN, label = 'העתקת הפרטים שלי' }: { className?: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    const text = `בקשה להרשאות ניהול ב${ENV.name}\nשם: ${USER.name}\nת.ז: ${USER.id}\nארגון: ${USER.org}`;
    try { await navigator.clipboard.writeText(text); } catch { /* clipboard blocked — still show feedback */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className={className}>
      {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
      {copied ? 'הפרטים הועתקו' : label}
    </button>
  );
}

/** The two ways forward when the user is in an environment without admin rights. */
function HasEnvOptions({ onRequestEnvironment }: { onRequestEnvironment: () => void }) {
  const options = [
    {
      Icon: KeyRound, title: 'הרשאות בסביבה הקיימת',
      text: `פנה למנהל ${ENV.name} ובקש ממנו הרשאות ניהול. אפשר להעתיק את הפרטים שלך ולשלוח לו אותם.`,
      action: <CopyDetailsButton className={`${SECONDARY_BTN} w-full`} />,
    },
    {
      Icon: Building2, title: 'סביבה לארגון שלך',
      text: 'אם הארגון שלך צריך סביבה משלו, נפרדת מהסביבה שמעליו, אפשר לשלוח בקשה לפתיחת סביבה חדשה.',
      action: <button onClick={onRequestEnvironment} className={`${PRIMARY_BTN} w-full`}><Plus className="w-4 h-4" />בקשה לסביבה חדשה</button>,
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-4">
      {options.map(({ Icon, title, text, action }) => (
        <div key={title} className="rounded-2xl bg-white border border-gray-200 p-5 flex flex-col text-right">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-8 h-8 rounded-lg bg-[#1B3A6B]/[0.06] flex items-center justify-center flex-shrink-0">
              <Icon className="w-4 h-4 text-[#1B3A6B]" strokeWidth={1.75} />
            </span>
            <p className="text-sm font-bold text-gray-900">{title}</p>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed mb-4 flex-1">{text}</p>
          {action}
        </div>
      ))}
    </div>
  );
}

/* ───────────── Environment card front and center ───────────── */

function EnvCardView({ scenario, onRequestEnvironment }: Props) {
  return (
    <div className="flex-1 flex items-center justify-center py-8">
      <div className={`w-full ${scenario === 'has-env' ? 'max-w-2xl' : 'max-w-xl'} text-center`}>
        {scenario === 'has-env' ? (
          <>
            {/* environment card */}
            <div className="relative max-w-xl mx-auto rounded-3xl bg-white border border-gray-200 shadow-[0_8px_30px_rgba(27,58,107,0.08)] p-5 mb-8 text-right">
              <div className="flex items-center gap-4">
                <EnvLogo />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-gray-400 mb-0.5">את/ה משויך/ת לסביבה</p>
                  <p className="text-base font-bold text-gray-900">{ENV.name}</p>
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
              תבניות, חתימות ורשימות תפוצה זמינות רק לבעלי הרשאות ניהול בסביבה. יש שתי דרכים להמשיך:
            </p>
            <HasEnvOptions onRequestEnvironment={onRequestEnvironment} />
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
