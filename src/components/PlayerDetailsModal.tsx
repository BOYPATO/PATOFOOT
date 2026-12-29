import React, { useEffect, useMemo, useState } from 'react';
import {
  Club,
  CompetitionType,
  DetailedRole,
  IndividualAwardRecord,
  Morale,
  Player,
  SeasonBestXIArchiveEntry,
  WorldBallonDorAward,
} from '../types/game';
import { soundEngine } from '../services/soundEngine';
import { PlayerAvatar } from './PlayerAvatar';
import { ClubCrest } from './ClubCrest';
import {
  getNationalityInfo,
  resolvePlayerNationality,
} from '../utils/nationalityUtils';
import { computeDefaultReleaseClause } from '../utils/contractLifecycleEngine';
import {
  formatLoanDurationLabel,
  resolveLoanScheduleInfo,
  resolvePlayerFullMonthlyWage,
} from '../utils/loanEngine';
import {
  isPlayerSuspendedInCompetition,
  getPlayerSuspensionInCompetition,
} from '../utils/suspensionEngine';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import {
  getPlayerVersatilityProfile,
  resolveClubLineupTacticalReport,
  resolvePlayerSpecificPosition,
  SPECIFIC_POSITION_LABELS,
} from '../utils/tacticalPositioningEngine';
import { ROLE_FULL_LABEL_PT } from '../utils/playerOrdering';
import {
  resolvePlayerAttributes,
  resolvePlayerPlayStyle,
} from '../utils/playerAttributesEngine';
import {
  AlertTriangle,
  Award,
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Calendar,
  Crown,
  Dumbbell,
  FileSignature,
  Footprints,
  HeartPulse,
  Scale,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

interface PlayerDetailsModalProps {
  player: Player;
  club?: Club | null;
  userClub: Club;
  allClubs: Club[];
  currentDate?: string;
  upcomingCompetition?: CompetitionType;
  isCalledUpToSelecao?: boolean;
  isWatchlisted?: boolean;
  onToggleWatchlist?: (playerId: string) => void;
  onComparePlayer?: (player: Player, club?: Club | null) => void;
  onToggleBench?: (player: Player) => void;
  onNavigateUserArea?: (area: 'pitch' | 'contracts' | 'training' | 'management') => void;
  onOpenMarketForPlayer?: (player: Player) => void;
  onInspectClub?: (clubId: string) => void;
  individualAwardsHistory?: IndividualAwardRecord[];
  worldBallonDorHistory?: WorldBallonDorAward[];
  seasonBestXIHistory?: SeasonBestXIArchiveEntry[];
  onClose: () => void;
}

type DetailTabKey = 'visao' | 'perfil' | 'performance' | 'contrato' | 'fisico';

const MORALE_PERCENT: Record<Morale, number> = {
  Excelente: 96,
  Boa: 80,
  Regular: 62,
  Baixa: 40,
  Péssima: 20,
};

function toFmScale20(val35to99: number): number {
  return Math.max(1, Math.min(20, Math.round((val35to99 - 18) / 3.8)));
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

function getPitchCoordsForRole(role: DetailedRole, pitchRoleCode?: string): { x: number; y: number } {
  const code = (pitchRoleCode || '').toUpperCase();
  if (code === 'G' || code === 'GOL') return { x: 14, y: 50 };
  if (code === 'ZAG') return { x: 31, y: 50 };
  if (code === 'LE' || code === 'ALA-E') return { x: 36, y: 18 };
  if (code === 'LD' || code === 'ALA-D') return { x: 36, y: 82 };
  if (code === 'VOL') return { x: 49, y: 50 };
  if (code === 'MC') return { x: 61, y: 50 };
  if (code === 'ME') return { x: 66, y: 18 };
  if (code === 'MD') return { x: 66, y: 82 };
  if (code === 'MAC' || code === 'MEI') return { x: 74, y: 50 };
  if (code === 'PE') return { x: 88, y: 20 };
  if (code === 'PD') return { x: 88, y: 80 };
  if (code === 'SA') return { x: 84, y: 50 };
  if (code === 'CA') return { x: 96, y: 50 };

  switch (role) {
    case 'GOL':
      return { x: 14, y: 50 };
    case 'ZAG':
      return { x: 31, y: 50 };
    case 'LAT':
      return { x: 36, y: 82 };
    case 'VOL':
      return { x: 49, y: 50 };
    case 'MEI':
      return { x: 74, y: 50 };
    case 'ATA':
    default:
      return { x: 96, y: 50 };
  }
}

const MiniPitchPosition: React.FC<{
  role: DetailedRole;
  pitchRoleCode?: string;
  secondaryRoles?: DetailedRole[];
}> = ({ role, pitchRoleCode, secondaryRoles = [] }) => {
  const main = getPitchCoordsForRole(role, pitchRoleCode);
  return (
    <svg
      viewBox="0 0 120 76"
      className="w-full h-auto rounded-lg border border-emerald-500/20 bg-[#132920]"
      aria-label={`Posição natural ${role}`}
    >
      <rect x="0" y="0" width="120" height="76" fill="#163327" />
      <rect x="20" y="0" width="20" height="76" fill="#1a3b2e" fillOpacity="0.65" />
      <rect x="60" y="0" width="20" height="76" fill="#1a3b2e" fillOpacity="0.65" />
      <rect x="100" y="0" width="20" height="76" fill="#1a3b2e" fillOpacity="0.65" />
      <rect x="5" y="5" width="110" height="66" rx="1.5" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
      <line x1="60" y1="5" x2="60" y2="71" stroke="rgba(255,255,255,0.26)" strokeWidth="1" />
      <circle cx="60" cy="38" r="10" fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth="1" />
      <circle cx="60" cy="38" r="1.2" fill="rgba(255,255,255,0.35)" />
      <rect x="5" y="19" width="17" height="38" fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth="1" />
      <rect x="5" y="28" width="7" height="20" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
      <rect x="98" y="19" width="17" height="38" fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth="1" />
      <rect x="108" y="28" width="7" height="20" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
      {secondaryRoles.slice(0, 3).map((sr) => {
        const pt = getPitchCoordsForRole(sr);
        return (
          <circle
            key={sr}
            cx={Math.min(109, Math.max(11, pt.x))}
            cy={Math.min(65, Math.max(11, pt.y))}
            r="4.2"
            fill="#d4f35c"
            fillOpacity="0.32"
            stroke="#d4f35c"
            strokeOpacity="0.65"
            strokeWidth="0.9"
          />
        );
      })}
      <circle
        cx={Math.min(108, Math.max(12, main.x))}
        cy={Math.min(64, Math.max(12, main.y))}
        r="7.8"
        fill="#d4f35c"
        fillOpacity="0.22"
      />
      <circle
        cx={Math.min(108, Math.max(12, main.x))}
        cy={Math.min(64, Math.max(12, main.y))}
        r="4.5"
        fill="#d4f35c"
        stroke="#0f1814"
        strokeWidth="1.2"
      />
    </svg>
  );
};

interface RadarDatum {
  label: string;
  value: number; // 1..20
}

const AttributePentagonRadar: React.FC<{ data: RadarDatum[] }> = ({ data }) => {
  const size = 180;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const maxR = 60;
  const count = data.length;

  const getPoint = (index: number, ratio: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const ringLevels = [0.25, 0.5, 0.75, 1];
  const valuePolygon = data
    .map((d, i) => {
      const p = getPoint(i, Math.max(0.08, Math.min(1, d.value / 20)));
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full max-w-[184px] h-auto mx-auto"
      aria-label="Radar de atributos técnicos"
    >
      {ringLevels.map((lvl) => {
        const pts = data
          .map((_, i) => {
            const p = getPoint(i, lvl);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={lvl}
            points={pts}
            fill={lvl === 1 ? 'rgba(255,255,255,0.025)' : 'none'}
            stroke="rgba(255,255,255,0.11)"
            strokeWidth="0.9"
          />
        );
      })}

      {data.map((_, i) => {
        const outer = getPoint(i, 1);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="0.9"
          />
        );
      })}

      <polygon
        points={valuePolygon}
        fill="#d4f35c"
        fillOpacity="0.22"
        stroke="#d4f35c"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {data.map((d, i) => {
        const pt = getPoint(i, Math.max(0.08, Math.min(1, d.value / 20)));
        const lbl = getPoint(i, 1.24);
        const anchor =
          lbl.x < cx - 10 ? 'end' : lbl.x > cx + 10 ? 'start' : 'middle';
        return (
          <g key={d.label}>
            <circle cx={pt.x} cy={pt.y} r="2.6" fill="#d4f35c" stroke="#101412" strokeWidth="1" />
            <text
              x={lbl.x}
              y={lbl.y + 3}
              textAnchor={anchor}
              fill="rgba(226,232,240,0.8)"
              fontSize="8.5"
              fontWeight="600"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
  <div className="inline-flex items-center gap-0.5" aria-label={`${rating.toFixed(1)} de 5 estrelas`}>
    {[1, 2, 3, 4, 5].map((idx) => {
      const filled = rating >= idx;
      const half = !filled && rating >= idx - 0.5;
      return (
        <Star
          key={idx}
          className={`w-3.5 h-3.5 ${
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

export const PlayerDetailsModal: React.FC<PlayerDetailsModalProps> = ({
  player,
  club,
  userClub,
  allClubs,
  currentDate,
  upcomingCompetition,
  isCalledUpToSelecao = false,
  isWatchlisted = false,
  onToggleWatchlist,
  onComparePlayer,
  onToggleBench,
  onNavigateUserArea,
  onOpenMarketForPlayer,
  onInspectClub,
  individualAwardsHistory = [],
  worldBallonDorHistory = [],
  seasonBestXIHistory = [],
  onClose,
}) => {
  const [detailTab, setDetailTab] = useState<DetailTabKey>('visao');

  useEffect(() => {
    setDetailTab('visao');
  }, [player.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(val);

  const isUserPlayer = useMemo(() => {
    if (club?.id === userClub.id) return true;
    return userClub.squad.some((p) => p.id === player.id);
  }, [club?.id, userClub.id, userClub.squad, player.id]);

  const livePlayer = useMemo(() => {
    if (isUserPlayer) {
      return userClub.squad.find((p) => p.id === player.id) || player;
    }
    if (club) {
      return club.squad.find((p) => p.id === player.id) || player;
    }
    return player;
  }, [isUserPlayer, userClub.squad, club, player]);

  const effectiveClub = useMemo(() => {
    if (club) return club;
    if (isUserPlayer) return userClub;
    return allClubs.find((c) => c.squad.some((p) => p.id === livePlayer.id)) || null;
  }, [club, isUserPlayer, userClub, allClubs, livePlayer.id]);

  const parentLoanClub = useMemo(() => {
    if (!livePlayer.isLoan || !livePlayer.loanParentClubId) return null;
    return allClubs.find((c) => c.id === livePlayer.loanParentClubId) || null;
  }, [livePlayer.isLoan, livePlayer.loanParentClubId, allClubs]);

  const tacticalFit = useMemo(() => {
    if (!isUserPlayer || !livePlayer.isStarter) return null;
    const report = resolveClubLineupTacticalReport(userClub);
    return report.assignmentByPlayerId.get(livePlayer.id)?.fit || null;
  }, [isUserPlayer, livePlayer.isStarter, livePlayer.id, userClub]);

  const clubCountry = effectiveClub?.country || userClub.country || 'Brasil';
  const seasonYear = currentDate ? currentDate.slice(0, 4) : '2027';
  const nationality = resolvePlayerNationality(livePlayer, clubCountry);
  const natInfo = getNationalityInfo(nationality, clubCountry);

  const isInjured = livePlayer.injuryWeeks > 0 || Boolean(livePlayer.injuryDetails);
  const injuryDays = livePlayer.injuryDetails
    ? livePlayer.injuryDetails.remainingDays
    : livePlayer.injuryWeeks * 7;

  const isSuspended = upcomingCompetition
    ? isPlayerSuspendedInCompetition(livePlayer, upcomingCompetition)
    : isPlayerSuspendedInCompetition(livePlayer);
  const activeSuspension = upcomingCompetition
    ? getPlayerSuspensionInCompetition(livePlayer, upcomingCompetition)
    : livePlayer.suspensions?.find((s) => s.matchesRemaining > 0);

  const benchCount = userClub.squad.filter((p) => !p.isStarter && p.isSubstitute).length;
  const canToggleBench =
    isUserPlayer &&
    !livePlayer.isStarter &&
    !isInjured &&
    !isSuspended &&
    (livePlayer.isSubstitute || benchCount < 11);

  const releaseClause =
    livePlayer.releaseClause || computeDefaultReleaseClause(livePlayer);
  const potential = Math.max(livePlayer.overall, livePlayer.potential || livePlayer.overall);
  const overallEvolution =
    typeof livePlayer.seasonStartOverall === 'number'
      ? livePlayer.overall - livePlayer.seasonStartOverall
      : 0;
  const fullWage = livePlayer.isLoan
    ? resolvePlayerFullMonthlyWage(livePlayer)
    : livePlayer.wage;
  const moralePct = MORALE_PERCENT[livePlayer.morale] ?? 65;
  const estimatedMinutes =
    (livePlayer.matches || 0) * (livePlayer.isStarter ? 82 : 34);

  const primarySpecificCode = useMemo(
    () => resolvePlayerSpecificPosition(livePlayer),
    [
      livePlayer.id,
      livePlayer.name,
      livePlayer.detailedRole,
      livePlayer.pitchRoleCode,
      livePlayer.preferredFoot,
      livePlayer.playStyle,
      livePlayer.attributes,
    ]
  );
  const roleLabel =
    SPECIFIC_POSITION_LABELS[primarySpecificCode] ||
    ROLE_FULL_LABEL_PT[livePlayer.detailedRole] ||
    livePlayer.detailedRole;
  const versatilityProfile = useMemo(
    () => getPlayerVersatilityProfile(livePlayer),
    [
      livePlayer.overall,
      livePlayer.detailedRole,
      livePlayer.secondaryRoles,
      livePlayer.pitchRoleCode,
      livePlayer.preferredFoot,
      livePlayer.attributes,
      livePlayer.id,
      livePlayer.name,
      livePlayer.playStyle,
    ]
  );

  const loanSchedule = useMemo(
    () => (livePlayer.isLoan ? resolveLoanScheduleInfo(livePlayer, currentDate) : null),
    [livePlayer, currentDate]
  );

  const contractStatusLabel = livePlayer.isLoan && loanSchedule
    ? `Empréstimo até ${loanSchedule.endDateBR}`
    : livePlayer.isLoan
    ? `Empréstimo (${formatLoanDurationLabel(livePlayer.loanRoundsRemaining, livePlayer.loanDurationMonths)})`
    : livePlayer.retiringAtSeasonEnd
    ? 'Aposentadoria ao fim da temp.'
    : livePlayer.preContractClubId
    ? `Pré-contrato (${livePlayer.preContractClubName || 'outro clube'})`
    : livePlayer.contractYears <= 1
    ? `${seasonYear} (último ano)`
    : `${Number(seasonYear) + livePlayer.contractYears - 1} (${livePlayer.contractYears} anos)`;

  const statusText = isInjured
    ? `DM (${injuryDays}d)`
    : isSuspended
    ? `Suspenso (${activeSuspension ? COMPETITIONS_CATALOG[activeSuspension.competition]?.shortName || activeSuspension.competition : 'Jogo'})`
    : livePlayer.isStarter
    ? 'Titular'
    : livePlayer.isSubstitute
    ? 'Reserva'
    : isUserPlayer
    ? 'Disponível'
    : effectiveClub
    ? 'Ativo no elenco'
    : 'Livre no mercado';

  const clubAccent = effectiveClub?.colors.primary || userClub.colors.primary || '#d4f35c';
  const playerAttrs = useMemo(() => resolvePlayerAttributes(livePlayer), [livePlayer]);
  const playStyleMeta = useMemo(() => resolvePlayerPlayStyle(livePlayer), [livePlayer]);

  const fiveAttrs20: RadarDatum[] = useMemo(() => {
    const techniqueRaw = Math.round(
      playerAttrs.passing * 0.45 + playerAttrs.shooting * 0.35 + playerAttrs.setPieces * 0.2
    );
    return [
      { label: 'Técnica', value: toFmScale20(techniqueRaw) },
      { label: 'Passe', value: toFmScale20(playerAttrs.passing) },
      {
        label: livePlayer.position === 'GK' ? 'Jogo pés' : 'Finalização',
        value: toFmScale20(playerAttrs.shooting),
      },
      {
        label: livePlayer.position === 'GK' ? 'Reflexos' : 'Defesa',
        value: toFmScale20(playerAttrs.defending),
      },
      { label: 'Velocidade', value: toFmScale20(playerAttrs.pace) },
    ];
  }, [playerAttrs, livePlayer.position]);

  const awardsSummary = useMemo(() => {
    const ca = livePlayer.careerAwards;
    const pastInd = individualAwardsHistory.filter((a) => a.playerId === livePlayer.id);
    const pastBd = worldBallonDorHistory.filter((b) => b.winner.playerId === livePlayer.id);
    const pastBestXI = seasonBestXIHistory.filter((s) =>
      s.bestXI.some((slot) => slot.playerId === livePlayer.id)
    );

    const ballonDorCount = Math.max(ca?.ballonDorCount || 0, pastBd.length);
    const mvpCount = Math.max(
      ca?.mvpCount || 0,
      pastInd.filter((a) => a.category === 'BEST_PLAYER').length
    );
    const topScorerCount = Math.max(
      ca?.topScorerCount || 0,
      pastInd.filter((a) => a.category === 'TOP_SCORER').length
    );
    const topAssisterCount = ca?.topAssisterCount || 0;
    const bestXICount = Math.max(ca?.bestXICount || 0, pastBestXI.length);
    const motmCount = ca?.motmCount || 0;
    const pomCount = ca?.playerOfMonthCount || 0;
    const honorsList = ca?.honors || [];
    const totalHonorsCount =
      ballonDorCount +
      mvpCount +
      topScorerCount +
      topAssisterCount +
      bestXICount +
      (ca?.bestGkCount || 0) +
      (ca?.revelationCount || 0) +
      (ca?.goldenBoyCount || 0);

    return {
      ballonDorCount,
      mvpCount,
      topScorerCount,
      topAssisterCount,
      bestXICount,
      motmCount,
      pomCount,
      honorsList,
      totalHonorsCount,
    };
  }, [livePlayer.careerAwards, livePlayer.id, individualAwardsHistory, worldBallonDorHistory, seasonBestXIHistory]);

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/85 flex items-start justify-center p-2 sm:p-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl bg-[#121614] border border-white/[0.1] rounded-xl my-auto overflow-hidden flex flex-col max-h-[93dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Title Bar */}
        <div className="shrink-0 px-4 sm:px-5 py-2.5 bg-[#0e1210] border-b border-white/[0.07] flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300">
            Perfil do jogador
          </span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            title="Fechar ficha (Esc)"
            className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.08] text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {/* Hero Header Strip */}
          <div
            className="px-4 sm:px-6 py-4 sm:py-5 border-b border-white/[0.07]"
            style={{
              background: `radial-gradient(circle at 12% 35%, ${clubAccent}2c 0%, transparent 52%), #141916`,
            }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              {/* Left: Portrait + Name + Club */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative shrink-0">
                    <PlayerAvatar
                      player={livePlayer}
                      club={effectiveClub || undefined}
                      clubPrimaryColor={effectiveClub?.colors.primary}
                      clubTextColor={effectiveClub?.colors.text}
                      size="xl"
                      showNumberFallback={false}
                      disableInspection
                      className="ring-1 ring-white/15"
                    />
                    {livePlayer.squadNumber > 0 && (
                      <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded bg-[#0c0f0e] border border-white/15 font-mono text-[10px] font-black text-white tabular-nums">
                        #{livePlayer.squadNumber}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <span>{isUserPlayer ? 'Elenco profissional' : effectiveClub ? 'Atleta monitorado' : 'Livre no mercado'}</span>
                      {livePlayer.squadNumber > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-slate-300">Camisa {livePlayer.squadNumber}</span>
                        </>
                      )}
                      {isCalledUpToSelecao && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-300">Seleção</span>
                        </>
                      )}
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight truncate mt-0.5">
                      {livePlayer.name}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-300 mt-1">
                      <span className="font-mono font-bold text-[#d4f35c]">
                        {livePlayer.detailedRole}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{livePlayer.age} anos</span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <span>{natInfo.flag}</span>
                        <span>{natInfo.country}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Club badge block */}
                <div className="sm:pl-5 sm:border-l border-white/[0.08] flex items-center gap-2.5 shrink-0">
                  {effectiveClub ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (!isUserPlayer && onInspectClub) {
                          soundEngine.playClick();
                          onClose();
                          onInspectClub(effectiveClub.id);
                        }
                      }}
                      className={`inline-flex items-center gap-2.5 text-left ${
                        !isUserPlayer && onInspectClub
                          ? 'hover:opacity-85 cursor-pointer transition-opacity'
                          : 'cursor-default'
                      }`}
                    >
                      <ClubCrest club={effectiveClub} size="sm" rounded="md" />
                      <div>
                        <div className="text-sm font-bold text-white leading-tight">
                          {effectiveClub.name}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {livePlayer.isLoan ? 'Emprestado' : 'Vínculo ativo'}
                        </div>
                      </div>
                    </button>
                  ) : (
                    <div>
                      <div className="text-sm font-bold text-emerald-400">Sem clube</div>
                      <div className="text-[11px] text-slate-400">Agente livre</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Market Value + Wage + OVR/POT */}
              <div className="flex flex-wrap items-center gap-6 shrink-0 tabular-nums lg:pl-5 lg:border-l border-white/[0.08]">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Valor estimado
                  </div>
                  <div className="text-base font-black font-mono text-white mt-0.5">
                    {effectiveClub ? formatCurrency(livePlayer.marketValue) : 'R$ 0'}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {formatCurrency(livePlayer.wage)}/mês
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Overall
                    </div>
                    <div
                      className={`text-3xl font-black font-mono leading-none mt-0.5 ${
                        tacticalFit && tacticalFit.overallPenalty > 0
                          ? tacticalFit.isWrongPosition
                            ? 'text-rose-400'
                            : 'text-amber-300'
                          : 'text-white'
                      }`}
                    >
                      {tacticalFit ? tacticalFit.effectiveOverall : livePlayer.overall}
                    </div>
                    {tacticalFit && tacticalFit.overallPenalty > 0 && (
                      <div className="text-[9px] text-rose-400 font-bold">
                        Base {livePlayer.overall}
                      </div>
                    )}
                  </div>

                  <div className="text-center">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Potencial
                    </div>
                    <div className="text-3xl font-black font-mono leading-none text-[#d4f35c] mt-0.5">
                      {potential}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {tacticalFit && tacticalFit.isOutOfPosition && (
              <div
                className={`mt-3 px-3 py-2 rounded-lg border text-xs flex items-center gap-2 tabular-nums ${
                  tacticalFit.isWrongPosition
                    ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                    : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{tacticalFit.reasonText}</span>
              </div>
            )}
          </div>

          {/* KPI Intelligence Strip */}
          <div className="px-4 sm:px-6 py-3 bg-[#101412] border-b border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 tabular-nums">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                Desempenho
              </div>
              <div className="text-xs font-bold text-white mt-0.5">Temporada {seasonYear}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 font-semibold">Condição</div>
              <div className="text-sm font-mono font-black text-white mt-0.5">{livePlayer.condition}%</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 font-semibold">Moral</div>
              <div className="text-sm font-mono font-black text-white mt-0.5">{moralePct}%</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 font-semibold">Partidas</div>
              <div className="text-sm font-mono font-black text-white mt-0.5">{livePlayer.matches || 0}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 font-semibold">Minutos est.</div>
              <div className="text-sm font-mono font-black text-white mt-0.5">{estimatedMinutes}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 font-semibold">Gols</div>
              <div className="text-sm font-mono font-black text-[#d4f35c] mt-0.5">{livePlayer.goals || 0}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 font-semibold">Assistências</div>
              <div className="text-sm font-mono font-black text-sky-300 mt-0.5">{livePlayer.assists || 0}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 font-semibold">Nota média</div>
              <div className="text-sm font-mono font-black text-amber-300 mt-0.5">
                {livePlayer.matches > 0 && livePlayer.ratingAverage > 0
                  ? livePlayer.ratingAverage.toFixed(1)
                  : '—'}
              </div>
            </div>
          </div>

          {/* Características / Estilo de Jogo Strip */}
          <div className="px-4 sm:px-6 py-2.5 bg-[#121614] border-b border-white/[0.07] flex flex-col md:flex-row md:items-center gap-3 md:gap-6 text-xs">
            <div className="shrink-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Características
              </div>
              <div className="text-[11px] text-slate-500">Estilo de jogo</div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 min-w-0">
              <div className="flex items-start gap-2 min-w-0">
                <span className="w-1 h-8 rounded-full bg-[#d4f35c] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">{playStyleMeta.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {playStyleMeta.description}
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2 min-w-0">
                <span className="w-1 h-8 rounded-full bg-white/25 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="font-bold text-slate-100 truncate">
                    {livePlayer.specialSkill && livePlayer.specialSkill.toLowerCase() !== playStyleMeta.name.toLowerCase()
                      ? livePlayer.specialSkill
                      : 'Impacto em campo'}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {playStyleMeta.matchEffectSummary}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Underline Tabs */}
          <div className="bg-[#0e1210] border-b border-white/[0.07] px-4 sm:px-6 flex items-center gap-5 overflow-x-auto">
            {(
              [
                { id: 'visao' as const, label: 'Visão geral' },
                { id: 'perfil' as const, label: 'Perfil detalhado' },
                { id: 'performance' as const, label: 'Performance' },
                { id: 'contrato' as const, label: 'Carreira e contrato' },
                { id: 'fisico' as const, label: 'Condição física' },
              ] as const
            ).map((tab) => {
              const isActive = detailTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setDetailTab(tab.id);
                  }}
                  className={`py-2.5 text-xs whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#d4f35c] text-[#d4f35c] font-bold'
                      : 'border-transparent text-slate-400 hover:text-slate-200 font-semibold'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Body Content */}
          <div className="p-4 sm:p-5 space-y-4 text-xs">
            {/* TAB: VISÃO GERAL (4-column reference layout) */}
            {detailTab === 'visao' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* 1. Posição */}
                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 space-y-2.5 flex flex-col">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                      Posição
                    </h3>
                    <MiniPitchPosition
                      role={livePlayer.detailedRole}
                      pitchRoleCode={primarySpecificCode}
                      secondaryRoles={livePlayer.secondaryRoles}
                    />
                    <div className="space-y-1.5 pt-1 mt-auto">
                      <div className="text-[11px] text-slate-300">
                        <strong className="text-white font-mono">{primarySpecificCode}</strong> · {roleLabel}
                      </div>
                      <div className="text-[10px] text-emerald-300/90 truncate">
                        Área ({versatilityProfile.sectorName}): {versatilityProfile.allZeroPenaltyCodes.join(' · ')}
                      </div>
                      <StarRating rating={getStarCountFromOverall(livePlayer.overall)} />
                    </div>
                  </div>

                  {/* 2. Atributos (1–20) */}
                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 flex flex-col justify-between space-y-2.5">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                      Atributos
                    </h3>
                    <div className="space-y-2 tabular-nums">
                      {fiveAttrs20.map((attr) => {
                        const pct = Math.max(6, Math.min(100, (attr.value / 20) * 100));
                        const fillCls =
                          attr.value >= 16
                            ? 'bg-emerald-500/85'
                            : attr.value >= 12
                            ? 'bg-[#6b8e3d]'
                            : 'bg-slate-600/80';
                        return (
                          <div key={attr.label} className="space-y-0.5">
                            <div className="relative h-5 rounded bg-black/50 overflow-hidden flex items-center justify-between px-2">
                              <div
                                className={`absolute inset-y-0 left-0 rounded ${fillCls}`}
                                style={{ width: `${pct}%` }}
                              />
                              <span className="relative z-10 text-[11px] font-semibold text-white">
                                {attr.label}
                              </span>
                              <span className="relative z-10 text-[11px] font-mono font-black text-white">
                                {attr.value}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-[10px] text-slate-500 pt-1">
                      Avaliação técnica · 1 a 20
                    </div>
                  </div>

                  {/* 3. Informações profissionais */}
                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 space-y-2.5">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                      Informações profissionais
                    </h3>
                    <dl className="space-y-2 text-[11px] tabular-nums">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-400">Posição natural</dt>
                        <dd className="font-mono font-bold text-white">{primarySpecificCode}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-400">Nacionalidade</dt>
                        <dd className="font-semibold text-white truncate">
                          {natInfo.flag} {natInfo.country}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-400">Pé preferido</dt>
                        <dd className="font-semibold text-white">{livePlayer.preferredFoot}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-400">Valor de mercado</dt>
                        <dd className="font-mono font-bold text-white">
                          {effectiveClub ? formatCurrency(livePlayer.marketValue) : 'Livre'}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-400">Salário mensal</dt>
                        <dd className="font-mono font-bold text-white">
                          {formatCurrency(livePlayer.wage)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-400">Contrato</dt>
                        <dd className="font-mono font-semibold text-slate-200 truncate text-right">
                          {contractStatusLabel}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-400">Status</dt>
                        <dd
                          className={`font-bold ${
                            isInjured || isSuspended
                              ? 'text-rose-400'
                              : livePlayer.isStarter
                              ? 'text-[#d4f35c]'
                              : 'text-slate-200'
                          }`}
                        >
                          {statusText}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* 4. Radar de atributos */}
                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 flex flex-col justify-between">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                      Radar de atributos
                    </h3>
                    <div className="my-auto py-1">
                      <AttributePentagonRadar data={fiveAttrs20} />
                    </div>
                  </div>
                </div>

                {/* Bottom 3-Column Strip matching reference */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 tabular-nums">
                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 space-y-2.5">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                      Condição e moral
                    </h4>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Condição</span>
                        <strong className="font-mono text-white">{livePlayer.condition}%</strong>
                      </div>
                      <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            livePlayer.condition >= 80
                              ? 'bg-[#d4f35c]'
                              : livePlayer.condition >= 60
                              ? 'bg-amber-400'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${Math.max(0, Math.min(100, livePlayer.condition))}%` }}
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">Moral ({livePlayer.morale})</span>
                        <strong className="font-mono text-white">{moralePct}%</strong>
                      </div>
                      <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#d4f35c]/80"
                          style={{ width: `${moralePct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 space-y-2">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                      Estatísticas da temporada
                    </h4>
                    <div className="grid grid-cols-5 text-[10px] font-bold uppercase text-slate-500 border-b border-white/[0.06] pb-1">
                      <span>Temp.</span>
                      <span className="text-center">J</span>
                      <span className="text-center">G</span>
                      <span className="text-center">A</span>
                      <span className="text-right">Nota</span>
                    </div>
                    <div className="grid grid-cols-5 text-xs font-mono text-white pt-0.5">
                      <span className="text-slate-300">{seasonYear}</span>
                      <span className="text-center">{livePlayer.matches || 0}</span>
                      <span className="text-center text-[#d4f35c] font-bold">{livePlayer.goals || 0}</span>
                      <span className="text-center text-sky-300 font-bold">{livePlayer.assists || 0}</span>
                      <span className="text-right text-amber-300 font-bold">
                        {livePlayer.matches > 0 && livePlayer.ratingAverage > 0
                          ? livePlayer.ratingAverage.toFixed(1)
                          : '—'}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 space-y-2">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                      Histórico recente
                    </h4>
                    {awardsSummary.honorsList.length > 0 ? (
                      <div className="space-y-1.5">
                        {awardsSummary.honorsList.slice(0, 2).map((h) => (
                          <div key={h.id} className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="text-slate-200 truncate">{h.title}</span>
                            <span className="font-mono text-amber-300 shrink-0">{h.year}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 pt-1">
                        {awardsSummary.totalHonorsCount > 0
                          ? `${awardsSummary.totalHonorsCount} conquista(s) individual(is) registrada(s).`
                          : 'Sem conquistas individuais arquivadas ainda.'}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-[11px] pt-1 border-t border-white/[0.06]">
                      <span className="text-slate-400">Evolução na temp.</span>
                      <span
                        className={`font-mono font-bold ${
                          overallEvolution > 0
                            ? 'text-[#d4f35c]'
                            : overallEvolution < 0
                            ? 'text-rose-400'
                            : 'text-slate-300'
                        }`}
                      >
                        {overallEvolution > 0
                          ? `+${overallEvolution} OVR`
                          : overallEvolution < 0
                          ? `${overallEvolution} OVR`
                          : '0'}
                      </span>
                    </div>
                  </div>
                </div>

                {isInjured && livePlayer.injuryDetails && (
                  <div className="bg-rose-950/35 border border-rose-500/35 rounded-xl p-3 text-rose-200 flex items-start gap-2">
                    <HeartPulse className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">
                        {livePlayer.injuryDetails.injuryType} · {livePlayer.injuryDetails.stage} ({injuryDays} dias restantes)
                      </div>
                      <div className="text-[11px] text-rose-300/80 mt-0.5">
                        {livePlayer.injuryDetails.treatmentPlan}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: PERFIL DETALHADO (Atributos 35-99 + Versatilidade por função) */}
            {detailTab === 'perfil' && (
              <div className="space-y-4">
                <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#d4f35c]" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                        Atributos completos (escala 35–99) · {playStyleMeta.name}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">{playStyleMeta.matchEffectSummary}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3 tabular-nums">
                    {(
                      [
                        { label: 'Velocidade', value: playerAttrs.pace },
                        {
                          label: livePlayer.position === 'GK' ? 'Jogo c/ Pés' : 'Finalização',
                          value: playerAttrs.shooting,
                        },
                        { label: 'Passe & Visão', value: playerAttrs.passing },
                        {
                          label: livePlayer.position === 'GK' ? 'Reflexos / Defesa' : 'Marcação / Defesa',
                          value: playerAttrs.defending,
                        },
                        { label: 'Físico & Fôlego', value: playerAttrs.physical },
                        { label: 'Bola Parada', value: playerAttrs.setPieces },
                      ] as const
                    ).map((attr) => {
                      const barTone =
                        attr.value >= 84
                          ? 'bg-[#d4f35c]'
                          : attr.value >= 75
                          ? 'bg-emerald-400'
                          : attr.value >= 65
                          ? 'bg-amber-400'
                          : 'bg-slate-500';
                      return (
                        <div key={attr.label} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-400 font-medium">{attr.label}</span>
                            <strong className="font-mono font-black text-white">{attr.value}</strong>
                          </div>
                          <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barTone}`}
                              style={{ width: `${Math.max(8, Math.min(100, attr.value))}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-[#d4f35c]" />
                      <span>Posições no setor e rendimento por função</span>
                    </h3>
                    <span className="text-[10px] font-mono text-[#d4f35c] font-bold">
                      Sem perda: {versatilityProfile.allZeroPenaltyCodes.join(' · ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 tabular-nums">
                    {versatilityProfile.sectorFitPreviews.map((item) => {
                      const isZero = item.penalty === 0;
                      const isWrong =
                        item.status === 'WRONG_POSITION' || item.status === 'CRITICAL_MISMATCH';
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 ${
                            isZero
                              ? 'bg-emerald-950/35 border-emerald-500/35'
                              : isWrong
                              ? 'bg-rose-950/30 border-rose-500/30'
                              : 'bg-amber-950/30 border-amber-500/30'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-slate-100 text-[11px] truncate">
                              {item.label}
                            </div>
                            <div className="text-[10px] font-mono text-slate-400 truncate">
                              {item.codes}
                            </div>
                          </div>
                          <div className="text-right font-mono shrink-0">
                            <div
                              className={`text-sm font-black leading-none ${
                                isZero
                                  ? 'text-emerald-300'
                                  : isWrong
                                  ? 'text-rose-300'
                                  : 'text-amber-300'
                              }`}
                            >
                              {item.effectiveOverall}
                            </div>
                            <div
                              className={`text-[9px] font-bold mt-0.5 ${
                                isZero
                                  ? 'text-emerald-400/90'
                                  : isWrong
                                  ? 'text-rose-400'
                                  : 'text-amber-400'
                              }`}
                            >
                              {isZero ? '0 perda' : `-${item.penalty} OVR`}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PERFORMANCE */}
            {detailTab === 'performance' && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2.5 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span>Estatísticas da temporada e seleção</span>
                  </h3>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 text-center tabular-nums">
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2.5">
                      <span className="text-[10px] text-slate-400 block">Jogos</span>
                      <strong className="text-base font-mono font-black text-white">
                        {livePlayer.matches || 0}
                      </strong>
                    </div>
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2.5">
                      <span className="text-[10px] text-slate-400 block">Gols</span>
                      <strong className="text-base font-mono font-black text-[#d4f35c]">
                        {livePlayer.goals || 0}
                      </strong>
                    </div>
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2.5">
                      <span className="text-[10px] text-slate-400 block">Assist.</span>
                      <strong className="text-base font-mono font-black text-sky-300">
                        {livePlayer.assists || 0}
                      </strong>
                    </div>
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2.5">
                      <span className="text-[10px] text-slate-400 block">Nota</span>
                      <strong className="text-base font-mono font-black text-amber-300">
                        {livePlayer.matches > 0 && livePlayer.ratingAverage > 0
                          ? livePlayer.ratingAverage.toFixed(1)
                          : '—'}
                      </strong>
                    </div>
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2.5">
                      <span className="text-[10px] text-slate-400 block">Amarelos</span>
                      <strong className="text-base font-mono font-black text-amber-400">
                        {livePlayer.yellowCards || 0}
                      </strong>
                    </div>
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2.5">
                      <span className="text-[10px] text-slate-400 block">Seleção</span>
                      <strong className="text-base font-mono font-black text-slate-200">
                        {livePlayer.internationalCaps || 0}J/{livePlayer.internationalGoals || 0}G
                      </strong>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-2.5 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-amber-400" />
                      <span>Currículo de prêmios individuais</span>
                    </span>
                    {awardsSummary.totalHonorsCount > 0 && (
                      <span className="font-mono text-amber-300 tabular-nums">
                        {awardsSummary.totalHonorsCount} {awardsSummary.totalHonorsCount === 1 ? 'conquista' : 'conquistas'}
                      </span>
                    )}
                  </h3>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center tabular-nums">
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2">
                      <span className="text-[10px] text-slate-400 block">Bola de Ouro</span>
                      <strong className={`text-sm font-mono font-black ${awardsSummary.ballonDorCount > 0 ? 'text-amber-300' : 'text-slate-500'}`}>
                        {awardsSummary.ballonDorCount}
                      </strong>
                    </div>
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2">
                      <span className="text-[10px] text-slate-400 block">Craque temp.</span>
                      <strong className={`text-sm font-mono font-black ${awardsSummary.mvpCount > 0 ? 'text-amber-300' : 'text-slate-500'}`}>
                        {awardsSummary.mvpCount}
                      </strong>
                    </div>
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2">
                      <span className="text-[10px] text-slate-400 block">Melhor 11</span>
                      <strong className={`text-sm font-mono font-black ${awardsSummary.bestXICount > 0 ? 'text-emerald-300' : 'text-slate-500'}`}>
                        {awardsSummary.bestXICount}
                      </strong>
                    </div>
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2">
                      <span className="text-[10px] text-slate-400 block">Artilheiro</span>
                      <strong className={`text-sm font-mono font-black ${awardsSummary.topScorerCount > 0 ? 'text-[#d4f35c]' : 'text-slate-500'}`}>
                        {awardsSummary.topScorerCount}
                      </strong>
                    </div>
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2">
                      <span className="text-[10px] text-slate-400 block">Garçom</span>
                      <strong className={`text-sm font-mono font-black ${awardsSummary.topAssisterCount > 0 ? 'text-sky-300' : 'text-slate-500'}`}>
                        {awardsSummary.topAssisterCount}
                      </strong>
                    </div>
                    <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-2">
                      <span className="text-[10px] text-slate-400 block">MOTM / Mês</span>
                      <strong className={`text-sm font-mono font-black ${awardsSummary.motmCount + awardsSummary.pomCount > 0 ? 'text-amber-300' : 'text-slate-500'}`}>
                        {awardsSummary.motmCount}/{awardsSummary.pomCount}
                      </strong>
                    </div>
                  </div>

                  {awardsSummary.honorsList.length > 0 ? (
                    <div className="mt-2.5 space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {awardsSummary.honorsList.slice(0, 8).map((h) => (
                        <div
                          key={h.id}
                          className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#151a17] border border-white/[0.07] text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span className="font-bold text-white truncate">{h.title}</span>
                            <span className="text-slate-400 truncate text-[11px]">
                              · {h.competitionName} ({h.clubName})
                            </span>
                          </div>
                          <span className="font-mono font-bold text-amber-300 tabular-nums shrink-0 text-[11px]">
                            {h.year}
                            {h.statSummary ? ` · ${h.statSummary}` : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-[11px] text-slate-500">
                      Prêmios individuais conquistados ficam registrados aqui e valorizam o passe do atleta.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* TAB: CARREIRA E CONTRATO */}
            {detailTab === 'contrato' && (
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <FileSignature className="w-3.5 h-3.5 text-[#d4f35c]" />
                  <span>Contrato e valores</span>
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3">
                    <span className="text-[11px] text-slate-400 block">Valor de mercado</span>
                    <strong className="text-sm font-mono font-black text-[#d4f35c] block mt-0.5">
                      {effectiveClub ? formatCurrency(livePlayer.marketValue) : 'Livre (R$ 0)'}
                    </strong>
                  </div>

                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3">
                    <span className="text-[11px] text-slate-400 block">Salário mensal</span>
                    <strong className="text-sm font-mono font-black text-white block mt-0.5">
                      {formatCurrency(livePlayer.wage)}
                    </strong>
                    {livePlayer.isLoan && (
                      <span className="text-[10px] text-amber-300 block mt-0.5">
                        {livePlayer.loanWageContributionPct || 100}% de {formatCurrency(fullWage)}
                      </span>
                    )}
                  </div>

                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3">
                    <span className="text-[11px] text-slate-400 block">
                      {livePlayer.isLoan ? 'Fim do empréstimo' : 'Tempo de contrato'}
                    </span>
                    <strong
                      className={`text-sm font-mono font-black block mt-0.5 ${
                        livePlayer.isLoan
                          ? loanSchedule?.isCritical
                            ? 'text-rose-400'
                            : 'text-amber-300'
                          : livePlayer.contractYears <= 1
                          ? 'text-amber-300'
                          : 'text-sky-300'
                      }`}
                    >
                      {livePlayer.isLoan && loanSchedule
                        ? loanSchedule.daysLabel
                        : `${livePlayer.contractYears} ${livePlayer.contractYears === 1 ? 'ano' : 'anos'}`}
                    </strong>
                    {livePlayer.isLoan && loanSchedule && (
                      <span className="text-[10px] text-slate-300 font-mono block mt-0.5">
                        Até {loanSchedule.endDateBR} ({loanSchedule.roundsRemaining}r)
                      </span>
                    )}
                  </div>

                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3">
                    <span className="text-[11px] text-slate-400 block">Multa rescisória</span>
                    <strong className="text-sm font-mono font-black text-slate-200 block mt-0.5">
                      {effectiveClub ? formatCurrency(releaseClause) : 'Sem multa'}
                    </strong>
                  </div>
                </div>

                <div className="bg-[#151a17] border border-white/[0.08] rounded-xl px-3.5 py-3 space-y-2 text-[11px] text-slate-300">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#d4f35c] shrink-0" />
                      <span>
                        <strong className="text-white">Vínculo:</strong> {contractStatusLabel}
                      </span>
                    </div>
                    {livePlayer.isLoan && (
                      <span className="text-amber-300 font-semibold tabular-nums">
                        Origem: {parentLoanClub?.name || 'Clube cedente'}
                        {livePlayer.loanBuyOptionFee
                          ? ` · ${livePlayer.loanBuyObligation ? 'Obrigação' : 'Opção'}: ${formatCurrency(livePlayer.loanBuyOptionFee)}`
                          : ''}
                      </span>
                    )}
                  </div>
                  {livePlayer.isLoan && loanSchedule && (
                    <div className="pt-2 border-t border-white/[0.06] space-y-1 tabular-nums">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>Início: <strong className="text-slate-200">{loanSchedule.startDateBR}</strong></span>
                        <span className={loanSchedule.isEndingSoon ? 'text-amber-300 font-bold' : 'text-slate-400'}>
                          {loanSchedule.daysLabel} · {loanSchedule.elapsedPct}% cumprido
                        </span>
                        <span>Término: <strong className="text-amber-300">{loanSchedule.endDateBR}</strong></span>
                      </div>
                      <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            loanSchedule.isCritical
                              ? 'bg-rose-500'
                              : loanSchedule.isEndingSoon
                              ? 'bg-amber-400'
                              : 'bg-[#d4f35c]'
                          }`}
                          style={{ width: `${Math.max(4, loanSchedule.elapsedPct)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: CONDIÇÃO FÍSICA */}
            {detailTab === 'fisico' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Condição física</span>
                      <strong className="font-mono text-white text-sm">{livePlayer.condition}%</strong>
                    </div>
                    <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          livePlayer.condition >= 80
                            ? 'bg-[#d4f35c]'
                            : livePlayer.condition >= 60
                            ? 'bg-amber-400'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.max(0, Math.min(100, livePlayer.condition))}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Moral ({livePlayer.morale})</span>
                      <strong className="font-mono text-white text-sm">{moralePct}%</strong>
                    </div>
                    <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#d4f35c]/85"
                        style={{ width: `${moralePct}%` }}
                      />
                    </div>
                  </div>

                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 space-y-1.5">
                    <div className="text-xs text-slate-400 flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-[#d4f35c]" />
                      <span>Evolução na temporada</span>
                    </div>
                    <strong
                      className={`text-base font-mono font-black block ${
                        overallEvolution > 0
                          ? 'text-[#d4f35c]'
                          : overallEvolution < 0
                          ? 'text-rose-400'
                          : 'text-slate-200'
                      }`}
                    >
                      {overallEvolution > 0
                        ? `+${overallEvolution} OVR`
                        : overallEvolution < 0
                        ? `${overallEvolution} OVR`
                        : 'Estável (0)'}
                    </strong>
                    {livePlayer.retrainingTargetRole && (
                      <div className="text-[11px] text-sky-300">
                        Adaptação {livePlayer.retrainingTargetRole} ({livePlayer.retrainingProgress || 0}%)
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 flex items-center gap-3">
                    <Footprints className="w-4 h-4 text-[#d4f35c] shrink-0" />
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                        Pé preferido
                      </div>
                      <div className="text-sm font-bold text-white">{livePlayer.preferredFoot}</div>
                    </div>
                  </div>

                  <div className="bg-[#151a17] border border-white/[0.08] rounded-xl p-3.5 flex items-center gap-3">
                    <Users className="w-4 h-4 text-sky-300 shrink-0" />
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                        Situação médica / disciplinar
                      </div>
                      <div className={`text-sm font-bold ${isInjured || isSuspended ? 'text-rose-400' : 'text-emerald-300'}`}>
                        {isInjured
                          ? `No DM (${injuryDays}d restantes)`
                          : isSuspended
                          ? statusText
                          : 'Apto para jogos'}
                      </div>
                    </div>
                  </div>
                </div>

                {isInjured && livePlayer.injuryDetails && (
                  <div className="bg-rose-950/35 border border-rose-500/35 rounded-xl p-3.5 text-rose-200 flex items-start gap-2.5">
                    <HeartPulse className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">
                        {livePlayer.injuryDetails.injuryType} · {livePlayer.injuryDetails.stage} ({injuryDays} dias restantes)
                      </div>
                      <div className="text-[11px] text-rose-300/85 mt-1">
                        {livePlayer.injuryDetails.treatmentPlan}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Action Footer */}
        <div className="shrink-0 px-4 sm:px-5 py-3 border-t border-white/[0.07] bg-[#0e1210] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {onComparePlayer && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                  onComparePlayer(livePlayer, effectiveClub);
                }}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Scale className="w-3.5 h-3.5 text-[#d4f35c]" />
                <span>Comparar</span>
              </button>
            )}

            {(!isUserPlayer || isWatchlisted) && onToggleWatchlist && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onToggleWatchlist(livePlayer.id);
                }}
                className={`px-3 py-1.5 rounded-lg border font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  isWatchlisted
                    ? 'bg-amber-400/15 border-amber-400/40 text-amber-300 hover:bg-rose-950/60 hover:border-rose-500/40 hover:text-rose-200'
                    : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.08] text-slate-200'
                }`}
              >
                {isWatchlisted ? (
                  <BookmarkCheck className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5" />
                )}
                <span>{isWatchlisted ? 'Na observação' : 'Observar'}</span>
              </button>
            )}

            {isUserPlayer && canToggleBench && onToggleBench && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onToggleBench(livePlayer);
                }}
                className={`px-3 py-1.5 rounded-lg border font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  livePlayer.isSubstitute
                    ? 'bg-amber-500/15 hover:bg-rose-500/20 border-amber-500/40 text-amber-300 hover:text-rose-200'
                    : 'bg-[#d4f35c]/12 hover:bg-[#d4f35c]/22 border-[#d4f35c]/35 text-[#d4f35c]'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{livePlayer.isSubstitute ? 'Retirar do banco' : 'Colocar no banco'}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isUserPlayer && onNavigateUserArea && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                    onNavigateUserArea('pitch');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Shield className="w-3.5 h-3.5 text-[#d4f35c]" />
                  <span>Escalar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                    onNavigateUserArea('contracts');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-amber-300 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileSignature className="w-3.5 h-3.5" />
                  <span>Renovar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                    onNavigateUserArea('training');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Dumbbell className="w-3.5 h-3.5 text-sky-300" />
                  <span>Treinar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onClose();
                    onNavigateUserArea('management');
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#d4f35c] hover:bg-[#e1fb79] text-[#10140d] font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Vender / Emprestar</span>
                </button>
              </>
            )}

            {!isUserPlayer && onOpenMarketForPlayer && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                  onOpenMarketForPlayer(livePlayer);
                }}
                className="px-4 py-1.5 rounded-lg bg-[#d4f35c] hover:bg-[#e1fb79] text-[#10140d] font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Negociar no mercado</span>
              </button>
            )}

            {!isUserPlayer && effectiveClub && onInspectClub && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onClose();
                  onInspectClub(effectiveClub.id);
                }}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Briefcase className="w-3.5 h-3.5 text-[#d4f35c]" />
                <span>Ver clube</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
