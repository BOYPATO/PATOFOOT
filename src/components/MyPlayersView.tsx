import React, { useMemo, useState } from 'react';
import {
  Club,
  CompetitionType,
  MAX_SENIOR_SQUAD_PLAYERS,
  MAX_SQUAD_SIZE,
  Morale,
  Player,
  SQUAD_U22_MAX_AGE,
} from '../types/game';
import { soundEngine } from '../services/soundEngine';
import { PlayerAvatar } from './PlayerAvatar';
import { ClubCrest } from './ClubCrest';
import { usePlayerInspection } from '../context/PlayerInspectionContext';
import {
  getPlayerVersatilityProfile,
  resolveClubLineupTacticalReport,
} from '../utils/tacticalPositioningEngine';
import {
  CANONICAL_SECTOR_FILTER_OPTIONS,
  comparePlayersByPosition,
  getSectorGroupFromRole,
  matchesCanonicalPositionFilter,
  ROLE_FULL_LABEL_PT,
} from '../utils/playerOrdering';
import {
  getNationalityInfo,
  resolvePlayerNationality,
} from '../utils/nationalityUtils';
import {
  isPlayerSuspendedInCompetition,
  getPlayerSuspensionInCompetition,
} from '../utils/suspensionEngine';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import { resolveLoanScheduleInfo } from '../utils/loanEngine';
import { resolvePlayerPlayStyle } from '../utils/playerAttributesEngine';
import {
  AlertTriangle,
  ArrowDownWideNarrow,
  BarChart3,
  BatteryCharging,
  Dumbbell,
  FileSignature,
  Grid,
  HeartPulse,
  LayoutGrid,
  Layers,
  List,
  Scale,
  Search,
  Star,
  Tag,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';

interface MyPlayersViewProps {
  club: Club;
  currentDate?: string;
  upcomingCompetition?: CompetitionType;
  selecaoCalledUpIds?: string[];
  onUpdateSquad: (squad: Player[]) => void;
  onComparePlayer?: (player: Player, club?: Club | null) => void;
  onNavigateTab: (tab: string) => void;
  onNavigateSquadSubView: (
    subView: 'pitch' | 'table' | 'report' | 'contracts' | 'management'
  ) => void;
}

type StatusFilter =
  | 'ALL'
  | 'STARTERS'
  | 'BENCH'
  | 'RESERVES'
  | 'EXPIRING'
  | 'UNAVAILABLE';

type SortOption =
  | 'OVR_DESC'
  | 'POS_ASC'
  | 'VAL_DESC'
  | 'WAGE_DESC'
  | 'AGE_ASC'
  | 'GOALS_DESC';

type MacroSectorKey = 'GOL' | 'DEF' | 'MEIO' | 'ATA';

const MORALE_PERCENT: Record<Morale, number> = {
  Excelente: 96,
  Boa: 80,
  Regular: 62,
  Baixa: 40,
  Péssima: 20,
};

const SECTOR_SECTIONS: ReadonlyArray<{
  id: 'GOL' | 'LAT' | 'ZAG' | 'MEIO' | 'ATA';
  title: string;
  subtitle: string;
  accentClass: string;
}> = [
  {
    id: 'GOL',
    title: 'Goleiros',
    subtitle: 'GOL',
    accentClass: 'text-amber-300 border-amber-500/25',
  },
  {
    id: 'LAT',
    title: 'Laterais',
    subtitle: 'LE · LD · ALA',
    accentClass: 'text-sky-300 border-sky-500/25',
  },
  {
    id: 'ZAG',
    title: 'Zagueiros',
    subtitle: 'ZAG',
    accentClass: 'text-cyan-300 border-cyan-500/25',
  },
  {
    id: 'MEIO',
    title: 'Meio-campo',
    subtitle: 'VOL · ME · MC · MD · MEI',
    accentClass: 'text-emerald-300 border-emerald-500/25',
  },
  {
    id: 'ATA',
    title: 'Atacantes',
    subtitle: 'PE · PD · CA',
    accentClass: 'text-[#d4f35c] border-[#d4f35c]/25',
  },
];

function getMacroSector(player: Player): MacroSectorKey {
  const g = getSectorGroupFromRole(player.detailedRole);
  if (g === 'GOL') return 'GOL';
  if (g === 'LAT' || g === 'ZAG') return 'DEF';
  if (g === 'MEIO') return 'MEIO';
  return 'ATA';
}

function getStarCountFromOverall(overall: number): number {
  if (overall >= 85) return 5;
  if (overall >= 79) return 4.5;
  if (overall >= 74) return 4;
  if (overall >= 69) return 3.5;
  if (overall >= 64) return 3;
  if (overall >= 58) return 2.5;
  if (overall >= 52) return 2;
  return 1.5;
}

const MiniPitchIcon: React.FC<{ zone: MacroSectorKey }> = ({ zone }) => (
  <svg
    viewBox="0 0 36 28"
    className="w-9 h-7 shrink-0 rounded border border-white/10 bg-[#0d1210]"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="32" height="24" rx="1.5" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
    <line x1="18" y1="2" x2="18" y2="26" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
    <circle cx="18" cy="14" r="3.5" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
    <rect x="2" y="8" width="5" height="12" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
    <rect x="29" y="8" width="5" height="12" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
    {zone === 'GOL' && <rect x="2.5" y="9" width="3.5" height="10" rx="0.8" fill="#f59e0b" fillOpacity="0.85" />}
    {zone === 'DEF' && <rect x="7" y="4" width="6.5" height="20" rx="1" fill="#60a5fa" fillOpacity="0.72" />}
    {zone === 'MEIO' && <rect x="14.5" y="4" width="7" height="20" rx="1" fill="#2dd4bf" fillOpacity="0.72" />}
    {zone === 'ATA' && <rect x="23" y="4" width="6.5" height="20" rx="1" fill="#d4f35c" fillOpacity="0.82" />}
  </svg>
);

const StarRatingRow: React.FC<{ rating: number; size?: 'sm' | 'xs' }> = ({ rating, size = 'xs' }) => {
  const iconCls = size === 'sm' ? 'w-3.5 h-3.5' : 'w-3 h-3';
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Avaliação ${rating.toFixed(1)} de 5 estrelas`}>
      {[1, 2, 3, 4, 5].map((idx) => {
        const filled = rating >= idx;
        const half = !filled && rating >= idx - 0.5;
        return (
          <Star
            key={idx}
            className={`${iconCls} ${
              filled
                ? 'text-[#d4f35c] fill-[#d4f35c]'
                : half
                ? 'text-[#d4f35c] fill-[#d4f35c]/45'
                : 'text-white/15 fill-white/[0.06]'
            }`}
          />
        );
      })}
    </div>
  );
};

export const MyPlayersView: React.FC<MyPlayersViewProps> = ({
  club,
  currentDate,
  upcomingCompetition,
  selecaoCalledUpIds = [],
  onUpdateSquad,
  onComparePlayer,
  onNavigateTab,
  onNavigateSquadSubView,
}) => {
  const inspection = usePlayerInspection();

  const [activeViewTab, setActiveViewTab] = useState<'elenco' | 'estatisticas'>('elenco');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [macroFilter, setMacroFilter] = useState<MacroSectorKey | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('OVR_DESC');
  const [viewMode, setViewMode] = useState<'TABLE' | 'CARDS' | 'GROUPED'>('TABLE');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  const clubCountry = club.country || 'Brasil';
  const seasonYear = currentDate ? currentDate.slice(0, 4) : '2027';
  const tacticalReport = useMemo(() => resolveClubLineupTacticalReport(club), [club]);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(val);

  const formatCompactCurrency = (val: number) => {
    if (val >= 1_000_000_000) return `R$ ${(val / 1_000_000_000).toFixed(2).replace('.', ',')} bi`;
    if (val >= 1_000_000) return `R$ ${(val / 1_000_000).toFixed(1).replace('.', ',')} mi`;
    if (val >= 1_000) return `R$ ${Math.round(val / 1_000)} mil`;
    return formatCurrency(val);
  };

  const squadStats = useMemo(() => {
    const total = club.squad.length;
    if (total === 0) {
      return {
        avgOvr: 0,
        avgAge: 0,
        available: 0,
        starters: 0,
        bench: 0,
        monthlyPayroll: 0,
        totalValue: 0,
        seniorCount: 0,
        u22Count: 0,
        expiringOrDm: 0,
      };
    }

    let sumOvr = 0;
    let sumAge = 0;
    let available = 0;
    let starters = 0;
    let bench = 0;
    let monthlyPayroll = 0;
    let totalValue = 0;
    let seniorCount = 0;
    let expiringOrDm = 0;

    for (const p of club.squad) {
      sumOvr += p.overall;
      sumAge += p.age;
      monthlyPayroll += p.wage || 0;
      totalValue += p.marketValue || 0;
      if (p.age > SQUAD_U22_MAX_AGE) seniorCount += 1;
      if (p.isStarter) starters += 1;
      else if (p.isSubstitute) bench += 1;

      const injured = p.injuryWeeks > 0 || Boolean(p.injuryDetails);
      const suspended = upcomingCompetition
        ? isPlayerSuspendedInCompetition(p, upcomingCompetition)
        : isPlayerSuspendedInCompetition(p);
      const expiring =
        !p.isLoan && p.contractYears <= 1 && !p.retiringAtSeasonEnd && !p.preContractClubId;
      if (!injured && !suspended) available += 1;
      if (injured || suspended || expiring) expiringOrDm += 1;
    }

    return {
      avgOvr: Math.round(sumOvr / total),
      avgAge: sumAge / total,
      available,
      starters,
      bench,
      monthlyPayroll,
      totalValue,
      seniorCount,
      u22Count: total - seniorCount,
      expiringOrDm,
    };
  }, [club.squad, upcomingCompetition]);

  const macroSummary = useMemo(() => {
    const groups: Record<MacroSectorKey, { count: number; sumOvr: number }> = {
      GOL: { count: 0, sumOvr: 0 },
      DEF: { count: 0, sumOvr: 0 },
      MEIO: { count: 0, sumOvr: 0 },
      ATA: { count: 0, sumOvr: 0 },
    };
    for (const p of club.squad) {
      const m = getMacroSector(p);
      groups[m].count += 1;
      groups[m].sumOvr += p.overall;
    }
    return [
      {
        key: 'GOL' as MacroSectorKey,
        label: 'Goleiros',
        count: groups.GOL.count,
        avgOvr: groups.GOL.count ? Math.round(groups.GOL.sumOvr / groups.GOL.count) : 0,
        barColor: 'bg-amber-400',
      },
      {
        key: 'DEF' as MacroSectorKey,
        label: 'Defesa',
        count: groups.DEF.count,
        avgOvr: groups.DEF.count ? Math.round(groups.DEF.sumOvr / groups.DEF.count) : 0,
        barColor: 'bg-sky-400',
      },
      {
        key: 'MEIO' as MacroSectorKey,
        label: 'Meio-campo',
        count: groups.MEIO.count,
        avgOvr: groups.MEIO.count ? Math.round(groups.MEIO.sumOvr / groups.MEIO.count) : 0,
        barColor: 'bg-teal-400',
      },
      {
        key: 'ATA' as MacroSectorKey,
        label: 'Ataque',
        count: groups.ATA.count,
        avgOvr: groups.ATA.count ? Math.round(groups.ATA.sumOvr / groups.ATA.count) : 0,
        barColor: 'bg-[#d4f35c]',
      },
    ];
  }, [club.squad]);

  const filteredAndSortedPlayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = club.squad.filter((p) => {
      if (macroFilter && getMacroSector(p) !== macroFilter) return false;
      if (!macroFilter && !matchesCanonicalPositionFilter(p, sectorFilter)) return false;

      const isInjured = p.injuryWeeks > 0 || Boolean(p.injuryDetails);
      const isSuspended = upcomingCompetition
        ? isPlayerSuspendedInCompetition(p, upcomingCompetition)
        : isPlayerSuspendedInCompetition(p);

      if (statusFilter === 'STARTERS' && !p.isStarter) return false;
      if (statusFilter === 'BENCH' && (p.isStarter || !p.isSubstitute)) return false;
      if (statusFilter === 'RESERVES' && (p.isStarter || p.isSubstitute)) return false;
      if (
        statusFilter === 'EXPIRING' &&
        (p.isLoan || p.contractYears > 1 || p.retiringAtSeasonEnd || Boolean(p.preContractClubId))
      ) {
        return false;
      }
      if (statusFilter === 'UNAVAILABLE' && !isInjured && !isSuspended) return false;

      if (q) {
        const nat = resolvePlayerNationality(p, clubCountry).toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesRole = p.detailedRole.toLowerCase().includes(q);
        const matchesSkill = (p.specialSkill || '').toLowerCase().includes(q);
        if (!matchesName && !matchesRole && !nat.includes(q) && !matchesSkill) {
          return false;
        }
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'OVR_DESC':
          return b.overall - a.overall || comparePlayersByPosition(a, b);
        case 'VAL_DESC':
          return b.marketValue - a.marketValue || b.overall - a.overall;
        case 'WAGE_DESC':
          return b.wage - a.wage || b.overall - a.overall;
        case 'AGE_ASC':
          return a.age - b.age || b.overall - a.overall;
        case 'GOALS_DESC':
          return (b.goals || 0) - (a.goals || 0) || b.overall - a.overall;
        case 'POS_ASC':
        default:
          return comparePlayersByPosition(a, b);
      }
    });
  }, [
    club.squad,
    clubCountry,
    macroFilter,
    sectorFilter,
    statusFilter,
    searchQuery,
    sortBy,
    upcomingCompetition,
  ]);

  const groupedSections = useMemo(() => {
    return SECTOR_SECTIONS.map((sec) => ({
      ...sec,
      players: filteredAndSortedPlayers.filter(
        (p) => getSectorGroupFromRole(p.detailedRole) === sec.id
      ),
    })).filter((sec) => sec.players.length > 0);
  }, [filteredAndSortedPlayers]);

  const spotlightPlayer = useMemo(() => {
    if (selectedPlayerId) {
      const explicit = club.squad.find((p) => p.id === selectedPlayerId);
      if (explicit) return explicit;
    }
    return filteredAndSortedPlayers[0] || club.squad[0] || null;
  }, [selectedPlayerId, club.squad, filteredAndSortedPlayers]);

  const handleToggleBench = (player: Player) => {
    if (player.isStarter) return;
    if (player.isSubstitute) {
      soundEngine.playClick();
      onUpdateSquad(
        club.squad.map((p) => (p.id === player.id ? { ...p, isSubstitute: false } : p))
      );
      return;
    }
    if (squadStats.bench >= 11) {
      soundEngine.playWhistle(false);
      return;
    }
    soundEngine.playClick();
    onUpdateSquad(
      club.squad.map((p) => (p.id === player.id ? { ...p, isSubstitute: true } : p))
    );
  };

  const handleRecoverPhysio = () => {
    soundEngine.playClick();
    onUpdateSquad(
      club.squad.map((p) => ({
        ...p,
        condition: Math.min(100, p.condition + 20),
      }))
    );
  };

  const handleSelectMacro = (key: MacroSectorKey) => {
    soundEngine.playClick();
    if (macroFilter === key) {
      setMacroFilter(null);
      return;
    }
    setSectorFilter('ALL');
    setMacroFilter(key);
  };

  const topScorers = useMemo(
    () =>
      [...club.squad]
        .sort((a, b) => (b.goals || 0) - (a.goals || 0) || (b.assists || 0) - (a.assists || 0) || b.overall - a.overall)
        .slice(0, 5),
    [club.squad]
  );

  const topAssisters = useMemo(
    () =>
      [...club.squad]
        .sort((a, b) => (b.assists || 0) - (a.assists || 0) || (b.goals || 0) - (a.goals || 0) || b.overall - a.overall)
        .slice(0, 5),
    [club.squad]
  );

  const topRated = useMemo(
    () =>
      [...club.squad]
        .filter((p) => (p.matches || 0) > 0 && (p.ratingAverage || 0) > 0)
        .sort((a, b) => (b.ratingAverage || 0) - (a.ratingAverage || 0) || (b.matches || 0) - (a.matches || 0))
        .slice(0, 5),
    [club.squad]
  );

  const getPlayerRoleTone = (player: Player) => {
    const macro = getMacroSector(player);
    if (macro === 'GOL') return 'text-amber-300 bg-amber-500/12 border-amber-500/25';
    if (macro === 'DEF') return 'text-sky-300 bg-sky-500/12 border-sky-500/25';
    if (macro === 'MEIO') return 'text-teal-300 bg-teal-500/12 border-teal-500/25';
    return 'text-[#d4f35c] bg-[#d4f35c]/12 border-[#d4f35c]/25';
  };

  const renderCompactRow = (player: Player) => {
    const isSelected = spotlightPlayer?.id === player.id;
    const isInjured = player.injuryWeeks > 0 || Boolean(player.injuryDetails);
    const daysLeft = player.injuryDetails
      ? player.injuryDetails.remainingDays
      : player.injuryWeeks * 7;
    const isSuspended = upcomingCompetition
      ? isPlayerSuspendedInCompetition(player, upcomingCompetition)
      : isPlayerSuspendedInCompetition(player);
    const activeSusp = upcomingCompetition
      ? getPlayerSuspensionInCompetition(player, upcomingCompetition)
      : player.suspensions?.find((s) => s.matchesRemaining > 0);
    const natInfo = getNationalityInfo(resolvePlayerNationality(player, clubCountry), clubCountry);
    const starterFit = player.isStarter
      ? tacticalReport.assignmentByPlayerId.get(player.id)?.fit
      : undefined;
    const versatility = getPlayerVersatilityProfile(player);
    const isCalledUp = selecaoCalledUpIds.includes(player.id);
    const potential = Math.max(player.overall, player.potential || player.overall);

    return (
      <tr
        key={player.id}
        onClick={() => {
          soundEngine.playClick();
          setSelectedPlayerId(player.id);
        }}
        onDoubleClick={() => {
          soundEngine.playClick();
          inspection?.inspectPlayer(player, club);
        }}
        className={`cursor-pointer transition-colors ${
          isSelected
            ? 'bg-[#d4f35c]/[0.08] ring-1 ring-inset ring-[#d4f35c]/25'
            : isInjured
            ? 'bg-rose-950/12 hover:bg-rose-950/22'
            : isSuspended
            ? 'bg-red-950/12 hover:bg-red-950/22'
            : 'hover:bg-white/[0.03]'
        }`}
      >
        <td className="py-2.5 px-3 text-center font-mono text-xs font-bold text-slate-400 tabular-nums w-12">
          {player.squadNumber}
        </td>

        <td className="py-2.5 px-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <PlayerAvatar
              player={player}
              club={club}
              clubPrimaryColor={club.colors.primary}
              clubTextColor={club.colors.text}
              size="sm"
              disableInspection
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.playClick();
                    setSelectedPlayerId(player.id);
                    inspection?.inspectPlayer(player, club);
                  }}
                  className="font-bold text-white hover:text-[#d4f35c] transition-colors text-left text-[13px] truncate cursor-pointer"
                  title={`Ver perfil completo de ${player.name}`}
                >
                  {player.name}
                </button>
                {isCalledUp && (
                  <span className="text-[10px] font-semibold text-amber-300 whitespace-nowrap shrink-0">
                    Seleção
                  </span>
                )}
                {isInjured && (
                  <span className="text-[10px] font-mono font-bold text-rose-400 inline-flex items-center gap-0.5 tabular-nums whitespace-nowrap shrink-0">
                    <HeartPulse className="w-3 h-3" />
                    {daysLeft}d
                  </span>
                )}
                {isSuspended && activeSusp && (
                  <span className="text-[10px] font-mono font-bold text-rose-400 whitespace-nowrap shrink-0">
                    Susp. ({COMPETITIONS_CATALOG[activeSusp.competition]?.shortName || activeSusp.competition})
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1.5 truncate">
                <span title={natInfo.country}>
                  {natInfo.flag} {natInfo.code}
                </span>
                {player.isLoan && (() => {
                  const sched = resolveLoanScheduleInfo(player, currentDate);
                  return (
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        sched.isCritical ? 'text-rose-400' : 'text-cyan-300'
                      }`}
                    >
                      · Emp. {sched.endDateShortBR}
                    </span>
                  );
                })()}
                {player.contractYears <= 1 && !player.isLoan && !player.retiringAtSeasonEnd && (
                  <span className="text-amber-300 text-[10px]">· Fim contr.</span>
                )}
              </div>
            </div>
          </div>
        </td>

        <td className="py-2.5 px-2 text-center whitespace-nowrap">
          {starterFit?.isOutOfPosition ? (
            <span
              title={starterFit.reasonText}
              className={`font-mono font-black text-[11px] px-1.5 py-0.5 rounded border ${
                starterFit.isWrongPosition
                  ? 'text-rose-300 bg-rose-500/12 border-rose-500/30'
                  : 'text-amber-300 bg-amber-500/12 border-amber-500/30'
              }`}
            >
              {player.detailedRole}→{starterFit.assignedCode}
            </span>
          ) : (
            <div className="inline-flex flex-col items-center leading-tight">
              <span
                className={`font-mono font-bold text-[10px] px-1.5 py-0.5 rounded border ${getPlayerRoleTone(player)}`}
                title={`Sem perda de OVR: ${versatility.allZeroPenaltyCodes.join(' · ')}`}
              >
                {player.detailedRole}
              </span>
              {versatility.compactSecondaryHint && (
                <span className="text-[9px] font-mono text-slate-500 mt-0.5">
                  {versatility.compactSecondaryHint}
                </span>
              )}
            </div>
          )}
        </td>

        <td className="py-2.5 px-2 text-center font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
          {player.age}
        </td>

        <td className="py-2.5 px-2 text-center font-mono tabular-nums whitespace-nowrap">
          {starterFit && starterFit.overallPenalty > 0 ? (
            <span
              className={`font-black text-sm ${
                starterFit.isWrongPosition ? 'text-rose-400' : 'text-amber-300'
              }`}
              title={`Original ${starterFit.baseOverall} → Efetivo ${starterFit.effectiveOverall}`}
            >
              {starterFit.effectiveOverall}
            </span>
          ) : (
            <span className="font-black text-sm text-[#d4f35c]">{player.overall}</span>
          )}
        </td>

        <td className="py-2.5 px-2 text-center font-mono text-xs tabular-nums whitespace-nowrap">
          <span className={potential > player.overall ? 'text-slate-200 font-bold' : 'text-slate-500'}>
            {potential > player.overall ? potential : '—'}
          </span>
        </td>

        <td className="py-2.5 px-3 text-center tabular-nums whitespace-nowrap">
          <div className="inline-flex items-center gap-2">
            <div className="w-12 h-1.5 bg-black/60 rounded-full overflow-hidden hidden sm:block">
              <div
                className={`h-full rounded-full ${
                  player.condition >= 80
                    ? 'bg-[#d4f35c]'
                    : player.condition >= 60
                    ? 'bg-amber-400'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, player.condition))}%` }}
              />
            </div>
            <span
              className={`font-mono font-bold text-[11px] w-8 text-right ${
                player.condition >= 80
                  ? 'text-slate-200'
                  : player.condition >= 60
                  ? 'text-amber-300'
                  : 'text-rose-400'
              }`}
            >
              {player.condition}%
            </span>
          </div>
        </td>

        <td className="py-2.5 px-3 text-right font-mono text-xs text-slate-200 tabular-nums whitespace-nowrap">
          {formatCompactCurrency(player.marketValue)}
        </td>

        <td className="py-2.5 px-3 text-right whitespace-nowrap">
          <div className="inline-flex items-center justify-end gap-1.5">
            {player.isStarter ? (
              <span className="text-[11px] font-bold text-[#d4f35c]">Titular</span>
            ) : isInjured || isSuspended ? (
              <span className="text-[11px] font-bold text-rose-400">
                {isInjured ? 'DM' : 'Suspenso'}
              </span>
            ) : (
              <button
                type="button"
                disabled={!player.isSubstitute && squadStats.bench >= 11}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleBench(player);
                }}
                className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  player.isSubstitute
                    ? 'bg-white/[0.06] hover:bg-rose-500/15 border-white/15 text-slate-200 hover:text-rose-300'
                    : squadStats.bench >= 11
                    ? 'bg-transparent border-white/[0.06] text-slate-600 cursor-not-allowed'
                    : 'bg-transparent hover:bg-[#d4f35c]/15 border-white/10 hover:border-[#d4f35c]/40 text-slate-400 hover:text-[#d4f35c]'
                }`}
                title={
                  player.isSubstitute
                    ? 'Retirar do banco'
                    : squadStats.bench >= 11
                    ? 'Banco completo (11/11)'
                    : 'Colocar no banco de reservas'
                }
              >
                {player.isSubstitute ? 'Reserva' : '+ Banco'}
              </button>
            )}
          </div>
        </td>
      </tr>
    );
  };

  const renderTableHeader = () => (
    <thead className="bg-[#0d110f] text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-white/[0.07]">
      <tr>
        <th className="py-2.5 px-3 text-center w-12">Nº</th>
        <th className="py-2.5 px-3">Jogador</th>
        <th className="py-2.5 px-2 text-center">Pos.</th>
        <th className="py-2.5 px-2 text-center">Idade</th>
        <th className="py-2.5 px-2 text-center">OVR</th>
        <th className="py-2.5 px-2 text-center">POT</th>
        <th className="py-2.5 px-3 text-center">Condição</th>
        <th className="py-2.5 px-3 text-right">Valor est.</th>
        <th className="py-2.5 px-3 text-right">Situação</th>
      </tr>
    </thead>
  );

  const renderPlayerCard = (player: Player) => {
    const isSelected = spotlightPlayer?.id === player.id;
    const isInjured = player.injuryWeeks > 0 || Boolean(player.injuryDetails);
    const isSuspended = upcomingCompetition
      ? isPlayerSuspendedInCompetition(player, upcomingCompetition)
      : isPlayerSuspendedInCompetition(player);
    const potential = Math.max(player.overall, player.potential || player.overall);

    return (
      <div
        key={player.id}
        onClick={() => {
          soundEngine.playClick();
          setSelectedPlayerId(player.id);
        }}
        onDoubleClick={() => {
          soundEngine.playClick();
          inspection?.inspectPlayer(player, club);
        }}
        className={`rounded-xl border p-3.5 cursor-pointer transition-colors space-y-3 ${
          isSelected
            ? 'bg-[#1a201c] border-[#d4f35c]/45'
            : 'bg-[#141916] border-white/[0.07] hover:border-white/20'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <PlayerAvatar
              player={player}
              club={club}
              clubPrimaryColor={club.colors.primary}
              clubTextColor={club.colors.text}
              size="md"
              disableInspection
            />
            <div className="min-w-0">
              <div className="font-bold text-white text-sm truncate">{player.name}</div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                <span className={`font-mono font-bold text-[10px] px-1.5 py-0.2 rounded border ${getPlayerRoleTone(player)}`}>
                  {player.detailedRole}
                </span>
                <span className="tabular-nums">#{player.squadNumber}</span>
                <span>·</span>
                <span className="tabular-nums">{player.age}a</span>
              </div>
            </div>
          </div>

          <div className="text-right font-mono tabular-nums shrink-0">
            <div className="text-lg font-black text-[#d4f35c] leading-none">{player.overall}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">
              POT {potential > player.overall ? potential : '—'}
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] tabular-nums">
            <span className="text-slate-400">Condição</span>
            <span className="font-mono font-bold text-slate-200">{player.condition}%</span>
          </div>
          <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                player.condition >= 80
                  ? 'bg-[#d4f35c]'
                  : player.condition >= 60
                  ? 'bg-amber-400'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, player.condition))}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/[0.06] text-[11px]">
          <span className="font-mono text-slate-200 tabular-nums">
            {formatCompactCurrency(player.marketValue)}
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`font-bold ${
                isInjured || isSuspended
                  ? 'text-rose-400'
                  : player.isStarter
                  ? 'text-[#d4f35c]'
                  : player.isSubstitute
                  ? 'text-slate-200'
                  : 'text-slate-500'
              }`}
            >
              {isInjured ? 'DM' : isSuspended ? 'Susp.' : player.isStarter ? 'Titular' : player.isSubstitute ? 'Reserva' : 'Elenco'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playClick();
                inspection?.inspectPlayer(player, club);
              }}
              className="px-2 py-1 rounded bg-white/[0.06] hover:bg-[#d4f35c] text-slate-200 hover:text-[#10140d] font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              Perfil
            </button>
          </div>
        </div>
      </div>
    );
  };

  const spotlightMeta = useMemo(() => {
    if (!spotlightPlayer) return null;
    const natInfo = getNationalityInfo(
      resolvePlayerNationality(spotlightPlayer, clubCountry),
      clubCountry
    );
    const playStyle = resolvePlayerPlayStyle(spotlightPlayer);
    const potential = Math.max(
      spotlightPlayer.overall,
      spotlightPlayer.potential || spotlightPlayer.overall
    );
    const moralePct = MORALE_PERCENT[spotlightPlayer.morale] ?? 65;
    const isInjured =
      spotlightPlayer.injuryWeeks > 0 || Boolean(spotlightPlayer.injuryDetails);
    const isSuspended = upcomingCompetition
      ? isPlayerSuspendedInCompetition(spotlightPlayer, upcomingCompetition)
      : isPlayerSuspendedInCompetition(spotlightPlayer);
    const fit = spotlightPlayer.isStarter
      ? tacticalReport.assignmentByPlayerId.get(spotlightPlayer.id)?.fit
      : undefined;

    return {
      natInfo,
      playStyle,
      potential,
      moralePct,
      isInjured,
      isSuspended,
      fit,
      stars: getStarCountFromOverall(spotlightPlayer.overall),
    };
  }, [spotlightPlayer, clubCountry, upcomingCompetition, tacticalReport]);

  return (
    <div className="space-y-4">
      {/* Hero Summary Header */}
      <div className="bg-[#121614] border border-white/[0.08] rounded-xl overflow-hidden">
        <div
          className="px-5 pt-5 pb-4"
          style={{
            background: `radial-gradient(circle at 40% 25%, ${club.colors.primary}22 0%, transparent 55%), #121614`,
          }}
        >
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#d4f35c]">
                <span className="inline-block w-2 h-2 rounded-[2px] bg-[#d4f35c]" aria-hidden="true" />
                <span>Departamento de Futebol</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
                Elenco principal
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-3 tabular-nums">
              <div className="flex items-center gap-2.5 pr-5 sm:border-r border-white/[0.08]">
                <ClubCrest club={club} size="md" rounded="lg" />
                <div>
                  <div className="text-sm font-black text-white leading-tight">{club.name}</div>
                  <div className="text-[11px] text-slate-400">Temporada {seasonYear}</div>
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Atletas
                </div>
                <div className="text-xl font-black text-white font-mono leading-tight mt-0.5">
                  {club.squad.length}
                  <span className="text-xs font-semibold text-slate-500 ml-0.5">
                    /{MAX_SQUAD_SIZE}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  OVR médio
                </div>
                <div className="text-xl font-black text-[#d4f35c] font-mono leading-tight mt-0.5">
                  {squadStats.avgOvr}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Idade média
                </div>
                <div className="text-xl font-black text-white font-mono leading-tight mt-0.5">
                  {squadStats.avgAge.toFixed(1).replace('.', ',')}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Disponíveis
                </div>
                <div className="text-xl font-black text-white font-mono leading-tight mt-0.5">
                  {squadStats.available}
                  <span className="text-xs font-semibold text-slate-500 ml-0.5">
                    /{club.squad.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Underline Tabs & Action Buttons */}
        <div className="px-5 py-2.5 border-t border-white/[0.07] bg-[#0f1311] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveViewTab('elenco');
              }}
              className={`inline-flex items-center gap-1.5 pb-2 pt-1 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeViewTab === 'elenco'
                  ? 'border-[#d4f35c] text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-[#d4f35c]" />
              <span>Elenco principal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveViewTab('estatisticas');
              }}
              className={`inline-flex items-center gap-1.5 pb-2 pt-1 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeViewTab === 'estatisticas'
                  ? 'border-[#d4f35c] text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Estatísticas</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateSquadSubView('contracts');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileSignature className="w-3.5 h-3.5 text-amber-300" />
              <span>Contratos</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateSquadSubView('management');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Tag className="w-3.5 h-3.5 text-emerald-300" />
              <span>Negociar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateTab('training');
              }}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Dumbbell className="w-3.5 h-3.5 text-sky-300" />
              <span>Treinos</span>
            </button>
            <button
              type="button"
              onClick={handleRecoverPhysio}
              className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-200 text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-300" />
              <span>Físico +20%</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNavigateSquadSubView('pitch');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-[#d4f35c] hover:bg-[#e1fb79] text-[#10140d] text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Central tática</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Sector Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {macroSummary.map((sec) => {
          const isActive = macroFilter === sec.key;
          return (
            <button
              key={sec.key}
              type="button"
              onClick={() => handleSelectMacro(sec.key)}
              className={`text-left rounded-xl border px-3.5 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#1a211d] border-[#d4f35c]/50'
                  : 'bg-[#121614] border-white/[0.08] hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <MiniPitchIcon zone={sec.key} />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white leading-tight truncate">
                    {sec.label}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                    OVR médio · {sec.avgOvr}
                  </div>
                  <div className="w-16 h-1 bg-white/[0.08] rounded-full overflow-hidden mt-1.5">
                    <div
                      className={`h-full rounded-full ${sec.barColor}`}
                      style={{ width: `${Math.max(12, Math.min(100, sec.avgOvr))}%` }}
                    />
                  </div>
                </div>
              </div>
              <span className="text-2xl font-black text-white font-mono tabular-nums shrink-0">
                {sec.count}
              </span>
            </button>
          );
        })}
      </div>

      {activeViewTab === 'estatisticas' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-[#121614] border border-white/[0.08] rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Força por setor
            </h3>
            <div className="space-y-3 tabular-nums">
              {macroSummary
                .filter((s) => s.key !== 'GOL')
                .map((sec) => {
                  const barTone =
                    sec.key === 'ATA'
                      ? 'bg-rose-400'
                      : sec.key === 'MEIO'
                      ? 'bg-[#d4f35c]'
                      : 'bg-sky-400';
                  const shortCode = sec.key === 'ATA' ? 'AT' : sec.key === 'MEIO' ? 'MC' : 'ZG';
                  return (
                    <div key={sec.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-slate-300">
                          {shortCode} · {sec.label}
                        </span>
                        <span className="font-mono font-black text-white">{sec.avgOvr}</span>
                      </div>
                      <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barTone}`}
                          style={{ width: `${Math.max(10, Math.min(100, sec.avgOvr))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
            <div className="pt-3 border-t border-white/[0.07] space-y-1.5 text-xs tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Folha mensal</span>
                <strong className="font-mono text-white">
                  {formatCurrency(squadStats.monthlyPayroll)}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Valor do elenco</span>
                <strong className="font-mono text-[#d4f35c]">
                  {formatCompactCurrency(squadStats.totalValue)}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Acima de {SQUAD_U22_MAX_AGE}a / Sub-22</span>
                <strong className="font-mono text-slate-200">
                  {squadStats.seniorCount}/{MAX_SENIOR_SQUAD_PLAYERS} · {squadStats.u22Count}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Alertas (DM / Contr.)</span>
                <strong className={`font-mono inline-flex items-center gap-1 ${squadStats.expiringOrDm > 0 ? 'text-amber-300' : 'text-emerald-400'}`}>
                  {squadStats.expiringOrDm > 0 && <AlertTriangle className="w-3.5 h-3.5" />}
                  {squadStats.expiringOrDm}
                </strong>
              </div>
            </div>
          </div>

          <div className="bg-[#121614] border border-white/[0.08] rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Artilharia & Assistências
            </h3>
            <div className="space-y-2">
              {topScorers.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    inspection?.inspectPlayer(p, club);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white/[0.025] hover:bg-white/[0.06] transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <PlayerAvatar player={p} club={club} size="xs" disableInspection />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{p.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{p.detailedRole} · {p.matches || 0}J</div>
                    </div>
                  </div>
                  <div className="font-mono text-xs font-black text-[#d4f35c] tabular-nums shrink-0">
                    {p.goals || 0}G
                  </div>
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-white/[0.07] space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Líderes em assistências
              </div>
              {topAssisters.slice(0, 3).map((p) => (
                <div key={p.id} className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-slate-300 truncate">{p.name}</span>
                  <span className="font-mono font-bold text-sky-300">{p.assists || 0}A</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#121614] border border-white/[0.08] rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Maiores notas médias
            </h3>
            {topRated.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                Nenhuma partida disputada na temporada ainda.
              </p>
            ) : (
              <div className="space-y-2">
                {topRated.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      inspection?.inspectPlayer(p, club);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white/[0.025] hover:bg-white/[0.06] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <PlayerAvatar player={p} club={club} size="xs" disableInspection />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{p.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {p.detailedRole} · {p.matches || 0}J
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-black text-amber-300 tabular-nums shrink-0">
                      {p.ratingAverage.toFixed(1)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Main 2-Column Squad Split (List + Sticky Spotlight Panel) */
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_292px] gap-4 items-start">
          {/* Left: Players Panel */}
          <div className="bg-[#121614] border border-white/[0.08] rounded-xl overflow-hidden min-w-0">
            <div className="px-4 py-3 border-b border-white/[0.07] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-2.5 tabular-nums">
                  <h3 className="text-base font-black text-white">Jogadores</h3>
                  <span className="text-[11px] font-mono text-slate-400 px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.06]">
                    {filteredAndSortedPlayers.length} de {club.squad.length}
                  </span>
                </div>

                <div className="flex items-center gap-1 p-0.5 bg-[#0c0f0e] border border-white/[0.08] rounded-lg shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setViewMode('TABLE');
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      viewMode === 'TABLE'
                        ? 'bg-white/[0.1] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Tabela</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setViewMode('CARDS');
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      viewMode === 'CARDS'
                        ? 'bg-white/[0.1] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Cards</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setViewMode('GROUPED');
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      viewMode === 'GROUPED'
                        ? 'bg-white/[0.1] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Setores</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Buscar jogador..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#0d110f] border border-white/[0.08] rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#d4f35c]/60"
                  />
                </div>

                <select
                  value={macroFilter ? 'ALL' : sectorFilter}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setMacroFilter(null);
                    setSectorFilter(e.target.value);
                  }}
                  aria-label="Filtrar por setor"
                  className="bg-[#0d110f] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#d4f35c]/60 cursor-pointer"
                >
                  {CANONICAL_SECTOR_FILTER_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.id === 'ALL' ? 'Todos os setores' : opt.label}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setStatusFilter(e.target.value as StatusFilter);
                  }}
                  aria-label="Filtrar por situação"
                  className="bg-[#0d110f] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#d4f35c]/60 cursor-pointer"
                >
                  <option value="ALL">Situação: Todos</option>
                  <option value="STARTERS">Titulares (11)</option>
                  <option value="BENCH">Banco ({squadStats.bench}/11)</option>
                  <option value="RESERVES">Não relacionados</option>
                  <option value="EXPIRING">Último ano de contr.</option>
                  <option value="UNAVAILABLE">DM / Suspensos</option>
                </select>

                <div className="inline-flex items-center gap-1 bg-[#0d110f] border border-white/[0.08] rounded-lg px-2 py-1">
                  <ArrowDownWideNarrow className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      soundEngine.playClick();
                      setSortBy(e.target.value as SortOption);
                    }}
                    aria-label="Ordenar jogadores"
                    className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
                  >
                    <option className="bg-[#121614]" value="OVR_DESC">OVR</option>
                    <option className="bg-[#121614]" value="POS_ASC">Posição</option>
                    <option className="bg-[#121614]" value="VAL_DESC">Valor</option>
                    <option className="bg-[#121614]" value="WAGE_DESC">Salário</option>
                    <option className="bg-[#121614]" value="AGE_ASC">Idade</option>
                    <option className="bg-[#121614]" value="GOALS_DESC">Gols</option>
                  </select>
                </div>
              </div>
            </div>

            {filteredAndSortedPlayers.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm font-semibold text-slate-300">
                  Nenhum jogador encontrado com os filtros atuais.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSearchQuery('');
                    setSectorFilter('ALL');
                    setMacroFilter(null);
                    setStatusFilter('ALL');
                  }}
                  className="px-4 py-2 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-xs font-bold text-white cursor-pointer"
                >
                  Limpar filtros
                </button>
              </div>
            ) : viewMode === 'CARDS' ? (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3 gap-3">
                {filteredAndSortedPlayers.map((p) => renderPlayerCard(p))}
              </div>
            ) : viewMode === 'GROUPED' ? (
              <div className="divide-y divide-white/[0.07]">
                {groupedSections.map((section) => (
                  <section key={section.id}>
                    <div
                      className={`px-4 py-2 bg-[#0e1210] border-b ${section.accentClass} flex items-center justify-between gap-2`}
                    >
                      <div className="flex items-center gap-2">
                        <h4 className={`text-xs font-black ${section.accentClass.split(' ')[0]}`}>
                          {section.title}
                        </h4>
                        <span className="text-[10px] font-mono text-slate-500">
                          {section.subtitle}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] font-bold text-slate-400 tabular-nums">
                        {section.players.length}
                      </span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[680px] text-left text-xs">
                        {renderTableHeader()}
                        <tbody className="divide-y divide-white/[0.05]">
                          {section.players.map((p) => renderCompactRow(p))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  {renderTableHeader()}
                  <tbody className="divide-y divide-white/[0.05]">
                    {filteredAndSortedPlayers.map((p) => renderCompactRow(p))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Right: Sticky Player Spotlight Panel */}
          {spotlightPlayer && spotlightMeta && (
            <aside className="bg-[#121614] border border-white/[0.08] rounded-xl overflow-hidden xl:sticky xl:top-4">
              <div className="px-4 py-2.5 border-b border-white/[0.07] flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#d4f35c]">
                <span className="inline-block w-2 h-2 rounded-[2px] bg-[#d4f35c]" aria-hidden="true" />
                <span>Jogador selecionado</span>
              </div>

              <div
                className="relative px-4 pt-4 pb-3 flex items-end justify-between gap-2 overflow-hidden"
                style={{
                  background: `radial-gradient(circle at 75% 40%, ${club.colors.primary}30 0%, transparent 62%), #141916`,
                }}
              >
                <div className="space-y-1 z-10 pb-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    OVR
                  </div>
                  <div className="text-4xl font-black font-mono text-[#d4f35c] leading-none tabular-nums">
                    {spotlightMeta.fit ? spotlightMeta.fit.effectiveOverall : spotlightPlayer.overall}
                  </div>
                  <div className="pt-1">
                    <StarRatingRow rating={spotlightMeta.stars} size="xs" />
                  </div>
                </div>

                <div className="relative shrink-0 z-10">
                  <span
                    className="absolute -left-6 bottom-1 text-6xl font-black font-mono text-white/[0.06] leading-none select-none pointer-events-none tabular-nums"
                    aria-hidden="true"
                  >
                    {spotlightPlayer.squadNumber}
                  </span>
                  <PlayerAvatar
                    player={spotlightPlayer}
                    club={club}
                    clubPrimaryColor={club.colors.primary}
                    clubTextColor={club.colors.text}
                    size="xl"
                    disableInspection
                    className="ring-1 ring-white/15"
                  />
                </div>
              </div>

              <div className="px-4 py-3.5 space-y-3.5">
                <div>
                  <h4 className="text-lg font-black text-white leading-tight truncate">
                    {spotlightPlayer.name}
                  </h4>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 mt-1">
                    <span className={`font-mono font-bold text-[10px] px-1.5 py-0.5 rounded border ${getPlayerRoleTone(spotlightPlayer)}`}>
                      {spotlightPlayer.detailedRole}
                    </span>
                    <span className="tabular-nums">{spotlightPlayer.age} anos</span>
                    <span>·</span>
                    <span>
                      {spotlightMeta.natInfo.flag} {spotlightMeta.natInfo.code}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1.5 truncate">
                    {ROLE_FULL_LABEL_PT[spotlightPlayer.detailedRole] || spotlightPlayer.detailedRole} ·{' '}
                    <span className="text-slate-200 font-semibold">{spotlightMeta.playStyle.name}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/[0.07] tabular-nums">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                      Potencial
                    </div>
                    <div className="text-lg font-black font-mono text-white mt-0.5">
                      {spotlightMeta.potential > spotlightPlayer.overall
                        ? spotlightMeta.potential
                        : spotlightPlayer.overall}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                      Valor estimado
                    </div>
                    <div className="text-sm font-black font-mono text-white mt-1.5 truncate">
                      {formatCompactCurrency(spotlightPlayer.marketValue)}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-white/[0.07] tabular-nums">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Condição</span>
                      <strong className="font-mono text-white">{spotlightPlayer.condition}%</strong>
                    </div>
                    <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          spotlightPlayer.condition >= 80
                            ? 'bg-[#d4f35c]'
                            : spotlightPlayer.condition >= 60
                            ? 'bg-amber-400'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.max(0, Math.min(100, spotlightPlayer.condition))}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Moral ({spotlightPlayer.morale})</span>
                      <strong className="font-mono text-white">{spotlightMeta.moralePct}%</strong>
                    </div>
                    <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#d4f35c]/80"
                        style={{ width: `${spotlightMeta.moralePct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      inspection?.inspectPlayer(spotlightPlayer, club);
                    }}
                    className="w-full py-2.5 rounded-lg bg-[#d4f35c] hover:bg-[#e1fb79] text-[#10140d] text-xs font-black transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Abrir perfil completo
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    {!spotlightPlayer.isStarter && !spotlightMeta.isInjured && !spotlightMeta.isSuspended ? (
                      <button
                        type="button"
                        disabled={!spotlightPlayer.isSubstitute && squadStats.bench >= 11}
                        onClick={() => handleToggleBench(spotlightPlayer)}
                        className="py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45"
                      >
                        {spotlightPlayer.isSubstitute ? (
                          <>
                            <UserMinus className="w-3.5 h-3.5" />
                            <span>Sair banco</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>No banco</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onNavigateSquadSubView('pitch');
                        }}
                        className="py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Ver no campo
                      </button>
                    )}

                    {onComparePlayer && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onComparePlayer(spotlightPlayer, club);
                        }}
                        className="py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Scale className="w-3.5 h-3.5" />
                        <span>Comparar</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
};
