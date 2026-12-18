import React, { useEffect, useMemo, useState } from 'react';
import { Club, CompetitionType, DetailedRole, GameSave, Player } from '../types/game';
import {
  AggregatedPlayerStatRow,
  buildAllCompetitionsStatsDataset,
  CompetitionFullStatsData,
  CompetitionSeasonStatsBundle,
  CompetitionStatCategory,
  CompetitionStatsContinentFilter,
  CompetitionStatsKind,
  mergePlayerStatRows,
  rankStatRows,
  sumCompetitionSummaries,
} from '../utils/competitionStatsEngine';
import { usePlayerInspection } from '../context/PlayerInspectionContext';
import { soundEngine } from '../services/soundEngine';
import { buildPlayerCareerXRay } from '../utils/competitionAnalyticsEngine';
import {
  HeadToHeadCompareModal,
  PlayerCareerXRayModal,
} from './CompetitionStatsModals';
import {
  CompetitionClubStatsPanel,
  CompetitionRecordsPanel,
  GoldenBootPanel,
  ScorerRacePanel,
} from './CompetitionAnalyticsPanels';
import {
  ArrowRight,
  Award,
  BarChart3,
  ChevronRight,
  Crown,
  Flame,
  GitCompare,
  Globe,
  History,
  Search,
  Shield,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';

interface CompetitionStatsHubViewProps {
  gameState: GameSave;
  clubs: Club[];
  userClub: Club;
  initialCompetitionId?: string;
  onOpenCompetitionTable?: (comp: CompetitionType, estadualGroupName?: string) => void;
  onInspectClub?: (clubId: string) => void;
}

type HubViewMode = 'all_competitions' | 'individual' | 'golden_boot' | 'global_leaders';
type IndividualSubTab = 'players' | 'clubs' | 'records' | 'race';

const CONTINENT_TABS: Array<{ id: CompetitionStatsContinentFilter; label: string }> = [
  { id: 'ALL', label: 'Todos' },
  { id: 'CONTINENTAIS', label: 'Continentais' },
  { id: 'MUNDIAIS', label: 'Mundiais FIFA' },
  { id: 'BRASIL', label: 'Brasil' },
  { id: 'SULAMERICA', label: 'Sulamérica' },
  { id: 'EUROPA', label: 'Europa' },
  { id: 'AMERICA_NORTE', label: 'América do Norte' },
  { id: 'ASIA', label: 'Ásia & Eurásia' },
  { id: 'OCEANIA', label: 'Oceania' },
  { id: 'AFRICA', label: 'África' },
];

const KIND_TABS: Array<{ id: 'ALL' | CompetitionStatsKind; label: string }> = [
  { id: 'ALL', label: 'Todos os Tipos' },
  { id: 'LIGA', label: 'Ligas' },
  { id: 'COPA', label: 'Copas' },
  { id: 'CONTINENTAL', label: 'Continentais' },
  { id: 'ESTADUAL', label: 'Estaduais' },
];

const STAT_CATEGORY_TABS: Array<{ id: CompetitionStatCategory; label: string }> = [
  { id: 'goals', label: 'Artilharia' },
  { id: 'assists', label: 'Assistências' },
  { id: 'ga', label: 'G + A' },
  { id: 'rating', label: 'Melhores Notas' },
  { id: 'motm', label: 'Craques (MOTM)' },
  { id: 'goalkeepers', label: 'Goleiros' },
  { id: 'discipline', label: 'Disciplina' },
];

const ROLE_FILTERS: Array<{ id: 'ALL' | DetailedRole; label: string }> = [
  { id: 'ALL', label: 'Todas' },
  { id: 'GOL', label: 'GOL' },
  { id: 'LAT', label: 'LAT' },
  { id: 'ZAG', label: 'ZAG' },
  { id: 'VOL', label: 'VOL' },
  { id: 'MEI', label: 'MEI' },
  { id: 'ATA', label: 'ATA' },
];

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const EUROPA_CONTINENTAL_IDS = new Set<string>([
  'champions_league',
  'europa_league',
  'conference_league',
  'uefa_supercup',
]);

const SULAMERICA_CONTINENTAL_IDS = new Set<string>([
  'libertadores',
  'sulamericana',
  'recopa_sulamericana',
]);

const AMERICA_NORTE_CONTINENTAL_IDS = new Set<string>(['concacaf_champions']);
const ASIA_CONTINENTAL_IDS = new Set<string>(['afc_champions', 'afc_champions_2']);
const AFRICA_CONTINENTAL_IDS = new Set<string>(['caf_champions', 'caf_confederation']);
const MUNDIAIS_CONTINENTAL_IDS = new Set<string>([
  'copa_internacional',
  'super_mundial_clubes',
  'intercontinental',
]);

function matchesContinentFilter(
  item: { id: string; continent: Exclude<CompetitionStatsContinentFilter, 'ALL'> },
  filter: CompetitionStatsContinentFilter
): boolean {
  if (filter === 'ALL') return true;
  if (item.continent === filter) return true;
  if (filter === 'MUNDIAIS' && MUNDIAIS_CONTINENTAL_IDS.has(item.id)) return true;
  if (filter === 'EUROPA' && EUROPA_CONTINENTAL_IDS.has(item.id)) return true;
  if (filter === 'SULAMERICA' && SULAMERICA_CONTINENTAL_IDS.has(item.id)) return true;
  if (filter === 'AMERICA_NORTE' && AMERICA_NORTE_CONTINENTAL_IDS.has(item.id)) return true;
  if (filter === 'ASIA' && ASIA_CONTINENTAL_IDS.has(item.id)) return true;
  if (filter === 'AFRICA' && AFRICA_CONTINENTAL_IDS.has(item.id)) return true;
  return false;
}

const COMPETITION_SEARCH_ALIASES: Record<string, string> = {
  europa_league: 'liga europa uefa europa league uel',
  champions_league: 'liga dos campeoes champions league ucl uefa',
  conference_league: 'liga conferencia conference league uecl uefa',
  uefa_supercup: 'supercopa da europa uefa supercup',
  libertadores: 'copa libertadores conmebol',
  sulamericana: 'copa sul-americana sulamericana conmebol',
  recopa_sulamericana: 'recopa sul-americana conmebol',
  concacaf_champions: 'concachampions concacaf liga dos campeoes',
  afc_champions: 'champions da asia afc champions league elite',
  afc_champions_2: 'champions dois da asia afc champions league two acl2',
  caf_champions: 'champions da africa caf champions league liga dos campeoes africana',
  caf_confederation: 'copa das confederacoes da africa caf confederation cup',
  super_mundial_clubes: 'mundial de clubes fifa super mundial',
  intercontinental: 'copa intercontinental mundial fifa',
  serie_a: 'brasileirao serie a campeonato brasileiro',
  serie_b: 'brasileirao serie b campeonato brasileiro',
  serie_c: 'brasileirao serie c campeonato brasileiro',
  serie_d: 'brasileirao serie d campeonato brasileiro',
  copa_brasil: 'copa do brasil cdb',
  eng_premier: 'campeonato ingles premier league inglaterra',
  eng_championship: 'segunda divisao inglesa championship inglaterra',
  esp_laliga: 'campeonato espanhol la liga espanha',
  ita_serie_a: 'campeonato italiano serie a italia calcio',
  ger_bundesliga: 'campeonato alemao bundesliga alemanha',
  fra_ligue1: 'campeonato frances ligue 1 franca',
  por_primeira: 'campeonato portugues liga portugal primeira liga',
  ned_eredivisie: 'campeonato holandes eredivisie holanda paises baixos',
  liga_arg: 'campeonato argentino liga profesional argentina',
  usa_mls: 'estados unidos mls major league soccer',
  mex_ligamx: 'campeonato mexicano liga mx mexico',
  sau_pro: 'campeonato saudita arabia saudita saudi pro league',
  jpn_j1: 'campeonato japones j-league japao',
  kor_k1: 'campeonato sul-coreano k-league k league 1 coreia do sul coreia',
  chn_csl: 'campeonato chines super league china chinese super league',
  aus_aleague: 'campeonato australiano a-league a league australia',
};

function getCompetitionSearchAliases(compId: string): string {
  return COMPETITION_SEARCH_ALIASES[compId] || '';
}

export const CompetitionStatsHubView: React.FC<CompetitionStatsHubViewProps> = ({
  gameState,
  clubs,
  userClub,
  initialCompetitionId,
  onOpenCompetitionTable,
  onInspectClub,
}) => {
  const inspection = usePlayerInspection();

  const dataset = useMemo(
    () => buildAllCompetitionsStatsDataset(gameState, clubs),
    [gameState, clubs]
  );

  // Fast player & club lookup so clicking any player opens PlayerDetailsModal even across seasons
  const { playerLookup, clubLookup } = useMemo(() => {
    const pMap = new Map<string, { player: Player; club: Club }>();
    const cMap = new Map<string, Club>();
    for (const club of clubs) {
      cMap.set(club.id, club);
      for (const player of club.squad) {
        pMap.set(player.id, { player, club });
      }
    }
    return { playerLookup: pMap, clubLookup: cMap };
  }, [clubs]);

  const handleInspectPlayerById = (playerId: string) => {
    const found = playerLookup.get(playerId);
    if (found) {
      soundEngine.playClick();
      inspection?.inspectPlayer(found.player, found.club);
    }
  };

  const defaultCompId = useMemo(() => {
    if (initialCompetitionId && dataset.byCompetitionId.has(initialCompetitionId)) {
      return initialCompetitionId;
    }
    if (userClub.division === 'A' && dataset.byCompetitionId.has('serie_a')) return 'serie_a';
    if (userClub.division === 'B' && dataset.byCompetitionId.has('serie_b')) return 'serie_b';
    if (userClub.division === 'C' && dataset.byCompetitionId.has('serie_c')) return 'serie_c';
    if (userClub.division === 'D' && dataset.byCompetitionId.has('serie_d')) return 'serie_d';
    if (userClub.europeanLeagueId && dataset.byCompetitionId.has(userClub.europeanLeagueId)) {
      return userClub.europeanLeagueId;
    }
    if (
      userClub.southAmericanLeagueId &&
      dataset.byCompetitionId.has(userClub.southAmericanLeagueId)
    ) {
      return userClub.southAmericanLeagueId;
    }
    if (userClub.worldLeagueId && dataset.byCompetitionId.has(userClub.worldLeagueId)) {
      return userClub.worldLeagueId;
    }
    return dataset.catalog[0]?.id || 'serie_a';
  }, [initialCompetitionId, dataset, userClub]);

  const [viewMode, setViewMode] = useState<HubViewMode>(
    initialCompetitionId ? 'individual' : 'all_competitions'
  );
  const [individualSubTab, setIndividualSubTab] = useState<IndividualSubTab>('players');
  const [selectedCompId, setSelectedCompId] = useState<string>(defaultCompId);
  const [globalSeasonScope, setGlobalSeasonScope] = useState<string>('ALL_TIME'); // 'ALL_TIME' | 'LIVE' | seasonLabel
  const [individualSeasonScope, setIndividualSeasonScope] = useState<string>('ALL_TIME'); // 'ALL_TIME' | seasonKey
  const [continentFilter, setContinentFilter] = useState<CompetitionStatsContinentFilter>('ALL');
  const [kindFilter, setKindFilter] = useState<'ALL' | CompetitionStatsKind>('ALL');
  const [compSearch, setCompSearch] = useState<string>('');
  const [compPickerSearch, setCompPickerSearch] = useState<string>('');
  const [statCategory, setStatCategory] = useState<CompetitionStatCategory>('goals');
  const [roleFilter, setRoleFilter] = useState<'ALL' | DetailedRole>('ALL');
  const [playerSearch, setPlayerSearch] = useState<string>('');
  const [onlyWithPlayedGames, setOnlyWithPlayedGames] = useState<boolean>(false);

  // Feature 4 (Head-to-Head Comparator) & Feature 6 (Player Career X-Ray)
  const [compareSlotA, setCompareSlotA] = useState<AggregatedPlayerStatRow | null>(null);
  const [compareSlotB, setCompareSlotB] = useState<AggregatedPlayerStatRow | null>(null);
  const [compareContextLabel, setCompareContextLabel] = useState<string>('');
  const [xrayPlayerId, setXrayPlayerId] = useState<string | null>(null);

  const activeXRayData = useMemo(
    () => (xrayPlayerId ? buildPlayerCareerXRay(xrayPlayerId, dataset) : null),
    [xrayPlayerId, dataset]
  );

  const compareIds = useMemo(() => {
    const ids: string[] = [];
    if (compareSlotA) ids.push(compareSlotA.playerId);
    if (compareSlotB) ids.push(compareSlotB.playerId);
    return ids;
  }, [compareSlotA, compareSlotB]);

  const handleToggleCompare = (row: AggregatedPlayerStatRow, contextLabel: string) => {
    if (compareSlotA && compareSlotA.playerId === row.playerId) {
      setCompareSlotA(null);
      setCompareSlotB(null);
      return;
    }
    if (compareSlotB && compareSlotB.playerId === row.playerId) {
      setCompareSlotB(null);
      return;
    }
    if (!compareSlotA) {
      setCompareSlotA(row);
      setCompareSlotB(null);
      setCompareContextLabel(contextLabel);
      return;
    }
    setCompareSlotB(row);
    setCompareContextLabel(contextLabel);
  };

  useEffect(() => {
    if (initialCompetitionId && dataset.byCompetitionId.has(initialCompetitionId)) {
      setSelectedCompId(initialCompetitionId);
      setViewMode('individual');
      setIndividualSubTab('players');
      setIndividualSeasonScope('ALL_TIME');
    }
  }, [initialCompetitionId, dataset]);

  const continentCounts = useMemo(() => {
    const counts: Record<CompetitionStatsContinentFilter, number> = {
      ALL: dataset.catalog.length,
      CONTINENTAIS: 0,
      MUNDIAIS: 0,
      BRASIL: 0,
      SULAMERICA: 0,
      EUROPA: 0,
      AMERICA_NORTE: 0,
      ASIA: 0,
      OCEANIA: 0,
      AFRICA: 0,
    };
    for (const item of dataset.catalog) {
      for (const tab of CONTINENT_TABS) {
        if (tab.id !== 'ALL' && matchesContinentFilter(item, tab.id)) {
          counts[tab.id] += 1;
        }
      }
    }
    return counts;
  }, [dataset.catalog]);

  // Resolve a competition's active slice according to globalSeasonScope
  const resolveCompetitionSlice = (
    compData: CompetitionFullStatsData,
    scope: string
  ): {
    seasonsCount: number;
    summary: CompetitionFullStatsData['allTimeSummary'];
    entries: AggregatedPlayerStatRow[];
    topScorer: AggregatedPlayerStatRow | null;
    topAssister: AggregatedPlayerStatRow | null;
    bestPlayer: AggregatedPlayerStatRow | null;
    bestGoalkeeper: AggregatedPlayerStatRow | null;
    headlineClubName?: string;
    headlineClubShortName?: string;
    headlineClubColors?: { primary: string; secondary: string; text: string };
    headlineIsChampion: boolean;
    seasonTag: string;
  } => {
    if (scope === 'ALL_TIME') {
      const latestDecided = compData.seasons.find((s) => s.isDecided && s.championClubName);
      const latest = latestDecided || compData.seasons[0];
      return {
        seasonsCount: compData.seasons.length,
        summary: compData.allTimeSummary,
        entries: compData.allTimeEntries,
        topScorer: compData.allTimeTopScorer,
        topAssister: compData.allTimeTopAssister,
        bestPlayer: compData.allTimeBestPlayer,
        bestGoalkeeper: compData.allTimeBestGoalkeeper,
        headlineClubName: latest?.championClubName,
        headlineClubShortName: latest?.championClubShortName,
        headlineClubColors: latest?.championColors,
        headlineIsChampion: Boolean(latest?.isDecided),
        seasonTag:
          compData.seasons.length > 1
            ? `${compData.seasons.length} temporadas`
            : latest?.seasonLabel || compData.item.liveSeasonLabel,
      };
    }

    const matchedSeason: CompetitionSeasonStatsBundle | undefined =
      scope === 'LIVE'
        ? compData.seasons.find((s) => s.isLive) || compData.seasons[0]
        : compData.seasons.find((s) => s.seasonLabel === scope);

    if (!matchedSeason) {
      return {
        seasonsCount: 0,
        summary: {
          playedMatches: 0,
          totalMatches: 0,
          totalGoals: 0,
          avgGoalsPerMatch: 0,
          totalAssists: 0,
          totalYellowCards: 0,
          totalRedCards: 0,
        },
        entries: [],
        topScorer: null,
        topAssister: null,
        bestPlayer: null,
        bestGoalkeeper: null,
        headlineIsChampion: false,
        seasonTag: scope === 'LIVE' ? compData.item.liveSeasonLabel : scope,
      };
    }

    return {
      seasonsCount: 1,
      summary: matchedSeason.summary,
      entries: matchedSeason.entries,
      topScorer: matchedSeason.topScorer,
      topAssister: matchedSeason.topAssister,
      bestPlayer: matchedSeason.bestPlayer,
      bestGoalkeeper: matchedSeason.bestGoalkeeper,
      headlineClubName: matchedSeason.championClubName,
      headlineClubShortName: matchedSeason.championClubShortName,
      headlineClubColors: matchedSeason.championColors,
      headlineIsChampion: matchedSeason.isDecided,
      seasonTag: matchedSeason.seasonLabel,
    };
  };

  // Filtered list of competitions for Mode 1 ("Todos os Campeonatos")
  const filteredCompetitionsList = useMemo(() => {
    const q = normalizeText(compSearch.trim());
    return dataset.catalog
      .map((item) => {
        const compData = dataset.byCompetitionId.get(item.id)!;
        const slice = resolveCompetitionSlice(compData, globalSeasonScope);
        return { item, compData, slice };
      })
      .filter(({ item, slice }) => {
        if (!matchesContinentFilter(item, continentFilter)) return false;
        if (kindFilter !== 'ALL' && item.kind !== kindFilter) return false;
        if (onlyWithPlayedGames && slice.summary.playedMatches === 0) return false;
        if (!q) return true;
        const searchable = normalizeText(
          `${item.name} ${item.shortName} ${item.countryName} ${getCompetitionSearchAliases(item.id)} ${slice.topScorer?.playerName || ''} ${slice.topScorer?.clubShortName || ''} ${slice.headlineClubName || ''}`
        );
        return searchable.includes(q);
      });
  }, [
    dataset,
    globalSeasonScope,
    continentFilter,
    kindFilter,
    compSearch,
    onlyWithPlayedGames,
  ]);

  // Global Aggregate Summary KPIs for filtered competitions
  const globalFilteredSummary = useMemo(() => {
    const sums = sumCompetitionSummaries(filteredCompetitionsList.map((c) => c.slice.summary));
    const activeWithGames = filteredCompetitionsList.filter(
      (c) => c.slice.summary.playedMatches > 0
    ).length;
    return {
      ...sums,
      totalCompetitions: filteredCompetitionsList.length,
      activeWithGames,
      seasonsTracked: dataset.availableSeasons.length,
    };
  }, [filteredCompetitionsList, dataset.availableSeasons.length]);

  // Mode 3: Global Multi-Competition Player Leaderboard
  const globalLeaderboardRows = useMemo(() => {
    if (viewMode !== 'global_leaders') return [];
    const batches: Array<{
      entries: AggregatedPlayerStatRow[];
      topScorerPlayerId?: string;
      competitionName: string;
    }> = [];

    for (const { item, compData } of filteredCompetitionsList) {
      if (globalSeasonScope === 'ALL_TIME') {
        for (const season of compData.seasons) {
          if (season.entries.length === 0) continue;
          batches.push({
            entries: season.entries,
            topScorerPlayerId: season.topScorer?.playerId,
            competitionName: item.shortName,
          });
        }
      } else {
        const season =
          globalSeasonScope === 'LIVE'
            ? compData.seasons.find((s) => s.isLive) || compData.seasons[0]
            : compData.seasons.find((s) => s.seasonLabel === globalSeasonScope);
        if (season && season.entries.length > 0) {
          batches.push({
            entries: season.entries,
            topScorerPlayerId: season.topScorer?.playerId,
            competitionName: item.shortName,
          });
        }
      }
    }

    const merged = mergePlayerStatRows(batches);
    const q = normalizeText(playerSearch.trim());
    const filtered = merged.filter((row) => {
      if (roleFilter !== 'ALL' && row.detailedRole !== roleFilter) return false;
      if (!q) return true;
      const text = normalizeText(
        `${row.playerName} ${row.clubName} ${row.clubShortName} ${row.competitionNames.join(' ')}`
      );
      return text.includes(q);
    });

    return rankStatRows(filtered, statCategory, 60);
  }, [
    viewMode,
    filteredCompetitionsList,
    globalSeasonScope,
    statCategory,
    roleFilter,
    playerSearch,
  ]);

  // Mode 2: Individual Competition Deep-Dive
  const activeIndividualComp: CompetitionFullStatsData | undefined = useMemo(
    () => dataset.byCompetitionId.get(selectedCompId) || dataset.byCompetitionId.get(defaultCompId),
    [dataset, selectedCompId, defaultCompId]
  );

  // Picker list for switching individual competitions cleanly
  const pickerCompetitions = useMemo(() => {
    const q = normalizeText(compPickerSearch.trim());
    return dataset.catalog.filter((item) => {
      if (!matchesContinentFilter(item, continentFilter)) return false;
      if (kindFilter !== 'ALL' && item.kind !== kindFilter) return false;
      if (!q) return true;
      return normalizeText(
        `${item.name} ${item.shortName} ${item.countryName} ${getCompetitionSearchAliases(item.id)}`
      ).includes(q);
    });
  }, [dataset.catalog, continentFilter, kindFilter, compPickerSearch]);

  const activeIndividualSlice = useMemo(() => {
    if (!activeIndividualComp) return null;
    if (individualSeasonScope === 'ALL_TIME') {
      return {
        label:
          activeIndividualComp.seasons.length > 1
            ? `Todas as Temporadas (${activeIndividualComp.seasons.length} edições)`
            : `Todas as Temporadas (${activeIndividualComp.item.liveSeasonLabel})`,
        isAllTime: true,
        summary: activeIndividualComp.allTimeSummary,
        entries: activeIndividualComp.allTimeEntries,
        topScorer: activeIndividualComp.allTimeTopScorer,
        topAssister: activeIndividualComp.allTimeTopAssister,
        bestPlayer: activeIndividualComp.allTimeBestPlayer,
        bestGoalkeeper: activeIndividualComp.allTimeBestGoalkeeper,
      };
    }

    const matched =
      activeIndividualComp.seasons.find((s) => s.seasonKey === individualSeasonScope) ||
      activeIndividualComp.seasons[0];

    if (!matched) {
      return {
        label: activeIndividualComp.item.liveSeasonLabel,
        isAllTime: false,
        summary: activeIndividualComp.allTimeSummary,
        entries: [],
        topScorer: null,
        topAssister: null,
        bestPlayer: null,
        bestGoalkeeper: null,
      };
    }

    return {
      label: matched.isLive
        ? `Temporada Atual (${matched.seasonLabel})`
        : `Temporada ${matched.seasonLabel}`,
      isAllTime: false,
      summary: matched.summary,
      entries: matched.entries,
      topScorer: matched.topScorer,
      topAssister: matched.topAssister,
      bestPlayer: matched.bestPlayer,
      bestGoalkeeper: matched.bestGoalkeeper,
    };
  }, [activeIndividualComp, individualSeasonScope]);

  const rankedIndividualRows = useMemo(() => {
    if (!activeIndividualSlice) return [];
    const q = normalizeText(playerSearch.trim());
    const filtered = activeIndividualSlice.entries.filter((row) => {
      if (roleFilter !== 'ALL' && row.detailedRole !== roleFilter) return false;
      if (!q) return true;
      return normalizeText(`${row.playerName} ${row.clubName} ${row.clubShortName}`).includes(q);
    });
    return rankStatRows(filtered, statCategory, 50);
  }, [activeIndividualSlice, statCategory, roleFilter, playerSearch]);

  const handleOpenIndividual = (compId: string, scopeKey = 'ALL_TIME') => {
    soundEngine.playClick();
    setSelectedCompId(compId);
    setIndividualSeasonScope(scopeKey);
    setIndividualSubTab('players');
    setViewMode('individual');
  };

  const renderStatTable = (
    rows: AggregatedPlayerStatRow[],
    options: {
      showSeasonsCol: boolean;
      showCompsCol: boolean;
      emptyContext: string;
      compareContext?: string;
    }
  ) => {
    if (rows.length === 0) {
      return (
        <div className="p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-200">
            Nenhum atleta contabilizado nesta categoria ainda.
          </p>
          <p className="text-xs text-slate-400">
            Conforme as partidas de {options.emptyContext} forem disputadas, o ranking será atualizado automaticamente.
          </p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-black/80 text-slate-400 border-b border-slate-800 font-semibold">
            <tr>
              <th className="py-3 px-3 w-11 text-center">#</th>
              <th className="py-3 px-3.5">Atleta</th>
              <th className="py-3 px-3.5">Clube</th>
              <th className="py-3 px-2.5 text-center">Pos</th>
              <th className="py-3 px-2.5 text-center">OVR</th>
              {options.showSeasonsCol && (
                <th className="py-3 px-2.5 text-right whitespace-nowrap">Temp.</th>
              )}
              <th className="py-3 px-2.5 text-right">Jogos</th>
              {statCategory === 'discipline' ? (
                <>
                  <th className="py-3 px-3 text-right text-amber-400">Amarelos</th>
                  <th className="py-3 px-3 text-right text-rose-400">Vermelhos</th>
                  <th className="py-3 px-3.5 text-right font-bold text-white">Índice</th>
                </>
              ) : statCategory === 'goalkeepers' ? (
                <>
                  <th className="py-3 px-3 text-right font-bold text-emerald-400 whitespace-nowrap">
                    Jogos s/ Gol
                  </th>
                  <th className="py-3 px-3 text-right text-sky-300">Defesas</th>
                  <th className="py-3 px-3 text-right text-amber-300">MOTM</th>
                  <th className="py-3 px-3.5 text-right text-slate-200">Nota Média</th>
                </>
              ) : (
                <>
                  <th
                    className={`py-3 px-3 text-right ${
                      statCategory === 'goals' ? 'font-bold text-amber-400' : 'text-slate-300'
                    }`}
                  >
                    Gols
                  </th>
                  <th className="py-3 px-2.5 text-right text-slate-400">G/J</th>
                  <th
                    className={`py-3 px-3 text-right ${
                      statCategory === 'assists' ? 'font-bold text-emerald-400' : 'text-slate-300'
                    }`}
                  >
                    Assist.
                  </th>
                  <th
                    className={`py-3 px-3 text-right ${
                      statCategory === 'ga' ? 'font-bold text-sky-400' : 'text-slate-300'
                    }`}
                  >
                    G + A
                  </th>
                  <th
                    className={`py-3 px-2.5 text-right ${
                      statCategory === 'motm' ? 'font-bold text-amber-300' : 'text-slate-400'
                    }`}
                  >
                    MOTM
                  </th>
                  <th
                    className={`py-3 px-3.5 text-right ${
                      statCategory === 'rating' ? 'font-bold text-sky-300' : 'text-slate-300'
                    }`}
                  >
                    Nota
                  </th>
                </>
              )}
              {options.showCompsCol && (
                <th className="py-3 px-3.5 text-left">Competições</th>
              )}
              <th className="py-3 px-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 tabular-nums">
            {rows.map((row, idx) => {
              const isUserClubPlayer = row.clubId === userClub.id;
              const canInspectPlayer = playerLookup.has(row.playerId);
              const canInspectClub = Boolean(onInspectClub && clubLookup.has(row.clubId));

              return (
                <tr
                  key={`${row.playerId}_${idx}`}
                  className={
                    isUserClubPlayer
                      ? 'bg-sky-500/10 hover:bg-sky-500/15 transition-colors'
                      : 'hover:bg-slate-900/60 transition-colors'
                  }
                >
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-400">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-3.5">
                    <div className="flex items-center gap-2 min-w-0">
                      {canInspectPlayer ? (
                        <button
                          type="button"
                          onClick={() => handleInspectPlayerById(row.playerId)}
                          className={`font-semibold text-left hover:underline cursor-pointer truncate ${
                            isUserClubPlayer ? 'text-sky-300 font-bold' : 'text-white hover:text-sky-300'
                          }`}
                        >
                          {row.playerName}
                        </button>
                      ) : (
                        <span className="font-semibold text-slate-200 truncate">
                          {row.playerName}
                        </span>
                      )}
                      {row.goldenBootsCount > 0 && options.showSeasonsCol && (
                        <span className="text-[11px] text-amber-400 font-medium whitespace-nowrap shrink-0">
                          · {row.goldenBootsCount}× Artilheiro
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-5 h-5 rounded text-[9px] font-black flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: row.clubColors.primary,
                          color: row.clubColors.text,
                        }}
                      >
                        {row.clubShortName.slice(0, 2).toUpperCase()}
                      </span>
                      {canInspectClub ? (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onInspectClub?.(row.clubId);
                          }}
                          className="text-slate-200 hover:text-sky-300 hover:underline cursor-pointer truncate text-left"
                        >
                          {row.clubShortName}
                        </button>
                      ) : (
                        <span className="text-slate-300 truncate">{row.clubShortName}</span>
                      )}
                      {row.clubsRepresented.length > 1 && options.showSeasonsCol && (
                        <span className="text-[10px] text-slate-500 whitespace-nowrap shrink-0">
                          +{row.clubsRepresented.length - 1}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-2.5 text-center font-mono text-slate-400">
                    {row.detailedRole}
                  </td>
                  <td className="py-2.5 px-2.5 text-center font-mono font-bold text-sky-400">
                    {row.overall}
                  </td>
                  {options.showSeasonsCol && (
                    <td className="py-2.5 px-2.5 text-right font-mono text-slate-400">
                      {row.seasonsCount}
                    </td>
                  )}
                  <td className="py-2.5 px-2.5 text-right font-mono text-slate-300">
                    {row.matchesPlayed}
                  </td>
                  {statCategory === 'discipline' ? (
                    <>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-400">
                        {row.yellowCards}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-rose-400">
                        {row.redCards}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-mono font-bold text-white">
                        {row.disciplinePoints} pts
                      </td>
                    </>
                  ) : statCategory === 'goalkeepers' ? (
                    <>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-400 text-sm">
                        {row.cleanSheets}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold text-sky-300">
                        {row.saves}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-amber-300">
                        {row.motmCount > 0 ? `${row.motmCount}×` : '—'}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-mono font-bold text-white">
                        {row.avgRating.toFixed(2)}
                      </td>
                    </>
                  ) : (
                    <>
                      <td
                        className={`py-2.5 px-3 text-right font-mono ${
                          statCategory === 'goals'
                            ? 'font-bold text-amber-400 text-sm'
                            : 'text-slate-200'
                        }`}
                      >
                        {row.goals}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-400">
                        {row.goalsPerMatch.toFixed(2)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono ${
                          statCategory === 'assists'
                            ? 'font-bold text-emerald-400 text-sm'
                            : 'text-slate-200'
                        }`}
                      >
                        {row.assists}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono ${
                          statCategory === 'ga'
                            ? 'font-bold text-sky-400 text-sm'
                            : 'font-semibold text-slate-300'
                        }`}
                      >
                        {row.goalContributions}
                      </td>
                      <td
                        className={`py-2.5 px-2.5 text-right font-mono ${
                          statCategory === 'motm'
                            ? 'font-bold text-amber-300 text-sm'
                            : 'text-slate-300'
                        }`}
                      >
                        {row.motmCount > 0 ? `${row.motmCount}×` : '—'}
                      </td>
                      <td
                        className={`py-2.5 px-3.5 text-right font-mono ${
                          statCategory === 'rating'
                            ? 'font-bold text-sky-300 text-sm'
                            : 'text-emerald-400 font-semibold'
                        }`}
                      >
                        {row.avgRating.toFixed(2)}
                      </td>
                    </>
                  )}
                  {options.showCompsCol && (
                    <td className="py-2.5 px-3.5 text-slate-400 max-w-[220px] truncate">
                      {row.competitionNames.slice(0, 2).join(' · ')}
                      {row.competitionNames.length > 2
                        ? ` +${row.competitionNames.length - 2}`
                        : ''}
                    </td>
                  )}
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          handleToggleCompare(
                            row,
                            options.compareContext || options.emptyContext
                          );
                        }}
                        title="Comparar frente a frente"
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                          compareIds.includes(row.playerId)
                            ? 'bg-sky-400 text-slate-950 border-sky-400'
                            : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-sky-400 hover:text-sky-300'
                        }`}
                      >
                        {compareIds.includes(row.playerId) ? 'Comparando' : 'VS'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setXrayPlayerId(row.playerId);
                        }}
                        title="Raio-X de carreira por campeonato"
                        className="px-2 py-1 rounded-md text-[11px] font-semibold bg-slate-900 text-amber-300 border border-slate-700 hover:border-amber-400 transition-colors cursor-pointer"
                      >
                        Raio-X
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Main Segmented Mode Control */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-bold text-white tracking-tight">
                Central de Estatísticas & Artilheiros
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {dataset.catalog.length} campeonatos oficiais monitorados em todas as temporadas · Artilharia, assistências, notas, goleiros e histórico individual por torneio.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setViewMode('all_competitions');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'all_competitions'
                  ? 'bg-emerald-400 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>Todos os Campeonatos</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setViewMode('individual');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'individual'
                  ? 'bg-emerald-400 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>Por Campeonato Individual</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setViewMode('golden_boot');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'golden_boot'
                  ? 'bg-amber-400 text-slate-950 font-bold'
                  : 'text-amber-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Crown className="w-3.5 h-3.5 shrink-0" />
              <span>Chuteira de Ouro</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setViewMode('global_leaders');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'global_leaders'
                  ? 'bg-emerald-400 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>Ranking Geral</span>
            </button>
          </div>
        </div>

        {/* Active Head-to-Head Selection Hint Bar */}
        {compareSlotA && !compareSlotB && (
          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-sky-300 min-w-0">
              <GitCompare className="w-4 h-4 shrink-0" />
              <span className="truncate">
                Comparação iniciada com <strong className="text-white">{compareSlotA.playerName}</strong> ({compareSlotA.clubShortName}) — clique em <strong className="text-sky-300">VS</strong> em outro jogador para comparar frente a frente.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setCompareSlotA(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* MODE 1: ALL COMPETITIONS DIRECTORY & OVERVIEW                         */}
      {/* ===================================================================== */}
      {viewMode === 'all_competitions' && (
        <div className="space-y-5">
          {/* Global Filters Toolbar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* Search */}
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={compSearch}
                  onChange={(e) => setCompSearch(e.target.value)}
                  placeholder="Buscar campeonato, país, artilheiro ou clube campeão..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                />
                {compSearch && (
                  <button
                    type="button"
                    onClick={() => setCompSearch('')}
                    aria-label="Limpar busca"
                    className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Season Scope Dropdown */}
              <div className="md:col-span-3">
                <select
                  value={globalSeasonScope}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setGlobalSeasonScope(e.target.value);
                  }}
                  aria-label="Filtrar temporada"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-semibold focus:outline-none focus:border-sky-400 cursor-pointer"
                >
                  <option value="ALL_TIME">
                    Todas as Temporadas (Acumulado · {dataset.availableSeasons.length} ed.)
                  </option>
                  <option value="LIVE">Temporada Atual (Ao Vivo)</option>
                  {dataset.availableSeasons.map((s) => (
                    <option key={s.key} value={s.label}>
                      Temporada {s.label} {s.isLive ? '(Em andamento)' : '(Encerrada)'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Kind Dropdown */}
              <div className="md:col-span-2">
                <select
                  value={kindFilter}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setKindFilter(e.target.value as 'ALL' | CompetitionStatsKind);
                  }}
                  aria-label="Filtrar tipo de competição"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400 cursor-pointer"
                >
                  {KIND_TABS.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Active Matches Toggle */}
              <div className="md:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setOnlyWithPlayedGames((v) => !v);
                  }}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    onlyWithPlayedGames
                      ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {onlyWithPlayedGames ? 'Só com jogos' : 'Todos os torneios'}
                </button>
              </div>
            </div>

            {/* Continent Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-xl overflow-x-auto">
              {CONTINENT_TABS.map((tab) => {
                const active = continentFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setContinentFilter(tab.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'bg-sky-400 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    {tab.label} ({continentCounts[tab.id]})
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Column KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-400 block">Campeonatos no Filtro</span>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <strong className="text-2xl font-bold text-white font-mono">
                  {globalFilteredSummary.totalCompetitions}
                </strong>
                <span className="text-xs text-slate-400">
                  {globalFilteredSummary.activeWithGames} com jogos
                </span>
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-400 block">Partidas Registradas</span>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <strong className="text-2xl font-bold text-sky-400 font-mono">
                  {globalFilteredSummary.playedMatches.toLocaleString('pt-BR')}
                </strong>
                <span className="text-xs text-slate-400">
                  {globalFilteredSummary.seasonsTracked}{' '}
                  {globalFilteredSummary.seasonsTracked === 1 ? 'temporada' : 'temporadas'}
                </span>
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-400 block">Gols Marcados</span>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <strong className="text-2xl font-bold text-amber-400 font-mono">
                  {globalFilteredSummary.totalGoals.toLocaleString('pt-BR')}
                </strong>
                <span className="text-xs text-slate-400 font-mono">
                  {globalFilteredSummary.avgGoalsPerMatch.toFixed(2)} / jogo
                </span>
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <span className="text-xs text-slate-400 block">Assistências & Cartões</span>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <strong className="text-xl font-bold text-emerald-400 font-mono">
                  {globalFilteredSummary.totalAssists.toLocaleString('pt-BR')} A
                </strong>
                <span className="text-xs text-slate-400 font-mono">
                  {globalFilteredSummary.totalYellowCards} CA · {globalFilteredSummary.totalRedCards} CV
                </span>
              </div>
            </div>
          </div>

          {/* All Competitions Master Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3.5 bg-black/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Painel Individual de Todos os Campeonatos ({filteredCompetitionsList.length})
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Clique em qualquer campeonato para abrir sua central completa de artilheiros, assistências, notas, goleiros e histórico temporada a temporada.
                </p>
              </div>
            </div>

            {filteredCompetitionsList.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-white">
                  Nenhum campeonato encontrado com os filtros selecionados.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setCompSearch('');
                    setContinentFilter('ALL');
                    setKindFilter('ALL');
                    setOnlyWithPlayedGames(false);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-semibold cursor-pointer"
                >
                  Limpar filtros
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-black/80 text-slate-400 border-b border-slate-800 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Campeonato</th>
                      <th className="py-3 px-3 text-right whitespace-nowrap">Jogos</th>
                      <th className="py-3 px-3 text-right whitespace-nowrap">Gols (Média)</th>
                      <th className="py-3 px-3.5">Artilheiro</th>
                      <th className="py-3 px-3.5">Garçom</th>
                      <th className="py-3 px-3.5">Craque / Nota</th>
                      <th className="py-3 px-3.5">Campeão / Líder</th>
                      <th className="py-3 px-4 text-right">Estatísticas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 tabular-nums">
                    {filteredCompetitionsList.map(({ item, slice }) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-900/60 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenIndividual(
                                item.id,
                                globalSeasonScope === 'ALL_TIME' ? 'ALL_TIME' : 'ALL_TIME'
                              )
                            }
                            className="text-left group cursor-pointer"
                          >
                            <div className="font-bold text-white group-hover:text-sky-300 flex items-center gap-1.5">
                              <span aria-hidden="true">{item.flag}</span>
                              <span>{item.name}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              <span>{item.countryName}</span>
                              <span className="mx-1.5">·</span>
                              <span>{slice.seasonTag}</span>
                            </div>
                          </button>
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-slate-300 whitespace-nowrap">
                          {slice.summary.playedMatches}
                        </td>
                        <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                          <span className="text-white font-semibold">{slice.summary.totalGoals}</span>
                          {slice.summary.playedMatches > 0 && (
                            <span className="text-slate-500 ml-1">
                              ({slice.summary.avgGoalsPerMatch.toFixed(2)})
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3.5">
                          {slice.topScorer ? (
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => handleInspectPlayerById(slice.topScorer!.playerId)}
                                className="font-semibold text-amber-300 hover:underline cursor-pointer text-left truncate block max-w-[170px]"
                              >
                                {slice.topScorer.playerName}
                              </button>
                              <span className="text-[11px] text-slate-400 font-mono">
                                {slice.topScorer.clubShortName} · {slice.topScorer.goals}G
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                        <td className="py-3 px-3.5">
                          {slice.topAssister ? (
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => handleInspectPlayerById(slice.topAssister!.playerId)}
                                className="font-semibold text-emerald-300 hover:underline cursor-pointer text-left truncate block max-w-[160px]"
                              >
                                {slice.topAssister.playerName}
                              </button>
                              <span className="text-[11px] text-slate-400 font-mono">
                                {slice.topAssister.clubShortName} · {slice.topAssister.assists}A
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                        <td className="py-3 px-3.5">
                          {slice.bestPlayer ? (
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => handleInspectPlayerById(slice.bestPlayer!.playerId)}
                                className="font-semibold text-sky-300 hover:underline cursor-pointer text-left truncate block max-w-[160px]"
                              >
                                {slice.bestPlayer.playerName}
                              </button>
                              <span className="text-[11px] text-slate-400 font-mono">
                                {slice.bestPlayer.clubShortName} · {slice.bestPlayer.avgRating.toFixed(2)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                        <td className="py-3 px-3.5">
                          {slice.headlineClubName ? (
                            <div className="min-w-0">
                              <span className="text-slate-200 font-medium truncate block max-w-[150px]">
                                {slice.headlineClubShortName || slice.headlineClubName}
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {slice.headlineIsChampion ? 'Campeão' : 'Líder atual'}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenIndividual(item.id, 'ALL_TIME')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-sky-400 hover:text-slate-950 border border-slate-700 hover:border-sky-400 text-sky-300 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>Abrir</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 2: INDIVIDUAL COMPETITION DEEP-DIVE (ALL SEASONS + SEASON BY SEASON) */}
      {/* ===================================================================== */}
      {viewMode === 'individual' && activeIndividualComp && activeIndividualSlice && (
        <div className="space-y-5">
          {/* Individual Competition Selector Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setViewMode('all_competitions');
                    }}
                    className="text-sky-400 hover:underline cursor-pointer font-semibold"
                  >
                    Todos os Campeonatos
                  </button>
                  <span aria-hidden="true">/</span>
                  <span>{activeIndividualComp.item.countryName}</span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2 mt-0.5">
                  <span aria-hidden="true">{activeIndividualComp.item.flag}</span>
                  <span>{activeIndividualComp.item.name}</span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onOpenCompetitionTable && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onOpenCompetitionTable(
                        activeIndividualComp.item.baseCompType,
                        activeIndividualComp.item.estadualGroupName
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Ver Tabela / Chaves</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Quick Switcher across ANY competition + Season Scope */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-800/80">
              <div className="md:col-span-4 relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={compPickerSearch}
                  onChange={(e) => setCompPickerSearch(e.target.value)}
                  placeholder="Filtrar lista de campeonatos..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                />
              </div>

              <div className="md:col-span-5">
                <select
                  value={activeIndividualComp.item.id}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setSelectedCompId(e.target.value);
                    setIndividualSeasonScope('ALL_TIME');
                  }}
                  aria-label="Selecionar campeonato individual"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-semibold focus:outline-none focus:border-sky-400 cursor-pointer"
                >
                  {pickerCompetitions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.flag} {c.name} · {c.countryName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <select
                  value={individualSeasonScope}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setIndividualSeasonScope(e.target.value);
                  }}
                  aria-label="Selecionar temporada deste campeonato"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-sky-300 font-semibold focus:outline-none focus:border-sky-400 cursor-pointer"
                >
                  <option value="ALL_TIME">
                    Todas as Temporadas ({activeIndividualComp.seasons.length} ed.)
                  </option>
                  {activeIndividualComp.seasons.map((s) => (
                    <option key={s.seasonKey} value={s.seasonKey}>
                      {s.isLive
                        ? `Temporada Atual (${s.seasonLabel})`
                        : `Temporada ${s.seasonLabel}`}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Individual Competition Sub-Navigation: Players / Clubs / Records / Scorer Race */}
            <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setIndividualSubTab('players');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  individualSubTab === 'players'
                    ? 'bg-sky-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>Jogadores & Histórico</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setIndividualSubTab('clubs');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  individualSubTab === 'clubs'
                    ? 'bg-sky-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span>Clubes</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setIndividualSubTab('records');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  individualSubTab === 'records'
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'text-amber-300/90 hover:text-white'
                }`}
              >
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>Livro de Recordes</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setIndividualSubTab('race');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  individualSubTab === 'race'
                    ? 'bg-sky-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                <span>Corrida pela Artilharia</span>
              </button>
            </div>
          </div>

          {individualSubTab === 'clubs' && (
            <CompetitionClubStatsPanel
              compData={activeIndividualComp}
              clubs={clubs}
              seasonScope={individualSeasonScope}
              userClubId={userClub.id}
              onInspectClub={onInspectClub}
            />
          )}

          {individualSubTab === 'records' && (
            <CompetitionRecordsPanel
              compData={activeIndividualComp}
              clubs={clubs}
              userClubId={userClub.id}
              onInspectPlayer={handleInspectPlayerById}
              onInspectClub={onInspectClub}
            />
          )}

          {individualSubTab === 'race' && (
            <ScorerRacePanel
              compData={activeIndividualComp}
              clubs={clubs}
              onInspectPlayer={handleInspectPlayerById}
              onOpenXRay={(pid) => setXrayPlayerId(pid)}
            />
          )}

          {individualSubTab === 'players' && (
          <>
          {/* 4 Podium Leaders for Selected Individual Competition */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-amber-400 block">
                  {activeIndividualSlice.isAllTime
                    ? 'Maior Artilheiro (Histórico)'
                    : 'Artilheiro da Edição'}
                </span>
                {activeIndividualSlice.topScorer ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handleInspectPlayerById(activeIndividualSlice.topScorer!.playerId)
                      }
                      className="text-sm font-bold text-white hover:text-amber-300 truncate block mt-0.5 cursor-pointer text-left"
                    >
                      {activeIndividualSlice.topScorer.playerName}
                    </button>
                    <span className="text-xs text-slate-400">
                      {activeIndividualSlice.topScorer.clubShortName} ·{' '}
                      {activeIndividualSlice.topScorer.matchesPlayed}J
                    </span>
                  </>
                ) : (
                  <span className="text-xs text-slate-500 mt-1 block">Sem gols ainda</span>
                )}
              </div>
              {activeIndividualSlice.topScorer && (
                <div className="text-right shrink-0">
                  <strong className="text-2xl font-bold text-amber-400 font-mono leading-none block">
                    {activeIndividualSlice.topScorer.goals}
                  </strong>
                  <span className="text-[11px] text-slate-400">gols</span>
                </div>
              )}
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-emerald-400 block">
                  {activeIndividualSlice.isAllTime
                    ? 'Maior Garçom (Histórico)'
                    : 'Líder em Assistências'}
                </span>
                {activeIndividualSlice.topAssister ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handleInspectPlayerById(activeIndividualSlice.topAssister!.playerId)
                      }
                      className="text-sm font-bold text-white hover:text-emerald-300 truncate block mt-0.5 cursor-pointer text-left"
                    >
                      {activeIndividualSlice.topAssister.playerName}
                    </button>
                    <span className="text-xs text-slate-400">
                      {activeIndividualSlice.topAssister.clubShortName} ·{' '}
                      {activeIndividualSlice.topAssister.goals}G
                    </span>
                  </>
                ) : (
                  <span className="text-xs text-slate-500 mt-1 block">Sem assistências ainda</span>
                )}
              </div>
              {activeIndividualSlice.topAssister && (
                <div className="text-right shrink-0">
                  <strong className="text-2xl font-bold text-emerald-400 font-mono leading-none block">
                    {activeIndividualSlice.topAssister.assists}
                  </strong>
                  <span className="text-[11px] text-slate-400">assist.</span>
                </div>
              )}
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-sky-400 block">
                  Melhor Nota Média
                </span>
                {activeIndividualSlice.bestPlayer ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handleInspectPlayerById(activeIndividualSlice.bestPlayer!.playerId)
                      }
                      className="text-sm font-bold text-white hover:text-sky-300 truncate block mt-0.5 cursor-pointer text-left"
                    >
                      {activeIndividualSlice.bestPlayer.playerName}
                    </button>
                    <span className="text-xs text-slate-400">
                      {activeIndividualSlice.bestPlayer.clubShortName} ·{' '}
                      {activeIndividualSlice.bestPlayer.motmCount}× MOTM
                    </span>
                  </>
                ) : (
                  <span className="text-xs text-slate-500 mt-1 block">Aguardando jogos</span>
                )}
              </div>
              {activeIndividualSlice.bestPlayer && (
                <div className="text-right shrink-0">
                  <strong className="text-2xl font-bold text-sky-400 font-mono leading-none block">
                    {activeIndividualSlice.bestPlayer.avgRating.toFixed(2)}
                  </strong>
                  <span className="text-[11px] text-slate-400">nota</span>
                </div>
              )}
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-teal-400 block">
                  Melhor Goleiro
                </span>
                {activeIndividualSlice.bestGoalkeeper ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handleInspectPlayerById(activeIndividualSlice.bestGoalkeeper!.playerId)
                      }
                      className="text-sm font-bold text-white hover:text-teal-300 truncate block mt-0.5 cursor-pointer text-left"
                    >
                      {activeIndividualSlice.bestGoalkeeper.playerName}
                    </button>
                    <span className="text-xs text-slate-400">
                      {activeIndividualSlice.bestGoalkeeper.clubShortName} ·{' '}
                      {activeIndividualSlice.bestGoalkeeper.saves} defesas
                    </span>
                  </>
                ) : (
                  <span className="text-xs text-slate-500 mt-1 block">Aguardando jogos</span>
                )}
              </div>
              {activeIndividualSlice.bestGoalkeeper && (
                <div className="text-right shrink-0">
                  <strong className="text-2xl font-bold text-teal-400 font-mono leading-none block">
                    {activeIndividualSlice.bestGoalkeeper.cleanSheets}
                  </strong>
                  <span className="text-[11px] text-slate-400">s/ sofrer</span>
                </div>
              )}
            </div>
          </div>

          {/* Competition Summary Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block">Gols na Competição</span>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <strong className="text-xl font-bold text-white font-mono">
                  {activeIndividualSlice.summary.totalGoals}
                </strong>
                <span className="text-xs text-slate-400 font-mono">
                  {activeIndividualSlice.summary.playedMatches} jogos
                </span>
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block">Média por Partida</span>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <strong className="text-xl font-bold text-sky-400 font-mono">
                  {activeIndividualSlice.summary.avgGoalsPerMatch.toFixed(2)}
                </strong>
                <span className="text-xs text-slate-400">gols / jogo</span>
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block">Assistências Diretas</span>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <strong className="text-xl font-bold text-emerald-400 font-mono">
                  {activeIndividualSlice.summary.totalAssists}
                </strong>
                <span className="text-xs text-slate-400">passes para gol</span>
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-400 block">Cartões Aplicados</span>
              <div className="mt-1">
                <strong className="text-lg font-bold text-amber-400 font-mono">
                  {activeIndividualSlice.summary.totalYellowCards} CA ·{' '}
                  {activeIndividualSlice.summary.totalRedCards} CV
                </strong>
              </div>
            </div>
          </div>

          {/* Individual Competition Rankings Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 bg-black/70 border-b border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Rankings Individuais · {activeIndividualComp.item.shortName} ({activeIndividualSlice.label})
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Estatísticas exclusivas desta competição, sem mistura com outros torneios.
                  </p>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
                  {STAT_CATEGORY_TABS.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setStatCategory(cat.id);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        statCategory === cat.id
                          ? 'bg-emerald-400 text-slate-950 font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={playerSearch}
                    onChange={(e) => setPlayerSearch(e.target.value)}
                    placeholder="Buscar atleta ou clube..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-8 pr-8 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                  />
                  {playerSearch && (
                    <button
                      type="button"
                      onClick={() => setPlayerSearch('')}
                      aria-label="Limpar busca de atleta"
                      className="absolute right-2 top-1.5 p-0.5 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg overflow-x-auto">
                  {ROLE_FILTERS.map((rf) => (
                    <button
                      key={rf.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setRoleFilter(rf.id);
                      }}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        roleFilter === rf.id
                          ? 'bg-slate-700 text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {rf.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {renderStatTable(rankedIndividualRows, {
              showSeasonsCol: activeIndividualSlice.isAllTime && activeIndividualComp.seasons.length > 1,
              showCompsCol: false,
              emptyContext: activeIndividualComp.item.name,
            })}
          </div>

          {/* Season-by-Season History Ledger of THIS Specific Competition */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3.5 bg-black/70 border-b border-slate-800 flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <History className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>
                    Artilheiros & Campeões por Temporada · {activeIndividualComp.item.shortName}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Registro histórico de todas as edições disputadas neste campeonato. Clique em uma temporada para ver seu ranking detalhado.
                </p>
              </div>
            </div>

            {activeIndividualComp.seasons.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                Nenhuma temporada registrada ainda para {activeIndividualComp.item.name}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-black/80 text-slate-400 border-b border-slate-800 font-semibold">
                    <tr>
                      <th className="py-3 px-4">Temporada</th>
                      <th className="py-3 px-3.5">Campeão / Líder</th>
                      <th className="py-3 px-3.5">Vice</th>
                      <th className="py-3 px-3.5">Artilheiro</th>
                      <th className="py-3 px-3.5">Líder Assist.</th>
                      <th className="py-3 px-3.5">Melhor Nota</th>
                      <th className="py-3 px-4 text-right">Gols (Média)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 tabular-nums">
                    {activeIndividualComp.seasons.map((season) => {
                      const isSelectedSeason = individualSeasonScope === season.seasonKey;
                      return (
                        <tr
                          key={season.seasonKey}
                          onClick={() => {
                            soundEngine.playClick();
                            setIndividualSeasonScope(season.seasonKey);
                          }}
                          className={`cursor-pointer transition-colors ${
                            isSelectedSeason
                              ? 'bg-sky-500/15'
                              : 'hover:bg-slate-900/60'
                          }`}
                        >
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="font-mono font-bold text-white">
                              {season.seasonLabel}
                            </span>
                            <span className="text-[11px] text-slate-400 ml-2">
                              {season.isLive
                                ? season.isDecided
                                  ? 'Atual · Decidido'
                                  : 'Em andamento'
                                : 'Encerrada'}
                            </span>
                          </td>
                          <td className="py-3 px-3.5">
                            {season.championClubName ? (
                              <span
                                className={`font-semibold ${
                                  season.userWon ? 'text-amber-300' : 'text-white'
                                }`}
                              >
                                {season.championClubShortName || season.championClubName}
                              </span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                          <td className="py-3 px-3.5 text-slate-400">
                            {season.runnerUpClubName || '—'}
                          </td>
                          <td className="py-3 px-3.5">
                            {season.topScorer ? (
                              <span className="text-amber-300 font-semibold">
                                {season.topScorer.playerName}{' '}
                                <span className="text-slate-400 font-normal font-mono">
                                  ({season.topScorer.clubShortName} · {season.topScorer.goals}G)
                                </span>
                              </span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                          <td className="py-3 px-3.5">
                            {season.topAssister ? (
                              <span className="text-emerald-300 font-semibold">
                                {season.topAssister.playerName}{' '}
                                <span className="text-slate-400 font-normal font-mono">
                                  ({season.topAssister.assists}A)
                                </span>
                              </span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                          <td className="py-3 px-3.5">
                            {season.bestPlayer ? (
                              <span className="text-sky-300 font-semibold">
                                {season.bestPlayer.playerName}{' '}
                                <span className="text-slate-400 font-normal font-mono">
                                  ({season.bestPlayer.avgRating.toFixed(2)})
                                </span>
                              </span>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-slate-300 whitespace-nowrap">
                            {season.summary.totalGoals}
                            {season.summary.playedMatches > 0 && (
                              <span className="text-slate-500 ml-1">
                                ({season.summary.avgGoalsPerMatch.toFixed(2)})
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          </>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODE 3: GOLDEN BOOT (CHUTEIRA DE OURO COM PESO DE LIGA/DIVISÃO)       */}
      {/* ===================================================================== */}
      {viewMode === 'golden_boot' && (
        <GoldenBootPanel
          dataset={dataset}
          userClubId={userClub.id}
          compareIds={compareIds}
          onToggleCompare={(row) => handleToggleCompare(row, 'Chuteira de Ouro (Ponderado)')}
          onInspectPlayer={handleInspectPlayerById}
          onOpenXRay={(pid) => setXrayPlayerId(pid)}
          onInspectClub={onInspectClub}
        />
      )}

      {/* ===================================================================== */}
      {/* MODE 4: GLOBAL ALL-TIME / ALL-COMPETITIONS PLAYER LEADERBOARD         */}
      {/* ===================================================================== */}
      {viewMode === 'global_leaders' && (
        <div className="space-y-5">
          {/* Global Leaderboard Filters */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-4 relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  value={playerSearch}
                  onChange={(e) => setPlayerSearch(e.target.value)}
                  placeholder="Buscar atleta, clube ou competição..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                />
                {playerSearch && (
                  <button
                    type="button"
                    onClick={() => setPlayerSearch('')}
                    aria-label="Limpar busca"
                    className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="md:col-span-4">
                <select
                  value={globalSeasonScope}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setGlobalSeasonScope(e.target.value);
                  }}
                  aria-label="Filtrar período global"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-semibold focus:outline-none focus:border-sky-400 cursor-pointer"
                >
                  <option value="ALL_TIME">
                    Todas as Temporadas (Histórico Completo do Save)
                  </option>
                  <option value="LIVE">Temporada Atual (Ao Vivo)</option>
                  {dataset.availableSeasons.map((s) => (
                    <option key={s.key} value={s.label}>
                      Temporada {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  value={kindFilter}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setKindFilter(e.target.value as 'ALL' | CompetitionStatsKind);
                  }}
                  aria-label="Filtrar tipo de torneio"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400 cursor-pointer"
                >
                  {KIND_TABS.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  value={roleFilter}
                  onChange={(e) => {
                    soundEngine.playClick();
                    setRoleFilter(e.target.value as 'ALL' | DetailedRole);
                  }}
                  aria-label="Filtrar posição"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400 cursor-pointer"
                >
                  {ROLE_FILTERS.map((rf) => (
                    <option key={rf.id} value={rf.id}>
                      Posição: {rf.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-xl overflow-x-auto">
              {CONTINENT_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setContinentFilter(tab.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    continentFilter === tab.id
                      ? 'bg-emerald-400 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {tab.label} ({continentCounts[tab.id]})
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="p-4 bg-black/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    Ranking Acumulado de Todos os Campeonatos ({globalSeasonScope === 'ALL_TIME' ? 'Todas as Temporadas' : globalSeasonScope === 'LIVE' ? 'Temporada Atual' : `Temporada ${globalSeasonScope}`})
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Soma oficial de gols, assistências, participações, notas médias, defesas e disciplina entre os {filteredCompetitionsList.length} campeonatos filtrados.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
                {STAT_CATEGORY_TABS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setStatCategory(cat.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      statCategory === cat.id
                        ? 'bg-amber-400 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {renderStatTable(globalLeaderboardRows, {
              showSeasonsCol: globalSeasonScope === 'ALL_TIME',
              showCompsCol: true,
              emptyContext: 'todos os campeonatos filtrados',
              compareContext: `Ranking Geral · ${
                globalSeasonScope === 'ALL_TIME'
                  ? 'Todas as Temporadas'
                  : globalSeasonScope === 'LIVE'
                  ? 'Temporada Atual'
                  : `Temporada ${globalSeasonScope}`
              }`,
            })}
          </div>
        </div>
      )}

      {/* Head-to-Head Comparator Modal (Feature 4) */}
      {compareSlotA && compareSlotB && (
        <HeadToHeadCompareModal
          left={compareSlotA}
          right={compareSlotB}
          contextLabel={compareContextLabel || 'Comparação de Estatísticas'}
          onSwap={() => {
            setCompareSlotA(compareSlotB);
            setCompareSlotB(compareSlotA);
          }}
          onClose={() => {
            setCompareSlotA(null);
            setCompareSlotB(null);
          }}
          onInspectPlayer={(pid) => {
            setCompareSlotA(null);
            setCompareSlotB(null);
            handleInspectPlayerById(pid);
          }}
          onOpenXRay={(pid) => {
            setCompareSlotA(null);
            setCompareSlotB(null);
            setXrayPlayerId(pid);
          }}
        />
      )}

      {/* Player Career X-Ray Modal (Feature 6) */}
      {activeXRayData && (
        <PlayerCareerXRayModal
          xray={activeXRayData}
          onClose={() => setXrayPlayerId(null)}
          onInspectPlayer={
            playerLookup.has(activeXRayData.playerId)
              ? (pid) => {
                  setXrayPlayerId(null);
                  handleInspectPlayerById(pid);
                }
              : undefined
          }
          onOpenCompetition={(compId) => {
            setXrayPlayerId(null);
            handleOpenIndividual(compId, 'ALL_TIME');
          }}
        />
      )}
    </div>
  );
};
