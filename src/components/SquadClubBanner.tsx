import React, { useMemo } from 'react';
import { Club, Fixture } from '../types/game';
import { ClubCrest } from './ClubCrest';
import { ClubKitSvg } from './ClubKitSvg';
import { resolveClubKitConfig } from '../utils/clubKitEngine';
import { getClubSectorRatings } from '../utils/clubRatingsEngine';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import { formatCalendarDate } from '../utils/calendarUtils';
import { soundEngine } from '../services/soundEngine';
import {
  Activity,
  Calendar,
  Eye,
  Heart,
  Shield,
  Users,
  Wallet,
} from 'lucide-react';

interface SquadClubBannerProps {
  userClub: Club;
  managerName: string;
  seasonYear: number;
  currentDate?: string;
  upcomingFixture?: Fixture | null;
  upcomingOpponent?: Club | null;
  onInspectOpponent?: (clubId: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const SquadClubBanner: React.FC<SquadClubBannerProps> = React.memo(
  ({
    userClub,
    managerName,
    seasonYear,
    currentDate,
    upcomingFixture,
    upcomingOpponent,
    onInspectOpponent,
    onNavigateTab,
  }) => {
    const kits = useMemo(() => resolveClubKitConfig(userClub), [userClub]);
    const sectors = useMemo(() => getClubSectorRatings(userClub), [userClub]);

    const squadStats = useMemo(() => {
      const squad = userClub.squad;
      const count = squad.length;
      const u22Count = squad.filter((p) => p.age < 22).length;
      const avgAge =
        count > 0 ? squad.reduce((acc, p) => acc + p.age, 0) / count : 0;
      const avgCondition =
        count > 0
          ? Math.round(squad.reduce((acc, p) => acc + p.condition, 0) / count)
          : 100;
      const moraleScoreMap: Record<string, number> = {
        Excelente: 100,
        Boa: 85,
        Regular: 65,
        Baixa: 45,
        Péssima: 25,
      };
      const avgMorale =
        count > 0
          ? Math.round(
              squad.reduce((acc, p) => acc + (moraleScoreMap[p.morale] ?? 75), 0) / count
            )
          : 75;
      return { count, u22Count, avgAge, avgCondition, avgMorale };
    }, [userClub.squad]);

    const formatCompactCurrency = (amount: number) => {
      const abs = Math.abs(amount);
      const sign = amount < 0 ? '-' : '';
      if (abs >= 1_000_000_000) return `${sign}R$ ${(abs / 1_000_000_000).toFixed(2)}B`;
      if (abs >= 1_000_000) return `${sign}R$ ${(abs / 1_000_000).toFixed(1)}M`;
      if (abs >= 1_000) return `${sign}R$ ${(abs / 1_000).toFixed(0)}K`;
      return `${sign}R$ ${abs}`;
    };

    const compMeta = upcomingFixture
      ? COMPETITIONS_CATALOG[upcomingFixture.competition]
      : null;

    return (
      <section className="relative overflow-hidden rounded-2xl club-banner-surface border border-white/[0.08]">
        {/* Top club-color razor trim */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full"
          style={{ background: 'var(--club-accent-line)' }}
        />

        {/* Upper Club Identity + Next Opponent + Live Jerseys */}
        <div className="px-4 sm:px-6 pt-4 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Crest, Club Name, Manager & Next Opponent */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="shrink-0">
                <ClubCrest club={userClub} size="lg" rounded="xl" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Elenco {seasonYear}
                  {currentDate ? ` · ${formatCalendarDate(currentDate)}` : ''}
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-tight truncate">
                  {userClub.name}
                </h2>
                <div className="text-xs text-slate-300 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>Técnico {managerName || 'Você'}</span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-[#7ee259] font-bold">
                    OVR {sectors.overall}
                  </span>
                  <span className="text-slate-500 font-mono tabular-nums text-[11px]">
                    DEF {sectors.defense} · MEI {sectors.midfield} · ATA {sectors.attack}
                  </span>
                </div>
              </div>
            </div>

            {upcomingFixture && upcomingOpponent && (
              <div className="sm:pl-4 sm:border-l sm:border-white/[0.08] flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (onInspectOpponent) {
                      onInspectOpponent(upcomingOpponent.id);
                    }
                  }}
                  className="flex items-center gap-2.5 text-left group cursor-pointer min-w-0"
                  title={`Abrir dossiê de ${upcomingOpponent.name}`}
                >
                  <ClubCrest club={upcomingOpponent} size="sm" rounded="lg" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <span>{upcomingFixture.homeTeamId === userClub.id ? 'Em Casa' : 'Fora'}</span>
                      <span>·</span>
                      <span className="truncate">{compMeta?.shortName || 'Próximo Jogo'}</span>
                    </div>
                    <div className="text-sm font-bold text-white group-hover:text-[#7ee259] transition-colors truncate flex items-center gap-1.5">
                      <span>vs {upcomingOpponent.shortName}</span>
                      <Eye className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#7ee259] shrink-0" />
                    </div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Right: Live Home & Away Club Jerseys */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigateTab('finances');
            }}
            title="Uniformes oficiais do clube — clique para personalizar no Estádio & Clube"
            className="hidden sm:flex items-center shrink-0 group cursor-pointer self-end lg:self-center pr-1"
          >
            <div className="-mr-4 opacity-85 group-hover:opacity-100 group-hover:-translate-x-1 transition-all duration-200">
              <ClubKitSvg
                kit={kits.away}
                initials={userClub.initials}
                squadNumber="10"
                size="sm"
                showShorts={false}
              />
            </div>
            <div className="relative z-10 group-hover:scale-105 transition-transform duration-200 drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]">
              <ClubKitSvg
                kit={kits.home}
                initials={userClub.initials}
                squadNumber="10"
                size="md"
                showShorts={false}
              />
            </div>
          </button>
        </div>

        {/* Clean Single-Line Telemetry Strip (Zero Pills, Tabular Numerals) */}
        <div className="px-4 sm:px-6 py-2.5 border-t border-white/[0.07] bg-black/25 flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1.5 font-mono tabular-nums text-slate-200">
            <span className="inline-flex items-center gap-1.5" title="Total de atletas no elenco (máx. 40)">
              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <strong className="text-white">{squadStats.count}</strong>
              <span className="text-slate-500 font-sans text-[11px]">
                /40 · Sub-22: {squadStats.u22Count}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5" title="Idade média do plantel">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <strong className="text-white">{squadStats.avgAge.toFixed(1)}a</strong>
            </span>

            <span className="inline-flex items-center gap-1.5" title="Condição física média">
              <Activity className="w-3.5 h-3.5 text-[#7ee259] shrink-0" />
              <strong className="text-white">{squadStats.avgCondition}%</strong>
            </span>

            <span className="inline-flex items-center gap-1.5" title="Moral média do vestiário">
              <Heart className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <strong className="text-white">{squadStats.avgMorale}%</strong>
            </span>

            <span className="hidden md:inline-flex items-center gap-1.5" title="Esquema tático atual">
              <Shield className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <strong className="text-white">{userClub.tactics.formation}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigateTab('finances');
            }}
            className="inline-flex items-center gap-1.5 font-mono tabular-nums text-xs cursor-pointer group"
            title="Ver finanças do clube"
          >
            <Wallet
              className={`w-3.5 h-3.5 shrink-0 ${
                userClub.finances.balance < 0 ? 'text-rose-400' : 'text-[#7ee259]'
              }`}
            />
            <span className="text-[10px] font-sans uppercase tracking-wider text-slate-500">
              Caixa
            </span>
            <strong
              className={`text-sm font-extrabold group-hover:underline ${
                userClub.finances.balance < 0 ? 'text-rose-400' : 'text-white'
              }`}
            >
              {formatCompactCurrency(userClub.finances.balance)}
            </strong>
          </button>
        </div>
      </section>
    );
  }
);
