import { useEffect, useState } from 'react';
import { X, Check, Sparkles, ArrowLeft } from 'lucide-react';
import type { WhatsNewContent, WhatsNewStep } from './store';

/** The media area of a step: its image / video, or a calm placeholder when it has none. */
export function StepMedia({ step, index, className = '' }: { step: WhatsNewStep; index: number; className?: string }) {
  if (step.media?.kind === 'video') {
    return (
      <video key={step.media.url} src={step.media.url} className={`w-full h-full object-cover ${className}`}
        autoPlay muted loop playsInline aria-label={step.title} />
    );
  }
  if (step.media?.kind === 'image') {
    return <img src={step.media.url} alt={step.title} className={`w-full h-full object-cover ${className}`} />;
  }
  return (
    <div className={`w-full h-full flex flex-col items-center justify-center gap-3 ${className}`}
      style={{ background: 'linear-gradient(160deg, #E6EDF7, #F4F1EC)' }} aria-hidden="true">
      <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center">
        <Sparkles className="w-7 h-7 text-[#1B3A6B]" />
      </div>
      <span className="text-sm font-semibold text-[#1B3A6B]/70">עדכון {index + 1}</span>
    </div>
  );
}

interface WhatsNewDialogProps {
  content: Pick<WhatsNewContent, 'steps'>;
  /** Called when the user finishes or closes the dialog. */
  onClose: () => void;
  /** Opens the step's link. Not called in preview. */
  onNavigate?: (path: string) => void;
  /** Developer preview: shows a banner and never records the view. */
  preview?: boolean;
}

/**
 * What's new dialog for users (direction ד2): list of steps on the right,
 * large image and text of the selected step on the left. Steps get a ✓ once seen.
 * Clicking outside does not close it, to avoid accidental dismissals; X, Esc and "סיום" do.
 */
export function WhatsNewDialog({ content, onClose, onNavigate, preview = false }: WhatsNewDialogProps) {
  const steps = content.steps;
  const [sel, setSel] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (steps.length === 0) return null;
  const idx = Math.min(sel, steps.length - 1);
  const cur = steps[idx];
  const last = idx === steps.length - 1;

  const pick = (i: number) => {
    setSel(i);
    setSeen(prev => (prev.has(i) ? prev : new Set(prev).add(i)));
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6" style={{ background: 'rgba(15, 23, 42, 0.45)' }} dir="rtl">
      <div role="dialog" aria-modal="true" aria-labelledby="wn-title"
        className="bg-white rounded-[20px] shadow-[0_24px_64px_rgba(15,23,42,0.28)] w-[980px] max-w-full max-h-full overflow-hidden flex flex-col">

        {preview && (
          <div className="flex-shrink-0 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs font-medium px-5 py-2 text-right">
            תצוגה מקדימה — כך המשתמשים יראו את זה. הצפייה לא נרשמת.
          </div>
        )}

        <div className="flex min-h-0 flex-1 overflow-auto">
          {/* Steps list (right) */}
          <div className="w-[300px] flex-shrink-0 bg-[#F7F9FC] border-l border-[#EEF0F3] px-4 py-6 flex flex-col gap-1.5">
            <div className="px-2 pb-3 flex flex-col gap-1">
              <span className="text-[13px] text-gray-600">שלום, שם המשתמש</span>
              <h2 id="wn-title" className="text-xl font-bold text-gray-900 leading-snug">מה חדש ב-Chief</h2>
            </div>
            {steps.map((s, i) => {
              const active = i === idx;
              const done = seen.has(i);
              return (
                <button key={s.id} type="button" onClick={() => pick(i)} aria-current={active ? 'step' : undefined}
                  className={`flex items-center gap-2.5 rounded-xl p-3 text-right border transition-colors ${active ? 'bg-white border-[#C9D5E8]' : 'border-transparent hover:bg-white/60'}`}>
                  <span aria-hidden="true"
                    className={`w-[22px] h-[22px] rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-bold text-white ${done ? 'bg-[#2D9B8A]' : 'bg-[#C4CBD6]'}`}>
                    {done ? <Check className="w-3 h-3" strokeWidth={3} /> : i + 1}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">{s.title || 'ללא כותרת'}</span>
                </button>
              );
            })}
            <div className="flex-1" />
            <span className="px-2 pt-3 text-xs text-gray-600">ראית {seen.size} מתוך {steps.length}</span>
          </div>

          {/* Selected step (left) */}
          <div className="flex-1 min-w-0 p-6 flex flex-col gap-3.5 relative">
            <button type="button" onClick={onClose} aria-label="סגירה"
              className="absolute top-[34px] left-[34px] z-10 w-9 h-9 rounded-[10px] bg-white/85 text-gray-700 flex items-center justify-center hover:bg-white">
              <X className="w-4 h-4" />
            </button>
            <div className="aspect-video w-full rounded-[14px] overflow-hidden bg-gray-100">
              <StepMedia step={cur} index={idx} />
            </div>
            <div className="flex flex-col gap-1.5 px-1">
              <h3 className="text-xl font-bold text-gray-900">{cur.title}</h3>
              {cur.desc && <p className="text-[15px] leading-relaxed text-gray-700">{cur.desc}</p>}
            </div>
            <div className="flex items-center gap-2.5 px-1 mt-auto">
              {cur.link && (
                <button type="button"
                  onClick={() => { if (preview) return; onClose(); onNavigate?.(cur.link!); }}
                  className="h-11 px-5 rounded-xl bg-[#1B3A6B] text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#132a4f]">
                  הראו לי
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <button type="button" onClick={() => (last ? onClose() : pick(idx + 1))}
                className="h-11 px-[18px] rounded-xl border border-gray-300 bg-white text-gray-900 text-sm font-semibold hover:bg-gray-50">
                {last ? 'סיום' : 'הבא'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
