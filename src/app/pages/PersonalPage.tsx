import { TopNavbar } from '../components/TopNavbar';
import { PersonalArea } from '../components/PersonalArea';

interface PersonalPageProps {
  navigate: (path: string) => void;
}

// Demo switch for the "no permissions" state: add ?perm=none to any URL
// (remembered for the browser tab), and ?perm=all to go back.
function readHasPermissions(): boolean {
  const param = new URLSearchParams(window.location.search).get('perm');
  try {
    if (param === 'none' || param === 'all') sessionStorage.setItem('chief-perm', param);
    return (param ?? sessionStorage.getItem('chief-perm')) !== 'none';
  } catch {
    return param !== 'none';
  }
}

// Capture ?perm= as soon as the app loads, before in-app navigation drops it.
readHasPermissions();

export function PersonalPage({ navigate }: PersonalPageProps) {
  const hasPermissions = readHasPermissions();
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
        <PersonalArea hasPermissions={hasPermissions} />
      </div>
    </div>
  );
}
