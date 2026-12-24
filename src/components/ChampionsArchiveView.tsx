import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Crown,
  Filter,
  LayoutGrid,
  List,
  Medal,
  Search,
  Shield,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import {
  Club,
  GameSave,
  SeasonCompetitionArchive,
  SeasonCompetitionStandingRow,
  SeasonHistoryRecord,
  SeasonTeamOfTheYearSlot,
} from '../types/game';
import {
  getUnifiedSeasonHistoryRecords,
  resolveCompetitionCountryMeta,
} from '../utils/seasonHistoryEngine';
import { withWorldGuestClubs } from '../utils/intercontinentalEngine';
import { ClubCrest } from './ClubCrest';

interface ChampionsArchiveViewProps {
  gameState: GameSave;
  userClub: Club;
  onInspectClub: (clubId: string) => void;
  onInspectPlayer?: (playerId: string, clubId?: string) => void;
  onOpenUserSquad?: () => void;
}

type ViewMode = 'COMPETITION_DETAIL' | 'ALL_CHAMPIONS';
type TotyDisplayMode = 'LIST' | 'PITCH';

interface FlatCompetitionSeasonEntry {
  key: string;
  recordId: string;
  seasonYear: number;
  seasonLabel: string;
  continentScope: SeasonHistoryRecord['continentScope'];
  isLivePreview: boolean;
  countryKey: string;
  countryLabel: string;
  countryFlag: string;
  competitionId: string;
  competitionName: string;
  shortName: string;
  format: 'LEAGUE' | 'KNOCKOUT';
  comp: SeasonCompetitionArchive;
  record: SeasonHistoryRecord;
}

const COUNTRY_PRIORITY: Record<string, number> = {
  brazil: 1,
  conmebol: 2,
  world: 3,
  europe_continental: 4,
  england: 5,
  spain: 6,
  italy: 7,
  germany: 8,
  france: 9,
  portugal: 10,
  argentina: 11,
  netherlands: 12,
};

const COMP_PRIORITY: Record<string, number> = {
  serie_a: 1,
  serie_b: 2,
  serie_c: 3,
  serie_d: 4,
  copa_brasil: 5,
  supercopa_brasil: 6,
  copa_nordeste: 7,
  copa_verde: 8,
  libertadores: 1,
  sulamericana: 2,
  recopa_sulamericana: 3,
  super_mundial_clubes: 1,
  intercontinental: 2,
  champions_league: 1,
  europa_league: 2,
  conference_league: 3,
  uefa_supercup: 4,
  eng_premier: 1,
  eng_championship: 2,
  eng_league_one: 3,
  eng_league_two: 4,
  eng_fa_cup: 5,
  eng_efl_cup: 6,
  eng_community_shield: 7,
  esp_laliga: 1,
  esp_laliga2: 2,
  esp_copa_del_rey: 3,
  esp_supercopa: 4,
  ita_serie_a: 1,
  ita_serie_b: 2,
  ita_coppa_italia: 3,
  ita_supercoppa: 4,
  ger_bundesliga: 1,
  ger_bundesliga2: 2,
  ger_dfb_pokal: 3,
  ger_supercup: 4,
  fra_ligue1: 1,
  fra_ligue2: 2,
  fra_coupe_de_france: 3,
  fra_trophee_champions: 4,
  por_primeira: 1,
  por_liga2: 2,
  por_taca_portugal: 2,
  por_taca_liga: 3,
  por_supertaca: 4,
  ned_eerste: 2,
  bel_challenger_pro: 2,
};

function inferCompetitionFormat(comp: SeasonCompetitionArchive): 'LEAGUE' | 'KNOCKOUT' {
  if (comp.format) return comp.format;
  if (comp.finalDetails && comp.finalDetails.legs.length > 0) return 'KNOCKOUT';
  if (comp.tier === 'COPA' || comp.tier === 'CONTINENTAL' || comp.tier === 'MUNDIAL' || comp.tier === 'ESTADUAL') {
    return 'KNOCKOUT';
  }
  if (comp.competitionId === 'serie_d') return 'KNOCKOUT';
  return 'LEAGUE';
}

function formatDateBr(dateStr?: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/**
 * Fallback builder for older saved seasons that predate per-competition `teamOfTheYear`.
 * Reconstructs a clean 11-player lineup from `comp.playerStats` so the Brasfoot view is always populated.
 */
function buildFallbackTotyFromPlayerStats(
  comp: SeasonCompetitionArchive
): SeasonTeamOfTheYearSlot[] {
  const stats = comp.playerStats;
  if (!stats || stats.length === 0) return [];

  const sorted = [...stats].sort((a, b) => {
    const scoreA = a.goals * 4.5 + a.assists * 3.2 + a.avgRating * 5 + a.overall * 0.8;
    const scoreB = b.goals * 4.5 + b.assists * 3.2 + b.avgRating * 5 + b.overall * 0.8;
    return scoreB - scoreA;
  });

  const used = new Set<string>();
  const pick = (
    primary: (s: (typeof sorted)[number]) => boolean,
    fallback: (s: (typeof sorted)[number]) => boolean
  ) => {
    const p = sorted.find((s) => !used.has(s.playerId) && primary(s));
    if (p) {
      used.add(p.playerId);
      return p;
    }
    const f = sorted.find((s) => !used.has(s.playerId) && fallback(s));
    if (f) {
      used.add(f.playerId);
      return f;
    }
    const anyLeft = sorted.find((s) => !used.has(s.playerId));
    if (anyLeft) {
      used.add(anyLeft.playerId);
      return anyLeft;
    }
    return null;
  };

  const defs = [
    { slotId: 'GK', slotLabel: 'GOL', pitchX: 50, pitchY: 88, p: (s: (typeof sorted)[number]) => s.position === 'GK', f: (s: (typeof sorted)[number]) => s.position === 'GK' },
    { slotId: 'RB', slotLabel: 'LD', pitchX: 84, pitchY: 67, p: (s: (typeof sorted)[number]) => s.detailedRole === 'LAT', f: (s: (typeof sorted)[number]) => s.position === 'DF' },
    { slotId: 'CB1', slotLabel: 'ZD', pitchX: 62, pitchY: 72, p: (s: (typeof sorted)[number]) => s.detailedRole === 'ZAG', f: (s: (typeof sorted)[number]) => s.position === 'DF' },
    { slotId: 'CB2', slotLabel: 'ZE', pitchX: 38, pitchY: 72, p: (s: (typeof sorted)[number]) => s.detailedRole === 'ZAG', f: (s: (typeof sorted)[number]) => s.position === 'DF' },
    { slotId: 'LB', slotLabel: 'LE', pitchX: 16, pitchY: 67, p: (s: (typeof sorted)[number]) => s.detailedRole === 'LAT', f: (s: (typeof sorted)[number]) => s.position === 'DF' },
    { slotId: 'CDM', slotLabel: 'VOL', pitchX: 50, pitchY: 53, p: (s: (typeof sorted)[number]) => s.detailedRole === 'VOL', f: (s: (typeof sorted)[number]) => s.position === 'MF' },
    { slotId: 'CM1', slotLabel: 'MC', pitchX: 28, pitchY: 42, p: (s: (typeof sorted)[number]) => s.detailedRole === 'MEI' || s.detailedRole === 'VOL', f: (s: (typeof sorted)[number]) => s.position === 'MF' },
    { slotId: 'CM2', slotLabel: 'MEI', pitchX: 72, pitchY: 42, p: (s: (typeof sorted)[number]) => s.detailedRole === 'MEI', f: (s: (typeof sorted)[number]) => s.position === 'MF' },
    { slotId: 'LW', slotLabel: 'AE', pitchX: 20, pitchY: 20, p: (s: (typeof sorted)[number]) => s.position === 'FW', f: (s: (typeof sorted)[number]) => s.position === 'MF' },
    { slotId: 'ST', slotLabel: 'CA', pitchX: 50, pitchY: 14, p: (s: (typeof sorted)[number]) => s.position === 'FW', f: (s: (typeof sorted)[number]) => s.position === 'MF' },
    { slotId: 'RW', slotLabel: 'AD', pitchX: 80, pitchY: 20, p: (s: (typeof sorted)[number]) => s.position === 'FW', f: (s: (typeof sorted)[number]) => s.position === 'MF' },
  ];

  const slots: SeasonTeamOfTheYearSlot[] = [];
  for (const def of defs) {
    const chosen = pick(def.p, def.f);
    if (!chosen) continue;
    slots.push({
      slotId: def.slotId,
      slotLabel: def.slotLabel,
      pitchX: def.pitchX,
      pitchY: def.pitchY,
      playerId: chosen.playerId,
      playerName: chosen.playerName,
      position: chosen.position,
      detailedRole: chosen.detailedRole,
      age: 25,
      overall: chosen.overall,
      clubId: chosen.clubId,
      clubName: chosen.clubName,
      clubShortName: chosen.clubShortName,
      clubColors: chosen.clubColors || { primary: '#1e293b', secondary: '#0f172a', text: '#f8fafc' },
      goals: chosen.goals,
      assists: chosen.assists,
      matches: chosen.matchesPlayed,
      seasonRating: Math.round(chosen.avgRating * 10) / 10,
      isPlayerOfTheYear: comp.bestPlayer?.playerId === chosen.playerId,
      isTopScorer: Boolean(comp.topScorer?.playerId === chosen.playerId && chosen.goals > 0),
    });
  }
  return slots;
}

export const ChampionsArchiveView: React.FC<ChampionsArchiveViewProps> = ({
  gameState,
  userClub,
  onInspectClub,
  onInspectPlayer,
  onOpenUserSquad,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('COMPETITION_DETAIL');
  const [totyDisplayMode, setTotyDisplayMode] = useState<TotyDisplayMode>('LIST');
  const [showGroupStandingsInCup, setShowGroupStandingsInCup] = useState(false);

  // Filters for "Todos os Campeões por Ano"
  const [allYearFilter, setAllYearFilter] = useState<string>('ALL');
  const [allCountryFilter, setAllCountryFilter] = useState<string>('ALL');
  const [allCompFilter, setAllCompFilter] = useState<string>('ALL');
  const [allSearch, setAllSearch] = useState<string>('');
  const [onlyDecided, setOnlyDecided] = useState<boolean>(false);

  const allClubsMap = useMemo(() => {
    const map = new Map<string, Club>();
    for (const c of withWorldGuestClubs(gameState.clubs)) {
      map.set(c.id, c);
    }
    return map;
  }, [gameState.clubs]);

  const unifiedRecords = useMemo(() => {
    return getUnifiedSeasonHistoryRecords(gameState).allSeasons;
  }, [gameState]);

  // Flatten every competition across every archived & live season
  const allEntries = useMemo<FlatCompetitionSeasonEntry[]>(() => {
    const list: FlatCompetitionSeasonEntry[] = [];
    const seenKeys = new Set<string>();

    for (const rec of unifiedRecords) {
      for (const comp of rec.competitions) {
        const entryKey = `${rec.id}__${comp.competitionId}`;
        if (seenKeys.has(entryKey)) continue;
        seenKeys.add(entryKey);

        const resolvedMeta =
          comp.countryKey && comp.countryLabel && comp.countryFlag
            ? {
                countryKey: comp.countryKey,
                countryLabel: comp.countryLabel,
                countryFlag: comp.countryFlag,
              }
            : resolveCompetitionCountryMeta(
                comp.competitionId,
                comp.region,
                comp.competitionName
              );

        list.push({
          key: entryKey,
          recordId: rec.id,
          seasonYear: rec.year,
          seasonLabel: rec.seasonLabel,
          continentScope: rec.continentScope,
          isLivePreview: Boolean(rec.isLivePreview),
          countryKey: resolvedMeta.countryKey,
          countryLabel: resolvedMeta.countryLabel,
          countryFlag: resolvedMeta.countryFlag,
          competitionId: comp.competitionId,
          competitionName: comp.competitionName,
          shortName: comp.shortName,
          format: inferCompetitionFormat(comp),
          comp,
          record: rec,
        });
      }
    }

    // Sort newest season first, then by country & competition priority
    list.sort((a, b) => {
      if (b.seasonYear !== a.seasonYear) return b.seasonYear - a.seasonYear;
      if (a.isLivePreview !== b.isLivePreview) return a.isLivePreview ? 1 : -1;
      const cPrioA = COUNTRY_PRIORITY[a.countryKey] ?? 99;
      const cPrioB = COUNTRY_PRIORITY[b.countryKey] ?? 99;
      if (cPrioA !== cPrioB) return cPrioA - cPrioB;
      const compPrioA = COMP_PRIORITY[a.competitionId] ?? 50;
      const compPrioB = COMP_PRIORITY[b.competitionId] ?? 50;
      if (compPrioA !== compPrioB) return compPrioA - compPrioB;
      return a.competitionName.localeCompare(b.competitionName);
    });

    return list;
  }, [unifiedRecords]);

  // Unique countries for Selector 1
  const availableCountries = useMemo(() => {
    const map = new Map<string, { key: string; label: string; flag: string; count: number }>();
    for (const e of allEntries) {
      const existing = map.get(e.countryKey);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(e.countryKey, {
          key: e.countryKey,
          label: e.countryLabel,
          flag: e.countryFlag,
          count: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => {
      const pa = COUNTRY_PRIORITY[a.key] ?? 99;
      const pb = COUNTRY_PRIORITY[b.key] ?? 99;
      if (pa !== pb) return pa - pb;
      return a.label.localeCompare(b.label);
    });
  }, [allEntries]);

  // Default country & competition based on user's current club/division
  const defaultSelection = useMemo(() => {
    const userLeagueCompId =
      userClub.division === 'A'
        ? 'serie_a'
        : userClub.division === 'B'
        ? 'serie_b'
        : userClub.division === 'C'
        ? 'serie_c'
        : userClub.division === 'D'
        ? 'serie_d'
        : userClub.division;

    const matchingUserComp = allEntries.find((e) => e.competitionId === userLeagueCompId);
    if (matchingUserComp) {
      return {
        countryKey: matchingUserComp.countryKey,
        competitionId: matchingUserComp.competitionId,
        seasonLabel: matchingUserComp.seasonLabel,
      };
    }
    const first = allEntries[0];
    return {
      countryKey: first?.countryKey || 'brazil',
      competitionId: first?.competitionId || 'serie_a',
      seasonLabel: first?.seasonLabel || String(gameState.currentSeasonYear),
    };
  }, [allEntries, userClub.division, gameState.currentSeasonYear]);

  const [selectedCountryKey, setSelectedCountryKey] = useState<string>(defaultSelection.countryKey);
  const [selectedCompetitionId, setSelectedCompetitionId] = useState<string>(defaultSelection.competitionId);
  const [selectedSeasonLabel, setSelectedSeasonLabel] = useState<string>(defaultSelection.seasonLabel);

  // Competitions available inside selectedCountryKey (Selector 2)
  const competitionsForCountry = useMemo(() => {
    const map = new Map<
      string,
      { competitionId: string; competitionName: string; shortName: string; format: 'LEAGUE' | 'KNOCKOUT' }
    >();
    for (const e of allEntries) {
      if (e.countryKey !== selectedCountryKey) continue;
      if (!map.has(e.competitionId)) {
        map.set(e.competitionId, {
          competitionId: e.competitionId,
          competitionName: e.competitionName,
          shortName: e.shortName,
          format: e.format,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => {
      const pa = COMP_PRIORITY[a.competitionId] ?? 50;
      const pb = COMP_PRIORITY[b.competitionId] ?? 50;
      if (pa !== pb) return pa - pb;
      return a.competitionName.localeCompare(b.competitionName);
    });
  }, [allEntries, selectedCountryKey]);

  // Keep selectedCompetitionId valid when country changes
  useEffect(() => {
    if (
      competitionsForCountry.length > 0 &&
      !competitionsForCountry.some((c) => c.competitionId === selectedCompetitionId)
    ) {
      setSelectedCompetitionId(competitionsForCountry[0].competitionId);
    }
  }, [competitionsForCountry, selectedCompetitionId]);

  // Seasons available for selectedCompetitionId (Selector 3)
  const seasonsForCompetition = useMemo(() => {
    return allEntries
      .filter((e) => e.competitionId === selectedCompetitionId)
      .sort((a, b) => b.seasonYear - a.seasonYear || (a.isLivePreview ? 1 : -1));
  }, [allEntries, selectedCompetitionId]);

  // Keep selectedSeasonLabel valid when competition changes
  useEffect(() => {
    if (
      seasonsForCompetition.length > 0 &&
      !seasonsForCompetition.some((s) => s.seasonLabel === selectedSeasonLabel)
    ) {
      // Prefer the most recent decided season if available, else newest season
      const latestDecided = seasonsForCompetition.find((s) => s.comp.isDecided);
      setSelectedSeasonLabel(latestDecided?.seasonLabel || seasonsForCompetition[0].seasonLabel);
    }
  }, [seasonsForCompetition, selectedSeasonLabel]);

  // Reset cup group-table toggle when changing competition/season
  useEffect(() => {
    setShowGroupStandingsInCup(false);
  }, [selectedCompetitionId, selectedSeasonLabel]);

  const activeEntry = useMemo(() => {
    return (
      seasonsForCompetition.find((s) => s.seasonLabel === selectedSeasonLabel) ||
      seasonsForCompetition[0] ||
      allEntries[0] ||
      null
    );
  }, [seasonsForCompetition, selectedSeasonLabel, allEntries]);

  // Effective Team of the Year for the selected competition + year
  const activeToty = useMemo<{
    slots: SeasonTeamOfTheYearSlot[];
    sourceLabel: string;
  }>(() => {
    if (!activeEntry) return { slots: [], sourceLabel: '' };
    if (activeEntry.comp.teamOfTheYear && activeEntry.comp.teamOfTheYear.length > 0) {
      return {
        slots: activeEntry.comp.teamOfTheYear,
        sourceLabel: `Seleção Oficial · ${activeEntry.comp.shortName} ${activeEntry.seasonLabel}`,
      };
    }
    const rebuilt = buildFallbackTotyFromPlayerStats(activeEntry.comp);
    if (rebuilt.length >= 7) {
      return {
        slots: rebuilt,
        sourceLabel: `Seleção do Campeonato · ${activeEntry.comp.shortName} ${activeEntry.seasonLabel}`,
      };
    }
    if (activeEntry.record.teamOfTheYear && activeEntry.record.teamOfTheYear.length > 0) {
      return {
        slots: activeEntry.record.teamOfTheYear,
        sourceLabel: `Time do Ano Geral · ${activeEntry.seasonLabel}`,
      };
    }
    return { slots: [], sourceLabel: '' };
  }, [activeEntry]);

  // Distinct years & competitions for Mode 2 ("Todos os Campeões por Ano")
  const allSeasonLabels = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of allEntries) {
      if (!map.has(e.seasonLabel)) {
        map.set(e.seasonLabel, e.seasonYear);
      }
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]))
      .map(([label]) => label);
  }, [allEntries]);

  const allCompetitionFilterOptions = useMemo(() => {
    const map = new Map<string, { id: string; label: string; countryKey: string }>();
    for (const e of allEntries) {
      if (allCountryFilter !== 'ALL' && e.countryKey !== allCountryFilter) continue;
      if (!map.has(e.competitionId)) {
        map.set(e.competitionId, {
          id: e.competitionId,
          label: e.competitionName,
          countryKey: e.countryKey,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => {
      const pa = COMP_PRIORITY[a.id] ?? 50;
      const pb = COMP_PRIORITY[b.id] ?? 50;
      if (pa !== pb) return pa - pb;
      return a.label.localeCompare(b.label);
    });
  }, [allEntries, allCountryFilter]);

  const filteredAllChampions = useMemo(() => {
    const q = allSearch.trim().toLowerCase();
    return allEntries.filter((e) => {
      if (onlyDecided && !e.comp.isDecided) return false;
      if (allYearFilter !== 'ALL' && e.seasonLabel !== allYearFilter) return false;
      if (allCountryFilter !== 'ALL' && e.countryKey !== allCountryFilter) return false;
      if (allCompFilter !== 'ALL' && e.competitionId !== allCompFilter) return false;
      if (q) {
        const hay = `${e.competitionName} ${e.shortName} ${e.countryLabel} ${e.comp.championClubName} ${e.comp.runnerUpClubName} ${e.comp.topScorer?.playerName || ''} ${e.seasonLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allEntries, onlyDecided, allYearFilter, allCountryFilter, allCompFilter, allSearch]);

  const handleOpenClub = (clubId?: string) => {
    if (!clubId) return;
    if (clubId === userClub.id && onOpenUserSquad) {
      onOpenUserSquad();
      return;
    }
    onInspectClub(clubId);
  };

  const handleSelectEntryForDetail = (entry: FlatCompetitionSeasonEntry) => {
    setSelectedCountryKey(entry.countryKey);
    setSelectedCompetitionId(entry.competitionId);
    setSelectedSeasonLabel(entry.seasonLabel);
    setViewMode('COMPETITION_DETAIL');
  };

  const resolveClubObj = (
    clubId?: string,
    fallbackName?: string,
    fallbackShort?: string,
    fallbackColors?: { primary: string; secondary: string; text: string }
  ) => {
    if (clubId && allClubsMap.has(clubId)) {
      return allClubsMap.get(clubId)!;
    }
    if (!fallbackName) return null;
    return {
      name: fallbackName,
      shortName: fallbackShort || fallbackName,
      initials: (fallbackShort || fallbackName).slice(0, 3).toUpperCase(),
      colors: fallbackColors || { primary: '#1e293b', secondary: '#0f172a', text: '#f8fafc' },
      logoUrl: undefined,
    };
  };

  const decidedCountTotal = useMemo(
    () => allEntries.filter((e) => e.comp.isDecided).length,
    [allEntries]
  );

  // Helper for standings zone color indicator
  const getStandingRankClass = (row: SeasonCompetitionStandingRow, totalRows: number, competitionId: string) => {
    if (row.rank === 1) return 'text-[#7ee259] font-extrabold';
    const isNationalTopLeague =
      competitionId === 'serie_a' ||
      competitionId === 'eng_premier' ||
      competitionId === 'esp_laliga' ||
      competitionId === 'ita_serie_a' ||
      competitionId === 'ger_bundesliga' ||
      competitionId === 'fra_ligue1';
    if (isNationalTopLeague && row.rank <= 4) return 'text-sky-400 font-bold';
    if (totalRows >= 16 && row.rank > totalRows - 4) return 'text-rose-400 font-bold';
    return 'text-slate-400 font-semibold';
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#7ee259]/12 border border-[#7ee259]/25 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-[#7ee259]" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
                Campeões, Time do Ano &amp; Finais
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Galeria histórica por país, campeonato e temporada — com seleção dos 11 ideais, tabela final ou placar da decisão.
              </p>
            </div>
          </div>

          {/* Primary 2-mode segmented toggle */}
          <div className="flex items-center gap-1.5 bg-[#090b0f] p-1 rounded-xl border border-white/[0.08] self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('COMPETITION_DETAIL')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                viewMode === 'COMPETITION_DETAIL'
                  ? 'bg-[#7ee259] text-[#081206]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              Time do Ano &amp; Final
            </button>
            <button
              type="button"
              onClick={() => setViewMode('ALL_CHAMPIONS')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                viewMode === 'ALL_CHAMPIONS'
                  ? 'bg-[#7ee259] text-[#081206]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Medal className="w-3.5 h-3.5" />
              Todos os Campeões ({decidedCountTotal > 0 ? decidedCountTotal : allEntries.length})
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* MODE 1: BRASFOOT-INSPIRED 3-SELECTOR + TIME DO ANO + TABLE / FINAL    */}
      {/* ===================================================================== */}
      {viewMode === 'COMPETITION_DETAIL' && (
        <div className="space-y-4">
          {/* 3 Clean Selectors (País -> Campeonato -> Ano) */}
          <div className="obsidian-panel rounded-2xl p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* 1. País / Âmbito */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  País / Âmbito
                </label>
                <div className="relative">
                  <select
                    value={selectedCountryKey}
                    onChange={(e) => setSelectedCountryKey(e.target.value)}
                    className="w-full appearance-none bg-[#090b0f] border border-white/[0.12] hover:border-white/[0.22] focus:border-[#7ee259] rounded-xl px-3.5 py-2.5 pr-9 text-sm font-bold text-white outline-none transition-colors cursor-pointer"
                  >
                    {availableCountries.map((c) => (
                      <option key={c.key} value={c.key} className="bg-[#11141b] text-white">
                        {c.flag} {c.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* 2. Campeonato / Divisão */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Campeonato / Divisão
                </label>
                <div className="relative">
                  <select
                    value={selectedCompetitionId}
                    onChange={(e) => setSelectedCompetitionId(e.target.value)}
                    className="w-full appearance-none bg-[#090b0f] border border-white/[0.12] hover:border-white/[0.22] focus:border-[#7ee259] rounded-xl px-3.5 py-2.5 pr-9 text-sm font-bold text-white outline-none transition-colors cursor-pointer"
                  >
                    {competitionsForCountry.map((comp) => (
                      <option key={comp.competitionId} value={comp.competitionId} className="bg-[#11141b] text-white">
                        {comp.competitionName}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* 3. Ano / Temporada */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Temporada / Ano
                </label>
                <div className="relative">
                  <select
                    value={selectedSeasonLabel}
                    onChange={(e) => setSelectedSeasonLabel(e.target.value)}
                    className="w-full appearance-none bg-[#090b0f] border border-white/[0.12] hover:border-white/[0.22] focus:border-[#7ee259] rounded-xl px-3.5 py-2.5 pr-9 text-sm font-bold text-white tabular-nums outline-none transition-colors cursor-pointer"
                  >
                    {seasonsForCompetition.map((s) => (
                      <option key={s.key} value={s.seasonLabel} className="bg-[#11141b] text-white">
                        {s.seasonLabel} {!s.comp.isDecided ? '(Em andamento)' : '✓'}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Quick Year Pills when multiple seasons exist */}
            {seasonsForCompetition.length > 1 && (
              <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-white/[0.06] overflow-x-auto pb-0.5">
                <span className="text-[11px] font-semibold text-slate-500 mr-1 whitespace-nowrap">
                  Edições:
                </span>
                {seasonsForCompetition.map((s) => {
                  const isActive = s.seasonLabel === selectedSeasonLabel;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => setSelectedSeasonLabel(s.seasonLabel)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-[#7ee259] text-[#081206]'
                          : 'bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    >
                      {s.seasonLabel}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {activeEntry ? (
            <>
              {/* Champion Summary Banner */}
              <div className="obsidian-panel rounded-2xl p-4 sm:p-5">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  {/* Champion Club */}
                  <div className="lg:col-span-5 flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => handleOpenClub(activeEntry.comp.championClubId)}
                      className="shrink-0 hover:scale-105 transition-transform"
                      title="Ver detalhes do clube"
                    >
                      <ClubCrest
                        club={resolveClubObj(
                          activeEntry.comp.championClubId,
                          activeEntry.comp.championClubName,
                          activeEntry.comp.championClubShortName,
                          activeEntry.comp.championColors
                        )}
                        size="xl"
                      />
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
                        <span className="text-[#7ee259]">
                          {activeEntry.comp.isDecided
                            ? 'Campeão'
                            : activeEntry.format === 'LEAGUE'
                            ? 'Líder Atual'
                            : 'Em Disputa'}
                        </span>
                        <span className="text-slate-600">·</span>
                        <span className="text-slate-400 tabular-nums">
                          {activeEntry.countryFlag} {activeEntry.seasonLabel}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenClub(activeEntry.comp.championClubId)}
                        className="text-left text-xl sm:text-2xl font-black text-white hover:text-[#7ee259] transition-colors truncate block max-w-full"
                      >
                        {activeEntry.comp.championClubName}
                      </button>
                      <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                        {activeEntry.comp.campaignSummary || 'Temporada registrada'}
                      </p>
                    </div>
                  </div>

                  {/* Runner-up & Top Scorer / Craque */}
                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="bg-[#090b0f] border border-white/[0.06] rounded-xl p-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Vice-Campeão
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenClub(activeEntry.comp.runnerUpClubId)}
                        className="mt-1.5 flex items-center gap-2 text-left w-full group"
                      >
                        {activeEntry.comp.runnerUpClubId && (
                          <ClubCrest
                            club={resolveClubObj(
                              activeEntry.comp.runnerUpClubId,
                              activeEntry.comp.runnerUpClubName
                            )}
                            size="xs"
                          />
                        )}
                        <span className="text-xs font-bold text-slate-200 group-hover:text-white truncate">
                          {activeEntry.comp.runnerUpClubName || 'A definir'}
                        </span>
                      </button>
                    </div>

                    <div className="bg-[#090b0f] border border-white/[0.06] rounded-xl p-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Artilheiro
                      </div>
                      {activeEntry.comp.topScorer ? (
                        <button
                          type="button"
                          onClick={() =>
                            onInspectPlayer?.(
                              activeEntry.comp.topScorer!.playerId,
                              activeEntry.comp.topScorer!.clubId
                            )
                          }
                          className="mt-1 text-left w-full group"
                        >
                          <div className="text-xs font-bold text-white group-hover:text-[#7ee259] truncate">
                            ⚽ {activeEntry.comp.topScorer.playerName}
                          </div>
                          <div className="text-[11px] text-slate-400 tabular-nums truncate">
                            {activeEntry.comp.topScorer.goals} gols · {activeEntry.comp.topScorer.clubShortName}
                          </div>
                        </button>
                      ) : (
                        <div className="mt-1.5 text-xs text-slate-500">Sem gols registrados</div>
                      )}
                    </div>

                    <div className="bg-[#090b0f] border border-white/[0.06] rounded-xl p-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Craque da Edição
                      </div>
                      {activeEntry.comp.bestPlayer ? (
                        <button
                          type="button"
                          onClick={() =>
                            onInspectPlayer?.(
                              activeEntry.comp.bestPlayer!.playerId,
                              activeEntry.comp.bestPlayer!.clubId
                            )
                          }
                          className="mt-1 text-left w-full group"
                        >
                          <div className="text-xs font-bold text-white group-hover:text-[#7ee259] truncate">
                            ★ {activeEntry.comp.bestPlayer.playerName}
                          </div>
                          <div className="text-[11px] text-slate-400 tabular-nums truncate">
                            {activeEntry.comp.bestPlayer.clubShortName} · {activeEntry.comp.bestPlayer.statHighlight}
                          </div>
                        </button>
                      ) : (
                        <div className="mt-1.5 text-xs text-slate-500">Em definição</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* MAIN 2-COLUMN SECTION: TIME DO ANO + CLASSIFICAÇÃO FINAL / GRANDE FINAL */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* LEFT COLUMN (6 cols): TIME DO ANO (Brasfoot clean list + pitch toggle) */}
                <div className="lg:col-span-6 obsidian-panel rounded-2xl overflow-hidden">
                  <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-black text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#7ee259]" />
                        Time do Ano
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {activeToty.sourceLabel || `${activeEntry.comp.competitionName} · ${activeEntry.seasonLabel}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 bg-[#090b0f] p-0.5 rounded-lg border border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => setTotyDisplayMode('LIST')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap flex items-center gap-1 transition-colors ${
                          totyDisplayMode === 'LIST'
                            ? 'bg-[#7ee259] text-[#081206]'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <List className="w-3.5 h-3.5" />
                        Lista
                      </button>
                      <button
                        type="button"
                        onClick={() => setTotyDisplayMode('PITCH')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap flex items-center gap-1 transition-colors ${
                          totyDisplayMode === 'PITCH'
                            ? 'bg-[#7ee259] text-[#081206]'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                        Campo
                      </button>
                    </div>
                  </div>

                  {activeToty.slots.length === 0 ? (
                    <div className="p-8 text-center">
                      <Users className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                      <p className="text-sm font-bold text-slate-300">
                        Time do Ano ainda não formado
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Assim que as partidas desta competição forem disputadas, os 11 melhores aparecerão aqui.
                      </p>
                    </div>
                  ) : totyDisplayMode === 'LIST' ? (
                    <div className="divide-y divide-white/[0.05]">
                      {/* Clean column header */}
                      <div className="grid grid-cols-12 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-[#090b0f]/60">
                        <div className="col-span-2">Pos</div>
                        <div className="col-span-5">Jogador</div>
                        <div className="col-span-3">Clube</div>
                        <div className="col-span-2 text-right">Nota / G</div>
                      </div>

                      {activeToty.slots.map((slot) => {
                        const isTopScorer =
                          slot.isTopScorer ||
                          (activeEntry.comp.topScorer?.playerId === slot.playerId && slot.goals > 0);
                        const isUserPlayer = slot.clubId === userClub.id;
                        return (
                          <div
                            key={`${slot.slotId}_${slot.playerId}`}
                            className={`grid grid-cols-12 items-center px-4 py-2.5 transition-colors hover:bg-white/[0.03] ${
                              isUserPlayer ? 'bg-[#7ee259]/[0.05]' : ''
                            }`}
                          >
                            {/* Brasfoot-style green/lime role code */}
                            <div className="col-span-2">
                              <span className="font-mono text-xs font-black text-[#7ee259] tracking-wide">
                                {slot.slotLabel}
                              </span>
                            </div>

                            {/* Player Name + Soccer Ball for Artilheiro + Star for Craque */}
                            <div className="col-span-5 min-w-0 pr-2">
                              <button
                                type="button"
                                onClick={() => onInspectPlayer?.(slot.playerId, slot.clubId)}
                                className="flex items-center gap-1.5 text-left w-full group"
                              >
                                {isTopScorer && (
                                  <span
                                    title={`Artilheiro (${slot.goals} gols)`}
                                    className="text-sm leading-none shrink-0"
                                  >
                                    ⚽
                                  </span>
                                )}
                                <span className="text-sm font-bold text-slate-100 group-hover:text-[#7ee259] transition-colors truncate">
                                  {slot.playerName}
                                </span>
                                {slot.isPlayerOfTheYear && (
                                  <span
                                    title="Craque do Campeonato"
                                    className="text-amber-400 text-xs leading-none shrink-0"
                                  >
                                    ★
                                  </span>
                                )}
                              </button>
                            </div>

                            {/* Club crest + name */}
                            <div className="col-span-3 min-w-0 pr-2">
                              <button
                                type="button"
                                onClick={() => handleOpenClub(slot.clubId)}
                                className="flex items-center gap-1.5 text-left w-full group"
                              >
                                <ClubCrest
                                  club={resolveClubObj(
                                    slot.clubId,
                                    slot.clubName,
                                    slot.clubShortName,
                                    slot.clubColors
                                  )}
                                  size="xs"
                                />
                                <span
                                  className={`text-xs font-semibold truncate transition-colors ${
                                    isUserPlayer
                                      ? 'text-[#7ee259]'
                                      : 'text-slate-300 group-hover:text-white'
                                  }`}
                                >
                                  {slot.clubShortName || slot.clubName}
                                </span>
                              </button>
                            </div>

                            {/* Rating & Goals */}
                            <div className="col-span-2 text-right tabular-nums">
                              <span className="text-xs font-bold text-white">
                                {slot.seasonRating.toFixed(1)}
                              </span>
                              {slot.goals > 0 && (
                                <span className="text-[11px] text-slate-400 ml-1.5">
                                  {slot.goals}G
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Legend footer */}
                      <div className="px-4 py-2.5 bg-[#090b0f]/50 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                        <span>⚽ Artilheiro da competição</span>
                        <span>
                          <span className="text-amber-400">★</span> Craque da edição
                        </span>
                      </div>
                    </div>
                  ) : (
                    /* 2D Tactical Pitch Visualization */
                    <div className="p-4">
                      <div
                        className="relative w-full h-[430px] rounded-xl overflow-hidden border border-white/[0.1]"
                        style={{
                          background:
                            'repeating-linear-gradient(0deg, #0f2a17 0px, #0f2a17 38px, #13331d 38px, #13331d 76px)',
                        }}
                      >
                        {/* Pitch Lines */}
                        <div className="absolute inset-3 border border-white/20 rounded-lg pointer-events-none" />
                        <div className="absolute left-3 right-3 top-1/2 h-px bg-white/20 pointer-events-none" />
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border border-white/20 pointer-events-none" />
                        <div className="absolute left-1/2 top-3 -translate-x-1/2 w-40 h-14 border-b border-x border-white/20 pointer-events-none" />
                        <div className="absolute left-1/2 bottom-3 -translate-x-1/2 w-40 h-14 border-t border-x border-white/20 pointer-events-none" />

                        {activeToty.slots.map((slot) => {
                          const isTopScorer =
                            slot.isTopScorer ||
                            (activeEntry.comp.topScorer?.playerId === slot.playerId && slot.goals > 0);
                          return (
                            <button
                              key={`${slot.slotId}_${slot.playerId}`}
                              type="button"
                              onClick={() => onInspectPlayer?.(slot.playerId, slot.clubId)}
                              style={{ left: `${slot.pitchX}%`, top: `${slot.pitchY}%` }}
                              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group"
                            >
                              <div className="relative">
                                <ClubCrest
                                  club={resolveClubObj(
                                    slot.clubId,
                                    slot.clubName,
                                    slot.clubShortName,
                                    slot.clubColors
                                  )}
                                  size="sm"
                                  className="ring-2 ring-[#090b0f] group-hover:ring-[#7ee259] transition-all"
                                />
                                {isTopScorer && (
                                  <span className="absolute -top-1.5 -right-2 text-xs leading-none">
                                    ⚽
                                  </span>
                                )}
                                {slot.isPlayerOfTheYear && (
                                  <span className="absolute -top-1.5 -left-2 text-xs text-amber-400 leading-none">
                                    ★
                                  </span>
                                )}
                              </div>
                              <div className="mt-1 px-1.5 py-0.5 rounded bg-[#090b0f]/90 border border-white/15 text-center max-w-[96px]">
                                <div className="text-[10px] font-bold text-white truncate">
                                  {slot.playerName.split(' ').slice(-1)[0]}
                                </div>
                                <div className="text-[9px] font-mono text-[#7ee259] tabular-nums">
                                  {slot.slotLabel} · {slot.seasonRating.toFixed(1)}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN (6 cols): CLASSIFICAÇÃO FINAL (Ligas) OR A GRANDE FINAL (Mata-Mata) */}
                <div className="lg:col-span-6 obsidian-panel rounded-2xl overflow-hidden">
                  {activeEntry.format === 'LEAGUE' ? (
                    <>
                      <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-black text-white flex items-center gap-2">
                            <Trophy className="w-4 h-4 text-[#7ee259]" />
                            {activeEntry.comp.isDecided
                              ? 'Classificação Final'
                              : 'Classificação Atual'}
                          </h3>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {activeEntry.comp.competitionName} · {activeEntry.seasonLabel}
                          </p>
                        </div>
                        {activeEntry.comp.finalStandings && (
                          <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                            {activeEntry.comp.finalStandings.length} clubes
                          </span>
                        )}
                      </div>

                      {activeEntry.comp.finalStandings && activeEntry.comp.finalStandings.length > 0 ? (
                        <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                          <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 z-10 bg-[#0d1016] border-b border-white/[0.08]">
                              <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                <th className="py-2.5 pl-3.5 pr-1.5 w-8">#</th>
                                <th className="py-2.5 px-2">Clube</th>
                                <th className="py-2.5 px-1.5 text-center text-white">P</th>
                                <th className="py-2.5 px-1.5 text-center">J</th>
                                <th className="py-2.5 px-1.5 text-center">V</th>
                                <th className="py-2.5 px-1.5 text-center">E</th>
                                <th className="py-2.5 px-1.5 text-center">D</th>
                                <th className="py-2.5 px-1.5 text-center hidden sm:table-cell">GP</th>
                                <th className="py-2.5 px-1.5 text-center hidden sm:table-cell">GC</th>
                                <th className="py-2.5 pl-1.5 pr-3.5 text-right">SG</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.05] text-xs tabular-nums">
                              {activeEntry.comp.finalStandings.map((row) => {
                                const isUser = row.clubId === userClub.id;
                                const isChamp = row.rank === 1 && activeEntry.comp.isDecided;
                                return (
                                  <tr
                                    key={row.clubId}
                                    onClick={() => handleOpenClub(row.clubId)}
                                    className={`cursor-pointer transition-colors hover:bg-white/[0.04] ${
                                      isUser
                                        ? 'bg-[#7ee259]/[0.08]'
                                        : isChamp
                                        ? 'bg-amber-400/[0.05]'
                                        : ''
                                    }`}
                                  >
                                    <td
                                      className={`py-2 pl-3.5 pr-1.5 ${getStandingRankClass(
                                        row,
                                        activeEntry.comp.finalStandings!.length,
                                        activeEntry.competitionId
                                      )}`}
                                    >
                                      {row.rank}
                                    </td>
                                    <td className="py-2 px-2">
                                      <div className="flex items-center gap-2 min-w-0">
                                        <ClubCrest
                                          club={resolveClubObj(
                                            row.clubId,
                                            row.clubName,
                                            row.clubShortName,
                                            row.clubColors
                                          )}
                                          size="xs"
                                        />
                                        <span
                                          className={`font-bold truncate ${
                                            isUser
                                              ? 'text-[#7ee259]'
                                              : isChamp
                                              ? 'text-white'
                                              : 'text-slate-200'
                                          }`}
                                        >
                                          {row.clubName}
                                        </span>
                                        {isChamp && (
                                          <Trophy className="w-3 h-3 text-amber-400 shrink-0" />
                                        )}
                                      </div>
                                    </td>
                                    <td className="py-2 px-1.5 text-center font-black text-white">
                                      {row.points}
                                    </td>
                                    <td className="py-2 px-1.5 text-center text-slate-400">
                                      {row.played}
                                    </td>
                                    <td className="py-2 px-1.5 text-center text-slate-300">
                                      {row.won}
                                    </td>
                                    <td className="py-2 px-1.5 text-center text-slate-400">
                                      {row.drawn}
                                    </td>
                                    <td className="py-2 px-1.5 text-center text-slate-400">
                                      {row.lost}
                                    </td>
                                    <td className="py-2 px-1.5 text-center text-slate-400 hidden sm:table-cell">
                                      {row.goalsFor}
                                    </td>
                                    <td className="py-2 px-1.5 text-center text-slate-400 hidden sm:table-cell">
                                      {row.goalsAgainst}
                                    </td>
                                    <td
                                      className={`py-2 pl-1.5 pr-3.5 text-right font-semibold ${
                                        row.goalDifference > 0
                                          ? 'text-[#7ee259]'
                                          : row.goalDifference < 0
                                          ? 'text-rose-400'
                                          : 'text-slate-400'
                                      }`}
                                    >
                                      {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="p-6 text-center space-y-2">
                          <Shield className="w-8 h-8 text-slate-600 mx-auto" />
                          <p className="text-sm font-bold text-slate-300">
                            Tabela completa indisponível para esta temporada antiga
                          </p>
                          <p className="text-xs text-slate-500">
                            Campeão: <span className="text-white font-semibold">{activeEntry.comp.championClubName}</span> · Vice:{' '}
                            <span className="text-slate-300 font-semibold">{activeEntry.comp.runnerUpClubName}</span>
                          </p>
                        </div>
                      )}
                    </>
                  ) : (
                    /* KNOCKOUT / CUP: A GRANDE FINAL + SEMIFINAIS */
                    <>
                      <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-black text-white flex items-center gap-2">
                            <Swords className="w-4 h-4 text-[#7ee259]" />
                            A Grande Final
                          </h3>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {activeEntry.comp.competitionName} · {activeEntry.seasonLabel}
                          </p>
                        </div>
                        {activeEntry.comp.finalDetails?.aggregateText && (
                          <span className="text-xs font-bold text-[#7ee259] tabular-nums">
                            {activeEntry.comp.finalDetails.aggregateText}
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-4">
                        {activeEntry.comp.finalDetails && activeEntry.comp.finalDetails.legs.length > 0 ? (
                          activeEntry.comp.finalDetails.legs.map((leg) => {
                            const homeClubObj = resolveClubObj(
                              leg.homeClubId,
                              leg.homeClubName,
                              leg.homeClubShortName,
                              leg.homeColors
                            );
                            const awayClubObj = resolveClubObj(
                              leg.awayClubId,
                              leg.awayClubName,
                              leg.awayClubShortName,
                              leg.awayColors
                            );
                            const homeScorers = leg.scorers.filter((s) => s.isHomeTeam);
                            const awayScorers = leg.scorers.filter((s) => !s.isHomeTeam);
                            const hasPenalties =
                              leg.penaltiesHome !== undefined &&
                              leg.penaltiesAway !== undefined &&
                              leg.penaltiesHome !== leg.penaltiesAway;

                            return (
                              <div
                                key={leg.fixtureId}
                                className="bg-[#090b0f] border border-white/[0.08] rounded-xl p-4 space-y-3"
                              >
                                <div className="flex items-center justify-between text-[11px] text-slate-400">
                                  <span className="font-bold uppercase tracking-wider text-slate-300">
                                    {leg.label}
                                  </span>
                                  <span className="tabular-nums">
                                    {formatDateBr(leg.date)}
                                    {leg.stadiumName ? ` · ${leg.stadiumName}` : ''}
                                  </span>
                                </div>

                                {/* Scoreboard */}
                                <div className="grid grid-cols-11 items-center gap-2 py-1">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenClub(leg.homeClubId)}
                                    className="col-span-4 flex flex-col items-center gap-1.5 group"
                                  >
                                    <ClubCrest club={homeClubObj} size="lg" />
                                    <span
                                      className={`text-xs font-extrabold text-center leading-tight group-hover:text-[#7ee259] transition-colors ${
                                        activeEntry.comp.championClubId === leg.homeClubId
                                          ? 'text-white'
                                          : 'text-slate-300'
                                      }`}
                                    >
                                      {leg.homeClubShortName || leg.homeClubName}
                                    </span>
                                  </button>

                                  <div className="col-span-3 flex flex-col items-center justify-center">
                                    <div className="text-2xl sm:text-3xl font-black text-white tabular-nums tracking-tight">
                                      {leg.homeScore} <span className="text-slate-600 text-xl">-</span> {leg.awayScore}
                                    </div>
                                    {hasPenalties && (
                                      <div className="text-[11px] font-bold text-[#7ee259] tabular-nums mt-0.5">
                                        Pên: {leg.penaltiesHome} - {leg.penaltiesAway}
                                      </div>
                                    )}
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleOpenClub(leg.awayClubId)}
                                    className="col-span-4 flex flex-col items-center gap-1.5 group"
                                  >
                                    <ClubCrest club={awayClubObj} size="lg" />
                                    <span
                                      className={`text-xs font-extrabold text-center leading-tight group-hover:text-[#7ee259] transition-colors ${
                                        activeEntry.comp.championClubId === leg.awayClubId
                                          ? 'text-white'
                                          : 'text-slate-300'
                                      }`}
                                    >
                                      {leg.awayClubShortName || leg.awayClubName}
                                    </span>
                                  </button>
                                </div>

                                {/* Goal Scorers */}
                                {leg.scorers.length > 0 && (
                                  <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-white/[0.06] text-[11px]">
                                    <div className="space-y-1 text-right pr-2 border-r border-white/[0.06]">
                                      {homeScorers.length > 0 ? (
                                        homeScorers.map((g, idx) => (
                                          <div key={`${g.playerName}_${g.minute}_${idx}`} className="text-slate-300">
                                            <span className="font-semibold text-white">{g.playerName}</span>{' '}
                                            <span className="text-[#7ee259] tabular-nums">
                                              {g.minute}&apos;
                                              {g.isPenalty ? ' (P)' : g.isOwnGoal ? ' (GC)' : ''}
                                            </span>
                                          </div>
                                        ))
                                      ) : (
                                        <span className="text-slate-600">—</span>
                                      )}
                                    </div>
                                    <div className="space-y-1 text-left pl-1">
                                      {awayScorers.length > 0 ? (
                                        awayScorers.map((g, idx) => (
                                          <div key={`${g.playerName}_${g.minute}_${idx}`} className="text-slate-300">
                                            <span className="text-[#7ee259] tabular-nums">
                                              {g.minute}&apos;
                                              {g.isPenalty ? ' (P)' : g.isOwnGoal ? ' (GC)' : ''}
                                            </span>{' '}
                                            <span className="font-semibold text-white">{g.playerName}</span>
                                          </div>
                                        ))
                                      ) : (
                                        <span className="text-slate-600">—</span>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        ) : (
                          /* Fallback card when cup is still in progress or from older save */
                          <div className="bg-[#090b0f] border border-white/[0.08] rounded-xl p-5 text-center space-y-3">
                            <div className="flex items-center justify-center gap-6">
                              <div className="flex flex-col items-center gap-1.5">
                                <ClubCrest
                                  club={resolveClubObj(
                                    activeEntry.comp.championClubId,
                                    activeEntry.comp.championClubName,
                                    activeEntry.comp.championClubShortName,
                                    activeEntry.comp.championColors
                                  )}
                                  size="lg"
                                />
                                <span className="text-xs font-extrabold text-white">
                                  {activeEntry.comp.championClubShortName || activeEntry.comp.championClubName}
                                </span>
                                <span className="text-[10px] font-bold uppercase text-[#7ee259]">
                                  {activeEntry.comp.isDecided ? 'Campeão' : 'Destaque'}
                                </span>
                              </div>
                              <div className="text-center">
                                <div className="text-sm font-black text-slate-300 tabular-nums">
                                  {activeEntry.comp.campaignSummary || 'VS'}
                                </div>
                              </div>
                              <div className="flex flex-col items-center gap-1.5">
                                <ClubCrest
                                  club={resolveClubObj(
                                    activeEntry.comp.runnerUpClubId,
                                    activeEntry.comp.runnerUpClubName
                                  )}
                                  size="lg"
                                />
                                <span className="text-xs font-extrabold text-slate-300">
                                  {activeEntry.comp.runnerUpClubName || 'A definir'}
                                </span>
                                <span className="text-[10px] font-bold uppercase text-slate-500">
                                  {activeEntry.comp.isDecided ? 'Vice' : 'Rival'}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Semifinals Summary */}
                        {activeEntry.comp.finalDetails?.semifinals &&
                          activeEntry.comp.finalDetails.semifinals.length > 0 && (
                            <div className="space-y-2">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Caminho até a Final · Semifinais
                              </div>
                              <div className="grid grid-cols-1 gap-2">
                                {activeEntry.comp.finalDetails.semifinals.map((sf, i) => (
                                  <div
                                    key={`${sf.homeClubId}_${sf.awayClubId}_${i}`}
                                    className="bg-[#090b0f] border border-white/[0.06] rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => handleOpenClub(sf.homeClubId)}
                                      className={`font-bold truncate hover:text-[#7ee259] ${
                                        sf.winnerClubId === sf.homeClubId ? 'text-white' : 'text-slate-400'
                                      }`}
                                    >
                                      {sf.homeClubShortName}
                                    </button>
                                    <span className="font-mono text-xs font-black text-[#7ee259] tabular-nums shrink-0 px-2">
                                      {sf.scoreLabel}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenClub(sf.awayClubId)}
                                      className={`font-bold truncate text-right hover:text-[#7ee259] ${
                                        sf.winnerClubId === sf.awayClubId ? 'text-white' : 'text-slate-400'
                                      }`}
                                    >
                                      {sf.awayClubShortName}
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                        {/* Optional Group/League Phase Standings for Cups that have one */}
                        {activeEntry.comp.finalStandings &&
                          activeEntry.comp.finalStandings.length > 0 && (
                            <div className="pt-2 border-t border-white/[0.06]">
                              <button
                                type="button"
                                onClick={() => setShowGroupStandingsInCup((v) => !v)}
                                className="w-full flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white py-1.5"
                              >
                                <span>
                                  Classificação da Fase de Grupos / Liga ({activeEntry.comp.finalStandings.length} clubes)
                                </span>
                                <ChevronDown
                                  className={`w-4 h-4 transition-transform ${
                                    showGroupStandingsInCup ? 'rotate-180 text-[#7ee259]' : 'text-slate-500'
                                  }`}
                                />
                              </button>

                              {showGroupStandingsInCup && (
                                <div className="mt-2 overflow-x-auto max-h-72 overflow-y-auto rounded-xl border border-white/[0.06]">
                                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                                    <thead className="sticky top-0 bg-[#0d1016] text-[10px] font-bold uppercase text-slate-500">
                                      <tr>
                                        <th className="py-2 pl-3 pr-1">#</th>
                                        <th className="py-2 px-2">Clube</th>
                                        <th className="py-2 px-1.5 text-center text-white">P</th>
                                        <th className="py-2 px-1.5 text-center">J</th>
                                        <th className="py-2 px-1.5 text-center">V</th>
                                        <th className="py-2 pr-3 pl-1.5 text-right">SG</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/[0.05]">
                                      {activeEntry.comp.finalStandings.map((row) => (
                                        <tr
                                          key={row.clubId}
                                          onClick={() => handleOpenClub(row.clubId)}
                                          className="cursor-pointer hover:bg-white/[0.04]"
                                        >
                                          <td className="py-1.5 pl-3 pr-1 text-slate-400 font-semibold">
                                            {row.rank}
                                          </td>
                                          <td className="py-1.5 px-2">
                                            <div className="flex items-center gap-1.5">
                                              <ClubCrest
                                                club={resolveClubObj(
                                                  row.clubId,
                                                  row.clubName,
                                                  row.clubShortName,
                                                  row.clubColors
                                                )}
                                                size="xs"
                                              />
                                              <span className="font-semibold text-slate-200 truncate">
                                                {row.clubName}
                                              </span>
                                            </div>
                                          </td>
                                          <td className="py-1.5 px-1.5 text-center font-bold text-white">
                                            {row.points}
                                          </td>
                                          <td className="py-1.5 px-1.5 text-center text-slate-400">
                                            {row.played}
                                          </td>
                                          <td className="py-1.5 px-1.5 text-center text-slate-400">
                                            {row.won}
                                          </td>
                                          <td className="py-1.5 pr-3 pl-1.5 text-right text-slate-300">
                                            {row.goalDifference > 0
                                              ? `+${row.goalDifference}`
                                              : row.goalDifference}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="obsidian-panel rounded-2xl p-10 text-center">
              <Trophy className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-base font-bold text-white">Nenhum campeonato registrado ainda</p>
              <p className="text-xs text-slate-400 mt-1">
                Avance as rodadas da temporada para ver a classificação, finais e o Time do Ano.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 2: TODOS OS CAMPEÕES POR ANO (ALL COMPETITIONS MASTER TABLE)     */}
      {/* ===================================================================== */}
      {viewMode === 'ALL_CHAMPIONS' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="obsidian-panel rounded-2xl p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
              {/* Ano */}
              <div className="lg:col-span-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Ano / Temporada
                </label>
                <div className="relative">
                  <select
                    value={allYearFilter}
                    onChange={(e) => setAllYearFilter(e.target.value)}
                    className="w-full appearance-none bg-[#090b0f] border border-white/[0.12] focus:border-[#7ee259] rounded-xl px-3 py-2 pr-8 text-xs font-bold text-white tabular-nums outline-none"
                  >
                    <option value="ALL" className="bg-[#11141b]">
                      Todos os Anos
                    </option>
                    {allSeasonLabels.map((lbl) => (
                      <option key={lbl} value={lbl} className="bg-[#11141b]">
                        {lbl}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* País */}
              <div className="lg:col-span-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  País / Âmbito
                </label>
                <div className="relative">
                  <select
                    value={allCountryFilter}
                    onChange={(e) => {
                      setAllCountryFilter(e.target.value);
                      setAllCompFilter('ALL');
                    }}
                    className="w-full appearance-none bg-[#090b0f] border border-white/[0.12] focus:border-[#7ee259] rounded-xl px-3 py-2 pr-8 text-xs font-bold text-white outline-none"
                  >
                    <option value="ALL" className="bg-[#11141b]">
                      🌍 Todos os Países
                    </option>
                    {availableCountries.map((c) => (
                      <option key={c.key} value={c.key} className="bg-[#11141b]">
                        {c.flag} {c.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Campeonato */}
              <div className="lg:col-span-3">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Campeonato
                </label>
                <div className="relative">
                  <select
                    value={allCompFilter}
                    onChange={(e) => setAllCompFilter(e.target.value)}
                    className="w-full appearance-none bg-[#090b0f] border border-white/[0.12] focus:border-[#7ee259] rounded-xl px-3 py-2 pr-8 text-xs font-bold text-white outline-none"
                  >
                    <option value="ALL" className="bg-[#11141b]">
                      Todos os Campeonatos
                    </option>
                    {allCompetitionFilterOptions.map((c) => (
                      <option key={c.id} value={c.id} className="bg-[#11141b]">
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Busca */}
              <div className="lg:col-span-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Buscar clube / torneio
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={allSearch}
                    onChange={(e) => setAllSearch(e.target.value)}
                    placeholder="Ex: Flamengo, Serie A..."
                    className="w-full bg-[#090b0f] border border-white/[0.12] focus:border-[#7ee259] rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-500 outline-none"
                  />
                </div>
              </div>

              {/* Somente decididos toggle */}
              <div className="lg:col-span-2">
                <button
                  type="button"
                  onClick={() => setOnlyDecided((v) => !v)}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-colors ${
                    onlyDecided
                      ? 'bg-[#7ee259] text-[#081206] border-[#7ee259]'
                      : 'bg-[#090b0f] text-slate-300 border-white/[0.12] hover:border-white/[0.22]'
                  }`}
                >
                  {onlyDecided ? '✓ Só Decididos' : 'Mostrar Todos'}
                </button>
              </div>
            </div>
          </div>

          {/* Master Champions Table */}
          <div className="obsidian-panel rounded-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">
                Clique em qualquer linha para abrir o <span className="text-[#7ee259]">Time do Ano</span> e a{' '}
                <span className="text-white">Classificação / Final</span>
              </span>
              <span className="text-xs font-bold text-slate-400 tabular-nums">
                {filteredAllChampions.length} registros
              </span>
            </div>

            {filteredAllChampions.length === 0 ? (
              <div className="p-10 text-center">
                <Filter className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-300">
                  Nenhum campeonato encontrado com os filtros selecionados
                </p>
                {onlyDecided && (
                  <button
                    type="button"
                    onClick={() => setOnlyDecided(false)}
                    className="mt-3 px-3.5 py-1.5 rounded-lg bg-[#7ee259] text-[#081206] text-xs font-bold"
                  >
                    Incluir campeonatos em andamento
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#090b0f]/80 border-b border-white/[0.08] text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-2.5 pl-4 pr-2">Ano</th>
                      <th className="py-2.5 px-2">Campeonato</th>
                      <th className="py-2.5 px-2">Campeão / Líder</th>
                      <th className="py-2.5 px-2 hidden md:table-cell">Vice</th>
                      <th className="py-2.5 px-2 hidden lg:table-cell">Final / Campanha</th>
                      <th className="py-2.5 px-2 hidden xl:table-cell">Artilheiro</th>
                      <th className="py-2.5 pl-2 pr-4 text-right">Detalhes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-xs">
                    {filteredAllChampions.map((entry) => {
                      const isUserChamp = entry.comp.championClubId === userClub.id;
                      return (
                        <tr
                          key={entry.key}
                          onClick={() => handleSelectEntryForDetail(entry)}
                          className={`cursor-pointer transition-colors hover:bg-white/[0.04] ${
                            isUserChamp ? 'bg-[#7ee259]/[0.05]' : ''
                          }`}
                        >
                          <td className="py-2.5 pl-4 pr-2 font-mono font-bold text-slate-300 tabular-nums whitespace-nowrap">
                            {entry.seasonLabel}
                          </td>
                          <td className="py-2.5 px-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-sm shrink-0">{entry.countryFlag}</span>
                              <div className="min-w-0">
                                <div className="font-bold text-white truncate max-w-[220px]">
                                  {entry.competitionName}
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  {entry.countryLabel} · {entry.format === 'LEAGUE' ? 'Pontos Corridos' : 'Mata-Mata'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <ClubCrest
                                club={resolveClubObj(
                                  entry.comp.championClubId,
                                  entry.comp.championClubName,
                                  entry.comp.championClubShortName,
                                  entry.comp.championColors
                                )}
                                size="xs"
                              />
                              <div className="min-w-0">
                                <div
                                  className={`font-bold truncate max-w-[170px] ${
                                    isUserChamp ? 'text-[#7ee259]' : 'text-white'
                                  }`}
                                >
                                  {entry.comp.championClubName}
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  {entry.comp.isDecided ? 'Campeão' : 'Em andamento'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 hidden md:table-cell text-slate-300 font-semibold truncate max-w-[150px]">
                            {entry.comp.runnerUpClubName || '—'}
                          </td>
                          <td className="py-2.5 px-2 hidden lg:table-cell text-slate-400 tabular-nums truncate max-w-[200px]">
                            {entry.comp.campaignSummary || '—'}
                          </td>
                          <td className="py-2.5 px-2 hidden xl:table-cell text-slate-300 truncate max-w-[170px]">
                            {entry.comp.topScorer ? (
                              <span className="tabular-nums">
                                ⚽ {entry.comp.topScorer.playerName} ({entry.comp.topScorer.goals})
                              </span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                          <td className="py-2.5 pl-2 pr-4 text-right whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7ee259]">
                              Abrir
                              <ChevronRight className="w-3.5 h-3.5" />
                            </span>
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
    </div>
  );
};
