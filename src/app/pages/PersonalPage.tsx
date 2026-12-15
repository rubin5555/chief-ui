import { useState } from 'react';
import { TopNavbar } from '../components/TopNavbar';
import { PersonalArea } from '../components/PersonalArea';
import { NO_PERM_SCENARIOS, type NoPermScenario } from '../components/NoPermissionsState';

interface PersonalPageProps {
  navigate: (path: string) => void;
}

// Demo-only: which permissions state the personal area shows. Picked from the
// switcher at the bottom-left of the page, and remembered for the browser tab.
// The URL can also preset it: ?perm=none&env=has|none  (?perm=all for the normal view).
type DemoMode = 'all' | NoPermScenario;
const DEMO_MODES: Array<{ id: DemoMode; label: string }> = [
  { id: 'all', label: 'עם הרשאות' },
  ...NO_PERM_SCENARIOS,
];
const STORAGE_KEY = 'chief-perm-mode';
// Demo-only: whether the user has the "מפתח מערכת" permission. ?dev=1 presets it.
const DEV_KEY = 'chief-dev-mode';

function readDevMode(): boolean {
  const dev = new URLSearchParams(window.location.search).get('dev');
  try {
    if (dev === '1' || dev === '0') sessionStorage.setItem(DEV_KEY, dev);
    return sessionStorage.getItem(DEV_KEY) === '1';
  } catch {
    return dev === '1';
  }
}

function readDemoMode(): DemoMode {
  const params = new URLSearchParams(window.location.search);
  const perm = params.get('perm');
  let fromUrl: DemoMode | null = null;
  if (perm === 'all') fromUrl = 'all';
  else if (perm === 'none') fromUrl = params.get('env') === 'none' ? 'no-env' : 'has-env';
  try {
    if (fromUrl) sessionStorage.setItem(STORAGE_KEY, fromUrl);
    const stored = sessionStorage.getItem(STORAGE_KEY);
    return fromUrl ?? (DEMO_MODES.some(m => m.id === stored) ? stored as DemoMode : 'all');
  } catch {
    return fromUrl ?? 'all';
  }
}

// Capture the URL params as soon as the app loads, before in-app navigation drops them.
readDemoMode();
readDevMode();

export function PersonalPage({ navigate }: PersonalPageProps) {
  const [mode, setMode] = useState<DemoMode>(readDemoMode);
  const [isDev, setIsDev] = useState<boolean>(readDevMode);
  const toggleDev = () => {
    setIsDev(v => {
      try { sessionStorage.setItem(DEV_KEY, v ? '0' : '1'); } catch { /* ignore */ }
      return !v;
    });
  };
  const pickMode = (m: DemoMode) => {
    setMode(m);
    try { sessionStorage.setItem(STORAGE_KEY, m); } catch { /* ignore */ }
  };
  return (
    <div style={{
      width: '100%',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'linear-gradient(135deg, #F6F9FC 0%, #F8FAFB 20%, #FAF8FA 35%, #FBF7F9 50%, #FAF5F1 65%, #F9F3ED 85%, #F9F3ED 100%)',
      backgroundAttachment: 'fixed'
    }} dir="rtl">
      <TopNavbar showBackArrow={true} isPersonalAreaActive={true} navigate={navigate} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <PersonalArea hasPermissions={mode === 'all'} noPermScenario={mode === 'all' ? 'has-env' : mode} isDeveloper={isDev} />
      </div>

      {/* Demo-only switcher, always visible */}
      <div className="fixed bottom-5 left-5 z-[9000] flex items-center gap-1 rounded-2xl bg-white/90 backdrop-blur border border-gray-200 shadow-lg p-1.5">
        <span className="text-[11px] text-gray-400 px-1.5">תצוגה</span>
        {DEMO_MODES.map(({ id, label }) => (
          <button key={id} data-demo={`מצב-${id}`} onClick={() => pickMode(id)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${mode === id ? 'bg-[#1B3A6B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            {label}
          </button>
        ))}
        <span className="w-px h-4 bg-gray-200 mx-1" aria-hidden="true" />
        <button data-demo="מצב-מפתח" onClick={toggleDev} aria-pressed={isDev}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${isDev ? 'bg-violet-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
          מפתח
        </button>
      </div>
    </div>
  );
}
