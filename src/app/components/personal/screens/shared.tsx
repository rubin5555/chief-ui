import { useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';

/* Demo data — replace with the real user and environment. */
export const ENV = { name: "סביבת ארגון א'", initial: 'א', role: 'משתמש' };
export const USER = { name: 'שם המשתמש', id: '123456789', org: "ארגון א'" };

/** Props every personal-area screen receives. */
export type ScreenProps = {
  onRequestEnvironment: () => void;
};

export const PRIMARY_BTN = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#1B3A6B] text-white rounded-xl text-sm font-medium hover:bg-[#152e54] transition-colors shadow-sm';
export const SECONDARY_BTN = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-[#1B3A6B] bg-white border border-[#1B3A6B]/25 hover:bg-[#1B3A6B]/5 transition-colors';

/** Centered column with a short fade-in, used by the no-permissions screens. */
export const EmptyStateFrame = ({ width = 'max-w-xl', children }: { width?: string; children: ReactNode }) => (
  <div className="flex-1 flex items-center justify-center py-8" style={{ animation: 'np-in .35s ease-out' }}>
    <style>{'@keyframes np-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }'}</style>
    <div className={`w-full ${width} text-center`}>{children}</div>
  </div>
);

export const EnvLogo = ({ className = 'w-12 h-12 text-lg' }: { className?: string }) => (
  <span className={`${className} rounded-2xl bg-gradient-to-br from-[#2A5490] to-[#1B3A6B] text-white font-bold flex items-center justify-center flex-shrink-0 shadow-sm`}>
    {ENV.initial}
  </span>
);

/** Copies the user's identifying details, so they can paste them in a message to their environment admin. */
export const CopyDetailsButton = ({ className = SECONDARY_BTN, label = 'העתקת הפרטים שלי' }: { className?: string; label?: string }) => {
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
};
