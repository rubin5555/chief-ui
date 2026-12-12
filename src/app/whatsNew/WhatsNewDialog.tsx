import { useEffect, useState } from 'react';
import { X, Check, Sparkles, Megaphone } from 'lucide-react';
import { KINDS, kindOf, type AnnouncementKind, type WhatsNewContent, type WhatsNewStep } from './store';
import { RichTextView } from './RichText';

/** Default art for a step with no image or video. */
function StepPlaceholder({ index }: { index: number }) {
  const stars: Array<{ top: string; left: string; size: number; delay: string }> = [
    { top: '18%', left: '22%', size: 14, delay: '0s' },
    { top: '28%', left: '74%', size: 18, delay: '0.8s' },
    { top: '70%', left: '30%', size: 12, delay: '1.6s' },
    { top: '64%', left: '80%', size: 10, delay: '2.2s' },
    { top: '12%', left: '52%', size: 9, delay: '1.1s' },
  ];
  return (
    <div className="relative w-full h-full overflow-hidden flex items-center justify-center" aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 82% 18%, rgba(45,155,138,0.55), transparent 46%),' +
          'radial-gradient(circle at 12% 88%, rgba(246,183,78,0.40), transparent 46%),' +
          'linear-gradient(140deg, #132B52 0%, #1B3A6B 55%, #24508A 100%)',
      }}>
      {/* soft dotted grid, fading out to the edges */}
      <div className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1.2px)',
          backgroundSize: '22px 22px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }} />
      {/* big step number */}
      <span className="absolute bottom-[-0.18em] left-6 text-[150px] leading-none font-extrabold text-white/[0.08] select-none" dir="ltr">
        {String(index + 1).padStart(2, '0')}
      </span>
      {/* twinkling stars */}
      {stars.map((st, i) => (
        <Sparkles key={i} className="wn-twinkle absolute text-white/80"
          style={{ top: st.top, left: st.left, width: st.size, height: st.size, animationDelay: st.delay }} />
      ))}
      {/* center glow + orbit */}
      <div className="relative w-28 h-28 flex items-center justify-center">
        <div className="absolute -inset-6 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,217,120,0.35), transparent 65%)' }} />
        <div className="wn-orbit absolute -inset-3 rounded-full border border-dashed border-white/30" />
        <div className="wn-float relative w-24 h-24 rounded-full border border-white/25 flex items-center justify-center shadow-[0_10px_40px_rgba(0,0,0,0.25)]"
          style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(6px)' }}>
          <Sparkles className="w-11 h-11 text-white" strokeWidth={1.6} />
        </div>
      </div>
    </div>
  );
}

/** The media area of a step: its image / video, or the default art when it has none. */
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
  return <StepPlaceholder index={index} />;
}

interface WhatsNewDialogProps {
  content: Pick<WhatsNewContent, 'steps' | 'kind'>;
  /** Called when the user finishes or closes the dialog. */
  onClose: () => void;
  /** Developer preview: shows a banner and never records the view. */
  preview?: boolean;
}

function KindIcon({ kind, className }: { kind: AnnouncementKind; className?: string }) {
  return kind === 'system' ? <Megaphone className={className} /> : <Sparkles className={className} />;
}

/**
 * The announcement dialog users see. One component for both kinds ("מה חדש" and "הודעת מערכת"),
 * and its layout follows the content:
 *  - several steps: list of steps on the right, the selected step on the left (direction ד2);
 *  - one step: no list, just a heading and the step (a plain message when it has no image).
 * A step shows its image / video; with none, "מה חדש" shows the default art and a system
 * message shows text only.
 * Clicking outside does not close it, to avoid accidental dismissals; X, Esc and the main button do.
 */
export function WhatsNewDialog({ content, onClose, preview = false }: WhatsNewDialogProps) {
  const steps = content.steps;
  const kind = kindOf(content);
  const cfg = KINDS[kind];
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
  const multi = steps.length > 1;
  const hasMedia = (s: WhatsNewStep) => !!s.media || cfg.placeholderArt;
  const curMedia = hasMedia(cur);
  const width = multi ? 'w-[980px]' : curMedia ? 'w-[720px]' : 'w-[560px]';

  const pick = (i: number) => {
    setSel(i);
    setSeen(prev => (prev.has(i) ? prev : new Set(prev).add(i)));
  };

  const closeButton = (cls: string) => (
    <button type="button" onClick={onClose} aria-label="סגירה"
      className={`w-9 h-9 rounded-[10px] text-gray-700 flex items-center justify-center flex-shrink-0 ${cls}`}>
      <X className="w-4 h-4" />
    </button>
  );

  const stepBody = (
    <>
      {curMedia && (
        <div className="relative aspect-video w-full rounded-[14px] overflow-hidden bg-gray-100 flex-shrink-0">
          <StepMedia step={cur} index={idx} />
        </div>
      )}
      <div className="flex flex-col gap-1.5 px-1 min-h-0 overflow-auto">
        <h3 className={`text-xl font-bold text-gray-900 ${multi && !curMedia ? 'pl-12' : ''}`}>{cur.title}</h3>
        {cur.desc && <RichTextView html={cur.desc} className="text-[15px] leading-relaxed text-gray-700" />}
      </div>
      <div className="flex items-center gap-2.5 px-1 mt-auto pt-1 flex-shrink-0">
        <button type="button" onClick={() => (last ? onClose() : pick(idx + 1))}
          className="h-11 px-6 rounded-xl bg-[#1B3A6B] text-white text-sm font-semibold hover:bg-[#132a4f]">
          {!last ? 'הבא' : multi ? 'סיום' : 'הבנתי'}
        </button>
      </div>
    </>
  );

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-6" style={{ background: 'rgba(15, 23, 42, 0.45)' }} dir="rtl">
      <div role="dialog" aria-modal="true" aria-labelledby="wn-title"
        className={`wn-pop bg-white rounded-[20px] shadow-[0_24px_64px_rgba(15,23,42,0.28)] ${width} max-w-full max-h-full overflow-hidden flex flex-col`}>

        {preview && (
          <div className="flex-shrink-0 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs font-medium px-5 py-2 text-right">
            תצוגה מקדימה — כך המשתמשים יראו את זה. הצפייה לא נרשמת.
          </div>
        )}

        {multi ? (
          <div className="flex min-h-0 flex-1">
            {/* Steps list (right) */}
            <div className="w-[300px] flex-shrink-0 bg-[#F7F9FC] border-l border-[#EEF0F3] px-4 py-6 flex flex-col gap-1.5 overflow-auto">
              <div className="px-2 pb-3 flex flex-col gap-1">
                <span className="text-[13px] text-gray-600">שלום, שם המשתמש</span>
                <h2 id="wn-title" className="text-xl font-bold text-gray-900 leading-snug">{cfg.heading}</h2>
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
            <div className="flex-1 min-w-0 min-h-0 p-6 flex flex-col gap-3.5 relative">
              {closeButton(`absolute z-10 ${curMedia ? 'top-[34px] left-[34px] bg-white/85 hover:bg-white' : 'top-5 left-5 bg-gray-100 hover:bg-gray-200'}`)}
              {stepBody}
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 p-6 flex flex-col gap-4">
            {/* Heading */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <span className="w-10 h-10 rounded-xl bg-[#EEF3FA] text-[#1B3A6B] flex items-center justify-center flex-shrink-0" aria-hidden="true">
                <KindIcon kind={kind} className="w-5 h-5" />
              </span>
              <div className="flex-1 min-w-0 flex flex-col">
                <span className="text-xs text-gray-600">שלום, שם המשתמש</span>
                <h2 id="wn-title" className="text-base font-bold text-gray-900 leading-snug">{cfg.heading}</h2>
              </div>
              {closeButton('bg-gray-100 hover:bg-gray-200')}
            </div>
            {stepBody}
          </div>
        )}
      </div>
    </div>
  );
}
