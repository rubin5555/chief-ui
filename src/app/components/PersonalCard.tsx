import { User, ChevronLeft, FileText, PenLine, UserCog, Send, CheckCircle, Settings } from 'lucide-react';

/*
 * Personal area entry at the top of the right sidebar.
 * Design exploration: the variant is picked with ?pa=a|b|c|d|e|f and kept for the
 * browser tab, so in-app navigation does not drop it. With no variant the personal
 * area stays as the user icon in the top bar.
 */
export type PersonalCardVariant = 'a' | 'b' | 'c' | 'd' | 'e' | 'f';
const VARIANTS: PersonalCardVariant[] = ['a', 'b', 'c', 'd', 'e', 'f'];
const STORAGE_KEY = 'chief-pa-variant';

export function getPersonalCardVariant(): PersonalCardVariant | null {
  const fromUrl = new URLSearchParams(window.location.search).get('pa');
  try {
    if (fromUrl === 'off') sessionStorage.removeItem(STORAGE_KEY);
    else if (fromUrl && (VARIANTS as string[]).includes(fromUrl)) sessionStorage.setItem(STORAGE_KEY, fromUrl);
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return stored && (VARIANTS as string[]).includes(stored) ? stored as PersonalCardVariant : null;
  } catch {
    return fromUrl && (VARIANTS as string[]).includes(fromUrl) ? fromUrl as PersonalCardVariant : null;
  }
}
// Capture the param as soon as the app loads.
getPersonalCardVariant();

const USER = { name: 'ישראל ישראלי', role: 'מנהל מחלקה', org: 'ארגון א׳' };

function Avatar({ size = 36, inverted = false }: { size?: number; inverted?: boolean }) {
  return (
    <div
      className="rounded-full flex items-center justify-center flex-shrink-0"
      style={{
        width: size, height: size,
        background: inverted ? 'white' : '#1B3A6B',
        color: inverted ? '#1B3A6B' : 'white',
      }}>
      <User style={{ width: size * 0.5, height: size * 0.5 }} />
    </div>
  );
}

const SHORTCUTS = [
  { key: 'templates', Icon: FileText, label: 'תבניות' },
  { key: 'signatures', Icon: PenLine, label: 'חתימות' },
  { key: 'lists', Icon: UserCog, label: 'רשימות' },
];

export function PersonalCard({ variant, onOpen }: { variant: PersonalCardVariant; onOpen: () => void }) {
  /* A: white card */
  if (variant === 'a') {
    return (
      <button onClick={onOpen}
        className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#1B3A6B]/40 hover:shadow-sm transition-all text-right group">
        <Avatar />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-gray-900 truncate">{USER.name}</p>
          <p className="text-[11px] text-gray-500 truncate">{USER.role} · {USER.org}</p>
        </div>
        <ChevronLeft className="w-4 h-4 text-gray-300 group-hover:text-[#1B3A6B] transition-colors flex-shrink-0" />
      </button>
    );
  }

  /* B: flat row, no box */
  if (variant === 'b') {
    return (
      <div className="pb-4 border-b border-[#E5E5E5]">
        <button onClick={onOpen}
          className="w-full flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/60 transition-colors text-right">
          <Avatar size={40} />
          <div className="flex-1 min-w-0">
            <p className="text-[15px] font-bold text-gray-900 truncate">{USER.name}</p>
            <p className="text-xs text-gray-500 truncate">{USER.org}</p>
          </div>
        </button>
        <button onClick={onOpen}
          className="mt-1 mr-[60px] text-xs font-semibold text-[#1B3A6B] hover:underline">
          לאזור האישי
        </button>
      </div>
    );
  }

  /* C: card with shortcuts into the personal area */
  if (variant === 'c') {
    return (
      <div className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
        <button onClick={onOpen}
          className="w-full flex items-center gap-3 px-3 pt-3 pb-2.5 hover:bg-gray-50/70 transition-colors text-right group">
          <Avatar />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900 truncate">{USER.name}</p>
            <p className="text-[11px] text-gray-500 truncate">{USER.role} · {USER.org}</p>
          </div>
          <ChevronLeft className="w-4 h-4 text-gray-300 group-hover:text-[#1B3A6B] transition-colors flex-shrink-0" />
        </button>
        <div className="grid grid-cols-3 border-t border-[#EEF0F3]">
          {SHORTCUTS.map(({ key, Icon, label }, i) => (
            <button key={key} onClick={onOpen}
              className={`flex flex-col items-center gap-1 py-2.5 hover:bg-[#F3F6FA] transition-colors ${i > 0 ? 'border-r border-[#EEF0F3]' : ''}`}>
              <Icon className="w-4 h-4 text-[#1B3A6B]" strokeWidth={1.75} />
              <span className="text-[11px] text-gray-600">{label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  /* D: navy card */
  if (variant === 'd') {
    return (
      <button onClick={onOpen}
        className="w-full flex items-center gap-3 p-3 rounded-2xl text-right transition-all hover:opacity-95 hover:shadow-md group"
        style={{ background: '#1B3A6B' }}>
        <Avatar inverted />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-white truncate">{USER.name}</p>
          <p className="text-[11px] text-white/65 truncate">אזור אישי</p>
        </div>
        <ChevronLeft className="w-4 h-4 text-white/60 group-hover:text-white transition-colors flex-shrink-0" />
      </button>
    );
  }

  /* E: identity + permissions (who am I, what can I do) */
  if (variant === 'e') {
    return (
      <button onClick={onOpen}
        className="w-full p-3 rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#1B3A6B]/40 hover:shadow-sm transition-all text-right group">
        <div className="flex items-center gap-3">
          <Avatar />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-900 truncate">{USER.name}</p>
            <p className="text-[11px] text-gray-500 truncate">{USER.org}</p>
          </div>
          <Settings className="w-4 h-4 text-gray-300 group-hover:text-[#1B3A6B] transition-colors flex-shrink-0" />
        </div>
        <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#1B3A6B] bg-[#EEF2F8] px-2 py-0.5 rounded-full">
            <Send className="w-3 h-3" /> מפיץ
          </span>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#1B3A6B] bg-[#EEF2F8] px-2 py-0.5 rounded-full">
            <CheckCircle className="w-3 h-3" /> מאשר
          </span>
          <span className="text-[10.5px] font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">+3</span>
        </div>
      </button>
    );
  }

  /* F: first item of the menu, in the menu's own pill style */
  return (
    <button onClick={onOpen}
      className="w-full flex items-center gap-3 pr-1.5 pl-4 py-1.5 rounded-full bg-white shadow-sm border border-[#E5E7EB] hover:border-[#1B3A6B]/40 transition-all text-right group">
      <Avatar size={30} />
      <span className="flex-1 text-[15px] font-bold text-gray-900">האזור האישי</span>
      <ChevronLeft className="w-4 h-4 text-gray-400 group-hover:text-[#1B3A6B] transition-colors flex-shrink-0" />
    </button>
  );
}

/*
 * Inside a document the sidebar holds the document outline, so the personal area
 * needs another home there. ?pd=bar (default) puts an avatar button in the top bar;
 * ?pd=side puts a compact row at the top of the document sidebar.
 */
export type DocPlacement = 'bar' | 'side';
const DOC_KEY = 'chief-pa-doc';
export function getDocPlacement(): DocPlacement {
  const fromUrl = new URLSearchParams(window.location.search).get('pd');
  try {
    if (fromUrl === 'bar' || fromUrl === 'side') sessionStorage.setItem(DOC_KEY, fromUrl);
    return sessionStorage.getItem(DOC_KEY) === 'side' ? 'side' : 'bar';
  } catch {
    return fromUrl === 'side' ? 'side' : 'bar';
  }
}
getDocPlacement();

/* Compact row: for sidebars that are busy with something else (folders, document outline) */
export function PersonalChip({ onOpen }: { onOpen: () => void }) {
  return (
    <button onClick={onOpen}
      className="w-full flex items-center gap-2.5 pr-1 pl-3 py-1 rounded-full bg-white border border-[#E5E7EB] hover:border-[#1B3A6B]/40 transition-all text-right group">
      <Avatar size={28} />
      <span className="flex-1 min-w-0 text-[13px] font-semibold text-gray-800 truncate">{USER.name}</span>
      <ChevronLeft className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#1B3A6B] transition-colors flex-shrink-0" />
    </button>
  );
}

/* Avatar in the top bar, with the name next to it so it reads as "me", not as one more icon */
export function PersonalBarButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button onClick={onOpen} title="אזור אישי"
      className="flex items-center gap-2 pr-3 pl-1 py-1 rounded-full bg-white border border-[#E5E7EB] hover:border-[#1B3A6B]/40 transition-all">
      <span className="text-[13px] font-semibold text-gray-800 whitespace-nowrap">{USER.name}</span>
      <Avatar size={28} />
    </button>
  );
}
