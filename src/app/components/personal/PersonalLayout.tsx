import type { ReactNode } from 'react';
import { SpellCheckCard } from './SpellCheckCard';

type PersonalLayoutProps = {
  /** The profile column on the right. */
  sidebar: ReactNode;
  /** The current screen. */
  children: ReactNode;
};

/**
 * Shared frame of every personal-area screen: profile column, main column, and the spell-check card under it.
 * The extra bottom padding lets the content scroll clear of the demo switcher pinned to the bottom-left.
 */
export const PersonalLayout = ({ sidebar, children }: PersonalLayoutProps) => (
  <div className="flex-1 overflow-auto px-8 pt-6 pb-20" dir="rtl">
    <div className="max-w-7xl mx-auto">
      <div className="flex gap-6">
        {sidebar}
        <div className="flex-1 flex flex-col">
          {children}
          <SpellCheckCard />
        </div>
      </div>
    </div>
  </div>
);
