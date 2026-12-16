import { useState } from 'react';
import { HomeScreen, type HomeRole } from '../components/HomeScreen';
import { TopNavbar } from '../components/TopNavbar';
import { RightSidebar } from '../components/RightSidebar';
import { NewDocModal } from './Catalog';

// Demo-only: which permission level the home screen is shown for. Picked from the switcher
// at the bottom-left, remembered for the browser tab; ?role=viewer|editor|approver presets it.
const ROLES: Array<{ id: HomeRole; label: string }> = [
  { id: 'viewer', label: 'צופה' },
  { id: 'editor', label: 'עורך' },
  { id: 'approver', label: 'עורך ומאשר' },
];
const ROLE_KEY = 'chief-home-role';

function readRole(): HomeRole {
  const fromUrl = new URLSearchParams(window.location.search).get('role');
  try {
    if (ROLES.some(r => r.id === fromUrl)) sessionStorage.setItem(ROLE_KEY, fromUrl!);
    const stored = sessionStorage.getItem(ROLE_KEY);
    return ROLES.some(r => r.id === stored) ? stored as HomeRole : 'approver';
  } catch {
    return ROLES.some(r => r.id === fromUrl) ? fromUrl as HomeRole : 'approver';
  }
}

interface DesignPageProps {
  navigate: (path: string) => void;
  onSelectDept: (dept: string, search?: string) => void;
  onOpenCommandPage?: (org: string) => void;
  onOpenDoc?: (doc: { name: string; organization: string }) => void;
}

export function DesignPage({ navigate, onSelectDept, onOpenCommandPage, onOpenDoc }: DesignPageProps) {
  const [showNewDoc, setShowNewDoc] = useState(false);
  const [role, setRole] = useState<HomeRole>(readRole);
  const pickRole = (r: HomeRole) => {
    setRole(r);
    try { sessionStorage.setItem(ROLE_KEY, r); } catch { /* ignore */ }
  };
  return (
    <div style={{
      width: '100%',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: '#f6f7f9'
    }} dir="rtl">
      <TopNavbar showBackArrow={false} isPersonalAreaActive={false} navigate={navigate} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <RightSidebar onSelectDepartment={onSelectDept} onOpenCommandPage={onOpenCommandPage} />
        <HomeScreen key={role} role={role} onOpenDoc={onOpenDoc} onNewDoc={() => setShowNewDoc(true)}
          onSearch={q => onSelectDept('כל המסמכים', q)} onBrowseAll={() => onSelectDept('כל המסמכים')} />
      </div>
      {showNewDoc && <NewDocModal onClose={() => setShowNewDoc(false)} />}

      {/* Demo-only switcher, always visible */}
      <div className="fixed bottom-5 left-5 z-[9000] flex items-center gap-1 rounded-2xl bg-white/90 backdrop-blur border border-gray-200 shadow-lg p-1.5">
        <span className="text-[11px] text-gray-400 px-1.5">הרשאות</span>
        {ROLES.map(({ id, label }) => (
          <button key={id} data-demo={`הרשאה-${id}`} onClick={() => pickRole(id)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${role === id ? 'bg-[#1B3A6B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
