import React from 'react';
import { Club, Fixture } from '../types/game';
import { PatoLogo } from './PatoLogo';
import { ClubCrest } from './ClubCrest';
import { LanguageSwitcher } from './LanguageSwitcher';
import { resolvePrimaryNavTabId } from './QuickTabsRibbon';
import { soundEngine } from '../services/soundEngine';
import { countActiveSponsors } from '../utils/sponsorEngine';
import { formatShortDate } from '../utils/calendarUtils';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import {
  Building2,
  Calendar,
  Dumbbell,
  Globe,
  GraduationCap,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  SlidersHorizontal,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';

export interface NavItemConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface NavGroupConfig {
  groupTitle: string;
  items: NavItemConfig[];
}

interface GameSidebarProps {
  userClub: Club;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  unreadCount: number;
  scoutingBadge?: number;
  marketBadge?: number;
  jobOffersBadge?: number;
  selecaoBadge?: number;
  upcomingFixture?: Fixture | null;
  upcomingOpponent?: Club | null;
  onInspectOpponent?: (clubId: string) => void;
  isMuted?: boolean;
  onToggleMute?: () => void;
  onOpenSettingsModal?: () => void;
  onOpenGuideModal?: () => void;
  onOpenOfficialSite?: () => void;
  onSaveAndExitToTitle?: () => void;
  onOpenOct2026GlobalSyncModal?: () => void;
  isSyncingOct2026Global?: boolean;
  autoSaveEnabled?: boolean;
  classicFastMode?: boolean;
  onToggleClassicFastMode?: () => void;
}

export const GameSidebar: React.FC<GameSidebarProps> = ({
  userClub,
  activeTab,
  setActiveTab,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
  unreadCount,
  scoutingBadge,
  marketBadge,
  jobOffersBadge,
  selecaoBadge,
  upcomingFixture,
  upcomingOpponent,
  onInspectOpponent,
  isMuted = false,
  onToggleMute,
  onOpenSettingsModal,
  onOpenGuideModal,
  onOpenOfficialSite,
  onSaveAndExitToTitle,
  onOpenOct2026GlobalSyncModal,
  isSyncingOct2026Global = false,
  autoSaveEnabled = true,
  classicFastMode = false,
  onToggleClassicFastMode,
}) => {
  const openSponsorSlots = Math.max(0, 4 - countActiveSponsors(userClub.sponsors));
  const primaryActive = resolvePrimaryNavTabId(activeTab);
  const financesBadgeCount =
    (userClub.finances.balance < 0 ? 1 : 0) +
    (!classicFastMode ? openSponsorSlots : 0);

  const marketTotalBadge = (marketBadge || 0) + (scoutingBadge || 0);

  const navGroups: NavGroupConfig[] = [
    {
      groupTitle: 'Geral',
      items: [
        { id: 'hub', label: 'Central', icon: LayoutDashboard },
        {
          id: 'inbox',
          label: 'Notícias',
          icon: Inbox,
          badge: unreadCount > 0 ? unreadCount : undefined,
        },
      ],
    },
    {
      groupTitle: 'Elenco',
      items: [
        { id: 'squad', label: 'Elenco', icon: Users },
        { id: 'youth', label: 'Categorias de base', icon: GraduationCap },
        { id: 'tactics', label: 'Táticas', icon: Sliders },
        { id: 'training', label: 'Treinos', icon: Dumbbell },
      ],
    },
    {
      groupTitle: 'Competições',
      items: [
        {
          id: 'standings',
          label: 'Classificação',
          icon: Trophy,
          badge: selecaoBadge && selecaoBadge > 0 ? selecaoBadge : undefined,
        },
        { id: 'calendar', label: 'Calendário', icon: Calendar },
      ],
    },
    {
      groupTitle: 'Clube',
      items: [
        {
          id: 'finances',
          label: 'Finanças & Estádio',
          icon: Building2,
          badge: financesBadgeCount > 0 ? financesBadgeCount : undefined,
        },
        {
          id: 'market',
          label: 'Mercado',
          icon: ShoppingBag,
          badge: marketTotalBadge > 0 ? marketTotalBadge : undefined,
        },
        {
          id: 'board',
          label: 'Diretoria',
          icon: ShieldCheck,
          badge: jobOffersBadge && jobOffersBadge > 0 ? jobOffersBadge : undefined,
        },
      ],
    },
  ];

  const handleSelect = (id: string) => {
    soundEngine.playClick();
    setActiveTab(id);
    onCloseMobile();
  };

  const compMeta = upcomingFixture
    ? COMPETITIONS_CATALOG[upcomingFixture.competition]
    : null;

  const renderNavContent = (isCompact: boolean, isMobileDrawer: boolean) => (
    <div
      className={`flex flex-col h-full bg-[#0b0e14] ${
        isMobileDrawer
          ? 'rounded-t-3xl pb-[env(safe-area-inset-bottom)]'
          : 'border-r border-white/[0.07]'
      } text-slate-200 select-none`}
    >
      {/* Mobile Bottom Sheet Handle */}
      {isMobileDrawer && (
        <div className="pt-2.5 pb-1 flex justify-center shrink-0" aria-hidden="true">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>
      )}

      {/* Brand Header */}
      <div
        className={`${isMobileDrawer ? 'h-12' : 'h-[62px]'} px-4 border-b border-white/[0.06] flex items-center ${
          isCompact ? 'justify-center' : 'justify-between'
        } shrink-0`}
      >
        {!isCompact && (
          <button
            type="button"
            onClick={() => handleSelect('hub')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
          >
            <PatoLogo size={30} className="border border-[#7ee259]/40" />
            <span className="font-extrabold text-sm tracking-tight text-white group-hover:text-[#7ee259] transition-colors whitespace-nowrap font-display">
              PATO<span className="text-[#7ee259]">FOOT</span>
            </span>
          </button>
        )}

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            title="Fechar menu"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleCollapsed();
            }}
            title={isCompact ? 'Expandir menu lateral' : 'Recolher menu lateral'}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            {isCompact ? (
              <PanelLeftOpen className="w-4 h-4 text-[#7ee259]" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Club Identity Pill Card (Expanded Sidebar) */}
      {!isCompact && (
        <div className="px-3 pt-3 pb-1 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('hub')}
            className="w-full rounded-xl club-banner-surface border border-white/[0.08] px-3 py-2.5 flex items-center gap-2.5 text-left cursor-pointer hover:border-white/[0.16] transition-colors"
          >
            <ClubCrest club={userClub} size="sm" rounded="lg" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold text-white truncate">
                {userClub.shortName}
              </div>
              <div className="text-[10px] text-slate-400 truncate mt-0.5">
                {userClub.squad.length} atletas · {userClub.tactics.formation}
              </div>
            </div>
          </button>
        </div>
      )}

      {/* Grouped Navigation Links (8 streamlined items) */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.groupTitle} className="space-y-1">
            {!isCompact && (
              <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                {group.groupTitle}
              </div>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.id ||
                (item.id === 'squad' && activeTab === 'players') ||
                (item.id === 'market' && activeTab === 'scouting') ||
                (item.id === 'standings' &&
                  (activeTab === 'champions_archive' ||
                    activeTab === 'comp_stats' ||
                    activeTab === 'clubs' ||
                    activeTab === 'selecao' ||
                    activeTab === 'selecao_minha' ||
                    activeTab === 'selecao_mundo')) ||
                (item.id === 'finances' && activeTab === 'sponsors') ||
                (item.id === 'board' &&
                  (activeTab === 'awards' || activeTab === 'trophies' || activeTab === 'history')) ||
                (!['inbox', 'tactics', 'training', 'calendar', 'board', 'squad', 'players', 'market', 'scouting', 'youth', 'standings', 'champions_archive', 'comp_stats', 'clubs', 'selecao', 'selecao_minha', 'selecao_mundo', 'finances', 'sponsors', 'awards', 'trophies', 'history'].includes(activeTab) &&
                  primaryActive === item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  title={isCompact ? item.label : undefined}
                  className={`w-full flex items-center ${
                    isCompact
                      ? 'justify-center px-2 py-2.5'
                      : isMobileDrawer
                      ? 'justify-between px-3 py-2.5 min-h-[42px]'
                      : 'justify-between px-3 py-2.5'
                  } rounded-xl text-[13px] transition-colors relative cursor-pointer ${
                    isActive
                      ? 'bg-[#7ee259]/12 text-[#8fea6c] border border-[#7ee259]/25 font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#7ee259]' : 'text-slate-400'
                      }`}
                    />
                    {!isCompact && (
                      <span className="truncate whitespace-nowrap">{item.label}</span>
                    )}
                  </div>

                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`${
                        isCompact
                          ? 'absolute top-1 right-1 w-4 h-4 text-[9px]'
                          : 'px-1.5 py-0.5 text-[10px] min-w-[20px]'
                      } rounded-full bg-rose-500 text-white font-mono font-bold tabular-nums flex items-center justify-center shrink-0`}
                    >
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}

        {/* Quick 1-Click Mode Switch (Clássico vs Completo) */}
        {onToggleClassicFastMode && (
          <div className="pt-2 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onToggleClassicFastMode();
              }}
              title={
                classicFastMode
                  ? 'Modo Clássico Ativo: patrocínios, avisos secundários e baixas no 11 inicial são automatizados. Clique para voltar ao Modo Completo.'
                  : 'Ativar Modo Clássico / Rápido: automatiza rotinas secundárias e limpa a Central para foco nos jogos.'
              }
              className={`w-full flex items-center ${
                isCompact ? 'justify-center px-2 py-2.5' : 'justify-between px-3 py-2.5'
              } rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                classicFastMode
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-200 hover:bg-amber-500/20'
                  : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {classicFastMode ? (
                  <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                {!isCompact && (
                  <div className="text-left min-w-0">
                    <div className="truncate leading-tight">
                      {classicFastMode ? 'Modo Clássico' : 'Modo Completo'}
                    </div>
                    <div className="text-[10px] font-medium text-slate-400 truncate mt-0.5">
                      {classicFastMode ? 'Rotinas no automático' : 'Clique p/ modo rápido'}
                    </div>
                  </div>
                )}
              </div>
              {!isCompact && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase shrink-0 ${
                    classicFastMode
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {classicFastMode ? 'ON' : 'OFF'}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Mobile Drawer System & Preferences Utilities */}
        {isMobileDrawer && (
          <div className="pt-3 mt-2 border-t border-slate-800/80 space-y-2.5">
            <div className="px-2.5 text-[11px] font-semibold text-slate-500">
              Sistema & Preferências
            </div>

            <div className="px-1 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-400 font-medium pl-1.5">Idioma</span>
              <LanguageSwitcher compact align="right" />
            </div>

            <div className="grid grid-cols-2 gap-1.5 px-1">
              {onToggleMute && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleMute();
                    soundEngine.playClick();
                  }}
                  className="min-h-[40px] px-2.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  {isMuted ? (
                    <VolumeX className="w-4 h-4 text-rose-400 shrink-0" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-sky-400 shrink-0" />
                  )}
                  <span className="truncate">{isMuted ? 'Sem Som' : 'Som Ativo'}</span>
                </button>
              )}

              {onOpenSettingsModal && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onCloseMobile();
                    onOpenSettingsModal();
                  }}
                  className="min-h-[40px] px-2.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Settings className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="truncate">Ajustes</span>
                </button>
              )}

              {onOpenGuideModal && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onCloseMobile();
                    onOpenGuideModal();
                  }}
                  className="min-h-[40px] px-2.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-emerald-300 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate">Manual</span>
                </button>
              )}

              {onOpenOct2026GlobalSyncModal && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onCloseMobile();
                    onOpenOct2026GlobalSyncModal();
                  }}
                  className="min-h-[40px] px-2.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-sky-300 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <RefreshCw
                    className={`w-4 h-4 text-sky-400 shrink-0 ${
                      isSyncingOct2026Global ? 'animate-spin' : ''
                    }`}
                  />
                  <span className="truncate">IA Elencos</span>
                </button>
              )}

              {onOpenOfficialSite && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onCloseMobile();
                    onOpenOfficialSite();
                  }}
                  className="col-span-2 min-h-[40px] px-2.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-semibold text-emerald-300 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate">Site Oficial, Baixar App &amp; Convidar Amigos</span>
                </button>
              )}
            </div>

            {onSaveAndExitToTitle && (
              <div className="px-1 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onCloseMobile();
                    onSaveAndExitToTitle();
                  }}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-rose-950/35 hover:bg-rose-950/60 border border-rose-500/30 text-xs font-semibold text-rose-200 flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <LogOut className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{autoSaveEnabled ? 'Salvar e Voltar ao Início' : 'Voltar ao Início'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Next Match Mini-Card (Expanded Mode) */}
      {!isCompact && upcomingFixture && upcomingOpponent && (
        <div className="p-3 border-t border-white/[0.06] shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              if (onInspectOpponent) {
                onInspectOpponent(upcomingOpponent.id);
              } else {
                handleSelect('hub');
              }
            }}
            title={`Inspecionar ${upcomingOpponent.name}`}
            className="w-full text-left p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
              <span className="truncate">{compMeta?.shortName || 'Próximo Jogo'}</span>
              {upcomingFixture.date && (
                <span className="font-mono tabular-nums text-[#7ee259] shrink-0">
                  {formatShortDate(upcomingFixture.date)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <ClubCrest club={upcomingOpponent} size="sm" rounded="md" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate">
                  vs {upcomingOpponent.shortName}
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {upcomingFixture.homeTeamId === userClub.id ? 'Em Casa' : 'Fora de Casa'} · Ver time
                </div>
              </div>
            </div>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen z-30 transition-[width] duration-200 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        {renderNavContent(collapsed, false)}
      </aside>

      {/* Mobile Bottom Sheet Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Menu completo do jogo"
        >
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative w-full max-w-lg mx-auto h-[82dvh] max-h-[680px] z-10 rounded-t-3xl border-t border-x border-white/[0.1] shadow-[0_-16px_48px_rgba(0,0,0,0.7)] overflow-hidden">
            {renderNavContent(false, true)}
          </div>
        </div>
      )}
    </>
  );
};
