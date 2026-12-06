import { User, Eye, Send, CheckCircle, Share2, Search, Folder, Network, Lock } from 'lucide-react';

type ProfileSidebarProps = {
  /** false → the permissions list shows "no permissions" instead. */
  hasPermissions: boolean;
  onRequestEnvironment: () => void;
};

/** The user's profile column: name and ID, permissions, departments, and a card for requesting an environment. */
export const ProfileSidebar = ({ hasPermissions, onRequestEnvironment }: ProfileSidebarProps) => {
  return (
    <div className="w-80 flex-shrink-0 space-y-4 relative">
      <div className="absolute left-0 top-4 bottom-4 w-px bg-[#E5E5E5]"></div>
      <div className="px-6">
        <div className="flex justify-center mb-4">
          <div className="w-24 h-24 rounded-full bg-[#1B3A6B] flex items-center justify-center">
            <User className="w-12 h-12 text-white" />
          </div>
        </div>
        <div className="text-center mb-6">
          <h3 className="font-bold text-lg text-gray-900 mb-2">שם המשתמש</h3>
          <p className="text-sm text-gray-600 mb-1">ת.ז: 123456789</p>
          <p className="text-sm text-gray-600">ארגון א'</p>
        </div>

        <div className="border-t border-gray-200 pt-4">
          <h4 className="text-xs font-medium text-gray-500 mb-3 text-right">הרשאות</h4>
          {!hasPermissions ? (
            <div className="flex items-center gap-2 text-right">
              <Lock className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="text-sm text-gray-400">אין הרשאות משויכות</span>
            </div>
          ) : (
          <div className="max-h-24 overflow-y-auto space-y-2 pr-1">
            {[
              { Icon: Eye, label: 'נצפה פקודה' },
              { Icon: Send, label: 'מפיץ פקודות' },
              { Icon: CheckCircle, label: 'מאשר פקודות' },
              { Icon: Share2, label: 'משתף פקודות' },
              { Icon: Search, label: 'מתחקר' },
            ].map(({ Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-right">
                <Icon className="w-4 h-4 text-[#1B3A6B] flex-shrink-0" />
                <span className="text-sm text-gray-700">{label}</span>
              </div>
            ))}
          </div>
          )}
        </div>

        <div className="border-t border-gray-200 pt-4 mt-4">
          <h4 className="text-xs font-medium text-gray-500 mb-3 text-right">אגפים</h4>
          <div className="relative">
            <div className="max-h-32 overflow-y-auto space-y-2 pr-1">
              {['מחלקת משאבי אנוש', 'מחלקת כספים', 'מחלקת טכנולוגיה', 'מחלקת תפעול', 'מחלקת שיווק', 'מחלקת מכירות'].map(dept => (
                <div key={dept} className="flex items-center gap-2 text-right">
                  <Folder className="w-4 h-4 text-[#1B3A6B] flex-shrink-0" />
                  <span className="text-sm text-gray-700">{dept}</span>
                </div>
              ))}
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-white/20 to-transparent pointer-events-none"></div>
          </div>
        </div>

        {/* Request environment card */}
        <div className="border-t border-gray-200 pt-4 mt-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center flex-shrink-0">
            <Network className="w-4 h-4 text-[#1B3A6B]" />
          </div>
          <div className="flex-1 text-right min-w-0">
            <p className="text-xs font-semibold text-gray-900">רוצה סביבה משלך?</p>
            <p className="text-[11px] text-gray-400 mt-0.5">ליצור ולערוך פקודות באופן עצמאי</p>
          </div>
          <button onClick={onRequestEnvironment} className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap" style={{ background: '#1B3A6B', color: '#fff' }}>
            שלח בקשה
          </button>
        </div>
      </div>
    </div>
  );
};
