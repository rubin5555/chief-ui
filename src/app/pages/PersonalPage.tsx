import { useState } from 'react';
import { TopNavbar } from '../components/TopNavbar';
import { PersonalArea } from '../components/PersonalArea';
import { NO_PERM_VARIANTS, NO_PERM_SCENARIOS, type NoPermVariant, type NoPermScenario } from '../components/NoPermissionsState';

interface PersonalPageProps {
  navigate: (path: string) => void;
}

// Demo switches for the "no permissions" state, remembered for the browser tab:
//   ?perm=none  → show the no-permissions screen   (?perm=all to go back)
//   ?env=has|none → user has an environment (but no admin rights) / has none
//   ?v=1..3     → pick a design variant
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
const readVariant = (): NoPermVariant => (Number(readDemoParam('v', 'chief-perm-variant', ['1', '2', '3'])) || 1) as NoPermVariant;
const readScenario = (): NoPermScenario => readDemoParam('env', 'chief-perm-env', ['has', 'none']) === 'none' ? 'no-env' : 'has-env';

// Capture the params as soon as the app loads, before in-app navigation drops them.
readHasPermissions();
readVariant();
readScenario();

export function PersonalPage({ navigate }: PersonalPageProps) {
  const hasPermissions = readHasPermissions();
  const [variant, setVariant] = useState<NoPermVariant>(readVariant);
  const [scenario, setScenario] = useState<NoPermScenario>(readScenario);
  const remember = (k: string, v: string) => { try { sessionStorage.setItem(k, v); } catch { /* ignore */ } };
  const pickVariant = (v: NoPermVariant) => { setVariant(v); remember('chief-perm-variant', String(v)); };
  const pickScenario = (sc: NoPermScenario) => { setScenario(sc); remember('chief-perm-env', sc === 'no-env' ? 'none' : 'has'); };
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
        <PersonalArea hasPermissions={hasPermissions} noPermScenario={scenario} noPermVariant={variant} />
      </div>

      {/* Demo-only switcher: scenario + design variant */}
      {!hasPermissions && (
        <div className="fixed bottom-5 left-5 z-[9000] flex items-center gap-2 rounded-2xl bg-white/90 backdrop-blur border border-gray-200 shadow-lg p-1.5">
          {[
            { title: 'מצב', items: NO_PERM_SCENARIOS, value: scenario as string | number, pick: (id: string | number) => pickScenario(id as NoPermScenario) },
            { title: 'עיצוב', items: NO_PERM_VARIANTS, value: variant as string | number, pick: (id: string | number) => pickVariant(id as NoPermVariant) },
          ].map((g, gi) => (
            <div key={g.title} className={`flex items-center gap-1 ${gi ? 'border-r border-gray-200 pr-2' : ''}`}>
              <span className="text-[11px] text-gray-400 px-1.5">{g.title}</span>
              {g.items.map(({ id, label }) => (
                <button key={id} data-demo={`${g.title}-${id}`} onClick={() => g.pick(id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${g.value === id ? 'bg-[#1B3A6B] text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
                  {label}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
