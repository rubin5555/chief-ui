// Design variants for the top-navbar right cluster, switched by ?nb=a..f (?nb=off = current).
// Support icon becomes a support (headset / lifebuoy) icon, and the personal-area entry is made prominent.
import React from 'react';
import { Headset, LifeBuoy, BookOpen, User, CircleUserRound, ChevronDown } from 'lucide-react';

const NAVY = '#1B3A6B';
const USER_NAME = 'יוסי כהן';
const USER_INITIALS = 'יכ';

interface Props {
  v: string;
  supportRef: React.RefObject<HTMLButtonElement | null>;
  bookRef: React.RefObject<HTMLButtonElement | null>;
  supportActive: boolean;
  bookActive: boolean;
  personalActive: boolean;
  onSupport: () => void;
  onBook: () => void;
  onPersonal: () => void;
}

function IconBtn({ btnRef, active, onClick, title, Icon }: {
  btnRef: React.RefObject<HTMLButtonElement | null>; active: boolean; onClick: () => void; title: string; Icon: React.ElementType;
}) {
  return (
    <button ref={btnRef} onClick={onClick} title={title}
      className="p-1.5 rounded-full transition-all" style={{ background: active ? NAVY : undefined }}>
      <Icon className="w-5 h-5" style={{ color: active ? '#fff' : '#6b7280' }} />
    </button>
  );
}

function Avatar({ size = 28, dark = true }: { size?: number; dark?: boolean }) {
  return (
    <span className="flex items-center justify-center rounded-full font-semibold flex-shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.4, background: dark ? NAVY : '#fff', color: dark ? '#fff' : NAVY }}>
      {USER_INITIALS}
    </span>
  );
}

const Divider = () => <span className="w-px h-5 bg-gray-200 mx-1" />;

export function NavbarVariantRight(p: Props) {
  const support = (Icon: React.ElementType = Headset) =>
    <IconBtn btnRef={p.supportRef} active={p.supportActive} onClick={p.onSupport} title="תמיכה" Icon={Icon} />;
  const book = <IconBtn btnRef={p.bookRef} active={p.bookActive} onClick={p.onBook} title="הדרכה" Icon={BookOpen} />;

  switch (p.v) {
    // A: avatar + name pill, light gray
    case 'a':
      return (<>
        {support()}{book}
        <button onClick={p.onPersonal} title="האזור האישי"
          className="flex items-center gap-2 pr-1 pl-3 py-1 rounded-full transition-all mr-1"
          style={{ background: p.personalActive ? '#E3E8F1' : '#F2F2F4', boxShadow: p.personalActive ? `inset 0 0 0 1.5px ${NAVY}` : undefined }}>
          <Avatar size={26} />
          <span className="text-sm" style={{ color: '#1f2937' }}>{USER_NAME}</span>
          <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
        </button>
      </>);

    // B: solid navy button "האזור האישי"
    case 'b':
      return (<>
        {support()}{book}
        <Divider />
        <button onClick={p.onPersonal}
          className="flex items-center gap-2 px-4 py-1.5 rounded-full transition-all"
          style={{ background: NAVY, color: '#fff', boxShadow: p.personalActive ? `0 0 0 3px #C7D2E5` : '0 1px 2px rgba(0,0,0,0.15)' }}>
          <User className="w-4 h-4" />
          <span className="text-sm font-medium">האזור האישי</span>
        </button>
      </>);

    // C: two-line identity block with large avatar
    case 'c':
      return (<>
        {support()}{book}
        <Divider />
        <button onClick={p.onPersonal}
          className="flex items-center gap-2.5 pr-1 pl-3 py-1 rounded-xl transition-all hover:bg-gray-50"
          style={{ background: p.personalActive ? '#EEF1F7' : undefined }}>
          <span className="rounded-full p-0.5" style={{ boxShadow: `0 0 0 2px ${NAVY}` }}><Avatar size={32} /></span>
          <span className="flex flex-col items-start leading-tight">
            <span className="text-sm font-medium text-gray-900">{USER_NAME}</span>
            <span className="text-xs" style={{ color: NAVY }}>האזור האישי</span>
          </span>
        </button>
      </>);

    // D: outlined pill + lifebuoy support icon
    case 'd':
      return (<>
        {support(LifeBuoy)}{book}
        <button onClick={p.onPersonal}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all mr-1"
          style={{ border: `1.5px solid ${NAVY}`, color: p.personalActive ? '#fff' : NAVY, background: p.personalActive ? NAVY : '#fff' }}>
          <CircleUserRound className="w-4 h-4" />
          <span className="text-sm font-medium">אזור אישי</span>
        </button>
      </>);

    // E: labelled support + navy pill with avatar & name
    case 'e':
      return (<>
        <button ref={p.supportRef} onClick={p.onSupport}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all"
          style={{ background: p.supportActive ? NAVY : '#F2F2F4', color: p.supportActive ? '#fff' : '#374151' }}>
          <Headset className="w-4 h-4" />
          <span className="text-xs">תמיכה</span>
        </button>
        {book}
        <button onClick={p.onPersonal}
          className="flex items-center gap-2 pr-1 pl-3.5 py-1 rounded-full transition-all mr-1"
          style={{ background: NAVY, color: '#fff', boxShadow: p.personalActive ? `0 0 0 3px #C7D2E5` : undefined }}>
          <Avatar size={26} dark={false} />
          <span className="text-sm">האזור האישי</span>
        </button>
      </>);

    // F: utility icons in a capsule, personal area as a raised white card
    case 'f':
      return (<>
        <span className="flex items-center gap-0.5 rounded-full px-1 py-0.5" style={{ background: '#F2F2F4' }}>
          {support()}{book}
        </span>
        <button onClick={p.onPersonal}
          className="flex items-center gap-2.5 pr-1.5 pl-4 py-1.5 rounded-2xl transition-all mr-2 bg-white"
          style={{ boxShadow: p.personalActive ? `0 0 0 1.5px ${NAVY}, 0 2px 8px rgba(27,58,107,0.15)` : '0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.06)' }}>
          <Avatar size={30} />
          <span className="flex flex-col items-start leading-tight">
            <span className="text-sm font-medium text-gray-900">האזור האישי</span>
            <span className="text-[11px] text-gray-500">תבניות · חתימות · תפוצה</span>
          </span>
        </button>
      </>);

    default:
      return (<>
        {support()}{book}
        <IconBtn btnRef={React.createRef()} active={p.personalActive} onClick={p.onPersonal} title="האזור האישי" Icon={User} />
      </>);
  }
}
