import { useRef, useState } from 'react';
import { X, Eye, Plus, Trash2, ChevronUp, ChevronDown, Upload, AlertCircle, Sparkles, Megaphone } from 'lucide-react';
import { RichTextEditor, richTextLength, sanitizeRichText } from './RichText';
import { DateTimePicker } from '../components/DateTimePicker';
import { WhatsNewDialog, StepMedia } from './WhatsNewDialog';
import {
  loadContent, saveContent, newStepId, KINDS, KIND_ORDER, MAX_STEPS,
  type AnnouncementKind, type WhatsNewContent, type WhatsNewStep, type WhatsNewMedia,
} from './store';

const MAX_VIDEO_SECONDS = 20;

/** Texts of the form that change with the kind. */
const FORM_TEXT: Record<AnnouncementKind, { title: string; desc: string; noMedia: string }> = {
  whatsNew: {
    title: 'מה חדש, במשפט קצר',
    desc: 'מה זה נותן למשתמש. אפשר להדגיש או לפרט ברשימה',
    noMedia: 'בלי מדיה השלב יוצג עם איור ברירת מחדל.',
  },
  system: {
    title: 'נושא ההודעה, למשל: עבודות תחזוקה ביום חמישי',
    desc: 'תוכן ההודעה',
    noMedia: 'בלי מדיה ההודעה תוצג כטקסט בלבד.',
  },
};

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function videoDuration(url: string): Promise<number> {
  return new Promise(resolve => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.onloadedmetadata = () => resolve(v.duration);
    v.onerror = () => resolve(0);
    v.src = url;
  });
}

interface Draft { steps: WhatsNewStep[]; start: string; end: string }

const blankStep = (): WhatsNewStep => ({ id: newStepId(), title: '', desc: '' });
const toDraft = (c: WhatsNewContent): Draft => ({ steps: c.steps.length ? c.steps : [blankStep()], start: c.start, end: c.end });
/** A draft with nothing written in it: saving it unpublishes that kind. */
const isBlank = (d: Draft) => d.steps.every(st => !st.title.trim() && !richTextLength(st.desc) && !st.media);

/**
 * Developer-only dialog, one tab per kind ("הודעת מערכת", "מה חדש"). Each kind has its own
 * steps and start–end window, so both can run at the same time. Saving replaces the content of
 * the tabs that changed (no history, no statuses); an emptied tab is taken down.
 */
export function WhatsNewAdminDialog({ onClose }: { onClose: () => void }) {
  const saved = useRef({ system: loadContent('system'), whatsNew: loadContent('whatsNew') }).current;
  const [drafts, setDrafts] = useState<Record<AnnouncementKind, Draft>>(() => ({ system: toDraft(saved.system), whatsNew: toDraft(saved.whatsNew) }));
  const initialDrafts = useRef(drafts).current;
  // Open on the tab that has something; "what's new" when both or neither do.
  const [kind, setKind] = useState<AnnouncementKind>(saved.system.steps.length && !saved.whatsNew.steps.length ? 'system' : 'whatsNew');
  const [sel, setSel] = useState(0);

  const draft = drafts[kind];
  const { steps, start, end } = draft;
  const patchDraft = (fn: (d: Draft) => Partial<Draft>) =>
    setDrafts(prev => ({ ...prev, [kind]: { ...prev[kind], ...fn(prev[kind]) } }));
  const setSteps = (fn: (prev: WhatsNewStep[]) => WhatsNewStep[]) => patchDraft(d => ({ steps: fn(d.steps) }));
  const setStart = (v: string) => patchDraft(() => ({ start: v }));
  const setEnd = (v: string) => patchDraft(() => ({ end: v }));
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const idx = Math.min(sel, steps.length - 1);
  const cur = steps[idx];
  const maxDesc = KINDS[kind].maxDesc;
  const text = FORM_TEXT[kind];

  const update = (patch: Partial<WhatsNewStep>) =>
    setSteps(prev => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));

  const addStep = () => {
    if (steps.length >= MAX_STEPS) return;
    setSteps(prev => [...prev, { id: newStepId(), title: '', desc: '' }]);
    setSel(steps.length);
  };

  const removeStep = () => {
    if (steps.length <= 1) return;
    setSteps(prev => prev.filter((_, i) => i !== idx));
    setSel(Math.max(0, idx - 1));
  };

  const moveStep = (from: number, to: number) => {
    if (from === to) return;
    setSteps(prev => {
      const next = [...prev];
      const [m] = next.splice(from, 1);
      next.splice(to, 0, m);
      return next;
    });
    setSel(to);
  };

  const onFile = async (file: File | undefined) => {
    setMediaError(null);
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    if (!isVideo && !isImage) { setMediaError('אפשר להעלות רק תמונה, GIF או סרטון MP4.'); return; }
    const url = await readFile(file);
    if (isVideo) {
      const secs = await videoDuration(url);
      if (secs > MAX_VIDEO_SECONDS + 0.5) { setMediaError(`הסרטון ארוך מ-${MAX_VIDEO_SECONDS} שניות.`); return; }
    }
    const media: WhatsNewMedia = { kind: isVideo ? 'video' : 'image', url, name: file.name };
    update({ media });
  };

  const switchTab = (k: AnnouncementKind) => {
    setKind(k); setSel(0); setError(null); setMediaError(null);
  };

  const validate = (k: AnnouncementKind, d: Draft): string | null => {
    const max = KINDS[k].maxDesc;
    const emptyAt = d.steps.findIndex(s => !s.title.trim());
    if (emptyAt >= 0) return `לשלב ${emptyAt + 1} חסרה כותרת.`;
    const longAt = d.steps.findIndex(s => richTextLength(s.desc) > max);
    if (longAt >= 0) return `התיאור בשלב ${longAt + 1} ארוך מ-${max} תווים.`;
    if (!d.start || !d.end) return 'צריך לקבוע מתי זה מתחיל ומתי מסתיים.';
    if (new Date(d.end) <= new Date(d.start)) return 'מועד הסיום חייב להיות אחרי מועד ההתחלה.';
    return null;
  };

  const save = () => {
    const changed = KIND_ORDER.filter(k => JSON.stringify(drafts[k]) !== JSON.stringify(initialDrafts[k]));
    for (const k of changed) {
      const err = isBlank(drafts[k]) ? null : validate(k, drafts[k]);
      if (err) { switchTab(k); setError(err); return; }
    }
    try {
      for (const k of changed) {
        const d = drafts[k];
        saveContent(k, {
          steps: isBlank(d) ? [] : d.steps.map(s => ({ ...s, title: s.title.trim(), desc: richTextLength(s.desc) ? sanitizeRichText(s.desc) : '' })),
          start: d.start,
          end: d.end,
        });
      }
      onClose();
    } catch {
      setError('השמירה נכשלה: הקבצים גדולים מדי לאחסון בדפדפן. נסו תמונה קטנה יותר.');
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[9998] flex items-center justify-center p-6" style={{ background: 'rgba(15, 23, 42, 0.45)' }} dir="rtl">
        <div role="dialog" aria-modal="true" aria-labelledby="wna-title"
          className="bg-white rounded-[20px] shadow-[0_24px_64px_rgba(15,23,42,0.28)] w-[980px] max-w-full max-h-full overflow-hidden flex flex-col">

          {/* Header */}
          <div className="flex-shrink-0 px-6 pt-5 flex items-center gap-3">
            <div className="flex-1 text-right">
              <h2 id="wna-title" className="text-xl font-bold text-gray-900">הודעות למשתמשים</h2>
              <p className="text-[13px] text-gray-600 mt-0.5">קופץ לכל המשתמשים, בכל מסך, פעם אחת. לכל סוג תוכן ולוח זמנים משלו.</p>
            </div>
            <button type="button" onClick={() => setPreview(true)} disabled={isBlank(draft)}
              className="h-10 px-3.5 rounded-[10px] border border-gray-300 bg-white text-gray-900 text-[13px] font-medium flex items-center gap-1.5 hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white">
              <Eye className="w-4 h-4" /> תצוגה מקדימה
            </button>
            <button type="button" onClick={onClose} aria-label="סגירה"
              className="w-10 h-10 rounded-[10px] bg-gray-100 text-gray-700 flex items-center justify-center hover:bg-gray-200">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* One tab per kind */}
          <div role="tablist" aria-label="סוג ההודעה" className="flex-shrink-0 px-6 mt-3 border-b border-gray-200 flex gap-5">
            {KIND_ORDER.map(k => {
              const on = k === kind;
              const Icon = k === 'system' ? Megaphone : Sparkles;
              const has = !isBlank(drafts[k]);
              return (
                <button key={k} type="button" role="tab" aria-selected={on} onClick={() => switchTab(k)}
                  className={`-mb-px h-11 border-b-2 text-[14px] flex items-center gap-1.5 ${on ? 'border-[#1B3A6B] text-[#1B3A6B] font-semibold' : 'border-transparent text-gray-600 hover:text-gray-900'}`}>
                  <Icon className="w-4 h-4" /> {KINDS[k].label}
                  {has
                    ? <span className="w-1.5 h-1.5 rounded-full bg-[#2D9B8A]" title="יש תוכן" />
                    : <span className="text-[11px] font-normal text-gray-500">(ריק)</span>}
                </button>
              );
            })}
          </div>

          <div className="flex flex-1 min-h-0 overflow-auto">
            {/* Steps list */}
            <div className="w-[280px] flex-shrink-0 bg-[#F7F9FC] border-l border-[#EEF0F3] p-4 flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-gray-600 px-1 pb-1.5">שלבים · {steps.length} מתוך {MAX_STEPS}</span>
              {steps.map((s, i) => {
                const active = i === idx;
                return (
                  <div key={s.id}
                    className={`flex items-center gap-1 rounded-xl border transition-colors ${active ? 'bg-white border-[#C9D5E8]' : 'border-transparent hover:bg-white/60'}`}>
                    <button type="button" onClick={() => setSel(i)} aria-current={active ? 'step' : undefined}
                      className="flex-1 min-w-0 flex items-center gap-2.5 p-2.5 text-right">
                      <span className={`w-[22px] h-[22px] rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-bold ${active ? 'bg-[#1B3A6B] text-white' : 'bg-gray-200 text-gray-700'}`}>{i + 1}</span>
                      <span className="flex-1 min-w-0 truncate text-[13px] font-semibold text-gray-900">{s.title || 'שלב חדש'}</span>
                      {s.media && (
                        <span className="w-10 h-6 rounded-[5px] overflow-hidden flex-shrink-0 border border-gray-200" aria-hidden="true">
                          <StepMedia step={s} index={i} />
                        </span>
                      )}
                    </button>
                    <div className="flex flex-col pl-1.5">
                      <button type="button" onClick={() => moveStep(i, i - 1)} disabled={i === 0}
                        aria-label={`הזזת שלב ${i + 1} למעלה`} title="למעלה"
                        className="w-6 h-5 rounded flex items-center justify-center text-gray-500 hover:bg-gray-200 hover:text-gray-900 disabled:opacity-30 disabled:hover:bg-transparent">
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => moveStep(i, i + 1)} disabled={i === steps.length - 1}
                        aria-label={`הזזת שלב ${i + 1} למטה`} title="למטה"
                        className="w-6 h-5 rounded flex items-center justify-center text-gray-500 hover:bg-gray-200 hover:text-gray-900 disabled:opacity-30 disabled:hover:bg-transparent">
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
              {steps.length < MAX_STEPS && (
                <button type="button" onClick={addStep}
                  className="mt-1 h-10 rounded-[10px] border-[1.5px] border-dashed border-gray-300 text-[#1B3A6B] text-[13px] font-semibold flex items-center justify-center gap-1 hover:bg-white/60">
                  <Plus className="w-4 h-4" /> הוספת שלב
                </button>
              )}
            </div>

            {/* Selected step form */}
            <div className="flex-1 min-w-0 px-6 py-5 flex gap-5">
              <div className="flex-1 min-w-0 flex flex-col gap-3.5">
                <div className="flex items-center">
                  <span className="flex-1 text-[15px] font-bold text-gray-900">שלב {idx + 1}</span>
                  {steps.length > 1 && (
                    <button type="button" onClick={removeStep}
                      className="h-9 px-2.5 rounded-[10px] text-[13px] text-red-700 flex items-center gap-1 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" /> מחיקת שלב
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="wna-step-title" className="text-xs font-medium text-gray-600">כותרת</label>
                  <input id="wna-step-title" value={cur.title} onChange={e => { update({ title: e.target.value }); setError(null); }}
                    placeholder={text.title}
                    className="h-[42px] border border-gray-300 rounded-[10px] px-3 text-sm text-gray-900 focus:outline-none focus:border-[#1B3A6B]" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span id="wna-step-desc-label" className="text-xs font-medium text-gray-600">תיאור</span>
                  <RichTextEditor id="wna-step-desc" labelledBy="wna-step-desc-label" value={cur.desc} maxLength={maxDesc}
                    onChange={html => { update({ desc: html }); setError(null); }}
                    placeholder={text.desc} />
                </div>
              </div>

              {/* Media */}
              <div className="w-[250px] flex-shrink-0 flex flex-col gap-1.5 pt-[50px]">
                <span className="text-xs font-medium text-gray-600">תמונה / GIF / סרטון <span className="font-normal text-gray-500">(לא חובה)</span></span>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp,video/mp4" className="hidden"
                  onChange={e => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
                {cur.media ? (
                  <>
                    <div className="aspect-video rounded-[10px] overflow-hidden bg-gray-100">
                      <StepMedia step={cur} index={idx} />
                    </div>
                    <span className="text-xs text-gray-700 truncate" title={cur.media.name}>{cur.media.name}</span>
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => fileRef.current?.click()}
                        className="flex-1 h-9 rounded-[10px] border border-gray-300 bg-white text-gray-900 text-[13px] hover:bg-gray-50">החלפה</button>
                      <button type="button" onClick={() => update({ media: undefined })}
                        className="flex-1 h-9 rounded-[10px] border border-gray-300 bg-white text-red-700 text-[13px] hover:bg-red-50">הסרה</button>
                    </div>
                  </>
                ) : (
                  <button type="button" onClick={() => fileRef.current?.click()}
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]); }}
                    className="aspect-video rounded-[10px] border-[1.5px] border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center gap-1.5 text-gray-600 hover:border-[#1B3A6B] hover:text-[#1B3A6B]">
                    <Upload className="w-5 h-5" />
                    <span className="text-[13px] font-medium">העלאה או גרירה לכאן</span>
                  </button>
                )}
                {mediaError && <span className="text-xs text-red-700">{mediaError}</span>}
                <span className="text-[11px] leading-relaxed text-gray-500">
                  PNG, JPG, GIF או MP4 עד {MAX_VIDEO_SECONDS} שניות, ביחס 16:9.
                  {' '}{text.noMedia}
                </span>
              </div>
            </div>
          </div>

          {/* Schedule + actions */}
          <div className="flex-shrink-0 border-t border-gray-100 bg-[#FBFCFD] px-6 py-4 flex items-end gap-4 flex-wrap">
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-bold text-gray-900">מתי זה יקפוץ</span>
              <div className="flex items-center gap-2.5">
                <span className="text-[13px] text-gray-700">מ־</span>
                <div className="w-[200px]"><DateTimePicker value={start} onChange={v => { setStart(v); setError(null); }} /></div>
                <span className="text-[13px] text-gray-700">עד</span>
                <div className="w-[200px]"><DateTimePicker value={end} onChange={v => { setEnd(v); setError(null); }} /></div>
              </div>
            </div>
            <div className="flex-1" />
            {saved[kind].steps.length > 0 && (isBlank(draft)
              ? <span className="text-[13px] text-amber-800 self-end leading-[44px]">בשמירה התוכן יוסר מהמשתמשים.</span>
              : (
                <button type="button" onClick={() => { patchDraft(() => ({ steps: [blankStep()] })); setSel(0); setError(null); }}
                  className="h-11 px-3 rounded-xl text-red-700 text-sm flex items-center gap-1.5 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" /> הסרת הפרסום
                </button>
              ))}
            {error && (
              <span role="alert" className="text-[13px] text-red-700 flex items-center gap-1.5 self-center">
                <AlertCircle className="w-4 h-4" /> {error}
              </span>
            )}
            <button type="button" onClick={onClose}
              className="h-11 px-4 rounded-xl text-gray-700 text-sm hover:bg-gray-100">ביטול</button>
            <button type="button" onClick={save}
              className="h-11 px-[22px] rounded-xl bg-[#1B3A6B] text-white text-sm font-semibold hover:bg-[#132a4f]">שמירה</button>
          </div>
        </div>
      </div>

      {preview && <WhatsNewDialog preview content={{ kind, steps }} onClose={() => setPreview(false)} />}
    </>
  );
}
