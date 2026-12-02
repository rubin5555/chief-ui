import { useState } from 'react';
import { TopNavbar } from '../components/TopNavbar';
import { PersonalArea } from '../components/PersonalArea';
import { NO_PERM_VARIANTS, type NoPermVariant } from '../components/NoPermissionsState';

interface PersonalPageProps {
  navigate: (path: string) => void;
}

// Demo switches for the "no permissions" state, remembered for the browser tab:
//   ?perm=none  → show the no-permissions screen   (?perm=all to go back)
//   ?v=1..4     → pick a design variant
function readDemoParam(key: string, storageKey: string, allowed: string[]): string | null {
  const param = new URLSearchParams(window.location.search).get(key);
  try {
    if (param && allowed.includes(param)) sessionStorage.setItem(storageKey, param);
    return (param && allowed.includes(param)) ? param : sessionStorage.getItem(storageKey);
  } catch {
    return param;
  }
}
const readHasPermissions = () => readDemoParam('perm', 'chief-perm', ['none', 'all']) !== 'none';
const readVariant = (): NoPermVariant => (Number(readDemoParam('v', 'chief-perm-variant', ['1', '2', '3', '4'])) || 1) as NoPermVariant;

// Capture the params as soon as the app loads, before in-app navigation drops them.
readHasPermissions();
readVariant();

export function PersonalPage({ navigate }: PersonalPageProps) {
  const hasPermissions = readHasPermissions();
  const [variant, setVariant] = useState<NoPermVariant>(readVariant);
  const pickVariant = (v: NoPermVariant) => {
    setVariant(v);
    try { sessionStorage.setItem('chief-perm-variant', String(v)); } catch { /* ignore */ }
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
        <PersonalArea hasPermissions={hasPermissions} noPermVariant={variant} />
      </div>

      {/* Demo-only variant switcher */}
      {!hasPermissions && (
        <div className="fixed bottom-5 left-5 z-[9000] flex items-center gap-1 rounded-full bg-white/90 backdrop-blur border border-gray-200 shadow-lg p-1">
          <span className="text-[11px] text-gray-400 px-2">וריאציה</span>
          {NO_PERM_VARIANTS.map(({ id, label }) => (
            <button key={id} onClick={() => pickVariant(id)} title={label}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${variant === id ? 'bg-[#1B3A6B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
              {id} · {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
