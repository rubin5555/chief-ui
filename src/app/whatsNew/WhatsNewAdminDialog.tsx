import { useRef, useState } from 'react';
import { X, Eye, Trash2, AlertCircle, Sparkles, Megaphone } from 'lucide-react';
import { RichTextEditor, richTextLength, sanitizeRichText } from './RichText';
import { DateTimePicker } from '../components/DateTimePicker';
import { WhatsNewDialog } from './WhatsNewDialog';
import { loadContent, saveContent, KINDS, KIND_ORDER, type AnnouncementKind, type Announcement } from './store';

interface Draft { body: string; start: string; end: string }

const toDraft = (a: Announcement): Draft => ({ body: a.body, start: a.start, end: a.end });
/** Nothing written: saving it unpublishes that kind. */
const isBlank = (d: Draft) => richTextLength(d.body) === 0 && !/<li/i.test(d.body);

const PLACEHOLDER: Record<AnnouncementKind, string> = {
  whatsNew: 'מה חדש במערכת. אפשר להדגיש או לפרט ברשימה',
  system: 'תוכן ההודעה, למשל: ביום חמישי בין 18:00 ל-22:00 המערכת לא תהיה זמינה',
};

/**
 * Developer-only dialog, one tab per kind ("הודעת מערכת", "מה חדש"). The content of each is
 * free text in the rich text editor, as in the system today, plus its own start–end window,
 * so both can run at the same time. Saving replaces the tabs that changed (no history, no
 * statuses); an emptied tab is taken down.
 */
export function WhatsNewAdminDialog({ onClose }: { onClose: () => void }) {
  const saved = useRef({ system: loadContent('system'), whatsNew: loadContent('whatsNew') }).current;
  const [drafts, setDrafts] = useState<Record<AnnouncementKind, Draft>>(() => ({ system: toDraft(saved.system), whatsNew: toDraft(saved.whatsNew) }));
  const initialDrafts = useRef(drafts).current;
  // Open on the tab that has something; "what's new" when both or neither do.
  const [kind, setKind] = useState<AnnouncementKind>(saved.system.body && !saved.whatsNew.body ? 'system' : 'whatsNew');
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const draft = drafts[kind];
  const patch = (p: Partial<Draft>) => { setDrafts(prev => ({ ...prev, [kind]: { ...prev[kind], ...p } })); setError(null); };

  const switchTab = (k: AnnouncementKind) => { setKind(k); setError(null); };

  const validate = (d: Draft): string | null => {
    if (!d.start || !d.end) return 'צריך לקבוע מתי זה מתחיל ומתי מסתיים.';
    if (new Date(d.end) <= new Date(d.start)) return 'מועד הסיום חייב להיות אחרי מועד ההתחלה.';
    return null;
  };

  const save = () => {
    const changed = KIND_ORDER.filter(k => JSON.stringify(drafts[k]) !== JSON.stringify(initialDrafts[k]));
    for (const k of changed) {
      const err = isBlank(drafts[k]) ? null : validate(drafts[k]);
      if (err) { switchTab(k); setError(err); return; }
    }
    try {
      for (const k of changed) {
        const d = drafts[k];
        saveContent(k, { body: isBlank(d) ? '' : sanitizeRichText(d.body), start: d.start, end: d.end });
      }
      onClose();
    } catch {
      setError('השמירה נכשלה: אין מספיק מקום באחסון הדפדפן.');
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[9998] flex items-center justify-center p-6" style={{ background: 'rgba(15, 23, 42, 0.45)' }} dir="rtl">
        <div role="dialog" aria-modal="true" aria-labelledby="wna-title"
          className="bg-white rounded-[20px] shadow-[0_24px_64px_rgba(15,23,42,0.28)] w-[760px] max-w-full max-h-full overflow-hidden flex flex-col">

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
              return (
                <button key={k} type="button" role="tab" aria-selected={on} onClick={() => switchTab(k)}
                  className={`-mb-px h-11 border-b-2 text-[14px] flex items-center gap-1.5 ${on ? 'border-[#1B3A6B] text-[#1B3A6B] font-semibold' : 'border-transparent text-gray-600 hover:text-gray-900'}`}>
                  <Icon className="w-4 h-4" /> {KINDS[k].label}
                  {isBlank(drafts[k])
                    ? <span className="text-[11px] font-normal text-gray-500">(ריק)</span>
                    : <span className="w-1.5 h-1.5 rounded-full bg-[#2D9B8A]" title="יש תוכן" />}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="flex-1 min-h-0 overflow-auto px-6 py-5 flex flex-col gap-1.5">
            <span id="wna-body-label" className="text-xs font-medium text-gray-600">תוכן</span>
            <RichTextEditor key={kind} id="wna-body" labelledBy="wna-body-label" value={draft.body}
              onChange={html => patch({ body: html })} placeholder={PLACEHOLDER[kind]}
              heightClass="min-h-[220px] max-h-[360px]" />
          </div>

          {/* Schedule + actions */}
          <div className="flex-shrink-0 border-t border-gray-100 bg-[#FBFCFD] px-6 py-4 flex items-end gap-4 flex-wrap">
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-bold text-gray-900">מתי זה יקפוץ</span>
              <div className="flex items-center gap-2.5">
                <span className="text-[13px] text-gray-700">מ־</span>
                <div className="w-[190px]"><DateTimePicker value={draft.start} onChange={v => patch({ start: v })} /></div>
                <span className="text-[13px] text-gray-700">עד</span>
                <div className="w-[190px]"><DateTimePicker value={draft.end} onChange={v => patch({ end: v })} /></div>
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
          {saved[kind].body && (
            <div className="flex-shrink-0 px-6 pb-3 -mt-1 bg-[#FBFCFD] flex justify-end">
              {isBlank(draft)
                ? <span className="text-[12px] text-amber-800">בשמירה התוכן יוסר מהמשתמשים.</span>
                : (
                  <button type="button" onClick={() => patch({ body: '' })}
                    className="text-[12px] text-red-700 flex items-center gap-1 hover:underline">
                    <Trash2 className="w-3.5 h-3.5" /> הסרת הפרסום
                  </button>
                )}
            </div>
          )}
        </div>
      </div>

      {preview && <WhatsNewDialog preview kind={kind} body={sanitizeRichText(draft.body)} onClose={() => setPreview(false)} />}
    </>
  );
}
