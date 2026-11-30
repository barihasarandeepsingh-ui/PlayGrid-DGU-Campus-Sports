import { ChevronDown } from 'lucide-react';
import { AppTab, StudentProfile } from '../types/playgrid';
import { getInitials } from '../utils/matching';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  activeStudent: StudentProfile;
  myGamesCount: number;
  onOpenSwitcher: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'feed', label: 'Find Games' },
  { id: 'organize', label: 'Organize' },
  { id: 'my-games', label: 'My Games' },
  { id: 'profile', label: 'Profile' },
];

export function Header({
  activeTab,
  onSelectTab,
  activeStudent,
  myGamesCount,
  onOpenSwitcher,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[52px] md:h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectTab('feed')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 min-h-[44px] flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md"
        >
          PlayGrid
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const suffix =
              item.id === 'my-games' && myGamesCount > 0 ? ` (${myGamesCount})` : '';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[44px] flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md ${
                  isActive
                    ? 'text-emerald-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {suffix}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSwitcher}
            className="min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            aria-label="Switch player profile"
          >
            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
              {getInitials(activeStudent.name)}
            </span>
            <span className="max-w-[110px] sm:max-w-[140px] truncate">
              {activeStudent.name.split(' ')[0]}
            </span>
            <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
