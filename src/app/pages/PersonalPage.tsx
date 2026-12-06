import { useState, type ComponentType } from 'react';
import { TopNavbar } from '../components/TopNavbar';
import { PersonalLayout } from '../components/personal/PersonalLayout';
import { ProfileSidebar } from '../components/personal/ProfileSidebar';
import { EnvRequestModal } from '../components/personal/EnvRequestModal';
import { ScreenSwitcher, useDemoScreen, type PersonalScreen } from '../components/personal/ScreenSwitcher';
import { WithPermissionsScreen } from '../components/personal/screens/WithPermissionsScreen';
import { HasEnvNoPermissionsScreen } from '../components/personal/screens/HasEnvNoPermissionsScreen';
import { NoEnvironmentScreen } from '../components/personal/screens/NoEnvironmentScreen';
import { NoPermissionsScreen } from '../components/personal/screens/NoPermissionsScreen';
import type { ScreenProps } from '../components/personal/screens/shared';

const SCREENS: Record<PersonalScreen, ComponentType<ScreenProps>> = {
  'with-permissions': WithPermissionsScreen,
  'has-env': HasEnvNoPermissionsScreen,
  'no-env': NoEnvironmentScreen,
  'no-permissions': NoPermissionsScreen,
};

interface PersonalPageProps {
  navigate: (path: string) => void;
}

export const PersonalPage = ({ navigate }: PersonalPageProps) => {
  const [screen, setScreen] = useDemoScreen();
  const [envRequestOpen, setEnvRequestOpen] = useState(false);
  const openEnvRequest = () => setEnvRequestOpen(true);
  const Screen = SCREENS[screen];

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
        <PersonalLayout sidebar={<ProfileSidebar hasPermissions={screen === 'with-permissions'} onRequestEnvironment={openEnvRequest} />}>
          <Screen key={screen} onRequestEnvironment={openEnvRequest} />
        </PersonalLayout>
      </div>
      <EnvRequestModal open={envRequestOpen} onClose={() => setEnvRequestOpen(false)} />
      <ScreenSwitcher value={screen} onChange={setScreen} />
    </div>
  );
};
