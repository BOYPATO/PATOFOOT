import React from 'react';
import {
  Building2,
  PlayCircle,
  ShoppingBag,
  Trophy,
  Users,
} from 'lucide-react';
import { soundEngine } from '../services/soundEngine';
import { resolvePrimaryNavTabId } from './QuickTabsRibbon';

interface MobileBottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMoreMenu?: () => void;
  badgeCount?: number;
}

const PRIMARY_MOBILE_TABS = [
  { id: 'hub', label: 'Jogar', icon: PlayCircle },
  { id: 'squad', label: 'Elenco', icon: Users },
  { id: 'market', label: 'Mercado', icon: ShoppingBag },
  { id: 'standings', label: 'Tabela', icon: Trophy },
  { id: 'finances', label: 'Clube', icon: Building2 },
] as const;

export const MobileBottomNav: React.FC<MobileBottomNavProps> = React.memo(
  ({ activeTab, setActiveTab, badgeCount = 0 }) => {
    const primaryActive = resolvePrimaryNavTabId(activeTab);

    return (
      <nav
        aria-label="Navegação rápida mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0b0e14]/96 backdrop-blur-md border-t border-white/[0.08] shadow-[0_-10px_28px_rgba(0,0,0,0.65)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-[58px] max-w-lg mx-auto px-1">
          {PRIMARY_MOBILE_TABS.map((item) => {
            const Icon = item.icon;
            const isActive = primaryActive === item.id;
            const showHubBadge = item.id === 'hub' && badgeCount > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer active:scale-95 ${
                  isActive ? 'text-[#7ee259]' : 'text-slate-400 active:text-slate-200'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-[2.5px] rounded-b-full bg-[#7ee259]"
                  />
                )}
                <span className="relative inline-flex">
                  <Icon className="w-5 h-5 shrink-0" />
                  {showHubBadge && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black font-mono flex items-center justify-center leading-none">
                      {badgeCount > 9 ? '9+' : badgeCount}
                    </span>
                  )}
                </span>
                <span className="text-[10px] font-semibold tracking-tight leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    );
  }
);
