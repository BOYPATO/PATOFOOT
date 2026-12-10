import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Club } from '../types/game';
import { ClubCrest } from './ClubCrest';
import { PWAInstallButton } from './PWAInstallButton';
import {
  Volume2,
  VolumeX,
  Save,
  Calendar,
  Wallet,
  Trophy,
  PlayCircle,
  HelpCircle,
  Settings,
  LogOut,
  Menu,
  Plus,
  Search,
  RefreshCw,
  Globe,
  MoreHorizontal,
  Languages,
} from 'lucide-react';
import { soundEngine } from '../services/soundEngine';
import { getCurrentRealWorldSyncPeriod } from '../services/october2026SquadAiService';
import { formatEuropeanSeason, formatShortDate } from '../utils/calendarUtils';
import { getClubSectorRatings } from '../utils/clubRatingsEngine';
import { GAME_LANGUAGES_META, GameLanguage } from '../utils/settingsEngine';
import { useLanguage } from '../i18n/LanguageContext';
import {
  SOUTH_AMERICAN_LEAGUES_META,
  getClubSouthAmericanLeagueId,
} from '../utils/southAmericaLeaguesEngine';
import {
  EUROPEAN_LEAGUES_META,
  getClubEuropeanLeagueId,
} from '../utils/europeLeaguesEngine';
import {
  WORLD_LEAGUES_META,
  getClubWorldLeagueId,
  isSplitCalendarClub,
} from '../utils/worldLeaguesEngine';

interface HeaderProps {
  userClub: Club;
  managerName: string;
  currentRound: number;
  totalRounds: number;
  seasonYear: number;
  europeSeasonYear?: number;
  currentDate?: string;
  isTodayMatchDay?: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenMobileMenu: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenSaveModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenGuideModal?: () => void;
  onOpenOfficialSite?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenGlobalSearch: () => void;
  onSaveAndExitToTitle: () => void;
  onOpenMatchModal: () => void;
  onAdvanceDay?: () => void;
  hasUpcomingMatch?: boolean;
  onFinishSeason?: () => void;
  autoSaveEnabled?: boolean;
  onOpenOct2026GlobalSyncModal?: () => void;
  isSyncingOct2026Global?: boolean;
  oct2026SyncedCount?: number;
  oct2026TotalClubsCount?: number;
}

const SECTION_LABELS: Record<string, string> = {
  hub: 'Central',
  squad: 'Escalação & Campo',
  players: 'Meus Jogadores',
  tactics: 'Táticas',
  calendar: 'Calendário',
  standings: 'Classificação',
  clubs: 'Outros Times',
  selecao: 'Minha Seleção',
  selecao_minha: 'Minha Seleção',
  selecao_mundo: 'Seleções & FIFA',
  market: 'Mercado da Bola',
  scouting: 'Olheiros & Base',
  youth: 'Olheiros & Base',
  training: 'Treinos & CT',
  finances: 'Finanças & Estádio',
  sponsors: 'Patrocínios',
  board: 'Diretoria & Carreira',
  awards: 'Premiações & Melhor 11',
  trophies: 'Troféus',
  history: 'Histórico',
  inbox: 'Notícias',
};

export const Header: React.FC<HeaderProps> = React.memo(({
  userClub,
  managerName,
  currentRound,
  totalRounds,
  seasonYear,
  europeSeasonYear,
  currentDate = '2027-01-10',
  isTodayMatchDay = false,
  activeTab,
  setActiveTab,
  onOpenMobileMenu,
  isMuted,
  onToggleMute,
  onOpenSaveModal,
  onOpenSettingsModal,
  onOpenGuideModal,
  onOpenOfficialSite,
  onOpenLeaderboard,
  onOpenGlobalSearch,
  onSaveAndExitToTitle,
  onOpenMatchModal,
  onAdvanceDay,
  hasUpcomingMatch = true,
  onFinishSeason,
  autoSaveEnabled = true,
  onOpenOct2026GlobalSyncModal,
  isSyncingOct2026Global = false,
  oct2026SyncedCount = 0,
  oct2026TotalClubsCount = 0,
}) => {
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const { language, setLanguage } = useLanguage();

  useEffect(() => {
    if (!moreMenuOpen) return undefined;
    const handleOutsideClick = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreMenuOpen]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(amount);

  const activeSectionTitle = SECTION_LABELS[activeTab] || 'Central';
  const clubSectors = useMemo(() => getClubSectorRatings(userClub), [userClub]);

  const leagueLabel = useMemo(() => {
    if (userClub.division === 'EU') {
      const euId = getClubEuropeanLeagueId(userClub);
      return euId ? EUROPEAN_LEAGUES_META[euId].shortName : 'UEFA';
    }
    if (userClub.division === 'SA') {
      const saId = getClubSouthAmericanLeagueId(userClub);
      return saId ? SOUTH_AMERICAN_LEAGUES_META[saId].shortName : 'CONMEBOL';
    }
    if (userClub.division === 'WL') {
      const wlId = getClubWorldLeagueId(userClub);
      return wlId ? WORLD_LEAGUES_META[wlId].shortName : 'Liga Internacional';
    }
    return `Série ${userClub.division}`;
  }, [userClub]);

  const seasonLabel = isSplitCalendarClub(userClub)
    ? formatEuropeanSeason(europeSeasonYear ?? seasonYear)
    : String(seasonYear);

  const deltaText =
    clubSectors.deltaOverall > 0
      ? `+${clubSectors.deltaOverall}`
      : clubSectors.deltaOverall < 0
      ? `${clubSectors.deltaOverall}`
      : null;

  const isNegativeBalance = userClub.finances.balance < 0;
  const realSyncPeriod = onOpenOct2026GlobalSyncModal
    ? getCurrentRealWorldSyncPeriod()
    : null;
  const hasSecondaryLinks = Boolean(
    onOpenLeaderboard ||
      onOpenGuideModal ||
      onOpenOfficialSite ||
      onOpenOct2026GlobalSyncModal
  );

  const handleLanguageChange = (code: GameLanguage) => {
    soundEngine.playClick();
    setLanguage(code);
  };

  return (
    <header className="sticky top-0 z-20 bg-[#0b0e14]/95 backdrop-blur-md border-b border-white/[0.07] text-white pt-[env(safe-area-inset-top)]">
      {/* Club-reactive 2px top identity trim */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full"
        style={{ background: 'var(--club-accent-line)' }}
      />
      <div className="h-14 sm:h-15 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left Zone: Mobile Menu + Club Identity & Clean Context */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenMobileMenu();
            }}
            title="Abrir menu de navegação"
            aria-label="Abrir menu de navegação"
            className="lg:hidden p-2 -ml-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee259]"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('hub');
            }}
            title={`${userClub.name} · DEF ${clubSectors.defense} · MEI ${clubSectors.midfield} · ATA ${clubSectors.attack}${managerName ? ` · Técnico: ${managerName}` : ''}`}
            className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee259] rounded-lg"
          >
            <div className="shrink-0 sm:hidden">
              <ClubCrest club={userClub} size="sm" />
            </div>
            <div className="hidden sm:block shrink-0">
              <ClubCrest club={userClub} size="md" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[13px] sm:text-sm font-bold text-white leading-tight truncate">
                <span className="truncate group-hover:text-[#7ee259] transition-colors">
                  {userClub.name}
                </span>
                <span className="hidden md:inline text-slate-600 font-normal" aria-hidden="true">
                  /
                </span>
                <span className="hidden md:inline text-xs font-medium text-slate-400 truncate">
                  {activeSectionTitle}
                </span>
              </div>

              <div className="text-[11px] text-slate-400 leading-tight mt-0.5 truncate flex items-center gap-1.5">
                <span className="truncate">{leagueLabel}</span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono tabular-nums text-[#8fea6c] font-semibold shrink-0">
                  OVR {clubSectors.overall}
                  {deltaText && (
                    <span
                      className={
                        clubSectors.deltaOverall > 0
                          ? 'text-[#7ee259] ml-0.5'
                          : 'text-rose-400 ml-0.5'
                      }
                    >
                      ({deltaText})
                    </span>
                  )}
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Center Zone (xl+): Unboxed Date, Season/Round & +1 Day */}
        <div className="hidden xl:flex items-center gap-2.5 text-xs shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('calendar');
            }}
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-slate-200 hover:text-white hover:bg-slate-800/70 font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            title="Abrir Calendário Completo"
          >
            <Calendar className="w-3.5 h-3.5 text-[#7ee259] shrink-0" />
            <span className="font-mono tabular-nums">
              {formatShortDate(currentDate)}/{currentDate.slice(2, 4)}
            </span>
            <span className="text-slate-600 font-sans" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-400 font-mono tabular-nums">
              {seasonLabel} · R{currentRound}/{totalRounds}
            </span>
          </button>

          {onAdvanceDay && (
            <>
              <span className="h-4 w-px bg-white/[0.08]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onAdvanceDay();
                }}
                className="px-2.5 py-1.5 rounded-lg text-[#8fea6c] hover:text-white hover:bg-[#7ee259]/12 text-xs font-semibold transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee259]"
                title="Avançar 1 Dia de Treino e Descanso (+20% Físico para o elenco)"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>+1 Dia</span>
              </button>
            </>
          )}
        </div>

        {/* Right Zone: Balance, Search, Save, Single "Mais" Menu & Primary CTA */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('finances');
            }}
            title="Ver Finanças & Estádio"
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold hover:bg-white/[0.06] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee259] ${
              isNegativeBalance ? 'text-rose-300' : 'text-slate-200'
            }`}
          >
            <Wallet
              className={`w-3.5 h-3.5 shrink-0 ${
                isNegativeBalance ? 'text-rose-400' : 'text-[#7ee259]'
              }`}
            />
            <span className="font-mono tabular-nums">
              {formatCurrency(userClub.finances.balance)}
            </span>
          </button>

          <span className="hidden sm:block h-4 w-px bg-white/[0.08] mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenGlobalSearch();
            }}
            title="Pesquisar jogadores, times ou competições (Ctrl + K)"
            aria-label="Pesquisar"
            className="flex items-center gap-1.5 p-2 lg:px-2.5 lg:py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Search className="w-4 h-4 text-slate-300 shrink-0" />
            <span className="hidden lg:inline">Buscar</span>
            <span className="hidden 2xl:inline text-[10px] font-mono text-slate-500 ml-0.5">
              Ctrl K
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onToggleMute();
              soundEngine.playClick();
            }}
            title={isMuted ? 'Ativar Som do Jogo' : 'Silenciar Som do Jogo'}
            aria-label={isMuted ? 'Ativar Som do Jogo' : 'Silenciar Som do Jogo'}
            aria-pressed={isMuted}
            className={`p-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
              isMuted
                ? 'bg-rose-500/15 text-rose-400 hover:bg-rose-500/25'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenSaveModal();
            }}
            title="Salvar / Gerenciar Carreira"
            aria-label="Salvar carreira"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Save className="w-4 h-4" />
          </button>

          {/* Single Overflow Menu for All Secondary Utilities */}
          <div ref={moreMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setMoreMenuOpen((prev) => !prev);
              }}
              title="Mais opções (Som, Idioma, Ranking, Manual, Configurações, Sair)"
              aria-label="Mais opções"
              aria-haspopup="menu"
              aria-expanded={moreMenuOpen}
              className={`relative p-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                moreMenuOpen
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <MoreHorizontal className="w-4 h-4" />
              {isSyncingOct2026Global && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse"
                />
              )}
            </button>

            {moreMenuOpen && (
              <div
                role="menu"
                aria-label="Opções do jogo"
                className="absolute right-0 mt-2 w-64 rounded-xl bg-[#0d1526] border border-slate-700/80 shadow-2xl py-1.5 z-50 text-left"
              >
                {/* Preferences Group */}
                <div className="px-1.5 space-y-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onToggleMute();
                      soundEngine.playClick();
                    }}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      {isMuted ? (
                        <VolumeX className="w-4 h-4 text-rose-400 shrink-0" />
                      ) : (
                        <Volume2 className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span>Som do Jogo</span>
                    </span>
                    <span
                      className={`text-[11px] font-mono ${
                        isMuted ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {isMuted ? 'Mudo' : 'Ligado'}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundEngine.playClick();
                      setMoreMenuOpen(false);
                      onOpenSettingsModal();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Configurações</span>
                  </button>

                  {/* Inline Compact Language Selector */}
                  <div
                    data-no-i18n="true"
                    className="px-2.5 py-2 flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-400 shrink-0">
                      <Languages className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>Idioma</span>
                    </span>
                    <div className="flex items-center gap-1 flex-wrap justify-end">
                      {GAME_LANGUAGES_META.map((item) => {
                        const selected = item.code === language;
                        return (
                          <button
                            key={item.code}
                            type="button"
                            onClick={() => handleLanguageChange(item.code)}
                            title={item.nativeName}
                            aria-pressed={selected}
                            className={`px-1.5 py-1 rounded text-[10px] font-mono font-semibold transition-colors cursor-pointer ${
                              selected
                                ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                          >
                            <span className="mr-0.5" aria-hidden="true">
                              {item.flag}
                            </span>
                            {item.shortCode}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Community, Help & Resources Group */}
                {hasSecondaryLinks && (
                  <>
                    <div className="my-1.5 border-t border-slate-800/90" />
                    <div className="px-1.5 space-y-0.5">
                      {onOpenLeaderboard && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            soundEngine.playClick();
                            setMoreMenuOpen(false);
                            onOpenLeaderboard();
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
                        >
                          <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>Ranking de Treinadores</span>
                        </button>
                      )}

                      {onOpenGuideModal && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            soundEngine.playClick();
                            setMoreMenuOpen(false);
                            onOpenGuideModal();
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
                        >
                          <HelpCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>Manual &amp; Como Jogar</span>
                        </button>
                      )}

                      {onOpenOfficialSite && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            soundEngine.playClick();
                            setMoreMenuOpen(false);
                            onOpenOfficialSite();
                          }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
                        >
                          <Globe className="w-4 h-4 text-sky-400 shrink-0" />
                          <span>Site Oficial &amp; Convidar</span>
                        </button>
                      )}

                      {onOpenOct2026GlobalSyncModal && realSyncPeriod && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            soundEngine.playClick();
                            setMoreMenuOpen(false);
                            onOpenOct2026GlobalSyncModal();
                          }}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-sky-300 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5 truncate">
                            <RefreshCw
                              className={`w-4 h-4 text-sky-400 shrink-0 ${
                                isSyncingOct2026Global ? 'animate-spin' : ''
                              }`}
                            />
                            <span className="truncate">
                              Atualizar IA ({realSyncPeriod.shortLabel})
                            </span>
                          </span>
                          {oct2026TotalClubsCount > 0 && (
                            <span className="font-mono tabular-nums text-[10px] text-slate-400 shrink-0">
                              {oct2026SyncedCount}/{oct2026TotalClubsCount}
                            </span>
                          )}
                        </button>
                      )}
                    </div>
                  </>
                )}

                {/* PWA Install Button (auto-hides when already installed / unavailable) */}
                <div className="px-2 pt-1.5 empty:hidden">
                  <PWAInstallButton compact className="w-full justify-center" />
                </div>

                {/* Session Exit */}
                <div className="my-1.5 border-t border-slate-800/90" />
                <div className="px-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      soundEngine.playClick();
                      setMoreMenuOpen(false);
                      onSaveAndExitToTitle();
                    }}
                    title={
                      autoSaveEnabled
                        ? 'Salvar no IndexedDB e Voltar à Página Inicial'
                        : 'Voltar à Página Inicial (Salvamento Automático desativado)'
                    }
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>{autoSaveEnabled ? 'Salvar e Sair' : 'Voltar ao Início'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Primary Dominant Action CTA */}
          {!hasUpcomingMatch && onFinishSeason ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onFinishSeason();
              }}
              className="ml-1 flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Trophy className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">Encerrar</span>
              <span className="hidden sm:inline">Retrospectiva</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onOpenMatchModal();
              }}
              className="ml-1 flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl lime-cta-btn font-extrabold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee259]"
            >
              <PlayCircle className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">{isTodayMatchDay ? 'Jogar' : 'Rodada'}</span>
              <span className="hidden sm:inline">
                {isTodayMatchDay ? 'Jogar Hoje' : 'Jogar Rodada'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Slim Mobile & Tablet Utility Bar (< xl) */}
      <div className="xl:hidden border-t border-white/[0.06] bg-black/30 px-3 sm:px-6 py-1.5 flex items-center justify-between gap-2 text-[11px] overflow-x-auto no-native-scrollbar">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('calendar');
            }}
            className="inline-flex items-center gap-1.5 text-slate-200 hover:text-[#7ee259] font-medium whitespace-nowrap cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-[#7ee259] shrink-0" />
            <span className="font-mono tabular-nums">
              {formatShortDate(currentDate)}/{currentDate.slice(2, 4)}
            </span>
          </button>
          <span className="text-slate-700" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-400 font-mono tabular-nums whitespace-nowrap">
            {seasonLabel} · R{currentRound}/{totalRounds}
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('finances');
            }}
            className={`sm:hidden inline-flex items-center gap-1 font-mono tabular-nums font-semibold whitespace-nowrap cursor-pointer ${
              isNegativeBalance ? 'text-rose-300' : 'text-slate-200'
            }`}
          >
            <span className="text-slate-700 font-sans" aria-hidden="true">
              ·
            </span>
            <Wallet
              className={`w-3 h-3 shrink-0 ${
                isNegativeBalance ? 'text-rose-400' : 'text-[#7ee259]'
              }`}
            />
            <span>{formatCurrency(userClub.finances.balance)}</span>
          </button>
        </div>

        {onAdvanceDay && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onAdvanceDay();
            }}
            title="Avançar 1 Dia de Treino e Descanso (+20% Físico)"
            className="px-2 py-0.5 rounded-md text-[#8fea6c] hover:bg-[#7ee259]/12 text-[11px] font-semibold transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3 h-3 shrink-0" />
            <span>+1 Dia</span>
          </button>
        )}
      </div>
    </header>
  );
});
