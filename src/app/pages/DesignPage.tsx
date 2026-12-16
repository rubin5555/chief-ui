import { useState } from 'react';
import { HomeScreen } from '../components/HomeScreen';
import { TopNavbar } from '../components/TopNavbar';
import { RightSidebar } from '../components/RightSidebar';
import { NewDocModal } from './Catalog';

interface DesignPageProps {
  navigate: (path: string) => void;
  onSelectDept: (dept: string, search?: string) => void;
  onOpenCommandPage?: (org: string) => void;
  onOpenDoc?: (doc: { name: string; organization: string }) => void;
}

export function DesignPage({ navigate, onSelectDept, onOpenCommandPage, onOpenDoc }: DesignPageProps) {
  const [showNewDoc, setShowNewDoc] = useState(false);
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
        <HomeScreen onOpenDoc={onOpenDoc} onNewDoc={() => setShowNewDoc(true)} onSearch={q => onSelectDept('כל המסמכים', q)} />
      </div>
      {showNewDoc && <NewDocModal onClose={() => setShowNewDoc(false)} />}
    </div>
  );
}
