import { useEffect, useRef, useState } from 'react';
import { Bold, Italic, Underline, List, ListOrdered } from 'lucide-react';

// Stand-in for the system's rich text editor, limited to what a step needs:
// bold, italic, underline and lists. In the real system, plug the shared editor in here
// with the same toolbar subset; the stored value stays HTML.

const ALLOWED = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'BR', 'P', 'DIV']);

/** Keeps only the allowed formatting tags, with no attributes. Everything else becomes its text. */
export function sanitizeRichText(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  const clean = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = node.textContent ?? '';
      return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as Element;
    const inner = Array.from(el.childNodes).map(clean).join('');
    if (!ALLOWED.has(el.tagName)) return inner;
    const tag = el.tagName.toLowerCase();
    return tag === 'br' ? '<br>' : `<${tag}>${inner}</${tag}>`;
  };
  return Array.from(doc.body.firstChild!.childNodes).map(clean).join('');
}

/** Plain-text length, for the character counter. */
export function richTextLength(html: string): number {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent ?? '').trim().length;
}

/** Renders stored step text for users. */
export function RichTextView({ html, className = '' }: { html: string; className?: string }) {
  return (
    <div className={`wn-rich ${className}`} dir="rtl"
      dangerouslySetInnerHTML={{ __html: sanitizeRichText(html) }} />
  );
}

type Fmt = 'bold' | 'italic' | 'underline' | 'insertUnorderedList' | 'insertOrderedList';

const TOOLS: Array<{ cmd: Fmt; title: string; Icon: typeof Bold }> = [
  { cmd: 'bold', title: 'מודגש (Ctrl+B)', Icon: Bold },
  { cmd: 'italic', title: 'נטוי (Ctrl+I)', Icon: Italic },
  { cmd: 'underline', title: 'קו תחתון (Ctrl+U)', Icon: Underline },
  { cmd: 'insertUnorderedList', title: 'רשימה עם תבליטים', Icon: List },
  { cmd: 'insertOrderedList', title: 'רשימה ממוספרת', Icon: ListOrdered },
];

export function RichTextEditor({ id, value, onChange, placeholder, maxLength, labelledBy }: {
  id: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  maxLength: number;
  labelledBy?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<string | null>(null);
  const [active, setActive] = useState<Set<Fmt>>(new Set());

  // Load a new value (e.g. another step was selected) without disturbing typing.
  useEffect(() => {
    if (ref.current && value !== last.current) {
      ref.current.innerHTML = sanitizeRichText(value);
      last.current = value;
    }
  }, [value]);

  const refreshActive = () => {
    const next = new Set<Fmt>();
    TOOLS.forEach(t => { try { if (document.queryCommandState(t.cmd)) next.add(t.cmd); } catch { /* ignore */ } });
    setActive(next);
  };

  const commit = () => {
    if (!ref.current) return;
    const html = ref.current.innerHTML;
    last.current = html;
    onChange(html);
  };

  const run = (cmd: Fmt) => {
    ref.current?.focus();
    document.execCommand(cmd);
    commit();
    refreshActive();
  };

  const length = richTextLength(value);
  const empty = length === 0 && !/<(li|ul|ol)/i.test(value);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="border border-gray-300 rounded-[10px] overflow-hidden focus-within:border-[#1B3A6B] bg-white">
        <div className="flex items-center gap-0.5 px-1.5 py-1 border-b border-gray-100 bg-gray-50" role="toolbar" aria-label="עיצוב טקסט">
          {TOOLS.map(({ cmd, title, Icon }, i) => (
            <span key={cmd} className="flex items-center">
              {i === 3 && <span className="w-px h-4 bg-gray-200 mx-1" aria-hidden="true" />}
              <button type="button" title={title} aria-label={title} aria-pressed={active.has(cmd)}
                onMouseDown={e => e.preventDefault()} onClick={() => run(cmd)}
                className={`w-7 h-7 rounded flex items-center justify-center transition-colors ${active.has(cmd) ? 'bg-gray-200 text-gray-900' : 'text-gray-600 hover:bg-gray-100'}`}>
                <Icon className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="relative">
          {empty && placeholder && (
            <span className="absolute top-2.5 right-3 text-sm text-gray-400 pointer-events-none">{placeholder}</span>
          )}
          <div id={id} ref={ref} contentEditable suppressContentEditableWarning dir="rtl"
            role="textbox" aria-multiline="true" aria-labelledby={labelledBy}
            onInput={commit}
            onKeyUp={refreshActive} onMouseUp={refreshActive} onFocus={refreshActive}
            onPaste={e => {
              // Paste as plain text so formatting from other apps doesn't come along.
              e.preventDefault();
              document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
            }}
            className="wn-rich min-h-[96px] max-h-[180px] overflow-auto px-3 py-2.5 text-sm leading-relaxed text-gray-900 focus:outline-none" />
        </div>
      </div>
      <span dir="ltr" className={`text-[11px] self-end ${length > maxLength ? 'text-red-700 font-medium' : 'text-gray-500'}`}>{length} / {maxLength}</span>
    </div>
  );
}
