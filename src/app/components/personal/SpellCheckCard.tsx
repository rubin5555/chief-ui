import { X, Check } from 'lucide-react';
import { useState } from 'react';

/** Card at the bottom of the personal area, with a dialog explaining how to install spell checking. */
export const SpellCheckCard = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="mt-4 rounded-2xl px-4 py-3.5 flex items-center gap-3" style={{
        background: 'transparent', border: '1px solid #e5e7eb',
      }}>
        <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center flex-shrink-0">
          <Check className="w-4 h-4 text-[#1B3A6B]" />
        </div>
        <div className="flex-1 text-right">
          <p className="text-xs font-semibold text-gray-900">התקנת בדיקת איות</p>
          <p className="text-[11px] text-gray-400 mt-0.5">שפר את איכות הכתיבה עם בדיקת איות חכמה</p>
        </div>
        <button onClick={() => setOpen(true)} className="flex-shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-medium text-white transition-all hover:opacity-90" style={{ background: '#1B3A6B' }}>
          התקן
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 flex items-center justify-center z-[9998]" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => setOpen(false)}>
          <div className="bg-white rounded-3xl shadow-2xl w-[540px] max-w-[90vw] max-h-[90vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()} dir="rtl">
            <div className="flex-shrink-0 flex items-center justify-between px-8 py-4 bg-white border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center">
                  <Check className="w-4 h-4 text-[#1B3A6B]" />
                </div>
                <h2 className="text-lg font-bold text-gray-900">התקנת בדיקת איות</h2>
              </div>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-6">
            <ol className="space-y-5" dir="rtl">
              {[
                { step: 1, text: 'יש לפתוח את קובץ ההתקנה שירד אליכם' },
                { step: 2, text: 'יש להכנס לתפריט של הכרום הנמצא למעלה ונראה כך:', hasIcon: true },
                { step: 3, text: 'בתפריט יש לבחור ב־settings' },
                { step: 4, text: 'יש ללחוץ בתפריט בצד שמאל Languages (במידה ולא נראה לעין, תרשמו בחיפוש)' },
                { step: 5, text: 'במידה ויש עברית (Hebrew) ברשימה, יש למחוק ע״י לחיצה על התפריט ולאחר מכן Remove' },
                { step: 6, text: 'יש ללחוץ על הכפתור add languages ואז להוסיף Hebrew' },
                { step: 7, text: 'יש להפעיל את הכפתור ליד על מנת להפעיל בדיקת איות:', hasToggle: true },
              ].map(({ step, text, hasIcon, hasToggle }) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#1B3A6B] text-white text-xs font-bold flex items-center justify-center mt-0.5">
                    {step}
                  </span>
                  <div className="flex-1 text-sm text-gray-700 leading-relaxed">
                    {text}
                    {hasIcon && (
                      <span className="inline-flex items-center gap-0.5 mx-1.5 px-2 py-0.5 bg-gray-100 rounded-md align-middle border border-gray-200">
                        <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                        <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                        <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                      </span>
                    )}
                    {hasToggle && (
                      <div className="w-9 h-5 rounded-full flex items-center px-0.5 inline-flex flex-shrink-0 align-middle mx-2" style={{ background: '#1B3A6B' }}>
                        <div className="w-4 h-4 rounded-full bg-white shadow-sm ml-auto" />
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
