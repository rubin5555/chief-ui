import { useState } from 'react';
import { MainContent } from '../components/MainContent';
import { TopNavbar } from '../components/TopNavbar';
import { RightSidebar } from '../components/RightSidebar';
import { NewDocModal } from './Catalog';
import { HomeTables, HomePages, HomeFeed, HomeBanner, HomeFeatured, HomeCentered, HomeShelf, HomeCard, HomeSidePanel, HomeDocCards, HomeDocCardsNavy, HomeQuietColumn, HomeK1, HomeK2, HomeK3, HomeK4, HomeK5, HomeNewspaper, HomeBoard, HomeNavyStage, HomeStatusRows, HomeStatusColumns } from '../components/HomeVariants';

// Design options for the home screen, picked with ?v=a…v (no param = current design)
const VARIANTS = { a: HomeTables, b: HomePages, c: HomeFeed, d: HomeBanner, e: HomeFeatured, f: HomeCentered, g: HomeShelf, h: HomeCard, i: HomeSidePanel, j: HomeDocCards, k: HomeDocCardsNavy, l: HomeQuietColumn,
  m: HomeK1, n: HomeK2, o: HomeK3, p: HomeK4, q: HomeK5, r: HomeNewspaper, s: HomeBoard, t: HomeNavyStage,
  u: HomeStatusRows, v: HomeStatusColumns } as const;

interface DesignPageProps {
  navigate: (path: string) => void;
  onSelectDept: (dept: string) => void;
  onOpenCommandPage?: (org: string) => void;
  onOpenDoc?: (doc: { name: string; organization: string }) => void;
}

export function DesignPage({ navigate, onSelectDept, onOpenCommandPage, onOpenDoc }: DesignPageProps) {
  const [showNewDoc, setShowNewDoc] = useState(false);
  const v = new URLSearchParams(window.location.search).get('v') as keyof typeof VARIANTS | null;
  const Variant = v ? VARIANTS[v] : undefined;
  return (
    <div style={{
      width: '100%',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: Variant ? '#f6f7f9' : 'linear-gradient(135deg, #F6F9FC 0%, #F8FAFB 20%, #FAF8FA 35%, #FBF7F9 50%, #FAF5F1 65%, #F9F3ED 85%, #F9F3ED 100%)',
      backgroundAttachment: 'fixed'
    }} dir="rtl">
      <TopNavbar showBackArrow={false} isPersonalAreaActive={false} navigate={navigate} />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <RightSidebar onSelectDepartment={onSelectDept} onOpenCommandPage={onOpenCommandPage} />
        {Variant
          ? <Variant onOpenDoc={onOpenDoc} onNewDoc={() => setShowNewDoc(true)} />
          : <MainContent onOpenDoc={onOpenDoc} onNewDoc={() => setShowNewDoc(true)} />}
      </div>
      {showNewDoc && <NewDocModal onClose={() => setShowNewDoc(false)} />}
    </div>
  );
}
