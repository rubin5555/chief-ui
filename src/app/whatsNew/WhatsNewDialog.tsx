import { useEffect } from 'react';
import { X, Sparkles, Megaphone } from 'lucide-react';
import { KINDS, type AnnouncementKind } from './store';
import { RichTextView } from './RichText';

interface WhatsNewDialogProps {
  kind: AnnouncementKind;
  /** Rich text (HTML) written in the editor. */
  body: string;
  /** Called when the user closes the dialog. */
  onClose: () => void;
  /** Developer preview: shows a banner and never records the view. */
  preview?: boolean;
}

/**
 * The announcement users see, for both kinds ("מה חדש", "הודעת מערכת"): a heading for the kind
 * and the free text written in the rich text editor. Long text scrolls inside the dialog.
 * Clicking outside does not close it, to avoid accidental dismissals; X, Esc and "הבנתי" do.
 */
export function WhatsNewDialog({ kind, body, onClose, preview = false }: WhatsNewDialogProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const Icon = kind === 'system' ? Megaphone : Sparkles;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6" style={{ background: 'rgba(15, 23, 42, 0.45)' }} dir="rtl">
      <div role="dialog" aria-modal="true" aria-labelledby="wn-title"
        className="wn-pop bg-white rounded-[20px] shadow-[0_24px_64px_rgba(15,23,42,0.28)] w-[600px] max-w-full max-h-full overflow-hidden flex flex-col">

        {preview && (
          <div className="flex-shrink-0 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs font-medium px-5 py-2 text-right">
            תצוגה מקדימה — כך המשתמשים יראו את זה. הצפייה לא נרשמת.
          </div>
        )}

        <div className="flex-1 min-h-0 p-6 flex flex-col gap-4">
          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="w-10 h-10 rounded-xl bg-[#EEF3FA] text-[#1B3A6B] flex items-center justify-center flex-shrink-0" aria-hidden="true">
              <Icon className="w-5 h-5" />
            </span>
            <div className="flex-1 min-w-0 flex flex-col">
              <span className="text-xs text-gray-600">שלום, שם המשתמש</span>
              <h2 id="wn-title" className="text-lg font-bold text-gray-900 leading-snug">{KINDS[kind].heading}</h2>
            </div>
            <button type="button" onClick={onClose} aria-label="סגירה"
              className="w-9 h-9 rounded-[10px] bg-gray-100 text-gray-700 flex items-center justify-center flex-shrink-0 hover:bg-gray-200">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="min-h-0 overflow-auto px-1">
            <RichTextView html={body} className="text-[15px] leading-relaxed text-gray-700" />
          </div>

          <div className="flex items-center px-1 pt-1 flex-shrink-0">
            <button type="button" onClick={onClose}
              className="h-11 px-6 rounded-xl bg-[#1B3A6B] text-white text-sm font-semibold hover:bg-[#132a4f]">
              הבנתי
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
