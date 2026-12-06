import { Search, ChevronDown, X, Check, Network, Plus } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { CustomSelect } from '../CustomSelect';

const ENV_PEOPLE_OPTIONS = [
  'אבי כהן', 'שרה לוי', 'משה ישראלי', 'רחל דוד', 'יוסף מזרחי',
  'מירי פרץ', 'דני אברהם', 'לאה כץ', 'אורן שמש', 'נועה גרין',
  'יעקב בן-דוד', 'תמר ברק', 'עמי שלו', 'ריקי נחום', 'גיל אלון',
];

const SearchableSelect = ({ value, onChange, placeholder = 'חפש...', options = ENV_PEOPLE_OPTIONS, noBorder = false }: {
  value: string; onChange: (v: string) => void; placeholder?: string; options?: string[]; noBorder?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [dropPos, setDropPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => inputRef.current?.focus(), 50);
    const h = (e: MouseEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node) &&
          dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setIsOpen(false); setSearch('');
      }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [isOpen]);

  const open = () => {
    if (triggerRef.current) {
      const r = triggerRef.current.getBoundingClientRect();
      const dropH = Math.min(options.length * 40 + 52, 260);
      const spaceBelow = window.innerHeight - r.bottom;
      const top = spaceBelow < dropH + 8 ? r.top - dropH - 4 : r.bottom + 4;
      setDropPos({ top, left: r.left, width: r.width });
    }
    setIsOpen(p => !p);
  };

  const select = (opt: string) => { onChange(opt); setIsOpen(false); setSearch(''); };
  const filtered = options.filter(o => o.includes(search));

  return (
    <>
      <button ref={triggerRef} type="button" onClick={open}
        className={`w-full flex items-center justify-between px-4 py-2 bg-white focus:outline-none transition-colors ${noBorder ? '' : 'border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#1B3A6B]/50 hover:border-gray-400'}`}>
        <span className={`text-sm flex-1 text-right ${!value ? 'text-gray-400' : 'text-gray-800'}`}>{value || placeholder}</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && dropPos && (
        <div ref={dropRef} className="fixed bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden" dir="rtl"
          style={{ top: dropPos.top, left: dropPos.left, width: dropPos.width, zIndex: 99999 }}>
          <div className="p-2 border-b border-gray-100">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl">
              <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <input ref={inputRef} type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="חפש שם..." dir="rtl"
                className="flex-1 text-sm bg-transparent outline-none text-right placeholder-gray-400" />
            </div>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: 200 }}>
            {filtered.length === 0
              ? <p className="text-center text-xs text-gray-400 py-4">לא נמצאו תוצאות</p>
              : filtered.map(opt => (
                <button key={opt} type="button" onClick={() => select(opt)}
                  className={`w-full text-right px-4 py-2.5 text-sm transition-colors hover:bg-gray-50 ${value === opt ? 'text-[#1B3A6B] font-medium bg-[#EEF4FF]' : 'text-gray-700'}`}>
                  {opt}
                </button>
              ))
            }
          </div>
        </div>
      )}
    </>
  );
};

const SearchableMultiSelect = ({ selected, onChange, placeholder = 'בחר...', options = ENV_PEOPLE_OPTIONS, noBorder = false }: {
  selected: string[]; onChange: (v: string[]) => void; placeholder?: string; options?: string[]; noBorder?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [dropPos, setDropPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => inputRef.current?.focus(), 50);
    const h = (e: MouseEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node) &&
          dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setIsOpen(false); setSearch('');
      }
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [isOpen]);

  const open = () => {
    if (triggerRef.current) {
      const r = triggerRef.current.getBoundingClientRect();
      const dropH = Math.min(options.length * 40 + 52, 260);
      const spaceBelow = window.innerHeight - r.bottom;
      const top = spaceBelow < dropH + 8 ? r.top - dropH - 4 : r.bottom + 4;
      setDropPos({ top, left: r.left, width: Math.max(r.width, 220) });
    }
    setIsOpen(p => !p);
  };

  const toggle = (opt: string) => onChange(selected.includes(opt) ? selected.filter(s => s !== opt) : [...selected, opt]);
  const filtered = options.filter(o => o.includes(search));

  return (
    <>
      <button ref={triggerRef} type="button" onClick={open}
        className={`w-full flex items-center justify-between gap-2 px-4 py-2 bg-white focus:outline-none transition-colors min-h-[38px] ${noBorder ? '' : 'border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#1B3A6B]/50 hover:border-gray-400'}`}>
        <div className="flex-1 flex flex-wrap gap-1 justify-start">
          {selected.length === 0
            ? <span className="text-sm text-gray-400">{placeholder}</span>
            : selected.map(s => (
              <span key={s} className="inline-flex items-center gap-1 bg-[#EEF4FF] text-[#1B3A6B] text-xs font-medium px-2 py-0.5 rounded-lg">
                <button type="button" onClick={e => { e.stopPropagation(); toggle(s); }} className="hover:text-[#1B3A6B]">
                  <X className="w-3 h-3" />
                </button>
                {s}
              </span>
            ))
          }
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && dropPos && (
        <div ref={dropRef} className="fixed bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden" dir="rtl"
          style={{ top: dropPos.top, left: dropPos.left, width: dropPos.width, zIndex: 99999 }}>
          <div className="p-2 border-b border-gray-100">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl">
              <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <input ref={inputRef} type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="חפש שם..." dir="rtl"
                className="flex-1 text-sm bg-transparent outline-none text-right placeholder-gray-400" />
            </div>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: 200 }}>
            {filtered.length === 0
              ? <p className="text-center text-xs text-gray-400 py-4">לא נמצאו תוצאות</p>
              : filtered.map(opt => (
                <button key={opt} type="button" onClick={() => toggle(opt)}
                  className={`w-full text-right px-4 py-2.5 text-sm transition-colors hover:bg-gray-50 flex items-center justify-between ${selected.includes(opt) ? 'text-[#1B3A6B] font-medium' : 'text-gray-700'}`}>
                  <span>{opt}</span>
                  <span>{selected.includes(opt) ? <Check className="w-3.5 h-3.5 text-[#1B3A6B]" /> : null}</span>
                </button>
              ))
            }
          </div>
        </div>
      )}
    </>
  );
};

const MultiSelectDropdown = ({ options, selected, onChange, placeholder }: {
  options: string[]; selected: string[]; onChange: (v: string[]) => void; placeholder?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropPos, setDropPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const h = (e: MouseEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node) &&
          dropRef.current && !dropRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [isOpen]);

  const open = () => {
    if (triggerRef.current) {
      const r = triggerRef.current.getBoundingClientRect();
      const dropH = Math.min(options.length * 44 + 12, 240);
      const spaceBelow = window.innerHeight - r.bottom;
      const top = spaceBelow < dropH + 8 ? r.top - dropH - 4 : r.bottom + 4;
      setDropPos({ top, left: r.left, width: r.width });
    }
    setIsOpen(p => !p);
  };

  const toggle = (opt: string) => onChange(selected.includes(opt) ? selected.filter(s => s !== opt) : [...selected, opt]);
  const display = selected.length === 0 ? (placeholder ?? 'בחר...') : selected.length === 1 ? selected[0] : `${selected.length} נבחרו`;

  return (
    <>
      <button ref={triggerRef} type="button" onClick={open}
        className="w-full flex items-center justify-between px-4 py-2 border border-gray-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/50 transition-colors hover:border-gray-400">
        <ChevronDown className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        <span className={`text-sm flex-1 text-right ${selected.length === 0 ? 'text-gray-400' : 'text-gray-800'}`}>{display}</span>
      </button>
      {isOpen && dropPos && (
        <div ref={dropRef} className="fixed bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 overflow-y-auto" dir="rtl"
          style={{ top: dropPos.top, left: dropPos.left, width: dropPos.width, maxHeight: 240, zIndex: 99999 }}>
          {options.map(opt => (
            <button key={opt} type="button" onClick={() => toggle(opt)}
              className="w-full text-right px-4 py-2.5 text-sm transition-colors hover:bg-gray-50 flex items-center gap-2">
              <div className={`w-4 h-4 rounded flex-shrink-0 border-2 flex items-center justify-center ${selected.includes(opt) ? 'bg-[#1B3A6B] border-[#1B3A6B]' : 'border-gray-300'}`}>
                {selected.includes(opt) && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
              </div>
              <span className={`flex-1 text-right ${selected.includes(opt) ? 'text-[#1B3A6B] font-medium' : 'text-gray-700'}`}>{opt}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
};

type EnvRequestModalProps = { open: boolean; onClose: () => void };

/** Dialog for requesting a new environment. Stays mounted while closed, so the form keeps what was typed. */
export const EnvRequestModal = ({ open, onClose }: EnvRequestModalProps) => {
  const [envForm, setEnvForm] = useState({
    bodyType: '',
    name: '',
    logoPreview: '' as string,
    creators: [] as string[],
    approvers: { 'סא״ל': [], 'אל״ם': [], 'תא״ל': [], 'אלוף': [], 'רא״ל': [] } as Record<string, string[]>,
    distributors: [] as string[],
    redPhone: '',
    mobilePhone: '',
    templates: [] as string[],
    departments: [] as string[],
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-[9998]" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
      onClick={() => onClose()}>
      <div className="bg-white rounded-3xl shadow-2xl w-[620px] max-w-[90vw] max-h-[90vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()} dir="rtl">

        {/* Header — sticky */}
        <div className="flex-shrink-0 flex items-center justify-between px-8 py-4 bg-white border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center">
              <Network className="w-4 h-4 text-[#1B3A6B]" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">בקשת פתיחת סביבה</h2>
          </div>
          <button onClick={() => onClose()} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-6">
        <div className="space-y-5">
          {/* סוג הגוף */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 text-right">סוג הגוף</label>
            <CustomSelect
              placeholder="בחר סוג גוף..."
              options={['ארגון', 'אגף', 'מחלקה']}
              value={envForm.bodyType}
              onChange={v => setEnvForm(f => ({ ...f, bodyType: v }))}
            />
          </div>

          {/* שם הגוף */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 text-right">שם הגוף</label>
            <input type="text" value={envForm.name} onChange={e => setEnvForm(f => ({ ...f, name: e.target.value }))}
              placeholder="הזן שם הגוף..." dir="rtl"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-right focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/50 bg-white hover:border-gray-400 transition-colors" />
          </div>

          {/* לוגו / תמונת סביבה */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 text-right">תמונת סביבה</label>
            <div className="flex items-center gap-4">
              {/* Upload area */}
              <label className="flex-1 cursor-pointer">
                <div className="flex flex-col items-center justify-center gap-1.5 px-4 py-4 border border-dashed border-gray-300 rounded-xl hover:border-[#1B3A6B]/40 hover:bg-blue-50/30 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center">
                    <Plus className="w-4 h-4 text-gray-400" />
                  </div>
                  <span className="text-xs text-gray-500 font-medium">העלאת תמונה</span>
                  <span className="text-[10px] text-gray-400">PNG, JPG עד 2MB</span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = ev => setEnvForm(f => ({ ...f, logoPreview: ev.target?.result as string }));
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              {/* Remove button */}
              {envForm.logoPreview && (
                <button type="button" onClick={() => setEnvForm(f => ({ ...f, logoPreview: '' }))}
                  className="p-1.5 rounded-lg text-gray-300 hover:text-[#1B3A6B] hover:bg-[#EEF4FF] transition-colors flex-shrink-0">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* יוצרי המסמכים */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 text-right">
              יוצרי המסמכים
              <span className="text-xs font-normal text-gray-400 mr-1">(עד 3)</span>
            </label>
            <div className="flex flex-col gap-2">
              {[0, 1, 2].map(i => (
                <SearchableSelect key={i}
                  value={envForm.creators[i] ?? ''}
                  onChange={v => setEnvForm(f => { const c = [...f.creators]; c[i] = v; return { ...f, creators: c }; })}
                  placeholder={`שם יוצר ${i + 1}...`} />
              ))}
            </div>
          </div>

          {/* מאשרי המסמכים */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 text-right">מאשרי המסמכים לפי סוג אישור</label>
            <div className="rounded-xl border border-gray-300 overflow-hidden divide-y divide-gray-100">
              {(['סא״ל', 'אל״ם', 'תא״ל', 'אלוף', 'רא״ל'] as const).map(rank => (
                <div key={rank} className="flex items-center gap-3 px-3 py-2 bg-white">
                  <span className="text-sm font-bold text-[#1B3A6B] flex-shrink-0 w-10 text-right border-l border-gray-100 pl-3">{rank}</span>
                  <div className="flex-1">
                    <SearchableMultiSelect
                      selected={envForm.approvers[rank]}
                      onChange={v => setEnvForm(f => ({ ...f, approvers: { ...f.approvers, [rank]: v } }))}
                      placeholder="בחר מאשרים..." noBorder />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* מפיצי המסמך */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 text-right">מפיצי המסמך</label>
            <SearchableMultiSelect
              selected={envForm.distributors}
              onChange={v => setEnvForm(f => ({ ...f, distributors: v }))}
              placeholder="בחר מפיצים..." />
          </div>

          {/* טלפונים */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 text-right">טלפון נייד ליצירת קשר</label>
              <input type="tel" value={envForm.mobilePhone} onChange={e => setEnvForm(f => ({ ...f, mobilePhone: e.target.value }))}
                placeholder="05X-XXXXXXX" dir="ltr"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-left focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/50 bg-white hover:border-gray-400 transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 text-right">טלפון אדום ליצירת קשר</label>
              <input type="tel" value={envForm.redPhone} onChange={e => setEnvForm(f => ({ ...f, redPhone: e.target.value }))}
                placeholder="XXXX" dir="ltr"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-left focus:outline-none focus:ring-2 focus:ring-[#1B3A6B]/50 bg-white hover:border-gray-400 transition-colors" />
            </div>
          </div>

          {/* תבניות ומחלקות */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 text-right">בחירת תבניות</label>
              <MultiSelectDropdown
                options={['תבנית פקודה כללית', 'תבנית דוח שבועי', 'תבנית הודעה', 'תבנית דוח חודשי']}
                selected={envForm.templates}
                onChange={v => setEnvForm(f => ({ ...f, templates: v }))}
                placeholder="בחר תבניות..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 text-right">בחירת מחלקות</label>
              <MultiSelectDropdown
                options={['מחלקת משאבי אנוש', 'מחלקת כספים', 'מחלקת טכנולוגיה', 'מחלקת תפעול', 'מחלקת שיווק', 'מחלקת מכירות']}
                selected={envForm.departments}
                onChange={v => setEnvForm(f => ({ ...f, departments: v }))}
                placeholder="בחר מחלקות..." />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end mt-8">
          <button onClick={() => onClose()}
            className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors">
            ביטול
          </button>
          <button onClick={() => onClose()}
            className="px-6 py-2.5 bg-[#1B3A6B] text-white rounded-xl text-sm font-medium hover:bg-[#152e54] transition-colors">
            שלח בקשה
          </button>
        </div>
        </div>
      </div>
    </div>
  );
};
