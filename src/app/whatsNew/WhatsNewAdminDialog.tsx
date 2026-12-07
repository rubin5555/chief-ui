import { useRef, useState } from 'react';
import { X, Eye, Plus, Trash2, GripVertical, Upload, Sparkles, AlertCircle } from 'lucide-react';
import { DateTimePicker } from '../components/DateTimePicker';
import { WhatsNewDialog, StepMedia } from './WhatsNewDialog';
import {
  loadContent, saveContent, newStepId, MAX_STEPS, MAX_DESC, LINK_OPTIONS,
  type WhatsNewStep, type WhatsNewMedia,
} from './store';

const MAX_VIDEO_SECONDS = 20;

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

/**
 * Developer-only dialog: edit the content of each step and the start–end window.
 * Saving replaces the current content (no history, no statuses).
 */
export function WhatsNewAdminDialog({ onClose }: { onClose: () => void }) {
  const initial = useRef(loadContent()).current;
  const [steps, setSteps] = useState<WhatsNewStep[]>(initial.steps.length ? initial.steps : [{ id: newStepId(), title: '', desc: '' }]);
  const [sel, setSel] = useState(0);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const idx = Math.min(sel, steps.length - 1);
  const cur = steps[idx];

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

  const validate = (): string | null => {
    const emptyAt = steps.findIndex(s => !s.title.trim());
    if (emptyAt >= 0) return `לשלב ${emptyAt + 1} חסרה כותרת.`;
    if (!start || !end) return 'צריך לקבוע מתי זה מתחיל ומתי מסתיים.';
    if (new Date(end) <= new Date(start)) return 'מועד הסיום חייב להיות אחרי מועד ההתחלה.';
    return null;
  };

  const save = () => {
    const err = validate();
    if (err) { setError(err); return; }
    try {
      saveContent({ steps: steps.map(s => ({ ...s, title: s.title.trim(), desc: s.desc.trim() })), start, end });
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
          <div className="flex-shrink-0 px-6 py-5 border-b border-gray-100 flex items-center gap-3">
            <div className="flex-1 text-right">
              <h2 id="wna-title" className="text-xl font-bold text-gray-900">ניהול "מה חדש"</h2>
              <p className="text-[13px] text-gray-600 mt-0.5">התוכן שיקפוץ לכל המשתמשים, בכל מסך, פעם אחת</p>
            </div>
            <button type="button" onClick={() => setPreview(true)}
              className="h-10 px-3.5 rounded-[10px] border border-gray-300 bg-white text-gray-900 text-[13px] font-medium flex items-center gap-1.5 hover:bg-gray-50">
              <Eye className="w-4 h-4" /> תצוגה מקדימה
            </button>
            <button type="button" onClick={onClose} aria-label="סגירה"
              className="w-10 h-10 rounded-[10px] bg-gray-100 text-gray-700 flex items-center justify-center hover:bg-gray-200">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-1 min-h-0 overflow-auto">
            {/* Steps list */}
            <div className="w-[280px] flex-shrink-0 bg-[#F7F9FC] border-l border-[#EEF0F3] p-4 flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-gray-600 px-1 pb-1.5">שלבים · {steps.length} מתוך {MAX_STEPS}</span>
              {steps.map((s, i) => {
                const active = i === idx;
                return (
                  <button key={s.id} type="button" onClick={() => setSel(i)}
                    draggable
                    onDragStart={() => setDragIdx(i)}
                    onDragOver={e => e.preventDefault()}
                    onDrop={() => { if (dragIdx !== null) moveStep(dragIdx, i); setDragIdx(null); }}
                    onDragEnd={() => setDragIdx(null)}
                    className={`flex items-center gap-2.5 rounded-xl p-2.5 text-right border transition-colors ${active ? 'bg-white border-[#C9D5E8]' : 'border-transparent hover:bg-white/60'} ${dragIdx === i ? 'opacity-50' : ''}`}>
                    <GripVertical className="w-4 h-4 text-gray-400 flex-shrink-0 cursor-grab" aria-hidden="true" />
                    <span className={`w-[22px] h-[22px] rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-bold ${active ? 'bg-[#1B3A6B] text-white' : 'bg-gray-200 text-gray-700'}`}>{i + 1}</span>
                    <span className="flex-1 min-w-0 truncate text-[13px] font-semibold text-gray-900">{s.title || 'שלב חדש'}</span>
                    <span className="w-10 h-6 rounded-[5px] overflow-hidden flex-shrink-0 border border-gray-200" aria-hidden="true">
                      {s.media ? <StepMedia step={s} index={i} /> : <span className="block w-full h-full border-dashed" />}
                    </span>
                  </button>
                );
              })}
              {steps.length < MAX_STEPS && (
                <button type="button" onClick={addStep}
                  className="mt-1 h-10 rounded-[10px] border-[1.5px] border-dashed border-gray-300 text-[#1B3A6B] text-[13px] font-semibold flex items-center justify-center gap-1 hover:bg-white/60">
                  <Plus className="w-4 h-4" /> הוספת שלב
                </button>
              )}
              <span className="text-[11px] text-gray-500 px-1 pt-2">גוררים כדי לשנות את הסדר</span>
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
                    placeholder="מה חדש, במשפט קצר"
                    className="h-[42px] border border-gray-300 rounded-[10px] px-3 text-sm text-gray-900 focus:outline-none focus:border-[#1B3A6B]" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="wna-step-desc" className="text-xs font-medium text-gray-600">תיאור קצר</label>
                  <textarea id="wna-step-desc" value={cur.desc} maxLength={MAX_DESC}
                    onChange={e => update({ desc: e.target.value })}
                    placeholder="מה זה נותן למשתמש, בשורה-שתיים"
                    className="h-[88px] border border-gray-300 rounded-[10px] px-3 py-2.5 text-sm leading-relaxed text-gray-900 resize-none focus:outline-none focus:border-[#1B3A6B]" />
                  <span className="text-[11px] text-gray-500 self-end">{cur.desc.length} / {MAX_DESC}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="wna-step-link" className="text-xs font-medium text-gray-600">כפתור "הראו לי" מוביל אל (לא חובה)</label>
                  <select id="wna-step-link" value={cur.link ?? ''} onChange={e => update({ link: e.target.value })}
                    className="h-[42px] border border-gray-300 rounded-[10px] px-3 text-sm text-gray-900 bg-white focus:outline-none focus:border-[#1B3A6B]">
                    {LINK_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              {/* Media */}
              <div className="w-[250px] flex-shrink-0 flex flex-col gap-1.5 pt-[50px]">
                <span className="text-xs font-medium text-gray-600">תמונה / GIF / סרטון</span>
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
                  בלי מדיה השלב יוצג עם איור ברירת מחדל <Sparkles className="inline w-3 h-3" />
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

      {preview && <WhatsNewDialog preview content={{ steps }} onClose={() => setPreview(false)} />}
    </>
  );
}
