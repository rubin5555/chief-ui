import { Plus } from 'lucide-react';
import { EmptyStateFrame, PRIMARY_BTN, type ScreenProps } from './shared';

const STEPS = [
  { n: 1, title: 'ממלאים בקשה', desc: 'שם, גוף ומאשרים' },
  { n: 2, title: 'הבקשה מאושרת', desc: 'על ידי גורם מוסמך' },
  { n: 3, title: 'מתחילים לעבוד', desc: 'הסביבה מופיעה כאן' },
];

/** Screen 3: the user has no environment at all, and can request a new one. */
export const NoEnvironmentScreen = ({ onRequestEnvironment }: ScreenProps) => (
  <EmptyStateFrame>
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
      {STEPS.map(step => (
        <div key={step.n} className="rounded-2xl bg-white border border-gray-200 px-3 py-4">
          <span className="mx-auto mb-2 w-7 h-7 rounded-full bg-[#1B3A6B]/[0.07] text-[#1B3A6B] text-xs font-bold flex items-center justify-center">{step.n}</span>
          <p className="text-sm font-semibold text-gray-800">{step.title}</p>
          <p className="text-[11px] text-gray-400 mt-0.5">{step.desc}</p>
        </div>
      ))}
    </div>

    <button onClick={onRequestEnvironment} className={`${PRIMARY_BTN} w-full`}>
      <Plus className="w-4 h-4" />פתיחת בקשה לסביבה חדשה
    </button>
  </EmptyStateFrame>
);
