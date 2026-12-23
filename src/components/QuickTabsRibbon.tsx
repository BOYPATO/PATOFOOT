import React from 'react';
import {
  Building2,
  PlayCircle,
  ShoppingBag,
  Trophy,
  Users,
} from 'lucide-react';
import { soundEngine } from '../services/soundEngine';
import { ScrollableTabStrip } from './ScrollableTabStrip';

export function resolvePrimaryNavTabId(activeTab: string): string {
  if (activeTab === 'hub' || activeTab === 'calendar' || activeTab === 'inbox') {
    return 'hub';
  }
  if (
    activeTab === 'squad' ||
    activeTab === 'players' ||
    activeTab === 'youth' ||
    activeTab === 'tactics' ||
    activeTab === 'training'
  ) {
    return 'squad';
  }
  if (activeTab === 'market' || activeTab === 'scouting') {
    return 'market';
  }
  if (
    activeTab === 'standings' ||
    activeTab === 'champions_archive' ||
    activeTab === 'comp_stats' ||
    activeTab === 'clubs' ||
    activeTab === 'selecao' ||
    activeTab === 'selecao_minha' ||
    activeTab === 'selecao_mundo'
  ) {
    return 'standings';
  }
  if (
    activeTab === 'finances' ||
    activeTab === 'sponsors' ||
    activeTab === 'board' ||
    activeTab === 'awards' ||
    activeTab === 'trophies' ||
    activeTab === 'history'
  ) {
    return 'finances';
  }
  return activeTab;
}

interface QuickTabsRibbonProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  sidebarCollapsed: boolean;
  unreadCount?: number;
  scoutingBadge?: number;
  marketBadge?: number;
  jobOffersBadge?: number;
  selecaoBadge?: number;
  financesAlert?: boolean;
  openSponsorSlots?: number;
  classicFastMode?: boolean;
}

export const QuickTabsRibbon: React.FC<QuickTabsRibbonProps> = React.memo(
  ({
    activeTab,
    setActiveTab,
    sidebarCollapsed,
    unreadCount = 0,
    scoutingBadge = 0,
    marketBadge = 0,
    jobOffersBadge = 0,
    selecaoBadge = 0,
    financesAlert = false,
    openSponsorSlots = 0,
    classicFastMode = false,
  }) => {
    const primaryActive = resolvePrimaryNavTabId(activeTab);
    const clubBadge =
      (financesAlert ? 1 : 0) +
      jobOffersBadge +
      (!classicFastMode ? openSponsorSlots : 0);
    const marketTotalBadge = marketBadge + scoutingBadge;

    const tabs = [
      { id: 'hub', label: 'Jogar', icon: PlayCircle, badge: unreadCount },
      { id: 'squad', label: 'Elenco', icon: Users },
      { id: 'market', label: 'Mercado', icon: ShoppingBag, badge: marketTotalBadge },
      { id: 'standings', label: 'Competições', icon: Trophy, badge: selecaoBadge },
      { id: 'finances', label: 'Clube', icon: Building2, badge: clubBadge },
    ];

    return (
      <div
        className={`mb-3.5 border-b border-white/[0.07] pb-2 ${
          sidebarCollapsed ? 'hidden lg:block' : 'hidden'
        }`}
      >
        <ScrollableTabStrip
          activeKey={primaryActive}
          ariaLabel="Navegação principal em 5 áreas"
          innerClassName="flex items-center gap-1"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = primaryActive === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-tab-active={isActive ? 'true' : undefined}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab(tab.id);
                }}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[34px] rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-white/[0.08] text-white font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-[#7ee259]' : 'text-slate-400'
                  }`}
                />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`font-mono text-[10px] tabular-nums px-1.5 py-0.2 rounded-full ${
                      isActive
                        ? 'bg-[#7ee259] text-[#081206] font-black'
                        : 'bg-rose-500/85 text-white font-bold'
                    }`}
                  >
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#7ee259]"
                  />
                )}
              </button>
            );
          })}
        </ScrollableTabStrip>
      </div>
    );
  }
);
