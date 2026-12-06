import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, FileText, Check, Info } from 'lucide-react';

/** A draft that shares the same order number + update number as the document being distributed. */
export interface OverwrittenDraft {
  id: string;
  name: string;
  owner: string;
  status: string;
  lastUpdate: string;
}

// Same palette as the catalog status pills
const STATUS_DOT: Record<string, string> = {
  'טיוטה פנימית': '#6b7280',
  'בהכנה':        '#0284c7',
  'בסבב אישורים': '#7c3aed',
  'נדחתה':        '#dc2626',
  'ממתין להפצה':  '#ca8a04',
};

const OVERWRITE_COLOR = '#ea580c';   // "נדרסה" status color
const OVERWRITE_BG    = '#ffedd5';

const ROW_H = 56;          // px, one draft row
const VISIBLE_ROWS = 3;   // list height is fixed to this many rows

// Mock: other drafts in the system that were opened on the same order number + update number.
const MOCK_PARALLEL_DRAFTS: Omit<OverwrittenDraft, 'id'>[] = [
  { name: 'טיוטה — מדור תכנון',      owner: 'רס"ן כהן א.',  status: 'בהכנה',        lastUpdate: '28/11/2026' },
  { name: 'טיוטה — ענף מבצעים',      owner: 'סרן לוי מ.',   status: 'טיוטה פנימית', lastUpdate: '25/11/2026' },
  { name: 'טיוטה — עותק לעבודה',     owner: 'רנ"ג פרץ י.',  status: 'נדחתה',        lastUpdate: '19/11/2026' },
];

/** Returns the drafts that will be overwritten when a doc with this order/update number is distributed (mock). */
export function getOverwrittenDrafts(orderNum: string, updateNum: string, excludeName?: string): OverwrittenDraft[] {
  return MOCK_PARALLEL_DRAFTS
    .filter(d => d.name !== excludeName)
    .map((d, i) => ({ ...d, id: `${orderNum}-${updateNum}-${i}` }));
}

interface Props {
  docName: string;
  orderNum: string;
  updateNum: string;
  overwritten: OverwrittenDraft[];
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Distribution confirmation. When other drafts share the same order + update number,
 * the dialog lists them and requires an explicit acknowledgement before distributing.
 */
export function DistributeConfirmModal({ docName, orderNum, updateNum, overwritten, onCancel, onConfirm }: Props) {
  const [ack, setAck] = useState(false);
  const hasConflicts = overwritten.length > 0;
  const canConfirm = !hasConflicts || ack;

  // Portal to <body> so the dialog always gets the full viewport, even when opened from inside another modal.
  return createPortal(
    <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4"
      style={{ background: 'rgba(15,23,42,0.45)', backdropFilter: 'blur(2px)' }}
      onClick={onCancel}>
      <div dir="rtl" className="bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        style={{ width: hasConflicts ? 460 : 400, maxWidth: '100%', maxHeight: '100%' }}
        onClick={e => e.stopPropagation()}>
       {/* Scrollable body: on short screens the content scrolls and the buttons stay visible */}
       <div className="flex flex-col gap-4 px-8 pt-7 pb-4 overflow-y-auto min-h-0 *:shrink-0">

        {hasConflicts && (
          <div className="w-11 h-11 rounded-full flex items-center justify-center self-center"
            style={{ background: OVERWRITE_BG }}>
            <AlertTriangle className="w-5 h-5" style={{ color: OVERWRITE_COLOR }} />
          </div>
        )}

        <p className={`text-base font-bold text-gray-900 text-center ${hasConflicts ? '-mt-1' : ''}`}>
          {hasConflicts ? 'הפצת המסמך ודריסת טיוטות' : 'הפצת המסמך'}
        </p>
        <p className="text-sm text-gray-600 text-center leading-relaxed">
          האם ברצונך להפיץ את המסמך <span className="font-semibold">״{docName}״</span>?
        </p>

        {!hasConflicts ? (
          <p className="text-xs text-gray-400 text-center -mt-2">
            הפצת המסמך יעביר את המסמך מטיוטות למסמכים שהופצו
          </p>
        ) : (
          <>
            {/* Why drafts are overwritten */}
            <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-100 -mt-1">
              <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-gray-400" />
              <p className="text-xs text-gray-600 leading-relaxed">
                לכל עדכון של פקודה יכולה להיות גרסה מופצת אחת בלבד. לכן, הפצת המסמך תחליף את כל הטיוטות האחרות
                שנפתחו על אותו מס׳ פקודה ומס׳ עדכון, כדי שלא יופצו שתי גרסאות שונות של אותו עדכון.
              </p>
            </div>

            {/* Order / update chips */}
            <div className="flex items-center justify-center gap-2 -mt-1">
              <span className="text-[11px] text-gray-600 px-2.5 py-1 rounded-full" style={{ background: '#EBEBEB' }}>
                מס׳ פקודה <span className="font-semibold text-gray-800">{orderNum}</span>
              </span>
              <span className="text-[11px] text-gray-600 px-2.5 py-1 rounded-full" style={{ background: '#EBEBEB' }}>
                מס׳ עדכון <span className="font-semibold text-gray-800">{updateNum}</span>
              </span>
            </div>

            {/* Overwritten drafts list */}
            <div className="rounded-2xl border border-gray-100 overflow-hidden">
              <div className="flex items-center px-4 py-2.5 border-b border-gray-100 bg-gray-50">
                <span className="text-xs font-semibold text-gray-700">
                  {overwritten.length === 1 ? 'טיוטה אחת שתידרס' : `${overwritten.length} טיוטות שיידרסו`}
                </span>
              </div>
              {/* Always 3 rows tall; more drafts scroll */}
              <div className="flex flex-col overflow-y-auto" style={{ height: ROW_H * VISIBLE_ROWS }}>
                {overwritten.map((d, i) => (
                  <div key={d.id} className="flex items-center gap-3 px-4 flex-shrink-0"
                    style={{ height: ROW_H, borderTop: i > 0 ? '1px solid #f5f5f5' : undefined }}>
                    <FileText className="w-4 h-4 flex-shrink-0 text-gray-400" />
                    <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                      <span className="text-xs font-semibold text-gray-800 truncate">{d.name}</span>
                      <span className="text-[11px] text-gray-500 truncate">{d.owner} · עודכן {d.lastUpdate}</span>
                    </div>
                    <span className="flex items-center justify-start gap-1.5 flex-shrink-0" style={{ width: 96 }}>
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_DOT[d.status] ?? '#94a3b8' }} />
                      <span className="text-[11px] text-gray-600">{d.status}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-gray-500 text-center leading-relaxed -mt-1">
              לאחר ההפצה הטיוטות יסומנו בסטטוס{' '}
              <span className="font-semibold px-1.5 py-0.5 rounded-md" style={{ background: OVERWRITE_BG, color: OVERWRITE_COLOR }}>נדרסה</span>
              {' '}ולא ניתן יהיה להמשיך לערוך אותן
            </p>

            {/* Explicit acknowledgement */}
            <button type="button" onClick={() => setAck(a => !a)}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition-colors text-right"
              style={{ borderColor: ack ? '#1B3A6B' : '#e5e7eb', background: ack ? 'rgba(27,58,107,0.04)' : '#fff' }}>
              <span className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 transition-colors"
                style={{ background: ack ? '#1B3A6B' : '#fff', border: ack ? 'none' : '1.5px solid #cbd5e1' }}>
                {ack && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
              </span>
              <span className="text-xs text-gray-700">
                הבנתי ש־{overwritten.length === 1 ? 'טיוטה אחת תידרס' : `${overwritten.length} טיוטות יידרסו`} עם הפצת המסמך
              </span>
            </button>
          </>
        )}

       </div>

        <div className="flex gap-3 justify-center px-8 pb-7 pt-1 flex-shrink-0">
          <button onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-gray-500 border border-gray-200 hover:bg-gray-50 transition-colors">
            לא כרגע
          </button>
          <button onClick={() => canConfirm && onConfirm()} disabled={!canConfirm}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ background: '#1B3A6B' }}>
            {hasConflicts ? 'הפצה ודריסה' : 'הפצת המסמך'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default DistributeConfirmModal;
