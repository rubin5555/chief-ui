import { ArrowLeft, Building2, KeyRound, Lock, Plus, User } from 'lucide-react';
import { CopyDetailsButton, ENV, EmptyStateFrame, EnvLogo, PRIMARY_BTN, SECONDARY_BTN, type ScreenProps } from './shared';

/**
 * Screen 2: the user belongs to an environment (e.g. the one above their org) but has no admin
 * permissions on it. We don't know who that environment's admins are, so we offer two ways forward:
 * ask the admin (with the user's details ready to copy), or request a separate environment.
 */
export const HasEnvNoPermissionsScreen = ({ onRequestEnvironment }: ScreenProps) => {
  const options = [
    {
      Icon: KeyRound,
      title: 'הרשאות בסביבה הקיימת',
      text: `פנה למנהל ${ENV.name} ובקש ממנו הרשאות ניהול. אפשר להעתיק את הפרטים שלך ולשלוח לו אותם.`,
      action: <CopyDetailsButton className={`${SECONDARY_BTN} w-full`} />,
    },
    {
      Icon: Building2,
      title: 'סביבה לארגון שלך',
      text: 'אם הארגון שלך צריך סביבה משלו, נפרדת מהסביבה שמעליו, אפשר לשלוח בקשה לפתיחת סביבה חדשה.',
      action: (
        <button onClick={onRequestEnvironment} className={`${PRIMARY_BTN} w-full`}>
          <Plus className="w-4 h-4" />בקשה לסביבה חדשה
        </button>
      ),
    },
  ];

  return (
    <EmptyStateFrame width="max-w-2xl">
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

      {/* two ways forward */}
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
    </EmptyStateFrame>
  );
};
