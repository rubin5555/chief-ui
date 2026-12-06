import { FileText, Info, Lock, PenLine, Send, UserCog } from 'lucide-react';
import { EmptyStateFrame, PRIMARY_BTN, type ScreenProps } from './shared';

const LOCKED_FEATURES = [
  { Icon: FileText, label: 'תבניות', desc: 'יצירה וניהול תבניות פקודה' },
  { Icon: PenLine, label: 'חתימות', desc: 'חתימות מאשר, מפיץ ואישיות' },
  { Icon: UserCog, label: 'רשימות תפוצה', desc: 'ניהול נמענים להפצה' },
];

const STEPS = [
  'פנה למנהל הסביבה בארגון שלך לקבלת הרשאות',
  'או שלח בקשה לפתיחת סביבה משלך',
  'לאחר האישור, התבניות, החתימות והרשימות יופיעו כאן',
];

/** Screen 4: the user has no permissions at all — a general explanation, without telling environment cases apart. */
export const NoPermissionsScreen = ({ onRequestEnvironment }: ScreenProps) => (
  <EmptyStateFrame width="max-w-2xl">
    <div className="mx-auto mb-6 w-20 h-20 rounded-full bg-gradient-to-br from-[#24497F] to-[#1B3A6B] shadow-lg flex items-center justify-center">
      <Lock className="w-9 h-9 text-white" strokeWidth={1.75} />
    </div>

    <h2 className="text-xl font-bold text-gray-900 mb-2">אין לך הרשאות לצפייה באיזור זה</h2>
    <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed mb-8">
      התבניות, החתימות ורשימות התפוצה זמינות רק למשתמשים בעלי הרשאות מתאימות.
      כרגע לא שויכו לחשבונך הרשאות, ולכן אין תוכן להצגה.
    </p>

    {/* locked features */}
    <div className="grid grid-cols-3 gap-4 mb-8">
      {LOCKED_FEATURES.map(({ Icon, label, desc }) => (
        <div key={label} className="relative rounded-2xl border border-[#E0E0E0] bg-white/60 px-4 py-5 flex flex-col items-center gap-2 select-none">
          <span className="absolute top-2.5 left-2.5 w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center">
            <Lock className="w-3 h-3 text-gray-400" />
          </span>
          <Icon className="w-7 h-7 text-gray-300" strokeWidth={1.5} />
          <span className="text-sm font-medium text-gray-400">{label}</span>
          <span className="text-[11px] text-gray-400/80 leading-snug">{desc}</span>
        </div>
      ))}
    </div>

    {/* how to get access */}
    <div className="rounded-2xl bg-[#1B3A6B]/[0.04] border border-[#1B3A6B]/10 px-6 py-5 text-right mb-8">
      <div className="flex items-center gap-2 mb-3">
        <Info className="w-4 h-4 text-[#1B3A6B]" />
        <span className="text-sm font-semibold text-[#1B3A6B]">איך מקבלים גישה?</span>
      </div>
      <ol className="space-y-2.5">
        {STEPS.map((step, i) => (
          <li key={step} className="flex items-center gap-3">
            <span className="w-6 h-6 rounded-full bg-white border border-[#1B3A6B]/20 text-[11px] font-semibold text-[#1B3A6B] flex items-center justify-center flex-shrink-0">{i + 1}</span>
            <span className="text-sm text-gray-700">{step}</span>
          </li>
        ))}
      </ol>
    </div>

    <button onClick={onRequestEnvironment} className={PRIMARY_BTN}>
      <Send className="w-4 h-4" />שלח בקשה לסביבה
    </button>
  </EmptyStateFrame>
);
