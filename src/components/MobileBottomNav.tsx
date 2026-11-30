import { CalendarCheck, Compass, PlusCircle, User } from 'lucide-react';
import { AppTab } from '../types/playgrid';

interface MobileBottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  myGamesCount: number;
}

export function MobileBottomNav({
  activeTab,
  onSelectTab,
  myGamesCount,
}: MobileBottomNavProps) {
  const tabs: {
    id: AppTab;
    label: string;
    icon: typeof Compass;
    badge?: number;
  }[] = [
    { id: 'feed', label: 'Find', icon: Compass },
    { id: 'organize', label: 'Organize', icon: PlusCircle },
    {
      id: 'my-games',
      label: 'My Games',
      icon: CalendarCheck,
      badge: myGamesCount > 0 ? myGamesCount : undefined,
    },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200"
      aria-label="Mobile bottom navigation"
    >
      <div className="grid grid-cols-4 h-[60px] items-center px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative min-h-[44px] h-full flex flex-col items-center justify-center gap-0.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg ${
                isActive ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <div className="relative">
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.4 : 1.8}
                  aria-hidden="true"
                />
                {tab.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-emerald-600 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium tracking-tight leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
