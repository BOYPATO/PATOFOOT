import React, { useMemo, useState } from 'react';
import {
  Club,
  GameSave,
  IndividualAwardRecord,
  ManagerAwardBallotEntry,
  ManagerSeasonAwardVote,
  Player,
  SeasonBestXIArchiveEntry,
  WorldBallonDorAward,
} from '../types/game';
import { ClubCrest } from './ClubCrest';
import { ScrollableTabStrip } from './ScrollableTabStrip';
import {
  buildSeasonAwardsAndBestXI,
  CompetitionPlayerStatEntry,
  computeCompetitionPlayerStats,
} from '../utils/statsCentralEngine';
import {
  BestXIFormationId,
  buildBestXIForFormation,
  computeBestManagerAwards,
  computeIndividualAwardFinancialBonuses,
  computePlayerOfTheMonthAwards,
  computeSeasonRecords,
  getUserPrimaryCompetitionPayload,
} from '../utils/awardsMasterEngine';
import {
  AwardFinancialBonusesCard,
  ManagersMonthlyAndRecordsPanel,
  WorldBallonDorPanel,
} from './SeasonAwardsExtendedPanels';
import {
  AwardsGalaCeremonyModal,
  GalaCeremonyPayload,
} from './AwardsGalaCeremonyModal';
import { StatsHeadToHeadModal } from './StatsHeadToHeadModal';
import { soundEngine } from '../services/soundEngine';
import {
  ArrowLeftRight,
  Award,
  Briefcase,
  Calendar,
  Check,
  ChevronRight,
  Crown,
  Eye,
  Flame,
  Globe,
  History,
  Medal,
  Play,
  Scale,
  Shield,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
  Vote,
  Wallet,
} from 'lucide-react';

interface ClubAwardsHubViewProps {
  gameState: GameSave;
  userClub: Club;
  clubs: Club[];
  liveWorldBallonDor: WorldBallonDorAward | null;
  onCastManagerAwardVote?: (vote: ManagerSeasonAwardVote) => void;
  onInspectPlayer?: (player: Player, club?: Club | null) => void;
  onInspectClub?: (clubId: string) => void;
  onOpenStandingsAwards?: () => void;
}

type LiveSubView = 'overview' | 'vote' | 'ballon_dor' | 'managers_records';

interface PitchSlotDisplay {
  slotLabel: string;
  line?: 'gk' | 'def' | 'mid' | 'fwd';
  playerId: string;
  playerName: string;
  clubId: string;
  clubShortName: string;
  avgRating: number;
  goals: number;
  assists: number;
  motmCount: number;
  isPlayerOfTheSeason: boolean;
}

const formatBRL = (val: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(val);

function getShortDisplayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length <= 1) return fullName;
  if (fullName.length <= 14) return fullName;
  return `${parts[0][0]}. ${parts[parts.length - 1]}`;
}

function mapSlotLabelToPosition(slotLabel: string): Player['position'] {
  const lbl = slotLabel.toUpperCase();
  if (lbl === 'GOL' || lbl === 'GK') return 'GK';
  if (['LE', 'LD', 'ZAG', 'ZAG 1', 'ZAG 2', 'DEF', 'LAT'].includes(lbl)) return 'DF';
  if (
    ['VOL', 'MC', 'MEI', 'MEI 1', 'MEI 2', 'MEI 3', 'ME', 'MD', 'ALE', 'ALD'].includes(lbl)
  ) {
    return 'MF';
  }
  return 'FW';
}

function buildFallbackStatEntry(player: Player, club: Club): CompetitionPlayerStatEntry {
  return {
    player,
    club,
    matchesPlayed: player.matches || 0,
    goals: player.goals || 0,
    assists: player.assists || 0,
    goalContributions: (player.goals || 0) + (player.assists || 0),
    goalsPerMatch:
      (player.matches || 0) > 0
        ? Number(((player.goals || 0) / (player.matches || 1)).toFixed(2))
        : 0,
    yellowCards: player.yellowCards || 0,
    redCards: player.redCards || 0,
    disciplinePoints: (player.yellowCards || 0) + (player.redCards || 0) * 3,
    avgRating: 6.5,
    motmCount: player.careerAwards?.motmCount || 0,
    cleanSheets: 0,
    saves: 0,
  };
}

/**
 * Interactive tactical pitch with formation switcher (live), club spotlight filter,
 * selected-player action strip ("Ver Ficha" / "Comparar com Meu Titular"),
 * and direct head-to-head mode.
 */
const BestXITacticalPitch: React.FC<{
  slots: PitchSlotDisplay[];
  clubsByIdMap: Map<string, Club>;
  userClub: Club;
  seasonLabel: string;
  competitionName: string;
  formation?: BestXIFormationId;
  onChangeFormation?: (f: BestXIFormationId) => void;
  canCompareLive?: boolean;
  onSelectPlayerId: (clubId: string, playerId: string) => void;
  onCompareAgainstUserStarter?: (slot: PitchSlotDisplay) => void;
  onCompareTwoSlots?: (left: PitchSlotDisplay, right: PitchSlotDisplay) => void;
}> = ({
  slots,
  clubsByIdMap,
  userClub,
  seasonLabel,
  competitionName,
  formation = '4-3-3',
  onChangeFormation,
  canCompareLive = false,
  onSelectPlayerId,
  onCompareAgainstUserStarter,
  onCompareTwoSlots,
}) => {
  const [highlightMyClub, setHighlightMyClub] = useState(false);
  const [selectedSlotKey, setSelectedSlotKey] = useState<string | null>(null);
  const [compareAnchor, setCompareAnchor] = useState<PitchSlotDisplay | null>(null);

  if (slots.length === 0) {
    return (
      <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-8 text-center">
        <Users className="w-9 h-9 text-slate-500 mx-auto mb-2.5" />
        <h4 className="text-sm font-bold text-white">
          Melhor 11 da Temporada {seasonLabel}
        </h4>
        <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
          Dispute as primeiras rodadas de {competitionName} para formar a seleção dos 11 melhores jogadores da temporada.
        </p>
      </div>
    );
  }

  // Group slots into tactical lines (Forward -> Midfield -> Defense -> GK)
  const gkSlots: PitchSlotDisplay[] = [];
  const defSlots: PitchSlotDisplay[] = [];
  const midSlots: PitchSlotDisplay[] = [];
  const fwdSlots: PitchSlotDisplay[] = [];

  slots.forEach((slot) => {
    if (slot.line) {
      if (slot.line === 'gk') gkSlots.push(slot);
      else if (slot.line === 'def') defSlots.push(slot);
      else if (slot.line === 'mid') midSlots.push(slot);
      else fwdSlots.push(slot);
      return;
    }
    const pos = mapSlotLabelToPosition(slot.slotLabel);
    if (pos === 'GK') gkSlots.push(slot);
    else if (pos === 'DF') defSlots.push(slot);
    else if (pos === 'MF') midSlots.push(slot);
    else fwdSlots.push(slot);
  });

  const lines =
    gkSlots.length >= 1 && defSlots.length >= 2 && midSlots.length >= 2 && fwdSlots.length >= 1
      ? [
          { key: 'fwd', label: 'Ataque', items: fwdSlots },
          { key: 'mid', label: 'Meio-Campo', items: midSlots },
          { key: 'def', label: 'Defesa', items: defSlots },
          { key: 'gk', label: 'Goleiro', items: gkSlots },
        ]
      : [
          { key: 'fwd', label: 'Ataque', items: slots.slice(8, 11) },
          { key: 'mid', label: 'Meio-Campo', items: slots.slice(5, 8) },
          { key: 'def', label: 'Defesa', items: slots.slice(1, 5) },
          { key: 'gk', label: 'Goleiro', items: slots.slice(0, 1) },
        ];

  const userCount = slots.filter((s) => s.clubId === userClub.id).length;
  const activeSlot =
    slots.find((s, idx) => `${s.playerId}_${idx}` === selectedSlotKey) || null;

  const handleNodeClick = (slot: PitchSlotDisplay, key: string) => {
    soundEngine.playClick();
    if (compareAnchor && onCompareTwoSlots) {
      if (compareAnchor.playerId === slot.playerId) {
        setCompareAnchor(null);
        return;
      }
      onCompareTwoSlots(compareAnchor, slot);
      setCompareAnchor(null);
      return;
    }
    if (selectedSlotKey === key) {
      onSelectPlayerId(slot.clubId, slot.playerId);
    } else {
      setSelectedSlotKey(key);
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Header + Interactive Pitch Controls */}
      <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-white">
            Seleção da Temporada (Melhor 11) · {seasonLabel}
          </h3>
          <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
            <span>{competitionName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">Formação {formation}</span>
            {userCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400 font-semibold font-mono tabular-nums">
                  {userCount}/11 do {userClub.shortName}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Interactive Formation Switcher (Live Season) */}
          {onChangeFormation && (
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-950/90 border border-slate-800">
              {(['4-3-3', '4-4-2', '3-5-2'] as BestXIFormationId[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedSlotKey(null);
                    setCompareAnchor(null);
                    onChangeFormation(f);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    formation === f
                      ? 'bg-sky-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          {/* Highlight User Club Toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setHighlightMyClub((prev) => !prev);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 border ${
              highlightMyClub
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
            }`}
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>Destacar {userClub.shortName}</span>
          </button>
        </div>
      </div>

      {/* Compare Anchor Banner */}
      {compareAnchor && (
        <div className="px-5 py-2.5 bg-sky-950/50 border-b border-sky-500/35 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-sky-200">
            Modo Comparação: clique em outro atleta do campo para comparar cara a cara com{' '}
            <strong className="text-white">{compareAnchor.playerName}</strong>.
          </span>
          <button
            type="button"
            onClick={() => setCompareAnchor(null)}
            className="text-sky-300 hover:text-white font-semibold cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Tactical Pitch */}
      <div className="p-4 sm:p-6 bg-gradient-to-b from-emerald-950/75 via-emerald-950/55 to-slate-950/90 relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-6 rounded-xl border border-emerald-500/20"
        >
          <div className="absolute top-1/2 inset-x-0 h-px bg-emerald-500/20" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-emerald-500/20" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-14 border-b border-x border-emerald-500/20" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-40 h-14 border-t border-x border-emerald-500/20" />
        </div>

        <div className="relative z-10 flex flex-col gap-5 sm:gap-6 py-2">
          {lines.map((line) => (
            <div
              key={line.key}
              className="flex flex-wrap items-start justify-center gap-2.5 sm:gap-5"
            >
              {line.items.map((slot, idx) => {
                const slotGlobalIdx = slots.indexOf(slot);
                const key = `${slot.playerId}_${slotGlobalIdx >= 0 ? slotGlobalIdx : idx}`;
                const club = clubsByIdMap.get(slot.clubId);
                const isMine = slot.clubId === userClub.id;
                const isSelected = selectedSlotKey === key;
                const isCompareAnchor = compareAnchor?.playerId === slot.playerId;
                const dimmed = highlightMyClub && !isMine;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleNodeClick(slot, key)}
                    title={`${slot.playerName} (${slot.clubShortName}) · Nota ${slot.avgRating.toFixed(2)} · ${slot.goals}G ${slot.assists}A`}
                    className={`w-[110px] sm:w-[138px] rounded-xl px-2.5 py-2 text-center border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      dimmed ? 'opacity-35 scale-95' : 'opacity-100'
                    } ${
                      isCompareAnchor
                        ? 'bg-sky-950/95 border-sky-400 ring-2 ring-sky-400/40'
                        : isSelected
                        ? 'bg-slate-900 border-sky-400 ring-2 ring-sky-400/35'
                        : slot.isPlayerOfTheSeason
                        ? 'bg-amber-950/85 border-amber-400/70 hover:border-amber-300'
                        : isMine
                        ? 'bg-emerald-950/85 border-emerald-400/65 hover:border-emerald-300'
                        : 'bg-[#0b1322]/90 border-slate-700/80 hover:border-sky-400/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-mono tabular-nums mb-1">
                      <span
                        className={`font-bold ${
                          slot.isPlayerOfTheSeason
                            ? 'text-amber-300'
                            : isMine
                            ? 'text-emerald-300'
                            : 'text-slate-400'
                        }`}
                      >
                        {slot.slotLabel}
                      </span>
                      <span className="font-bold text-amber-300">
                        {slot.avgRating.toFixed(1)}
                      </span>
                    </div>

                    <div className="flex items-center justify-center gap-1.5 my-1">
                      {club ? (
                        <ClubCrest club={club} size="xs" />
                      ) : (
                        <Shield className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span className="text-xs font-bold text-white truncate">
                        {getShortDisplayName(slot.playerName)}
                      </span>
                    </div>

                    <div className="text-[10px] text-slate-400 truncate font-mono tabular-nums">
                      {slot.clubShortName}
                      {slot.goals > 0 || slot.assists > 0
                        ? ` · ${slot.goals}G ${slot.assists}A`
                        : slot.isPlayerOfTheSeason
                        ? ' · Craque'
                        : ''}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Selected Player Interactive Action Strip */}
      {activeSlot && (
        <div className="px-5 py-3.5 bg-[#0a1222] border-t border-sky-500/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {clubsByIdMap.get(activeSlot.clubId) && (
              <ClubCrest club={clubsByIdMap.get(activeSlot.clubId)!} size="sm" />
            )}
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate">
                {activeSlot.playerName}
                <span className="ml-2 text-xs font-mono text-amber-300">
                  {activeSlot.slotLabel} · Nota {activeSlot.avgRating.toFixed(2)}
                </span>
              </div>
              <div className="text-xs text-slate-400 font-mono tabular-nums">
                {activeSlot.clubShortName} · {activeSlot.goals} gols · {activeSlot.assists}{' '}
                assistências · {activeSlot.motmCount} MOTM
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectPlayerId(activeSlot.clubId, activeSlot.playerId);
              }}
              className="px-3 py-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-xs whitespace-nowrap cursor-pointer transition-colors"
            >
              Abrir Ficha Completa
            </button>

            {canCompareLive &&
              onCompareAgainstUserStarter &&
              activeSlot.clubId !== userClub.id && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onCompareAgainstUserStarter(activeSlot);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-200 font-semibold text-xs whitespace-nowrap cursor-pointer transition-colors inline-flex items-center gap-1.5"
                >
                  <Scale className="w-3.5 h-3.5 shrink-0" />
                  <span>vs. Meu {activeSlot.slotLabel}</span>
                </button>
              )}

            {canCompareLive && onCompareTwoSlots && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCompareAnchor(activeSlot);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs whitespace-nowrap cursor-pointer transition-colors inline-flex items-center gap-1.5"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
                <span>Comparar com Outro</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact Tabular Breakdown Below Pitch */}
      <div className="overflow-x-auto border-t border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="text-[11px] text-slate-400 bg-slate-950/60 border-b border-slate-800">
            <tr>
              <th className="py-2.5 px-4 w-16">Pos.</th>
              <th className="py-2.5 px-3">Jogador</th>
              <th className="py-2.5 px-3">Clube</th>
              <th className="py-2.5 px-3 text-right">Gols</th>
              <th className="py-2.5 px-3 text-right">Assist.</th>
              <th className="py-2.5 px-3 text-right">MOTM</th>
              <th className="py-2.5 px-4 text-right">Nota</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {slots.map((slot, idx) => {
              const club = clubsByIdMap.get(slot.clubId);
              const isMine = slot.clubId === userClub.id;
              return (
                <tr
                  key={`tbl_${slot.playerId}_${idx}`}
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectPlayerId(slot.clubId, slot.playerId);
                  }}
                  className={`cursor-pointer transition-colors ${
                    isMine
                      ? 'bg-emerald-950/20 hover:bg-emerald-950/35'
                      : 'hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-2.5 px-4 font-mono font-bold text-slate-400">
                    {slot.slotLabel}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-white">{slot.playerName}</span>
                    {slot.isPlayerOfTheSeason && (
                      <span className="ml-2 text-[11px] font-semibold text-amber-400">
                        · Craque da Temporada
                      </span>
                    )}
                    {isMine && (
                      <span className="ml-1.5 text-[11px] font-semibold text-emerald-400">
                        · Seu Clube
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2 text-slate-300">
                      {club && <ClubCrest club={club} size="xs" />}
                      <span className="truncate">{slot.clubShortName}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-300 font-semibold">
                    {slot.goals}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-sky-300 font-semibold">
                    {slot.assists}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300">
                    {slot.motmCount}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-amber-300">
                    {slot.avgRating.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const ClubAwardsHubView: React.FC<ClubAwardsHubViewProps> = ({
  gameState,
  userClub,
  clubs,
  liveWorldBallonDor,
  onCastManagerAwardVote,
  onInspectPlayer,
  onInspectClub,
  onOpenStandingsAwards,
}) => {
  const bestXIHistory = gameState.seasonBestXIHistory || [];
  const worldBallonDorHistory = gameState.worldBallonDorHistory || [];
  const individualAwardsHistory = gameState.individualAwardsHistory || [];
  const seasonHistoryArchive = gameState.seasonHistoryArchive || [];
  const managerAwardVotes = gameState.managerAwardVotes || {};

  const clubsByIdMap = useMemo(() => {
    const map = new Map<string, Club>();
    clubs.forEach((c) => map.set(c.id, c));
    return map;
  }, [clubs]);

  const findPlayerAndClub = (
    clubId: string,
    playerId: string
  ): { player: Player; club: Club | null } | null => {
    const club = clubsByIdMap.get(clubId) || null;
    const direct = club?.squad.find((p) => p.id === playerId);
    if (direct) return { player: direct, club };
    for (const c of clubs) {
      const found = c.squad.find((p) => p.id === playerId);
      if (found) return { player: found, club: c };
    }
    const freeAgent = (gameState.transferMarket || []).find((p) => p.id === playerId);
    if (freeAgent) return { player: freeAgent, club: null };
    return null;
  };

  const inspectPlayerById = (clubId: string, playerId: string) => {
    if (!onInspectPlayer) return;
    const found = findPlayerAndClub(clubId, playerId);
    if (found) onInspectPlayer(found.player, found.club);
  };

  // Every saved year across all award stores (newest first)
  const archivedYears = useMemo(() => {
    const yearSet = new Set<number>();
    bestXIHistory.forEach((e) => yearSet.add(e.year));
    worldBallonDorHistory.forEach((b) => yearSet.add(b.year));
    individualAwardsHistory.forEach((a) => yearSet.add(a.year));
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [bestXIHistory, worldBallonDorHistory, individualAwardsHistory]);

  const [selectedPeriod, setSelectedPeriod] = useState<'live' | 'timeline' | number>('live');
  const [liveSubView, setLiveSubView] = useState<LiveSubView>('overview');
  const [bestXIFormation, setBestXIFormation] = useState<BestXIFormationId>('4-3-3');
  const [galaModalPayload, setGalaModalPayload] = useState<GalaCeremonyPayload | null>(null);
  const [headToHeadPair, setHeadToHeadPair] = useState<{
    left: CompetitionPlayerStatEntry;
    right: CompetitionPlayerStatEntry;
  } | null>(null);

  // Interactive Manager Ballot draft state for current season
  const existingCurrentVote = managerAwardVotes[gameState.currentSeasonYear] || null;
  const [draftLeagueBallot, setDraftLeagueBallot] = useState<ManagerAwardBallotEntry[]>(
    () => existingCurrentVote?.leagueMvpBallot || []
  );
  const [draftBdBallot, setDraftBdBallot] = useState<ManagerAwardBallotEntry[]>(
    () => existingCurrentVote?.ballonDorBallot || []
  );
  const [voteFeedbackMessage, setVoteFeedbackMessage] = useState<string | null>(null);

  // Compare two archived years inside "Todos os Anos"
  const [compareYearA, setCompareYearA] = useState<number | null>(() => archivedYears[0] ?? null);
  const [compareYearB, setCompareYearB] = useState<number | null>(() => archivedYears[1] ?? null);

  // Live primary competition stats & engines
  const primaryComp = useMemo(() => getUserPrimaryCompetitionPayload(gameState), [gameState]);

  const liveStats = useMemo(
    () => computeCompetitionPlayerStats(primaryComp.fixtures, clubs),
    [primaryComp.fixtures, clubs]
  );

  const liveStatsByPlayerId = useMemo(() => {
    const map = new Map<string, CompetitionPlayerStatEntry>();
    liveStats.entries.forEach((e) => map.set(e.player.id, e));
    return map;
  }, [liveStats.entries]);

  const liveSeasonAwards = useMemo(
    () =>
      buildSeasonAwardsAndBestXI({
        entries: liveStats.entries,
        summary: liveStats.summary,
        standings: primaryComp.standings,
        userClubId: userClub.id,
      }),
    [liveStats.entries, liveStats.summary, primaryComp.standings, userClub.id]
  );

  const liveManagerAwards = useMemo(
    () =>
      computeBestManagerAwards({
        standings: primaryComp.standings,
        fixtures: primaryComp.fixtures,
        clubs,
        userClubId: userClub.id,
        userManagerName: gameState.managerName,
      }),
    [primaryComp.standings, primaryComp.fixtures, clubs, userClub.id, gameState.managerName]
  );

  const liveMonthlyAwards = useMemo(
    () => computePlayerOfTheMonthAwards(primaryComp.fixtures, clubs, userClub.id),
    [primaryComp.fixtures, clubs, userClub.id]
  );

  const liveRecords = useMemo(
    () => computeSeasonRecords(primaryComp.fixtures, clubs),
    [primaryComp.fixtures, clubs]
  );

  const liveBonuses = useMemo(
    () =>
      computeIndividualAwardFinancialBonuses({
        competitionId: primaryComp.competitionId,
        awards: liveSeasonAwards,
        managerAwards: liveManagerAwards,
        ballonDor: liveWorldBallonDor,
        userClubId: userClub.id,
        excludeBrasileiraoCoreFour: primaryComp.isBrasileiraoAD,
      }),
    [
      primaryComp.competitionId,
      primaryComp.isBrasileiraoAD,
      liveSeasonAwards,
      liveManagerAwards,
      liveWorldBallonDor,
      userClub.id,
    ]
  );

  const liveLeaderStanding = primaryComp.standings[0] || null;
  const liveLeaderClub = liveLeaderStanding
    ? clubsByIdMap.get(liveLeaderStanding.teamId) || null
    : null;

  // Dynamic formation Best XI for the live season
  const livePitchSlots: PitchSlotDisplay[] = useMemo(() => {
    if (bestXIFormation === '4-3-3') {
      return liveSeasonAwards.bestXI.map((s) => ({
        slotLabel: s.slotLabel,
        playerId: s.player.id,
        playerName: s.player.name,
        clubId: s.club.id,
        clubShortName: s.club.shortName,
        avgRating: s.avgRating,
        goals: s.goals,
        assists: s.assists,
        motmCount: s.motmCount,
        isPlayerOfTheSeason: s.isPlayerOfTheSeason,
      }));
    }
    const built = buildBestXIForFormation(
      liveStats.entries,
      bestXIFormation,
      liveSeasonAwards.playerOfTheSeason?.player.id
    );
    return built.map((s) => ({
      slotLabel: s.slotLabel,
      line: s.line,
      playerId: s.player.id,
      playerName: s.player.name,
      clubId: s.club.id,
      clubShortName: s.club.shortName,
      avgRating: s.avgRating,
      goals: s.goals,
      assists: s.assists,
      motmCount: s.motmCount,
      isPlayerOfTheSeason: s.isPlayerOfTheSeason,
    }));
  }, [bestXIFormation, liveSeasonAwards, liveStats.entries]);

  // Live MVP Race Top 5 + User's Best Candidate
  const mvpRaceTop5 = useMemo(() => {
    const scoreOf = (e: CompetitionPlayerStatEntry) =>
      Number(
        (
          e.avgRating * 12 +
          e.goals * 2.2 +
          e.assists * 1.7 +
          e.motmCount * 3.5 +
          Math.min(10, e.matchesPlayed * 0.4)
        ).toFixed(1)
      );
    const ranked = [...liveStats.entries]
      .filter((e) => e.matchesPlayed >= 1)
      .map((e) => ({ entry: e, score: scoreOf(e) }))
      .sort((a, b) => b.score - a.score);
    const userBestIdx = ranked.findIndex((r) => r.entry.club.id === userClub.id);
    return {
      top5: ranked.slice(0, 5),
      top10: ranked.slice(0, 10),
      leaderScore: ranked[0]?.score || 1,
      userBestRank: userBestIdx >= 0 ? userBestIdx + 1 : null,
      userBest: userBestIdx >= 0 ? ranked[userBestIdx] : null,
    };
  }, [liveStats.entries, userClub.id]);

  // Helper to launch Head-to-Head comparison between a Best XI slot and User Club's matching starter
  const handleCompareAgainstUserStarter = (slot: PitchSlotDisplay) => {
    const targetEntry = liveStatsByPlayerId.get(slot.playerId);
    const targetFound = findPlayerAndClub(slot.clubId, slot.playerId);
    const leftEntry =
      targetEntry ||
      (targetFound && targetFound.club
        ? buildFallbackStatEntry(targetFound.player, targetFound.club)
        : null);
    if (!leftEntry) return;

    const targetPos = mapSlotLabelToPosition(slot.slotLabel);
    const userStarters = userClub.squad
      .filter((p) => p.position === targetPos)
      .sort((a, b) => Number(b.isStarter) - Number(a.isStarter) || b.overall - a.overall);
    const myStarter = userStarters[0] || userClub.squad[0];
    if (!myStarter) return;

    const rightEntry =
      liveStatsByPlayerId.get(myStarter.id) || buildFallbackStatEntry(myStarter, userClub);
    setHeadToHeadPair({ left: leftEntry, right: rightEntry });
  };

  const handleCompareTwoSlots = (left: PitchSlotDisplay, right: PitchSlotDisplay) => {
    const leftFound = findPlayerAndClub(left.clubId, left.playerId);
    const rightFound = findPlayerAndClub(right.clubId, right.playerId);
    const leftEntry =
      liveStatsByPlayerId.get(left.playerId) ||
      (leftFound?.club ? buildFallbackStatEntry(leftFound.player, leftFound.club) : null);
    const rightEntry =
      liveStatsByPlayerId.get(right.playerId) ||
      (rightFound?.club ? buildFallbackStatEntry(rightFound.player, rightFound.club) : null);
    if (leftEntry && rightEntry) {
      setHeadToHeadPair({ left: leftEntry, right: rightEntry });
    }
  };

  // Interactive Ballot Slot Toggle (1st = 5 pts, 2nd = 3 pts, 3rd = 1 pt)
  const toggleBallotCandidate = (
    list: ManagerAwardBallotEntry[],
    setter: React.Dispatch<React.SetStateAction<ManagerAwardBallotEntry[]>>,
    candidate: { playerId: string; playerName: string; clubId: string; clubShortName: string }
  ) => {
    soundEngine.playClick();
    setVoteFeedbackMessage(null);
    const existingIdx = list.findIndex((x) => x.playerId === candidate.playerId);
    if (existingIdx >= 0) {
      const remaining = list.filter((x) => x.playerId !== candidate.playerId);
      const pts: Array<5 | 3 | 1> = [5, 3, 1];
      setter(remaining.map((item, i) => ({ ...item, points: pts[i] || 1 })));
      return;
    }
    if (list.length >= 3) return;
    const pts: Array<5 | 3 | 1> = [5, 3, 1];
    setter([
      ...list,
      {
        ...candidate,
        points: pts[list.length] || 1,
      },
    ]);
  };

  const handleSubmitManagerBallot = () => {
    if (draftLeagueBallot.length === 0 && draftBdBallot.length === 0) return;
    soundEngine.playFanfare();
    const votePayload: ManagerSeasonAwardVote = {
      year: gameState.currentSeasonYear,
      votedAtDate: gameState.currentDate || `${gameState.currentSeasonYear}-12-01`,
      leagueMvpBallot: draftLeagueBallot,
      ballonDorBallot: draftBdBallot,
    };
    onCastManagerAwardVote?.(votePayload);

    const backedUserPlayer = [...draftLeagueBallot, ...draftBdBallot].find(
      (b) => b.clubId === userClub.id
    );
    if (backedUserPlayer) {
      setVoteFeedbackMessage(
        `Voto oficial registrado! ${backedUserPlayer.playerName} agradeceu seu apoio público na imprensa e subiu o moral para Excelente.`
      );
    } else {
      setVoteFeedbackMessage(
        `Cédula oficial de ${gameState.currentSeasonYear} registrada na Gala! A imprensa esportiva elogiou sua imparcialidade na votação.`
      );
    }
  };

  // Selected archived year data bundle
  const resolveYearBundle = (yr: number) => {
    const bestXIEntry: SeasonBestXIArchiveEntry | null =
      bestXIHistory.find((e) => e.year === yr) || null;
    const ballonDor: WorldBallonDorAward | null =
      worldBallonDorHistory.find((b) => b.year === yr) || null;
    const divAwards: IndividualAwardRecord[] = individualAwardsHistory.filter(
      (a) => a.year === yr
    );
    const histSeason = seasonHistoryArchive.find((h) => h.year === yr) || null;
    const managerVote = managerAwardVotes[yr] || null;

    let resolvedBestTeam = bestXIEntry?.bestTeam || null;
    if (!resolvedBestTeam && histSeason?.competitions?.length) {
      const targetComp =
        histSeason.competitions.find((c) => c.competitionId === primaryComp.competitionId) ||
        histSeason.competitions.find((c) => c.competitionId === 'serie_a') ||
        histSeason.competitions[0];
      const champId = targetComp?.championClubId;
      const champClub = champId ? clubsByIdMap.get(champId) : undefined;
      if (champClub) {
        resolvedBestTeam = {
          clubId: champClub.id,
          clubName: champClub.name,
          clubShortName: champClub.shortName,
          points: 0,
          played: 0,
          won: 0,
          drawn: 0,
          lost: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          userWon: champClub.id === userClub.id,
        };
      }
    }

    return {
      year: yr,
      bestXIEntry,
      ballonDor,
      divAwards,
      resolvedBestTeam,
      managerVote,
    };
  };

  const selectedYearData = useMemo(
    () => (typeof selectedPeriod === 'number' ? resolveYearBundle(selectedPeriod) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      selectedPeriod,
      bestXIHistory,
      worldBallonDorHistory,
      individualAwardsHistory,
      seasonHistoryArchive,
      managerAwardVotes,
      clubsByIdMap,
      userClub.id,
    ]
  );

  // All-Time Multi-Year Hall of Fame Leaderboards (for "Todos os Anos")
  const allTimeStats = useMemo(() => {
    const bdCounts = new Map<
      string,
      { playerId: string; playerName: string; clubId: string; clubShortName: string; count: number; years: number[] }
    >();
    worldBallonDorHistory.forEach((b) => {
      const prev = bdCounts.get(b.winner.playerId);
      if (prev) {
        prev.count += 1;
        prev.years.push(b.year);
      } else {
        bdCounts.set(b.winner.playerId, {
          playerId: b.winner.playerId,
          playerName: b.winner.playerName,
          clubId: b.winner.clubId,
          clubShortName: b.winner.clubShortName,
          count: 1,
          years: [b.year],
        });
      }
    });

    const xiCounts = new Map<
      string,
      { playerId: string; playerName: string; clubId: string; clubShortName: string; count: number; mvpCount: number }
    >();
    const clubDominance = new Map<
      string,
      { clubId: string; clubShortName: string; bestXISlots: number; majorHonors: number; total: number }
    >();

    const bumpClub = (clubId: string, clubShortName: string, isXI: boolean) => {
      const prev = clubDominance.get(clubId) || {
        clubId,
        clubShortName,
        bestXISlots: 0,
        majorHonors: 0,
        total: 0,
      };
      if (isXI) prev.bestXISlots += 1;
      else prev.majorHonors += 1;
      prev.total += 1;
      clubDominance.set(clubId, prev);
    };

    bestXIHistory.forEach((entry) => {
      entry.bestXI.forEach((slot) => {
        const prev = xiCounts.get(slot.playerId);
        if (prev) {
          prev.count += 1;
          if (slot.isPlayerOfTheSeason) prev.mvpCount += 1;
        } else {
          xiCounts.set(slot.playerId, {
            playerId: slot.playerId,
            playerName: slot.playerName,
            clubId: slot.clubId,
            clubShortName: slot.clubShortName,
            count: 1,
            mvpCount: slot.isPlayerOfTheSeason ? 1 : 0,
          });
        }
        bumpClub(slot.clubId, slot.clubShortName, true);
      });
      if (entry.playerOfTheSeason) {
        bumpClub(entry.playerOfTheSeason.clubId, entry.playerOfTheSeason.clubShortName, false);
      }
      if (entry.bestTeam) {
        bumpClub(entry.bestTeam.clubId, entry.bestTeam.clubShortName, false);
      }
      if (entry.bestManager) {
        bumpClub(entry.bestManager.clubId, entry.bestManager.clubShortName, false);
      }
    });

    const topBallonDorWinners = Array.from(bdCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    const topBestXIAppearances = Array.from(xiCounts.values())
      .sort((a, b) => b.count - a.count || b.mvpCount - a.mvpCount)
      .slice(0, 6);
    const topClubs = Array.from(clubDominance.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);

    return { topBallonDorWinners, topBestXIAppearances, topClubs };
  }, [bestXIHistory, worldBallonDorHistory]);

  // Open Gala Ceremony Modal for either Live Preview or Any Archived Year
  const handleOpenGalaForLive = () => {
    soundEngine.playFanfare();
    setGalaModalPayload({
      year: gameState.currentSeasonYear,
      isLivePreview: true,
      competitionName: primaryComp.competitionName,
      topScorer: liveSeasonAwards.topScorer
        ? {
            playerId: liveSeasonAwards.topScorer.player.id,
            playerName: liveSeasonAwards.topScorer.player.name,
            clubId: liveSeasonAwards.topScorer.club.id,
            clubShortName: liveSeasonAwards.topScorer.club.shortName,
            goals: liveSeasonAwards.topScorer.goals,
            matches: liveSeasonAwards.topScorer.matchesPlayed,
            userWon: liveSeasonAwards.topScorer.club.id === userClub.id,
          }
        : undefined,
      topAssister: liveSeasonAwards.topAssister
        ? {
            playerId: liveSeasonAwards.topAssister.player.id,
            playerName: liveSeasonAwards.topAssister.player.name,
            clubId: liveSeasonAwards.topAssister.club.id,
            clubShortName: liveSeasonAwards.topAssister.club.shortName,
            assists: liveSeasonAwards.topAssister.assists,
            matches: liveSeasonAwards.topAssister.matchesPlayed,
            userWon: liveSeasonAwards.topAssister.club.id === userClub.id,
          }
        : undefined,
      bestGoalkeeper: liveSeasonAwards.bestGoalkeeper
        ? {
            playerId: liveSeasonAwards.bestGoalkeeper.player.id,
            playerName: liveSeasonAwards.bestGoalkeeper.player.name,
            clubId: liveSeasonAwards.bestGoalkeeper.club.id,
            clubShortName: liveSeasonAwards.bestGoalkeeper.club.shortName,
            cleanSheets: liveSeasonAwards.bestGoalkeeper.cleanSheets,
            avgRating: liveSeasonAwards.bestGoalkeeper.avgRating,
            userWon: liveSeasonAwards.bestGoalkeeper.club.id === userClub.id,
          }
        : undefined,
      revelationU21: liveSeasonAwards.revelationU21
        ? {
            playerId: liveSeasonAwards.revelationU21.player.id,
            playerName: liveSeasonAwards.revelationU21.player.name,
            clubId: liveSeasonAwards.revelationU21.club.id,
            clubShortName: liveSeasonAwards.revelationU21.club.shortName,
            age: liveSeasonAwards.revelationU21.player.age,
            avgRating: liveSeasonAwards.revelationU21.avgRating,
            userWon: liveSeasonAwards.revelationU21.club.id === userClub.id,
          }
        : undefined,
      bestTeam:
        liveLeaderClub && liveLeaderStanding
          ? {
              clubId: liveLeaderClub.id,
              clubName: liveLeaderClub.name,
              clubShortName: liveLeaderClub.shortName,
              points: liveLeaderStanding.points,
              played: liveLeaderStanding.played,
              won: liveLeaderStanding.won,
              drawn: liveLeaderStanding.drawn,
              lost: liveLeaderStanding.lost,
              goalsFor: liveLeaderStanding.goalsFor,
              goalsAgainst: liveLeaderStanding.goalsAgainst,
              userWon: liveLeaderClub.id === userClub.id,
            }
          : undefined,
      bestManager: liveManagerAwards.managerOfTheSeason
        ? {
            managerName: liveManagerAwards.managerOfTheSeason.managerName,
            clubId: liveManagerAwards.managerOfTheSeason.club.id,
            clubShortName: liveManagerAwards.managerOfTheSeason.club.shortName,
            winRatePct: liveManagerAwards.managerOfTheSeason.winRatePct,
            points: liveManagerAwards.managerOfTheSeason.points,
            userWon: liveManagerAwards.managerOfTheSeason.isUser,
          }
        : undefined,
      playerOfTheSeason: liveSeasonAwards.playerOfTheSeason
        ? {
            playerId: liveSeasonAwards.playerOfTheSeason.player.id,
            playerName: liveSeasonAwards.playerOfTheSeason.player.name,
            clubId: liveSeasonAwards.playerOfTheSeason.club.id,
            clubShortName: liveSeasonAwards.playerOfTheSeason.club.shortName,
            avgRating: liveSeasonAwards.playerOfTheSeason.avgRating,
            goals: liveSeasonAwards.playerOfTheSeason.goals,
            assists: liveSeasonAwards.playerOfTheSeason.assists,
            motmCount: liveSeasonAwards.playerOfTheSeason.motmCount,
            userWon: liveSeasonAwards.playerOfTheSeason.club.id === userClub.id,
          }
        : undefined,
      bestXI: livePitchSlots,
      ballonDor: liveWorldBallonDor,
      userClubBonusAmount: liveBonuses.totalAmount,
      managerVote: existingCurrentVote,
    });
  };

  const handleOpenGalaForArchivedYear = (yr: number) => {
    const bundle = resolveYearBundle(yr);
    soundEngine.playFanfare();
    setGalaModalPayload({
      year: yr,
      isLivePreview: false,
      competitionName: bundle.bestXIEntry?.competitionName || 'Temporada Oficial',
      topScorer: bundle.bestXIEntry?.topScorer,
      topAssister: bundle.bestXIEntry?.topAssister,
      bestGoalkeeper: bundle.bestXIEntry?.bestGoalkeeper,
      revelationU21: bundle.bestXIEntry?.revelationU21,
      bestTeam: bundle.resolvedBestTeam || undefined,
      bestManager: bundle.bestXIEntry?.bestManager,
      playerOfTheSeason: bundle.bestXIEntry?.playerOfTheSeason,
      bestXI: bundle.bestXIEntry?.bestXI || [],
      ballonDor: bundle.ballonDor,
      userClubBonusAmount: bundle.bestXIEntry?.userClubAwardBonusPaid || 0,
      managerVote: bundle.managerVote,
    });
  };

  const userTotalArchivedHonors = useMemo(() => {
    let count = 0;
    bestXIHistory.forEach((e) => {
      if (e.playerOfTheSeason?.userWon) count += 1;
      if (e.topScorer?.userWon) count += 1;
      if (e.topAssister?.userWon) count += 1;
      if (e.bestGoalkeeper?.userWon) count += 1;
      if (e.revelationU21?.userWon) count += 1;
      if (e.bestManager?.userWon) count += 1;
      if (e.bestTeam?.userWon) count += 1;
    });
    worldBallonDorHistory.forEach((b) => {
      if (b.winner.clubId === userClub.id) count += 1;
    });
    return count;
  }, [bestXIHistory, worldBallonDorHistory, userClub.id]);

  return (
    <div className="space-y-5">
      {/* Top Header & Year-by-Year Archive Bar */}
      <div className="bg-[#0d1526] border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold">
              <Crown className="w-4 h-4 shrink-0" />
              <span>Central do Clube · Gala &amp; Galeria Anual de Premiações</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white mt-1 tracking-tight">
              Melhor Jogador do Ano &amp; Melhor Time da Temporada
            </h2>
            <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-1.5">
              <span>{primaryComp.competitionName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {archivedYears.length}{' '}
                {archivedYears.length === 1 ? 'ano salvo no arquivo' : 'anos salvos no arquivo'}
              </span>
              {userTotalArchivedHonors > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-400 font-semibold font-mono tabular-nums">
                    {userTotalArchivedHonors} prêmios conquistados pelo {userClub.shortName}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Primary Interactive Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (typeof selectedPeriod === 'number') {
                  handleOpenGalaForArchivedYear(selectedPeriod);
                } else {
                  handleOpenGalaForLive();
                }
              }}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 shrink-0 fill-current" />
              <span>
                {typeof selectedPeriod === 'number'
                  ? `Assistir Gala ${selectedPeriod}`
                  : `Cerimônia da Gala ${gameState.currentSeasonYear}`}
              </span>
            </button>

            {onOpenStandingsAwards && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenStandingsAwards();
                }}
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 hover:text-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>Estatísticas</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            )}
          </div>
        </div>

        {/* Year Selector Strip */}
        <div className="pt-3 border-t border-slate-800/80">
          <div className="text-[11px] font-semibold text-slate-400 mb-2">
            Selecionar Temporada (salvo automaticamente ao fim de cada ano)
          </div>
          <ScrollableTabStrip
            activeKey={String(selectedPeriod)}
            ariaLabel="Seletor de ano das premiações"
            innerClassName="flex items-center gap-1.5"
          >
            <button
              type="button"
              data-tab-active={selectedPeriod === 'live' ? 'true' : undefined}
              onClick={() => {
                soundEngine.playClick();
                setSelectedPeriod('live');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                selectedPeriod === 'live'
                  ? 'bg-sky-400 text-slate-950 font-bold'
                  : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono tabular-nums">
                {gameState.currentSeasonYear} (Atual)
              </span>
            </button>

            {archivedYears.map((yr) => {
              const isSelected = selectedPeriod === yr;
              const archiveRow = bestXIHistory.find((e) => e.year === yr);
              const bdRow = worldBallonDorHistory.find((b) => b.year === yr);
              const userWonThisYear = Boolean(
                archiveRow?.playerOfTheSeason?.userWon ||
                  archiveRow?.bestTeam?.userWon ||
                  archiveRow?.bestManager?.userWon ||
                  bdRow?.winner.clubId === userClub.id
              );
              return (
                <button
                  key={`yr_${yr}`}
                  type="button"
                  data-tab-active={isSelected ? 'true' : undefined}
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedPeriod(yr);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 font-mono tabular-nums ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{yr}</span>
                  {userWonThisYear && (
                    <Crown
                      className={`w-3 h-3 shrink-0 ${
                        isSelected ? 'text-slate-950' : 'text-amber-400'
                      }`}
                    />
                  )}
                </button>
              );
            })}

            <button
              type="button"
              data-tab-active={selectedPeriod === 'timeline' ? 'true' : undefined}
              onClick={() => {
                soundEngine.playClick();
                setSelectedPeriod('timeline');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                selectedPeriod === 'timeline'
                  ? 'bg-emerald-400 text-slate-950 font-bold'
                  : 'bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <History className="w-3.5 h-3.5 shrink-0" />
              <span>Todos os Anos</span>
              <span className="font-mono tabular-nums opacity-80">
                ({archivedYears.length})
              </span>
            </button>
          </ScrollableTabStrip>
        </div>
      </div>

      {/* =====================================================================
          MODE 1: CURRENT LIVE SEASON
         ===================================================================== */}
      {selectedPeriod === 'live' && (
        <div className="space-y-5">
          {/* Sub-navigation for current live season */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#0b1220] border border-slate-800/80 rounded-xl p-1.5">
            {(
              [
                { id: 'overview', label: 'Melhor Jogador & Melhor 11', icon: Crown },
                {
                  id: 'vote',
                  label: existingCurrentVote ? 'Voto do Técnico (Votado)' : 'Voto do Técnico',
                  icon: Vote,
                },
                { id: 'ballon_dor', label: 'Bola de Ouro Mundial', icon: Globe },
                { id: 'managers_records', label: 'Técnicos, Mês & Recordes', icon: Briefcase },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = liveSubView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setLiveSubView(item.id);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/70 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {liveSubView === 'overview' && (
            <div className="space-y-5">
              {/* Hero 2-Column Split: Melhor Jogador do Ano + Melhor Time da Temporada */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
                {/* Left: Melhor Jogador do Ano (Mundo + Liga) */}
                <div className="bg-[#0d1526] border border-amber-500/35 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-amber-400 flex items-center gap-1.5">
                        <Crown className="w-4 h-4 shrink-0" />
                        <span>Melhor Jogador do Ano · {gameState.currentSeasonYear}</span>
                      </span>
                      <span className="text-slate-400 font-mono tabular-nums">
                        Corrida ao vivo
                      </span>
                    </div>

                    {liveWorldBallonDor ? (
                      <button
                        type="button"
                        onClick={() =>
                          inspectPlayerById(
                            liveWorldBallonDor.winner.clubId,
                            liveWorldBallonDor.winner.playerId
                          )
                        }
                        className="w-full text-left pt-1 group cursor-pointer"
                      >
                        <div className="text-[11px] font-semibold text-slate-400">
                          Líder da Bola de Ouro Mundial
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            {clubsByIdMap.get(liveWorldBallonDor.winner.clubId) && (
                              <ClubCrest
                                club={clubsByIdMap.get(liveWorldBallonDor.winner.clubId)!}
                                size="md"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="text-lg font-extrabold text-white group-hover:text-amber-300 transition-colors truncate">
                                {liveWorldBallonDor.winner.playerName}
                              </div>
                              <div className="text-xs text-slate-300 truncate">
                                {liveWorldBallonDor.winner.clubShortName} ·{' '}
                                {liveWorldBallonDor.winner.leagueLabel}
                              </div>
                            </div>
                          </div>
                          <div className="text-right font-mono tabular-nums shrink-0">
                            <div className="text-lg font-black text-amber-300">
                              {liveWorldBallonDor.winner.ratingAverage.toFixed(1)}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {liveWorldBallonDor.winner.goals}G {liveWorldBallonDor.winner.assists}A
                            </div>
                          </div>
                        </div>
                      </button>
                    ) : (
                      <p className="text-xs text-slate-400">
                        Dispute partidas para iniciar a corrida pela Bola de Ouro Mundial.
                      </p>
                    )}
                  </div>

                  {/* Secondary Divider: Craque da Liga */}
                  <div className="pt-4 border-t border-slate-800/80">
                    <div className="text-[11px] font-semibold text-sky-400 mb-1.5">
                      Craque da Temporada · {primaryComp.competitionName}
                    </div>
                    {liveSeasonAwards.playerOfTheSeason ? (
                      <button
                        type="button"
                        onClick={() =>
                          inspectPlayerById(
                            liveSeasonAwards.playerOfTheSeason!.club.id,
                            liveSeasonAwards.playerOfTheSeason!.player.id
                          )
                        }
                        className="w-full flex items-center justify-between gap-3 text-left group cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ClubCrest club={liveSeasonAwards.playerOfTheSeason.club} size="sm" />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors truncate">
                              {liveSeasonAwards.playerOfTheSeason.player.name}
                              {liveSeasonAwards.playerOfTheSeason.club.id === userClub.id && (
                                <span className="ml-1.5 text-xs text-emerald-400">(Seu Clube)</span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 truncate font-mono tabular-nums">
                              {liveSeasonAwards.playerOfTheSeason.club.shortName} ·{' '}
                              {liveSeasonAwards.playerOfTheSeason.goals}G{' '}
                              {liveSeasonAwards.playerOfTheSeason.assists}A ·{' '}
                              {liveSeasonAwards.playerOfTheSeason.motmCount} MOTM
                            </div>
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-base font-black text-amber-300 shrink-0">
                          {liveSeasonAwards.playerOfTheSeason.avgRating.toFixed(2)}
                        </span>
                      </button>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Aguardando jogos disputados na competição.
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Melhor Time da Temporada (Clube Líder + Melhor Técnico) */}
                <div className="bg-[#0d1526] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                        <Trophy className="w-4 h-4 shrink-0" />
                        <span>Melhor Time da Temporada · {gameState.currentSeasonYear}</span>
                      </span>
                      <span className="text-slate-400 font-mono tabular-nums">
                        {liveStats.summary.playedMatches}/{liveStats.summary.totalMatches} jogos
                      </span>
                    </div>

                    {liveLeaderClub && liveLeaderStanding ? (
                      <button
                        type="button"
                        onClick={() => onInspectClub?.(liveLeaderClub.id)}
                        className="w-full text-left pt-1 group cursor-pointer"
                      >
                        <div className="text-[11px] font-semibold text-slate-400">
                          1º Colocado · {primaryComp.competitionName}
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <ClubCrest club={liveLeaderClub} size="md" />
                            <div className="min-w-0">
                              <div className="text-lg font-extrabold text-white group-hover:text-emerald-300 transition-colors truncate">
                                {liveLeaderClub.name}
                                {liveLeaderClub.id === userClub.id && (
                                  <span className="ml-2 text-xs text-emerald-400 font-semibold">
                                    (Seu Clube)
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-300 font-mono tabular-nums">
                                {liveLeaderStanding.won}V {liveLeaderStanding.drawn}E{' '}
                                {liveLeaderStanding.lost}D · {liveLeaderStanding.goalsFor} GP /{' '}
                                {liveLeaderStanding.goalsAgainst} GC
                              </div>
                            </div>
                          </div>
                          <div className="text-right font-mono tabular-nums shrink-0">
                            <div className="text-lg font-black text-emerald-300">
                              {liveLeaderStanding.points} pts
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {liveLeaderStanding.played} jogos
                            </div>
                          </div>
                        </div>
                      </button>
                    ) : (
                      <p className="text-xs text-slate-400">
                        Tabela da competição ainda sem partidas concluídas.
                      </p>
                    )}
                  </div>

                  {/* Secondary Divider: Melhor Técnico */}
                  <div className="pt-4 border-t border-slate-800/80">
                    <div className="text-[11px] font-semibold text-sky-400 mb-1.5">
                      Melhor Técnico da Temporada
                    </div>
                    {liveManagerAwards.managerOfTheSeason ? (
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ClubCrest club={liveManagerAwards.managerOfTheSeason.club} size="sm" />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-white truncate">
                              {liveManagerAwards.managerOfTheSeason.managerName}
                              {liveManagerAwards.managerOfTheSeason.isUser && (
                                <span className="ml-1.5 text-xs text-emerald-400">(Você)</span>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 truncate font-mono tabular-nums">
                              {liveManagerAwards.managerOfTheSeason.club.shortName} ·{' '}
                              {liveManagerAwards.managerOfTheSeason.won}V{' '}
                              {liveManagerAwards.managerOfTheSeason.drawn}E{' '}
                              {liveManagerAwards.managerOfTheSeason.lost}D
                            </div>
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-base font-black text-sky-300 shrink-0">
                          {liveManagerAwards.managerOfTheSeason.winRatePct}%
                        </span>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">
                        Ranking de técnicos será exibido após as primeiras rodadas.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* 4-Column Individual Awards Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[
                  {
                    title: 'Artilheiro',
                    icon: Target,
                    color: 'text-emerald-400',
                    entry: liveSeasonAwards.topScorer,
                    metric: liveSeasonAwards.topScorer
                      ? `${liveSeasonAwards.topScorer.goals} gols`
                      : '—',
                    detail: liveSeasonAwards.topScorer
                      ? `${liveSeasonAwards.topScorer.club.shortName} · ${liveSeasonAwards.topScorer.matchesPlayed}J`
                      : 'Sem gols ainda',
                  },
                  {
                    title: 'Rei das Assistências',
                    icon: Sparkles,
                    color: 'text-sky-400',
                    entry: liveSeasonAwards.topAssister,
                    metric: liveSeasonAwards.topAssister
                      ? `${liveSeasonAwards.topAssister.assists} assist.`
                      : '—',
                    detail: liveSeasonAwards.topAssister
                      ? `${liveSeasonAwards.topAssister.club.shortName} · ${liveSeasonAwards.topAssister.matchesPlayed}J`
                      : 'Sem assistências ainda',
                  },
                  {
                    title: 'Melhor Goleiro',
                    icon: Shield,
                    color: 'text-cyan-400',
                    entry: liveSeasonAwards.bestGoalkeeper,
                    metric: liveSeasonAwards.bestGoalkeeper
                      ? `${liveSeasonAwards.bestGoalkeeper.cleanSheets} no zero`
                      : '—',
                    detail: liveSeasonAwards.bestGoalkeeper
                      ? `${liveSeasonAwards.bestGoalkeeper.club.shortName} · Nota ${liveSeasonAwards.bestGoalkeeper.avgRating.toFixed(1)}`
                      : 'Sem jogos ainda',
                  },
                  {
                    title: 'Revelação Sub-21',
                    icon: Star,
                    color: 'text-amber-400',
                    entry: liveSeasonAwards.revelationU21,
                    metric: liveSeasonAwards.revelationU21
                      ? `Nota ${liveSeasonAwards.revelationU21.avgRating.toFixed(2)}`
                      : '—',
                    detail: liveSeasonAwards.revelationU21
                      ? `${liveSeasonAwards.revelationU21.club.shortName} · ${liveSeasonAwards.revelationU21.player.age} anos`
                      : 'Sem jovens avaliados',
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      disabled={!card.entry}
                      onClick={() =>
                        card.entry && inspectPlayerById(card.entry.club.id, card.entry.player.id)
                      }
                      className="bg-[#0d1526] border border-slate-800 hover:border-slate-700 disabled:opacity-60 rounded-xl p-4 text-left transition-colors cursor-pointer disabled:cursor-default"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-semibold flex items-center gap-1.5 ${card.color}`}>
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>{card.title}</span>
                        </span>
                        <span className="font-mono tabular-nums font-bold text-white">
                          {card.metric}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-white truncate mt-2">
                        {card.entry ? card.entry.player.name : 'Em aberto'}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5 font-mono tabular-nums">
                        {card.detail}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Interactive Live MVP Race + User's Best Candidate */}
              {mvpRaceTop5.top5.length > 0 && (
                <div className="bg-[#0d1526] border border-slate-800 rounded-2xl p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                        <Flame className="w-4 h-4 shrink-0" />
                        <span>Corrida pelo Craque da Temporada (Top 5 ao Vivo)</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Índice combinado de nota média, gols, assistências e prêmios de Melhor em Campo
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {mvpRaceTop5.userBest &&
                        mvpRaceTop5.top5[0] &&
                        mvpRaceTop5.userBest.entry.player.id !==
                          mvpRaceTop5.top5[0].entry.player.id && (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setHeadToHeadPair({
                                left: mvpRaceTop5.top5[0].entry,
                                right: mvpRaceTop5.userBest!.entry,
                              });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-semibold text-emerald-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                          >
                            <Scale className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              Comparar {mvpRaceTop5.userBest.entry.player.name.split(' ')[0]} vs. Líder
                            </span>
                          </button>
                        )}
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setLiveSubView('vote');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 text-xs font-semibold text-sky-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                      >
                        <Vote className="w-3.5 h-3.5 shrink-0" />
                        <span>{existingCurrentVote ? 'Editar Meu Voto' : 'Votar na Gala'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {mvpRaceTop5.top5.map((row, idx) => {
                      const pct = Math.max(
                        12,
                        Math.round((row.score / Math.max(1, mvpRaceTop5.leaderScore)) * 100)
                      );
                      const isMine = row.entry.club.id === userClub.id;
                      const votedPoints = existingCurrentVote?.leagueMvpBallot.find(
                        (v) => v.playerId === row.entry.player.id
                      )?.points;
                      return (
                        <button
                          key={`race_${row.entry.player.id}`}
                          type="button"
                          onClick={() =>
                            inspectPlayerById(row.entry.club.id, row.entry.player.id)
                          }
                          className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-colors cursor-pointer ${
                            isMine
                              ? 'bg-emerald-950/20 border-emerald-500/35 hover:border-emerald-400'
                              : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3 text-xs mb-1.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`font-mono font-black w-5 shrink-0 ${
                                  idx === 0 ? 'text-amber-400' : 'text-slate-400'
                                }`}
                              >
                                {idx + 1}º
                              </span>
                              <ClubCrest club={row.entry.club} size="xs" />
                              <span className="font-bold text-white truncate">
                                {row.entry.player.name}
                              </span>
                              <span className="text-slate-400 truncate hidden sm:inline">
                                ({row.entry.club.shortName})
                              </span>
                              {votedPoints && (
                                <span className="text-[11px] font-semibold text-sky-400 whitespace-nowrap">
                                  · Seu voto (+{votedPoints})
                                </span>
                              )}
                            </div>
                            <div className="font-mono tabular-nums text-right shrink-0 flex items-center gap-3">
                              <span className="text-slate-400 hidden md:inline">
                                {row.entry.goals}G {row.entry.assists}A · Nota{' '}
                                {row.entry.avgRating.toFixed(2)}
                              </span>
                              <span className="font-black text-amber-300">{row.score} pts</span>
                            </div>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                idx === 0
                                  ? 'bg-amber-400'
                                  : isMine
                                  ? 'bg-emerald-400'
                                  : 'bg-sky-400/80'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {mvpRaceTop5.userBest && mvpRaceTop5.userBestRank && mvpRaceTop5.userBestRank > 5 && (
                    <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                      <span>
                        Melhor candidato do {userClub.shortName}:{' '}
                        <strong className="text-white">
                          {mvpRaceTop5.userBest.entry.player.name}
                        </strong>{' '}
                        ({mvpRaceTop5.userBestRank}º geral · {mvpRaceTop5.userBest.score} pts)
                      </span>
                      <span className="font-mono tabular-nums text-slate-400">
                        Diferença para o líder:{' '}
                        {(mvpRaceTop5.leaderScore - mvpRaceTop5.userBest.score).toFixed(1)} pts
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Financial Bonus Projection for User Club */}
              <AwardFinancialBonusesCard bonuses={liveBonuses} userClubName={userClub.name} />

              {/* Interactive Best XI Tactical Pitch + Formation Switcher + Comparator */}
              <BestXITacticalPitch
                slots={livePitchSlots}
                clubsByIdMap={clubsByIdMap}
                userClub={userClub}
                seasonLabel={String(gameState.currentSeasonYear)}
                competitionName={primaryComp.competitionName}
                formation={bestXIFormation}
                onChangeFormation={setBestXIFormation}
                canCompareLive
                onSelectPlayerId={inspectPlayerById}
                onCompareAgainstUserStarter={handleCompareAgainstUserStarter}
                onCompareTwoSlots={handleCompareTwoSlots}
              />
            </div>
          )}

          {/* INTERACTIVE MANAGER BALLOT (VOTO DO TÉCNICO) */}
          {liveSubView === 'vote' && (
            <div className="space-y-5">
              <div className="bg-[#0d1526] border border-sky-500/35 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                      <Vote className="w-4 h-4 shrink-0" />
                      <span>Votação Oficial dos Técnicos · Temporada {gameState.currentSeasonYear}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-white mt-0.5">
                      Escolha seu Pódio (1º = 5 pts · 2º = 3 pts · 3º = 1 pt)
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Seu voto fica salvo no arquivo de {gameState.currentSeasonYear}. Apoiar um jogador do {userClub.shortName} impulsiona o moral dele no vestiário!
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={draftLeagueBallot.length === 0 && draftBdBallot.length === 0}
                    onClick={handleSubmitManagerBallot}
                    className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:cursor-default transition-colors"
                  >
                    <Check className="w-4 h-4 shrink-0" />
                    <span>
                      {existingCurrentVote ? 'Atualizar Voto Oficial' : 'Confirmar Cédula Oficial'}
                    </span>
                  </button>
                </div>

                {voteFeedbackMessage && (
                  <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/40 px-4 py-3 text-xs text-emerald-200 font-medium">
                    {voteFeedbackMessage}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
                  {/* Column 1: Craque da Liga */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                      <span className="text-sm font-bold text-white">
                        1. Craque de {primaryComp.competitionName}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-sky-300">
                        {draftLeagueBallot.length}/3 escolhidos
                      </span>
                    </div>

                    {/* Selected Podium Summary */}
                    <div className="grid grid-cols-3 gap-2">
                      {[0, 1, 2].map((pos) => {
                        const pick = draftLeagueBallot[pos];
                        const pts = pos === 0 ? '5 pts' : pos === 1 ? '3 pts' : '1 pt';
                        return (
                          <div
                            key={`lg_slot_${pos}`}
                            className="rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-2 text-xs"
                          >
                            <div className="text-[10px] font-mono text-amber-400 font-bold">
                              {pos + 1}º ({pts})
                            </div>
                            <div className="font-bold text-white truncate mt-0.5">
                              {pick ? getShortDisplayName(pick.playerName) : '—'}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Nominee List */}
                    <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                      {mvpRaceTop5.top10.length === 0 ? (
                        <p className="text-xs text-slate-500 py-4 text-center">
                          Dispute ao menos 1 rodada para abrir a lista de indicados da liga.
                        </p>
                      ) : (
                        mvpRaceTop5.top10.map(({ entry }) => {
                          const pickIdx = draftLeagueBallot.findIndex(
                            (b) => b.playerId === entry.player.id
                          );
                          const isPicked = pickIdx >= 0;
                          const isMine = entry.club.id === userClub.id;
                          return (
                            <button
                              key={`nom_lg_${entry.player.id}`}
                              type="button"
                              onClick={() =>
                                toggleBallotCandidate(draftLeagueBallot, setDraftLeagueBallot, {
                                  playerId: entry.player.id,
                                  playerName: entry.player.name,
                                  clubId: entry.club.id,
                                  clubShortName: entry.club.shortName,
                                })
                              }
                              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border text-xs text-left transition-colors cursor-pointer ${
                                isPicked
                                  ? 'bg-sky-950/50 border-sky-400/60'
                                  : isMine
                                  ? 'bg-emerald-950/15 border-emerald-500/25 hover:border-emerald-400/50'
                                  : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <ClubCrest club={entry.club} size="xs" />
                                <div className="min-w-0">
                                  <div className="font-bold text-white truncate">
                                    {entry.player.name}
                                    {isMine && (
                                      <span className="ml-1.5 text-[11px] text-emerald-400">
                                        (Seu Clube)
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                                    {entry.club.shortName} · {entry.goals}G {entry.assists}A · Nota{' '}
                                    {entry.avgRating.toFixed(2)}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`font-mono font-bold text-xs shrink-0 ${
                                  isPicked ? 'text-amber-300' : 'text-slate-500'
                                }`}
                              >
                                {isPicked ? `${pickIdx + 1}º lugar` : 'Votar'}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {/* Column 2: Bola de Ouro Mundial */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                      <span className="text-sm font-bold text-white">
                        2. Bola de Ouro Mundial {gameState.currentSeasonYear}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-amber-300">
                        {draftBdBallot.length}/3 escolhidos
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {[0, 1, 2].map((pos) => {
                        const pick = draftBdBallot[pos];
                        const pts = pos === 0 ? '5 pts' : pos === 1 ? '3 pts' : '1 pt';
                        return (
                          <div
                            key={`bd_slot_${pos}`}
                            className="rounded-xl bg-slate-950/80 border border-slate-800 px-3 py-2 text-xs"
                          >
                            <div className="text-[10px] font-mono text-amber-400 font-bold">
                              {pos + 1}º ({pts})
                            </div>
                            <div className="font-bold text-white truncate mt-0.5">
                              {pick ? getShortDisplayName(pick.playerName) : '—'}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                      {!liveWorldBallonDor || liveWorldBallonDor.top10.length === 0 ? (
                        <p className="text-xs text-slate-500 py-4 text-center">
                          Indicados mundiais serão liberados assim que as ligas tiverem jogos.
                        </p>
                      ) : (
                        liveWorldBallonDor.top10.map((cand) => {
                          const club = clubsByIdMap.get(cand.clubId);
                          const pickIdx = draftBdBallot.findIndex(
                            (b) => b.playerId === cand.playerId
                          );
                          const isPicked = pickIdx >= 0;
                          const isMine = cand.clubId === userClub.id;
                          return (
                            <button
                              key={`nom_bd_${cand.playerId}`}
                              type="button"
                              onClick={() =>
                                toggleBallotCandidate(draftBdBallot, setDraftBdBallot, {
                                  playerId: cand.playerId,
                                  playerName: cand.playerName,
                                  clubId: cand.clubId,
                                  clubShortName: cand.clubShortName,
                                })
                              }
                              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border text-xs text-left transition-colors cursor-pointer ${
                                isPicked
                                  ? 'bg-amber-950/40 border-amber-400/60'
                                  : isMine
                                  ? 'bg-emerald-950/15 border-emerald-500/25 hover:border-emerald-400/50'
                                  : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                {club && <ClubCrest club={club} size="xs" />}
                                <div className="min-w-0">
                                  <div className="font-bold text-white truncate">
                                    {cand.playerName}
                                    {isMine && (
                                      <span className="ml-1.5 text-[11px] text-emerald-400">
                                        (Seu Clube)
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400 font-mono tabular-nums truncate">
                                    {cand.clubShortName} · OVR {cand.overall} · {cand.goals}G{' '}
                                    {cand.assists}A
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`font-mono font-bold text-xs shrink-0 ${
                                  isPicked ? 'text-amber-300' : 'text-slate-500'
                                }`}
                              >
                                {isPicked ? `${pickIdx + 1}º lugar` : 'Votar'}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {liveSubView === 'ballon_dor' && (
            <WorldBallonDorPanel
              liveBallonDor={liveWorldBallonDor}
              history={worldBallonDorHistory}
              clubsByIdMap={clubsByIdMap}
              userClubId={userClub.id}
              onInspectPlayer={onInspectPlayer}
            />
          )}

          {liveSubView === 'managers_records' && (
            <ManagersMonthlyAndRecordsPanel
              compName={primaryComp.competitionName}
              managerAwards={liveManagerAwards}
              monthlyAwards={liveMonthlyAwards}
              records={liveRecords}
              userClubId={userClub.id}
              onInspectPlayer={onInspectPlayer}
            />
          )}
        </div>
      )}

      {/* =====================================================================
          MODE 2: SPECIFIC SAVED HISTORICAL YEAR (2026, 2027, 2028...)
         ===================================================================== */}
      {typeof selectedPeriod === 'number' && selectedYearData && (
        <div className="space-y-5">
          {/* Year Banner */}
          <div className="bg-[#0d1526] border border-amber-500/35 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-amber-400">
                Arquivo Histórico Oficial · Temporada {selectedYearData.year}
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-white mt-0.5">
                {selectedYearData.bestXIEntry?.competitionName || 'Gala Oficial da Temporada'} ·{' '}
                {selectedYearData.year}
              </h3>
              <div className="text-xs text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                <span>
                  Registro definitivo salvo em{' '}
                  {selectedYearData.bestXIEntry?.recordedAtDate ||
                    selectedYearData.ballonDor?.awardedAtDate ||
                    `31/12/${selectedYearData.year}`}
                </span>
              </div>
            </div>

            {selectedYearData.bestXIEntry &&
              selectedYearData.bestXIEntry.userClubAwardBonusPaid > 0 && (
                <div className="text-right font-mono tabular-nums">
                  <div className="text-[11px] text-slate-400">Bônus recebido pelo clube</div>
                  <div className="text-base font-black text-emerald-300 flex items-center justify-end gap-1.5">
                    <Wallet className="w-4 h-4 shrink-0" />
                    <span>+{formatBRL(selectedYearData.bestXIEntry.userClubAwardBonusPaid)}</span>
                  </div>
                </div>
              )}
          </div>

          {/* Hero 2-Column Split: Melhor Jogador do Ano + Melhor Time da Temporada */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {/* Melhor Jogador do Ano (Bola de Ouro + Craque da Liga) */}
            <div className="bg-[#0d1526] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Crown className="w-4 h-4 shrink-0" />
                    <span>Melhor Jogador do Mundo · Bola de Ouro {selectedYearData.year}</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Exclusivo 1ª Divisão · Peso por liga e títulos
                  </span>
                </div>

                {selectedYearData.ballonDor ? (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        inspectPlayerById(
                          selectedYearData.ballonDor!.winner.clubId,
                          selectedYearData.ballonDor!.winner.playerId
                        )
                      }
                      className="w-full text-left flex items-center justify-between gap-3 group cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {clubsByIdMap.get(selectedYearData.ballonDor.winner.clubId) && (
                          <ClubCrest
                            club={clubsByIdMap.get(selectedYearData.ballonDor.winner.clubId)!}
                            size="md"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-lg font-extrabold text-white group-hover:text-amber-300 transition-colors truncate">
                            {selectedYearData.ballonDor.winner.playerName}
                          </div>
                          <div className="text-xs text-slate-300 truncate">
                            {selectedYearData.ballonDor.winner.clubShortName} ·{' '}
                            {selectedYearData.ballonDor.winner.leagueLabel}
                          </div>
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="text-base font-black text-amber-300">
                          OVR {selectedYearData.ballonDor.winner.overall}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {selectedYearData.ballonDor.winner.goals}G{' '}
                          {selectedYearData.ballonDor.winner.assists}A
                        </div>
                      </div>
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800/70 text-xs">
                      <button
                        type="button"
                        onClick={() =>
                          inspectPlayerById(
                            selectedYearData.ballonDor!.silver.clubId,
                            selectedYearData.ballonDor!.silver.playerId
                          )
                        }
                        className="text-left hover:text-white text-slate-300 transition-colors cursor-pointer truncate"
                      >
                        <span className="text-slate-500 font-mono mr-1.5">2º</span>
                        <strong className="text-slate-200">
                          {selectedYearData.ballonDor.silver.playerName}
                        </strong>{' '}
                        <span className="text-slate-400">
                          ({selectedYearData.ballonDor.silver.clubShortName})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          inspectPlayerById(
                            selectedYearData.ballonDor!.bronze.clubId,
                            selectedYearData.ballonDor!.bronze.playerId
                          )
                        }
                        className="text-left hover:text-white text-slate-300 transition-colors cursor-pointer truncate"
                      >
                        <span className="text-slate-500 font-mono mr-1.5">3º</span>
                        <strong className="text-slate-200">
                          {selectedYearData.ballonDor.bronze.playerName}
                        </strong>{' '}
                        <span className="text-slate-400">
                          ({selectedYearData.ballonDor.bronze.clubShortName})
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Bola de Ouro Mundial não registrada para {selectedYearData.year}.
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-800/80">
                <div className="text-[11px] font-semibold text-sky-400 mb-1.5">
                  Craque da Temporada (Liga)
                </div>
                {selectedYearData.bestXIEntry?.playerOfTheSeason ? (
                  <button
                    type="button"
                    onClick={() =>
                      inspectPlayerById(
                        selectedYearData.bestXIEntry!.playerOfTheSeason!.clubId,
                        selectedYearData.bestXIEntry!.playerOfTheSeason!.playerId
                      )
                    }
                    className="w-full flex items-center justify-between gap-3 text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {clubsByIdMap.get(
                        selectedYearData.bestXIEntry.playerOfTheSeason.clubId
                      ) && (
                        <ClubCrest
                          club={
                            clubsByIdMap.get(
                              selectedYearData.bestXIEntry.playerOfTheSeason.clubId
                            )!
                          }
                          size="sm"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white group-hover:text-sky-300 transition-colors truncate">
                          {selectedYearData.bestXIEntry.playerOfTheSeason.playerName}
                          {selectedYearData.bestXIEntry.playerOfTheSeason.userWon && (
                            <span className="ml-1.5 text-xs text-emerald-400">(Seu Clube)</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 font-mono tabular-nums truncate">
                          {selectedYearData.bestXIEntry.playerOfTheSeason.clubShortName} ·{' '}
                          {selectedYearData.bestXIEntry.playerOfTheSeason.goals}G{' '}
                          {selectedYearData.bestXIEntry.playerOfTheSeason.assists}A ·{' '}
                          {selectedYearData.bestXIEntry.playerOfTheSeason.motmCount} MOTM
                        </div>
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-base font-black text-amber-300 shrink-0">
                      {selectedYearData.bestXIEntry.playerOfTheSeason.avgRating.toFixed(2)}
                    </span>
                  </button>
                ) : (
                  <p className="text-xs text-slate-500">Sem registro de Craque da Liga neste ano.</p>
                )}
              </div>
            </div>

            {/* Melhor Time da Temporada + Melhor Técnico */}
            <div className="bg-[#0d1526] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 shrink-0" />
                  <span>Melhor Time da Temporada · {selectedYearData.year}</span>
                </div>

                {selectedYearData.resolvedBestTeam ? (
                  <button
                    type="button"
                    onClick={() => onInspectClub?.(selectedYearData.resolvedBestTeam!.clubId)}
                    className="w-full text-left flex items-center justify-between gap-3 group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {clubsByIdMap.get(selectedYearData.resolvedBestTeam.clubId) && (
                        <ClubCrest
                          club={clubsByIdMap.get(selectedYearData.resolvedBestTeam.clubId)!}
                          size="md"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-lg font-extrabold text-white group-hover:text-emerald-300 transition-colors truncate">
                          {selectedYearData.resolvedBestTeam.clubName}
                          {selectedYearData.resolvedBestTeam.userWon && (
                            <span className="ml-2 text-xs text-emerald-400">(Seu Clube)</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-300 font-mono tabular-nums">
                          {selectedYearData.resolvedBestTeam.played > 0
                            ? `${selectedYearData.resolvedBestTeam.won}V ${selectedYearData.resolvedBestTeam.drawn}E ${selectedYearData.resolvedBestTeam.lost}D · ${selectedYearData.resolvedBestTeam.goalsFor} GP / ${selectedYearData.resolvedBestTeam.goalsAgainst} GC`
                            : 'Campeão oficial da temporada'}
                        </div>
                      </div>
                    </div>
                    {selectedYearData.resolvedBestTeam.points > 0 && (
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="text-lg font-black text-emerald-300">
                          {selectedYearData.resolvedBestTeam.points} pts
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {selectedYearData.resolvedBestTeam.played} jogos
                        </div>
                      </div>
                    )}
                  </button>
                ) : (
                  <p className="text-xs text-slate-500">
                    Clube campeão não registrado para {selectedYearData.year}.
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-800/80">
                <div className="text-[11px] font-semibold text-sky-400 mb-1.5">
                  Melhor Técnico da Temporada
                </div>
                {selectedYearData.bestXIEntry?.bestManager ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {clubsByIdMap.get(selectedYearData.bestXIEntry.bestManager.clubId) && (
                        <ClubCrest
                          club={
                            clubsByIdMap.get(selectedYearData.bestXIEntry.bestManager.clubId)!
                          }
                          size="sm"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">
                          {selectedYearData.bestXIEntry.bestManager.managerName}
                          {selectedYearData.bestXIEntry.bestManager.userWon && (
                            <span className="ml-1.5 text-xs text-emerald-400">(Você)</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 font-mono tabular-nums truncate">
                          {selectedYearData.bestXIEntry.bestManager.clubShortName} ·{' '}
                          {selectedYearData.bestXIEntry.bestManager.points} pts
                        </div>
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-base font-black text-sky-300 shrink-0">
                      {selectedYearData.bestXIEntry.bestManager.winRatePct}%
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Sem registro de Melhor Técnico para este ano.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Saved Manager Vote Record for that Year (if the user voted) */}
          {selectedYearData.managerVote && (
            <div className="bg-[#0d1526] border border-sky-500/30 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="font-bold text-sky-400 flex items-center gap-1.5">
                  <Vote className="w-3.5 h-3.5 shrink-0" />
                  <span>Seu Voto de Técnico na Gala de {selectedYearData.year}</span>
                </div>
                <div className="text-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1">
                  {selectedYearData.managerVote.leagueMvpBallot.length > 0 && (
                    <span>
                      Craque da Liga:{' '}
                      <strong className="text-white">
                        {selectedYearData.managerVote.leagueMvpBallot
                          .map((b, i) => `${i + 1}º ${b.playerName}`)
                          .join(' · ')}
                      </strong>
                    </span>
                  )}
                  {selectedYearData.managerVote.ballonDorBallot.length > 0 && (
                    <span>
                      Bola de Ouro:{' '}
                      <strong className="text-white">
                        {selectedYearData.managerVote.ballonDorBallot
                          .map((b, i) => `${i + 1}º ${b.playerName}`)
                          .join(' · ')}
                      </strong>
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4-Column Individual Honors for the Archived Year */}
          {selectedYearData.bestXIEntry && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {selectedYearData.bestXIEntry.topScorer && (
                <button
                  type="button"
                  onClick={() =>
                    inspectPlayerById(
                      selectedYearData.bestXIEntry!.topScorer!.clubId,
                      selectedYearData.bestXIEntry!.topScorer!.playerId
                    )
                  }
                  className="bg-[#0d1526] border border-slate-800 hover:border-slate-700 rounded-xl p-4 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-emerald-400">Artilheiro</span>
                    <span className="font-mono tabular-nums font-bold text-white">
                      {selectedYearData.bestXIEntry.topScorer.goals} gols
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white truncate mt-2">
                    {selectedYearData.bestXIEntry.topScorer.playerName}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                    {selectedYearData.bestXIEntry.topScorer.clubShortName} ·{' '}
                    {selectedYearData.bestXIEntry.topScorer.matches}J
                  </div>
                </button>
              )}

              {selectedYearData.bestXIEntry.topAssister && (
                <button
                  type="button"
                  onClick={() =>
                    inspectPlayerById(
                      selectedYearData.bestXIEntry!.topAssister!.clubId,
                      selectedYearData.bestXIEntry!.topAssister!.playerId
                    )
                  }
                  className="bg-[#0d1526] border border-slate-800 hover:border-slate-700 rounded-xl p-4 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-sky-400">Rei das Assistências</span>
                    <span className="font-mono tabular-nums font-bold text-white">
                      {selectedYearData.bestXIEntry.topAssister.assists} assist.
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white truncate mt-2">
                    {selectedYearData.bestXIEntry.topAssister.playerName}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                    {selectedYearData.bestXIEntry.topAssister.clubShortName} ·{' '}
                    {selectedYearData.bestXIEntry.topAssister.matches}J
                  </div>
                </button>
              )}

              {selectedYearData.bestXIEntry.bestGoalkeeper && (
                <button
                  type="button"
                  onClick={() =>
                    inspectPlayerById(
                      selectedYearData.bestXIEntry!.bestGoalkeeper!.clubId,
                      selectedYearData.bestXIEntry!.bestGoalkeeper!.playerId
                    )
                  }
                  className="bg-[#0d1526] border border-slate-800 hover:border-slate-700 rounded-xl p-4 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-cyan-400">Melhor Goleiro</span>
                    <span className="font-mono tabular-nums font-bold text-white">
                      {selectedYearData.bestXIEntry.bestGoalkeeper.cleanSheets} no zero
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white truncate mt-2">
                    {selectedYearData.bestXIEntry.bestGoalkeeper.playerName}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                    {selectedYearData.bestXIEntry.bestGoalkeeper.clubShortName} · Nota{' '}
                    {selectedYearData.bestXIEntry.bestGoalkeeper.avgRating.toFixed(1)}
                  </div>
                </button>
              )}

              {selectedYearData.bestXIEntry.revelationU21 && (
                <button
                  type="button"
                  onClick={() =>
                    inspectPlayerById(
                      selectedYearData.bestXIEntry!.revelationU21!.clubId,
                      selectedYearData.bestXIEntry!.revelationU21!.playerId
                    )
                  }
                  className="bg-[#0d1526] border border-slate-800 hover:border-slate-700 rounded-xl p-4 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-amber-400">Revelação Sub-21</span>
                    <span className="font-mono tabular-nums font-bold text-white">
                      Nota {selectedYearData.bestXIEntry.revelationU21.avgRating.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white truncate mt-2">
                    {selectedYearData.bestXIEntry.revelationU21.playerName}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                    {selectedYearData.bestXIEntry.revelationU21.clubShortName} ·{' '}
                    {selectedYearData.bestXIEntry.revelationU21.age} anos
                  </div>
                </button>
              )}
            </div>
          )}

          {/* Archived Best XI Tactical Pitch + Table */}
          {selectedYearData.bestXIEntry && (
            <BestXITacticalPitch
              slots={selectedYearData.bestXIEntry.bestXI}
              clubsByIdMap={clubsByIdMap}
              userClub={userClub}
              seasonLabel={String(selectedYearData.year)}
              competitionName={selectedYearData.bestXIEntry.competitionName}
              onSelectPlayerId={inspectPlayerById}
            />
          )}

          {/* Archived Brasileirão / Division Individual Awards */}
          {selectedYearData.divAwards.length > 0 && (
            <div className="bg-[#0d1526] border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Medal className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Premiações Oficiais por Divisão · {selectedYearData.year}</span>
              </div>
              <div className="divide-y divide-slate-800/70">
                {selectedYearData.divAwards.map((aw) => (
                  <div
                    key={aw.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-amber-300">{aw.awardTitle}</span>
                      <span className="text-slate-500 mx-1.5">·</span>
                      <span className="text-slate-400">{aw.competition}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => inspectPlayerById(aw.clubId, aw.playerId)}
                      className="text-right hover:text-sky-300 transition-colors cursor-pointer"
                    >
                      <span className="font-bold text-white">{aw.playerName}</span>
                      <span className="text-slate-400 ml-1.5">
                        ({aw.clubName}) · {aw.statHighlight}
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          MODE 3: ALL-YEARS CHRONOLOGICAL TIMELINE + ALL-TIME HALL OF FAME + YEAR COMPARATOR
         ===================================================================== */}
      {selectedPeriod === 'timeline' && (
        <div className="space-y-5">
          {/* All-Time Multi-Season Rankings (shows once >=1 year is archived) */}
          {archivedYears.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Maiores Vencedores da Bola de Ouro */}
              <div className="bg-[#0d1526] border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="text-sm font-bold text-white flex items-center gap-2 pb-2.5 border-b border-slate-800">
                  <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Maiores Bolas de Ouro</span>
                </div>
                {allTimeStats.topBallonDorWinners.length === 0 ? (
                  <p className="text-xs text-slate-500">Nenhuma Bola de Ouro arquivada ainda.</p>
                ) : (
                  <div className="space-y-2">
                    {allTimeStats.topBallonDorWinners.map((w, idx) => (
                      <button
                        key={`at_bd_${w.playerId}`}
                        type="button"
                        onClick={() => inspectPlayerById(w.clubId, w.playerId)}
                        className="w-full flex items-center justify-between gap-2 text-xs text-left py-1.5 hover:text-amber-300 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-slate-500 mr-2">{idx + 1}º</span>
                          <span className="font-bold text-white">{w.playerName}</span>
                          <span className="text-slate-400 ml-1.5">
                            ({w.years.sort((a, b) => a - b).join(', ')})
                          </span>
                        </div>
                        <span className="font-mono tabular-nums font-black text-amber-300 shrink-0">
                          {w.count}x
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Recordistas no Melhor 11 */}
              <div className="bg-[#0d1526] border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="text-sm font-bold text-white flex items-center gap-2 pb-2.5 border-b border-slate-800">
                  <Star className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Recordistas no Melhor 11</span>
                </div>
                {allTimeStats.topBestXIAppearances.length === 0 ? (
                  <p className="text-xs text-slate-500">Nenhum Melhor 11 arquivado ainda.</p>
                ) : (
                  <div className="space-y-2">
                    {allTimeStats.topBestXIAppearances.map((p, idx) => (
                      <button
                        key={`at_xi_${p.playerId}`}
                        type="button"
                        onClick={() => inspectPlayerById(p.clubId, p.playerId)}
                        className="w-full flex items-center justify-between gap-2 text-xs text-left py-1.5 hover:text-sky-300 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <span className="font-mono text-slate-500 mr-2">{idx + 1}º</span>
                          <span className="font-bold text-white">{p.playerName}</span>
                          <span className="text-slate-400 ml-1.5">({p.clubShortName})</span>
                        </div>
                        <span className="font-mono tabular-nums font-bold text-sky-300 shrink-0">
                          {p.count}x XI
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Clubes Mais Premiados da Era */}
              <div className="bg-[#0d1526] border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="text-sm font-bold text-white flex items-center gap-2 pb-2.5 border-b border-slate-800">
                  <Trophy className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Clubes Mais Premiados</span>
                </div>
                {allTimeStats.topClubs.length === 0 ? (
                  <p className="text-xs text-slate-500">Sem clubes arquivados ainda.</p>
                ) : (
                  <div className="space-y-2.5">
                    {allTimeStats.topClubs.map((c) => {
                      const clubObj = clubsByIdMap.get(c.clubId);
                      const maxTotal = allTimeStats.topClubs[0]?.total || 1;
                      const pct = Math.max(15, Math.round((c.total / maxTotal) * 100));
                      const isMine = c.clubId === userClub.id;
                      return (
                        <div key={`at_cl_${c.clubId}`} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              {clubObj && <ClubCrest club={clubObj} size="xs" />}
                              <span
                                className={`font-bold truncate ${
                                  isMine ? 'text-emerald-300' : 'text-white'
                                }`}
                              >
                                {c.clubShortName}
                                {isMine ? ' (Você)' : ''}
                              </span>
                            </div>
                            <span className="font-mono tabular-nums text-slate-300 shrink-0">
                              {c.bestXISlots} XI · {c.majorHonors} prêmios
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isMine ? 'bg-emerald-400' : 'bg-sky-400/75'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Year-vs-Year Side-by-Side Comparison (unlocks automatically when 2+ years are archived) */}
          {archivedYears.length >= 2 && (
            <div className="bg-[#0d1526] border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <ArrowLeftRight className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Comparar Duas Temporadas Lado a Lado</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <select
                    aria-label="Primeira temporada para comparação"
                    value={compareYearA ?? archivedYears[0]}
                    onChange={(e) => setCompareYearA(Number(e.target.value))}
                    className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono text-white cursor-pointer"
                  >
                    {archivedYears.map((yr) => (
                      <option key={`ca_${yr}`} value={yr}>
                        Temporada {yr}
                      </option>
                    ))}
                  </select>
                  <span className="text-slate-500 font-bold">vs</span>
                  <select
                    aria-label="Segunda temporada para comparação"
                    value={compareYearB ?? archivedYears[1]}
                    onChange={(e) => setCompareYearB(Number(e.target.value))}
                    className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 font-mono text-white cursor-pointer"
                  >
                    {archivedYears.map((yr) => (
                      <option key={`cb_${yr}`} value={yr}>
                        Temporada {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {(() => {
                const yrA = compareYearA ?? archivedYears[0];
                const yrB = compareYearB ?? archivedYears[1];
                const a = resolveYearBundle(yrA);
                const b = resolveYearBundle(yrB);
                const rows = [
                  {
                    label: 'Bola de Ouro (Mundo)',
                    left: a.ballonDor
                      ? `${a.ballonDor.winner.playerName} (${a.ballonDor.winner.clubShortName})`
                      : '—',
                    right: b.ballonDor
                      ? `${b.ballonDor.winner.playerName} (${b.ballonDor.winner.clubShortName})`
                      : '—',
                  },
                  {
                    label: 'Craque da Liga',
                    left: a.bestXIEntry?.playerOfTheSeason
                      ? `${a.bestXIEntry.playerOfTheSeason.playerName} (${a.bestXIEntry.playerOfTheSeason.avgRating.toFixed(2)})`
                      : '—',
                    right: b.bestXIEntry?.playerOfTheSeason
                      ? `${b.bestXIEntry.playerOfTheSeason.playerName} (${b.bestXIEntry.playerOfTheSeason.avgRating.toFixed(2)})`
                      : '—',
                  },
                  {
                    label: 'Melhor Time',
                    left: a.resolvedBestTeam?.clubName || '—',
                    right: b.resolvedBestTeam?.clubName || '—',
                  },
                  {
                    label: 'Artilheiro',
                    left: a.bestXIEntry?.topScorer
                      ? `${a.bestXIEntry.topScorer.playerName} (${a.bestXIEntry.topScorer.goals}G)`
                      : '—',
                    right: b.bestXIEntry?.topScorer
                      ? `${b.bestXIEntry.topScorer.playerName} (${b.bestXIEntry.topScorer.goals}G)`
                      : '—',
                  },
                  {
                    label: 'Melhor Técnico',
                    left: a.bestXIEntry?.bestManager
                      ? `${a.bestXIEntry.bestManager.managerName} (${a.bestXIEntry.bestManager.winRatePct}%)`
                      : '—',
                    right: b.bestXIEntry?.bestManager
                      ? `${b.bestXIEntry.bestManager.managerName} (${b.bestXIEntry.bestManager.winRatePct}%)`
                      : '—',
                  },
                  {
                    label: `Atletas do ${userClub.shortName} no Melhor 11`,
                    left: `${(a.bestXIEntry?.bestXI || []).filter((s) => s.clubId === userClub.id).length}/11`,
                    right: `${(b.bestXIEntry?.bestXI || []).filter((s) => s.clubId === userClub.id).length}/11`,
                  },
                ];
                return (
                  <div className="divide-y divide-slate-800/70 text-xs">
                    <div className="grid grid-cols-3 gap-3 pb-2 text-[11px] font-mono text-slate-400">
                      <span>Categoria</span>
                      <span className="text-amber-300 font-bold">{yrA}</span>
                      <span className="text-sky-300 font-bold">{yrB}</span>
                    </div>
                    {rows.map((r) => (
                      <div key={r.label} className="grid grid-cols-3 gap-3 py-2.5">
                        <span className="text-slate-400 font-medium">{r.label}</span>
                        <span className="font-semibold text-white">{r.left}</span>
                        <span className="font-semibold text-white">{r.right}</span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Chronological Table of Every Saved Year */}
          <div className="bg-[#0d1526] border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Linha do Tempo de Todos os Anos Salvos
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Clique em qualquer temporada para ver o Melhor 11 em campo ou assistir novamente à Gala daquele ano.
                </p>
              </div>
              <span className="font-mono tabular-nums text-xs text-slate-400">
                {archivedYears.length}{' '}
                {archivedYears.length === 1 ? 'temporada arquivada' : 'temporadas arquivadas'}
              </span>
            </div>

            {archivedYears.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Award className="w-10 h-10 text-amber-400/80 mx-auto" />
                <h4 className="text-sm font-bold text-white">
                  Nenhuma temporada encerrada arquivada ainda
                </h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                  Ao concluir a temporada {gameState.currentSeasonYear}, o Melhor Jogador do Ano, o Melhor Time, o Melhor 11 em campo e a Bola de Ouro Mundial serão gravados permanentemente aqui ano após ano.
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedPeriod('live');
                    }}
                    className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                  >
                    Ver corrida ao vivo de {gameState.currentSeasonYear}
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenGalaForLive}
                    className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Prévia da Gala {gameState.currentSeasonYear}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-[11px] text-slate-400 bg-slate-950/60 border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Ano</th>
                      <th className="py-3 px-3">Bola de Ouro (Mundo)</th>
                      <th className="py-3 px-3">Craque da Liga</th>
                      <th className="py-3 px-3">Melhor Time</th>
                      <th className="py-3 px-3">Artilheiro</th>
                      <th className="py-3 px-3">Melhor Técnico</th>
                      <th className="py-3 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {archivedYears.map((yr) => {
                      const xi = bestXIHistory.find((e) => e.year === yr);
                      const bd = worldBallonDorHistory.find((b) => b.year === yr);
                      const hist = seasonHistoryArchive.find((h) => h.year === yr);
                      const histComp =
                        hist?.competitions?.find(
                          (c) => c.competitionId === primaryComp.competitionId
                        ) ||
                        hist?.competitions?.find((c) => c.competitionId === 'serie_a') ||
                        hist?.competitions?.[0];
                      const bestClubName =
                        xi?.bestTeam?.clubShortName ||
                        histComp?.championClubShortName ||
                        histComp?.championClubName ||
                        '—';
                      return (
                        <tr
                          key={`tl_${yr}`}
                          onClick={() => {
                            soundEngine.playClick();
                            setSelectedPeriod(yr);
                          }}
                          className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                        >
                          <td className="py-3 px-4 font-mono tabular-nums font-black text-amber-300">
                            {yr}
                          </td>
                          <td className="py-3 px-3">
                            {bd ? (
                              <div>
                                <div className="font-bold text-white">{bd.winner.playerName}</div>
                                <div className="text-[11px] text-slate-400">
                                  {bd.winner.clubShortName} · {bd.winner.goals}G{' '}
                                  {bd.winner.assists}A
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            {xi?.playerOfTheSeason ? (
                              <div>
                                <div className="font-bold text-white">
                                  {xi.playerOfTheSeason.playerName}
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                                  {xi.playerOfTheSeason.clubShortName} · Nota{' '}
                                  {xi.playerOfTheSeason.avgRating.toFixed(2)}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-semibold text-emerald-300">{bestClubName}</div>
                            {xi?.competitionName && (
                              <div className="text-[11px] text-slate-500 truncate max-w-[140px]">
                                {xi.competitionName}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            {xi?.topScorer ? (
                              <div>
                                <div className="font-semibold text-white">
                                  {xi.topScorer.playerName}
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                                  {xi.topScorer.goals} gols ({xi.topScorer.clubShortName})
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            {xi?.bestManager ? (
                              <div>
                                <div className="font-semibold text-white">
                                  {xi.bestManager.managerName}
                                </div>
                                <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                                  {xi.bestManager.clubShortName} · {xi.bestManager.winRatePct}%
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-3">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenGalaForArchivedYear(yr);
                                }}
                                className="text-amber-400 hover:text-amber-300 font-semibold cursor-pointer inline-flex items-center gap-1"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                <span>Gala</span>
                              </button>
                              <span className="inline-flex items-center gap-0.5 text-sky-400 font-semibold">
                                <span>Melhor 11</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Interactive Gala Ceremony Modal */}
      {galaModalPayload && (
        <AwardsGalaCeremonyModal
          payload={galaModalPayload}
          clubsByIdMap={clubsByIdMap}
          userClubId={userClub.id}
          onClose={() => setGalaModalPayload(null)}
          onInspectPlayerById={(clubId, playerId) => {
            setGalaModalPayload(null);
            inspectPlayerById(clubId, playerId);
          }}
        />
      )}

      {/* Interactive Head-to-Head Player Comparison Modal */}
      {headToHeadPair && (
        <StatsHeadToHeadModal
          leftEntry={headToHeadPair.left}
          rightEntry={headToHeadPair.right}
          competitionName={primaryComp.competitionName}
          onSwap={() =>
            setHeadToHeadPair((prev) =>
              prev ? { left: prev.right, right: prev.left } : null
            )
          }
          onInspectPlayer={(entry) => {
            setHeadToHeadPair(null);
            onInspectPlayer?.(entry.player, entry.club);
          }}
          onClose={() => setHeadToHeadPair(null)}
        />
      )}
    </div>
  );
};
