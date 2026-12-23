import { Check, Plus } from 'lucide-react';

export interface NetworkPerson { id: string; name: string; idNumber: string; environment: string; subLabel?: string }

// People search results, rendered inside the source panel (same table look as the other source tabs).
// Clicking a row adds the person; clicking again takes them back out.
export function NetworkResults<P extends NetworkPerson>({ query, people, isSelected, lockedNote, onToggle, control = 'checkbox' }: {
  query: string;
  people: P[];
  isSelected: (p: P) => boolean;
  /** a note for people that can't be toggled (e.g. already permitted), undefined when they can */
  lockedNote?: (p: P) => string | undefined;
  onToggle: (p: P) => void;
  /** 'plus' where a click adds right away while checkboxes in sibling tabs only mark for a later "add" */
  control?: 'checkbox' | 'plus';
}) {
  if (!query.trim()) return (
    <div className="flex-1 flex items-center justify-center" dir="rtl">
      <p className="text-xs text-gray-400">חפש לפי שם או ת.ז. להוספה</p>
    </div>
  );
  const plus = control === 'plus';
  const grid = { gridTemplateColumns: plus ? '1fr 90px 90px 24px' : '24px 1fr 90px 90px', columnGap: 8 };
  return (
    <div className="flex-1 min-h-0 overflow-y-auto" dir="rtl">
      <div className="sticky top-0 z-10 grid items-center px-4 py-2 text-[10px] font-semibold text-gray-500 select-none"
        style={{ background: '#EBEBEB', ...grid }}>
        {!plus && <span />}<span>שם מלא</span><span className="text-center">ת.ז</span><span className="text-center">ארגון</span>{plus && <span />}
      </div>
      {people.length === 0
        ? <div className="px-3 py-8 text-center text-sm text-gray-400">לא נמצאו תוצאות</div>
        : people.map(p => {
          const note = lockedNote?.(p);
          const locked = note !== undefined;
          const on = !locked && isSelected(p);
          return (
            <button key={p.id} type="button" disabled={locked} onClick={() => onToggle(p)}
              {...(plus ? { 'aria-pressed': on || locked, title: locked ? undefined : on ? 'הסרה' : 'הוספה' } : { role: 'checkbox', 'aria-checked': on || locked })}
              className={`w-full grid items-center px-4 py-2.5 border-b border-gray-50 last:border-0 text-right transition-colors ${locked ? 'cursor-default' : on && !plus ? 'bg-[#EEF4FF]' : 'hover:bg-gray-50'}`}
              style={grid}>
              {!plus && (
                <span className={`w-[18px] h-[18px] rounded border-[1.5px] flex items-center justify-center ${locked ? 'border-gray-200' : on ? 'bg-[#1B3A6B] border-[#1B3A6B]' : 'border-gray-300'}`}>
                  {locked ? <Check className="w-3 h-3 text-gray-300" strokeWidth={2.5} /> : on && <Check className="w-3 h-3 text-white" />}
                </span>
              )}
              <span className={`text-xs font-medium truncate ${locked ? 'text-gray-400' : 'text-gray-800'}`}>
                {p.name}{p.subLabel && <span className="mr-1.5 font-normal text-gray-400">· {p.subLabel}</span>}
              </span>
              <span className="text-[11px] text-gray-500 tabular-nums text-center">{p.idNumber}</span>
              <span className="text-[11px] text-gray-400 text-center">{note ?? p.environment}</span>
              {plus && (
                <span className="flex justify-center">
                  {on || locked
                    ? <Check className={`w-4 h-4 ${locked ? 'text-gray-300' : 'text-[#1B3A6B]'}`} />
                    : <Plus className="w-4 h-4 text-gray-400" />}
                </span>
              )}
            </button>
          );
        })}
    </div>
  );
}
