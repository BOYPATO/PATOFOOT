import React, { useMemo } from 'react';
import {
  Club,
  Fixture,
  MatchEvent,
  Player,
  Standing,
} from '../types/game';
import { ClubCrest } from './ClubCrest';
import { PostMatchShotMapTimeline } from './PostMatchShotMapTimeline';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import {
  X,
  Clock,
  Cloud,
  CloudRain,
  Sun,
  Moon,
  Users,
  MapPin,
  Trophy,
  Play,
  Shield,
  Star,
} from 'lucide-react';

export interface MatchDetailsModalProps {
  isOpen: boolean;
  fixture: Fixture | null;
  allClubs: Club[];
  userClubId?: string;
  standings?: Standing[];
  allFixtures?: Fixture[];
  seasonYear?: number;
  canPlayNow?: boolean;
  onPlayMatch?: () => void;
  onClose: () => void;
  onInspectPlayer?: (player: Player, club: Club) => void;
}

const REFEREE_POOL = [
  'Ramon Abatti Abel',
  'Wilton Pereira Sampaio',
  'Anderson Daronco',
  'Raphael Claus',
  'Bráulio da Silva Machado',
  'Bruno Arleu de Araújo',
  'Szymon Marciniak',
  'Daniele Orsato',
  'Michael Oliver',
  'Anthony Taylor',
  'Jesús Gil Manzano',
  'Clément Turpin',
  'Facundo Tello',
  'Darío Herrera',
  'Alireza Faghani',
  'Abdulrahman Al-Jassim',
  'Ma Ning',
  'Yusuke Araki',
];

const WEATHER_OPTIONS: Array<{
  label: string;
  icon: 'sun' | 'cloud' | 'rain' | 'night';
  tempC: number;
}> = [
  { label: 'Nublado', icon: 'cloud', tempC: 21 },
  { label: 'Ensolarado', icon: 'sun', tempC: 27 },
  { label: 'Chuva Leve', icon: 'rain', tempC: 17 },
  { label: 'Noite Limpa', icon: 'night', tempC: 19 },
  { label: 'Parcialmente Nublado', icon: 'cloud', tempC: 23 },
];

const WEEKDAY_SHORT_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function formatDatePt(dateStr?: string): string {
  if (!dateStr) return 'Data a definir';
  const clean = dateStr.slice(0, 10);
  const parts = clean.split('-');
  if (parts.length !== 3) return dateStr;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  const wd = WEEKDAY_SHORT_PT[dt.getDay()] || '';
  return `${wd}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}

function getFormationLabel(club?: Club): string {
  if (!club) return '4-3-3';
  const t = club.tactics as { formation?: string } | undefined;
  if (t?.formation && typeof t.formation === 'string') return t.formation;
  return '4-3-3';
}

function getClubOverall(club?: Club): number {
  if (!club) return 72;
  if (typeof club.reputation === 'number' && club.squad && club.squad.length > 0) {
    const top11 = [...club.squad]
      .sort((a, b) => (b.overall || 0) - (a.overall || 0))
      .slice(0, 11);
    const avg = top11.reduce((acc, p) => acc + (p.overall || 70), 0) / Math.max(1, top11.length);
    return Math.round(avg);
  }
  return Math.round(club.reputation || 72);
}

function getSectorAverages(club?: Club): { att: number; mid: number; def: number } {
  if (!club || !club.squad || club.squad.length === 0) {
    const base = getClubOverall(club);
    return { att: base, mid: base, def: base };
  }
  const avg = (list: Player[], fallback: number) =>
    list.length === 0
      ? fallback
      : Math.round(list.reduce((s, p) => s + (p.overall || fallback), 0) / list.length);
  const overall = getClubOverall(club);
  const att = avg(
    club.squad.filter((p) => p.position === 'FW' || p.detailedRole === 'ATA').slice(0, 4),
    overall
  );
  const mid = avg(
    club.squad
      .filter((p) => p.position === 'MF' || p.detailedRole === 'MEI' || p.detailedRole === 'VOL')
      .slice(0, 5),
    overall
  );
  const def = avg(
    club.squad
      .filter(
        (p) =>
          p.position === 'DF' ||
          p.position === 'GK' ||
          p.detailedRole === 'ZAG' ||
          p.detailedRole === 'LAT' ||
          p.detailedRole === 'GOL'
      )
      .slice(0, 5),
    overall
  );
  return { att, mid, def };
}

function getEventIcon(type: MatchEvent['type']): { symbol: string; isCard?: 'yellow' | 'red' } {
  switch (type) {
    case 'GOL':
    case 'PENALTI_GOL':
      return { symbol: '⚽' };
    case 'GOL_CONTRA':
      return { symbol: '⚽' };
    case 'CARTAO_AMARELO':
      return { symbol: '', isCard: 'yellow' };
    case 'CARTAO_VERMELHO':
      return { symbol: '', isCard: 'red' };
    case 'LESAO':
      return { symbol: '🚑' };
    default:
      return { symbol: '•' };
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const MatchDetailsModal: React.FC<MatchDetailsModalProps> = ({
  isOpen,
  fixture,
  allClubs,
  userClubId,
  standings,
  allFixtures,
  seasonYear,
  canPlayNow = false,
  onPlayMatch,
  onClose,
  onInspectPlayer,
}) => {
  const clubMap = useMemo(() => {
    const m = new Map<string, Club>();
    for (const c of allClubs) m.set(c.id, c);
    return m;
  }, [allClubs]);

  const homeClub = fixture ? clubMap.get(fixture.homeTeamId) : undefined;
  const awayClub = fixture ? clubMap.get(fixture.awayTeamId) : undefined;

  const compMeta = fixture ? COMPETITIONS_CATALOG[fixture.competition] : undefined;

  const seed = useMemo(() => (fixture ? hashString(fixture.id) : 1), [fixture]);

  const refereeName = useMemo(() => {
    return REFEREE_POOL[seed % REFEREE_POOL.length];
  }, [seed]);

  const weatherInfo = useMemo(() => {
    const hour = Number((fixture?.time || '16:00').split(':')[0]);
    if (hour >= 19 || hour < 6) {
      return WEATHER_OPTIONS[(seed % 2 === 0 ? 3 : 2)];
    }
    return WEATHER_OPTIONS[seed % WEATHER_OPTIONS.length];
  }, [fixture?.time, seed]);

  const stadiumName = useMemo(() => {
    if (fixture?.stadiumName) return fixture.stadiumName;
    if (homeClub?.stadium?.name) return homeClub.stadium.name;
    return 'Estádio Principal';
  }, [fixture?.stadiumName, homeClub?.stadium?.name]);

  const attendanceValue = useMemo(() => {
    if (typeof fixture?.attendance === 'number' && fixture.attendance > 0) {
      return fixture.attendance;
    }
    const cap = homeClub?.stadium?.capacity || 35000;
    const pct = 0.58 + ((seed % 34) / 100);
    return Math.round(cap * pct);
  }, [fixture?.attendance, homeClub?.stadium?.capacity, seed]);

  const homeScore = fixture?.homeScore ?? 0;
  const awayScore = fixture?.awayScore ?? 0;

  const outcomeBanner = useMemo(() => {
    if (!fixture?.played) {
      return { label: 'PRÉ-JOGO', colorClass: 'text-sky-300' };
    }
    const isUserHome = userClubId && fixture.homeTeamId === userClubId;
    const isUserAway = userClubId && fixture.awayTeamId === userClubId;
    if (isUserHome) {
      if (homeScore > awayScore) return { label: 'VITÓRIA', colorClass: 'text-emerald-400' };
      if (homeScore < awayScore) return { label: 'DERROTA', colorClass: 'text-rose-400' };
      return { label: 'EMPATE', colorClass: 'text-amber-300' };
    }
    if (isUserAway) {
      if (awayScore > homeScore) return { label: 'VITÓRIA', colorClass: 'text-emerald-400' };
      if (awayScore < homeScore) return { label: 'DERROTA', colorClass: 'text-rose-400' };
      return { label: 'EMPATE', colorClass: 'text-amber-300' };
    }
    return { label: 'FINALIZADO', colorClass: 'text-slate-200' };
  }, [fixture, userClubId, homeScore, awayScore]);

  // Split key match events (goals & cards) into home / away timelines
  const keyEvents = useMemo(() => {
    if (!fixture?.played) return { home: [] as MatchEvent[], away: [] as MatchEvent[] };
    const raw = (fixture.events || []).filter((e) =>
      e.type === 'GOL' ||
      e.type === 'PENALTI_GOL' ||
      e.type === 'GOL_CONTRA' ||
      e.type === 'CARTAO_AMARELO' ||
      e.type === 'CARTAO_VERMELHO'
    );
    const home = raw
      .filter((e) => e.isHomeTeam || e.teamId === fixture.homeTeamId)
      .sort((a, b) => a.minute - b.minute);
    const away = raw
      .filter((e) => !e.isHomeTeam && e.teamId !== fixture.homeTeamId)
      .sort((a, b) => a.minute - b.minute);
    return { home, away };
  }, [fixture]);

  // Derive realistic stats (actual fixture.stats when present, deterministic fallback when absent)
  const statsRows = useMemo(() => {
    if (!fixture?.played) return [];
    const s = fixture.stats;
    if (s) {
      return [
        {
          label: 'Posse de bola',
          home: s.homePossession,
          away: s.awayPossession,
          suffix: '%',
        },
        {
          label: 'Finalizações',
          home: s.homeShots,
          away: s.awayShots,
          suffix: '',
        },
        {
          label: 'No gol',
          home: s.homeShotsOnTarget,
          away: s.awayShotsOnTarget,
          suffix: '',
        },
        {
          label: 'Precisão de passes',
          home: s.homePassAccuracy,
          away: s.awayPassAccuracy,
          suffix: '%',
        },
        {
          label: 'C. Amarelos',
          home: s.homeYellowCards,
          away: s.awayYellowCards,
          suffix: '',
        },
        {
          label: 'C. Vermelhos',
          home: s.homeRedCards,
          away: s.awayRedCards,
          suffix: '',
        },
      ];
    }

    // Fallback stats consistent with scoreline
    const scoreDiff = Math.max(-4, Math.min(4, homeScore - awayScore));
    const hPoss = Math.max(30, Math.min(70, 50 + scoreDiff * 4 + ((seed % 9) - 4)));
    const aPoss = 100 - hPoss;
    const hShots = Math.max(homeScore + 2, 7 + Math.round((hPoss - 40) * 0.25) + (seed % 5));
    const aShots = Math.max(awayScore + 2, 6 + Math.round((aPoss - 40) * 0.25) + ((seed >> 2) % 5));
    const hOnTarget = Math.min(hShots, Math.max(homeScore, Math.round(hShots * 0.42)));
    const aOnTarget = Math.min(aShots, Math.max(awayScore, Math.round(aShots * 0.4)));
    const hPass = Math.max(68, Math.min(93, 76 + Math.round((hPoss - 45) * 0.4)));
    const aPass = Math.max(68, Math.min(93, 76 + Math.round((aPoss - 45) * 0.4)));
    const hYc = (seed % 4);
    const aYc = ((seed >> 3) % 4);
    const hRc = keyEvents.home.filter((e) => e.type === 'CARTAO_VERMELHO').length;
    const aRc = keyEvents.away.filter((e) => e.type === 'CARTAO_VERMELHO').length;

    return [
      { label: 'Posse de bola', home: hPoss, away: aPoss, suffix: '%' },
      { label: 'Finalizações', home: hShots, away: aShots, suffix: '' },
      { label: 'No gol', home: hOnTarget, away: aOnTarget, suffix: '' },
      { label: 'Precisão de passes', home: hPass, away: aPass, suffix: '%' },
      { label: 'C. Amarelos', home: hYc, away: aYc, suffix: '' },
      { label: 'C. Vermelhos', home: hRc, away: aRc, suffix: '' },
    ];
  }, [fixture, homeScore, awayScore, seed, keyEvents]);

  // Man of the Match (from matchRatings if available, else top scorer / best player)
  const motm = useMemo(() => {
    if (!fixture?.played) return null;
    const ratings = fixture.stats?.matchRatings;
    if (ratings && ratings.length > 0) {
      const top = [...ratings].sort((a, b) => b.rating - a.rating)[0];
      const club = clubMap.get(top.clubId);
      const playerObj = club?.squad?.find((p) => p.id === top.playerId);
      return {
        name: top.playerName,
        club,
        player: playerObj,
        rating: Math.min(10, Math.max(5.5, top.rating)),
        goals: top.goals,
        assists: top.assists,
      };
    }

    // Check goal scorers from events
    const goalEvents = (fixture.events || []).filter(
      (e) => e.type === 'GOL' || e.type === 'PENALTI_GOL'
    );
    if (goalEvents.length > 0) {
      const counts = new Map<string, { name: string; teamId: string; playerId?: string; goals: number }>();
      for (const ge of goalEvents) {
        const key = ge.playerId || ge.playerName;
        const cur = counts.get(key) || { name: ge.playerName, teamId: ge.teamId, playerId: ge.playerId, goals: 0 };
        cur.goals += 1;
        counts.set(key, cur);
      }
      const best = [...counts.values()].sort((a, b) => b.goals - a.goals)[0];
      const club = clubMap.get(best.teamId);
      const playerObj = best.playerId ? club?.squad?.find((p) => p.id === best.playerId) : undefined;
      return {
        name: best.name,
        club,
        player: playerObj,
        rating: Math.min(10, 7.6 + best.goals * 0.8),
        goals: best.goals,
        assists: 0,
      };
    }

    // Fallback to highest rated outfield player of winner (or home)
    const winnerClub =
      homeScore >= awayScore ? homeClub : awayClub;
    const bestPlayer = winnerClub?.squad?.length
      ? [...winnerClub.squad].sort((a, b) => (b.overall || 0) - (a.overall || 0))[0]
      : undefined;
    if (!bestPlayer || !winnerClub) return null;
    return {
      name: bestPlayer.name,
      club: winnerClub,
      player: bestPlayer,
      rating: Number((7.5 + ((seed % 16) / 10)).toFixed(1)),
      goals: Math.max(0, homeScore >= awayScore ? Math.min(1, homeScore) : Math.min(1, awayScore)),
      assists: 0,
    };
  }, [fixture, clubMap, homeClub, awayClub, homeScore, awayScore, seed]);

  // Mini standings snippet (Top 5)
  const miniStandings = useMemo(() => {
    if (!standings || standings.length === 0) return [];
    const sorted = [...standings].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });
    return sorted.slice(0, 5).map((row, idx) => ({
      pos: idx + 1,
      row,
      club: clubMap.get(row.teamId),
    }));
  }, [standings, clubMap]);

  // Pre-match: head-to-head and recent form
  const preMatchData = useMemo(() => {
    if (!fixture || fixture.played) return null;
    const h2hFixtures = (allFixtures || []).filter(
      (f) =>
        f.played &&
        f.id !== fixture.id &&
        ((f.homeTeamId === fixture.homeTeamId && f.awayTeamId === fixture.awayTeamId) ||
          (f.homeTeamId === fixture.awayTeamId && f.awayTeamId === fixture.homeTeamId))
    );
    let homeWins = 0;
    let awayWins = 0;
    let draws = 0;
    for (const h of h2hFixtures) {
      const hs = h.homeScore ?? 0;
      const as = h.awayScore ?? 0;
      if (hs === as) draws += 1;
      else if (
        (h.homeTeamId === fixture.homeTeamId && hs > as) ||
        (h.awayTeamId === fixture.homeTeamId && as > hs)
      ) {
        homeWins += 1;
      } else {
        awayWins += 1;
      }
    }

    const homeRow = standings?.find((s) => s.teamId === fixture.homeTeamId);
    const awayRow = standings?.find((s) => s.teamId === fixture.awayTeamId);
    const homeSectors = getSectorAverages(homeClub);
    const awaySectors = getSectorAverages(awayClub);
    const homeTop = homeClub?.squad
      ? [...homeClub.squad].sort((a, b) => (b.overall || 0) - (a.overall || 0)).slice(0, 3)
      : [];
    const awayTop = awayClub?.squad
      ? [...awayClub.squad].sort((a, b) => (b.overall || 0) - (a.overall || 0)).slice(0, 3)
      : [];

    return {
      h2hTotal: h2hFixtures.length,
      homeWins,
      awayWins,
      draws,
      homeForm: homeRow?.form?.slice(-5) || [],
      awayForm: awayRow?.form?.slice(-5) || [],
      homeFormation: getFormationLabel(homeClub),
      awayFormation: getFormationLabel(awayClub),
      homeOvr: getClubOverall(homeClub),
      awayOvr: getClubOverall(awayClub),
      homeSectors,
      awaySectors,
      homeTop,
      awayTop,
    };
  }, [fixture, allFixtures, standings, homeClub, awayClub]);

  if (!isOpen || !fixture) return null;

  const homePrimary = homeClub?.colors?.primary || '#ef4444';
  const awayPrimary = awayClub?.colors?.primary || '#0ea5e9';
  const displayYear = seasonYear || Number((fixture.date || '2026').slice(0, 4)) || 2026;
  const roundLabel = fixture.cupPhase
    ? fixture.cupPhase
    : fixture.groupName
    ? `${fixture.groupName} · ${fixture.round}ª Rodada`
    : `${fixture.round}ª Rodada`;

  const renderWeatherIcon = () => {
    if (weatherInfo.icon === 'sun') return <Sun className="w-4 h-4 text-amber-300 shrink-0" />;
    if (weatherInfo.icon === 'rain') return <CloudRain className="w-4 h-4 text-sky-300 shrink-0" />;
    if (weatherInfo.icon === 'night') return <Moon className="w-4 h-4 text-indigo-300 shrink-0" />;
    return <Cloud className="w-4 h-4 text-emerald-300 shrink-0" />;
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl overflow-hidden border border-slate-700/80 bg-[#0d1117] text-slate-100 shadow-2xl my-auto max-h-[94vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Competition Header with Dual Team Radial Glow */}
        <div
          className="relative px-4 sm:px-6 pt-4 pb-5 shrink-0 border-b border-white/10"
          style={{
            backgroundImage: `radial-gradient(circle at 12% 35%, ${homePrimary}44 0%, transparent 52%), radial-gradient(circle at 88% 35%, ${awayPrimary}44 0%, transparent 52%), linear-gradient(180deg, #131922 0%, #0d1117 100%)`,
          }}
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-900/90 border border-white/15 flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-black text-white truncate tracking-tight">
                  {compMeta?.name || fixture.competition}
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-300/90 font-medium truncate tabular-nums">
                  {roundLabel} · {formatDatePt(fixture.date)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-1 rounded-lg bg-black/50 border border-white/10 text-xs font-mono font-bold tabular-nums text-slate-200">
                {displayYear}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-black/40 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white cursor-pointer transition-colors"
                aria-label="Fechar detalhes da partida"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Outcome / Pre-Match Label */}
          <div className={`text-center text-xs sm:text-sm font-black tracking-[0.2em] uppercase mb-2 ${outcomeBanner.colorClass}`}>
            {outcomeBanner.label}
          </div>

          {/* Hero Scoreboard Row */}
          <div className="grid grid-cols-3 items-center gap-2 sm:gap-4">
            <div className="flex flex-col items-center gap-2 min-w-0">
              <div
                className="rounded-full p-1.5 border-2 shadow-lg"
                style={{
                  borderColor: `${homePrimary}99`,
                  backgroundColor: 'rgba(15,23,42,0.75)',
                }}
              >
                <ClubCrest club={homeClub} size="xl" rounded="full" />
              </div>
              <span
                className={`text-xs sm:text-sm font-bold text-center truncate max-w-full ${
                  userClubId && fixture.homeTeamId === userClubId
                    ? 'text-emerald-400'
                    : 'text-white'
                }`}
              >
                {homeClub?.shortName || homeClub?.name || 'A Definir'}
              </span>
            </div>

            <div className="flex flex-col items-center justify-center">
              {fixture.played ? (
                <>
                  <div className="text-3xl sm:text-5xl font-black tracking-tight tabular-nums text-white leading-none">
                    {homeScore} <span className="text-slate-400 font-light mx-0.5">-</span> {awayScore}
                  </div>
                  {fixture.penaltiesHome !== undefined && fixture.penaltiesAway !== undefined && (
                    <span className="mt-1.5 text-[11px] font-mono font-bold text-amber-300 tabular-nums">
                      Pên: {fixture.penaltiesHome} - {fixture.penaltiesAway}
                    </span>
                  )}
                </>
              ) : (
                <>
                  <div className="text-2xl sm:text-4xl font-black tracking-widest text-slate-300 leading-none">
                    VS
                  </div>
                  <span className="mt-1.5 text-xs font-mono font-semibold text-sky-300 tabular-nums">
                    {fixture.time || '16:00'}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-col items-center gap-2 min-w-0">
              <div
                className="rounded-full p-1.5 border-2 shadow-lg"
                style={{
                  borderColor: `${awayPrimary}99`,
                  backgroundColor: 'rgba(15,23,42,0.75)',
                }}
              >
                <ClubCrest club={awayClub} size="xl" rounded="full" />
              </div>
              <span
                className={`text-xs sm:text-sm font-bold text-center truncate max-w-full ${
                  userClubId && fixture.awayTeamId === userClubId
                    ? 'text-emerald-400'
                    : 'text-white'
                }`}
              >
                {awayClub?.shortName || awayClub?.name || 'A Definir'}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3.5">
          {/* Stadium / Attendance / Time / Weather / Referee Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.07]">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Estádio
                </div>
                <div className="text-xs sm:text-sm font-bold text-white truncate">
                  {stadiumName}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/[0.07]">
              <Users className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {fixture.played ? 'Público' : 'Público Estimado'}
                </div>
                <div className="text-xs sm:text-sm font-bold text-white tabular-nums">
                  {attendanceValue.toLocaleString('pt-BR')}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.07]">
              <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Horário
                </div>
                <div className="text-xs font-bold text-white tabular-nums">
                  {fixture.time || '16:00'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.07]">
              {renderWeatherIcon()}
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Clima
                </div>
                <div className="text-xs font-bold text-white truncate">
                  {weatherInfo.label} · {weatherInfo.tempC}°C
                </div>
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.07]">
              <div className="w-7 h-7 rounded-full bg-slate-800 border border-white/15 flex items-center justify-center text-[10px] font-black text-slate-200 shrink-0">
                {getInitials(refereeName)}
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Árbitro
                </div>
                <div className="text-xs font-bold text-white truncate">
                  {refereeName}
                </div>
              </div>
            </div>
          </div>

          {/* POST-MATCH CONTENT */}
          {fixture.played ? (
            <>
              {/* LANCES (Events Timeline) */}
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] overflow-hidden">
                <div className="px-3.5 py-2 border-b border-white/[0.06] text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Lances
                </div>
                {keyEvents.home.length === 0 && keyEvents.away.length === 0 ? (
                  <div className="px-4 py-4 text-center text-xs text-slate-400">
                    Sem lances detalhados registrados para esta partida.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 divide-x divide-white/[0.06] px-2 py-2.5 gap-y-1.5">
                    <div className="space-y-1.5 pr-2">
                      {keyEvents.home.map((ev) => {
                        const icon = getEventIcon(ev.type);
                        return (
                          <div
                            key={ev.id}
                            className="flex items-center justify-between gap-2 text-xs tabular-nums"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              {icon.isCard ? (
                                <span
                                  className={`w-2.5 h-3.5 rounded-[2px] shrink-0 ${
                                    icon.isCard === 'red' ? 'bg-rose-500' : 'bg-amber-400'
                                  }`}
                                />
                              ) : (
                                <span className="shrink-0 text-[11px]">{icon.symbol}</span>
                              )}
                              <span className="font-semibold text-white truncate">
                                {ev.playerName}
                              </span>
                            </div>
                            <span className="font-mono font-bold text-slate-400 shrink-0">
                              {ev.minute}&apos;
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-1.5 pl-2">
                      {keyEvents.away.map((ev) => {
                        const icon = getEventIcon(ev.type);
                        return (
                          <div
                            key={ev.id}
                            className="flex items-center justify-between gap-2 text-xs tabular-nums"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              {icon.isCard ? (
                                <span
                                  className={`w-2.5 h-3.5 rounded-[2px] shrink-0 ${
                                    icon.isCard === 'red' ? 'bg-rose-500' : 'bg-amber-400'
                                  }`}
                                />
                              ) : (
                                <span className="shrink-0 text-[11px]">{icon.symbol}</span>
                              )}
                              <span className="font-semibold text-white truncate">
                                {ev.playerName}
                              </span>
                            </div>
                            <span className="font-mono font-bold text-emerald-400 shrink-0">
                              {ev.minute}&apos;
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* ESTATÍSTICAS */}
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] overflow-hidden">
                <div className="px-3.5 py-2 border-b border-white/[0.06] text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Estatísticas
                </div>
                <div className="px-3.5 py-2.5 space-y-2.5">
                  {statsRows.map((row) => {
                    const total = Math.max(1, row.home + row.away);
                    const homePct = Math.round((row.home / total) * 100);
                    const awayPct = 100 - homePct;
                    const homeLeads = row.home > row.away;
                    const awayLeads = row.away > row.home;
                    return (
                      <div key={row.label} className="space-y-1">
                        <div className="grid grid-cols-3 items-center text-xs tabular-nums">
                          <span
                            className={`font-mono font-black ${
                              homeLeads ? 'text-white' : 'text-slate-400'
                            }`}
                          >
                            {row.home}
                            {row.suffix}
                          </span>
                          <span className="text-center text-[11px] font-medium text-slate-300">
                            {row.label}
                          </span>
                          <span
                            className={`text-right font-mono font-black ${
                              awayLeads ? 'text-white' : 'text-slate-400'
                            }`}
                          >
                            {row.away}
                            {row.suffix}
                          </span>
                        </div>
                        <div className="flex h-1 rounded-full overflow-hidden bg-slate-800 gap-0.5">
                          <div
                            className="h-full rounded-l-full transition-all"
                            style={{
                              width: `${homePct}%`,
                              backgroundColor: homeLeads ? homePrimary : 'rgba(148,163,184,0.45)',
                            }}
                          />
                          <div
                            className="h-full rounded-r-full transition-all"
                            style={{
                              width: `${awayPct}%`,
                              backgroundColor: awayLeads ? '#10b981' : 'rgba(148,163,184,0.45)',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {homeClub && awayClub && (
                <PostMatchShotMapTimeline
                  fixture={fixture}
                  homeClub={homeClub}
                  awayClub={awayClub}
                />
              )}

              {/* Bottom Split: MELHOR EM CAMPO + Mini Standings Table */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                {motm && (
                  <div className="sm:col-span-4 rounded-xl bg-white/[0.03] border border-white/[0.07] p-3.5 flex flex-col items-center justify-center text-center gap-2">
                    <div className="text-[10px] font-black uppercase tracking-[0.14em] text-amber-300">
                      Melhor em Campo
                    </div>
                    <button
                      type="button"
                      disabled={!motm.player || !motm.club || !onInspectPlayer}
                      onClick={() => {
                        if (motm.player && motm.club && onInspectPlayer) {
                          onInspectPlayer(motm.player, motm.club);
                        }
                      }}
                      className={`w-14 h-14 rounded-full border-2 border-amber-400/70 bg-slate-800 flex items-center justify-center text-base font-black text-white shadow-lg ${
                        motm.player && onInspectPlayer ? 'cursor-pointer hover:scale-105 transition-transform' : ''
                      }`}
                    >
                      {getInitials(motm.name)}
                    </button>
                    <div className="min-w-0 max-w-full">
                      <div className="text-xs font-black text-white truncate">
                        {motm.name}
                      </div>
                      <div className="flex items-center justify-center gap-1.5 mt-1">
                        {motm.club && <ClubCrest club={motm.club} size="xs" rounded="full" />}
                        <span className="text-xl font-black font-mono tabular-nums text-amber-300">
                          {motm.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {miniStandings.length > 0 && (
                  <div
                    className={`${
                      motm ? 'sm:col-span-8' : 'sm:col-span-12'
                    } rounded-xl bg-white/[0.03] border border-white/[0.07] overflow-hidden`}
                  >
                    <div className="px-3.5 py-2 border-b border-white/[0.06] text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 truncate">
                      {compMeta?.name || fixture.competition}
                    </div>
                    <div className="px-3 py-1.5">
                      <div className="grid grid-cols-12 text-[10px] font-bold text-slate-400 px-1.5 pb-1">
                        <span className="col-span-1">Pos</span>
                        <span className="col-span-6">Clube</span>
                        <span className="col-span-1 text-center">J</span>
                        <span className="col-span-2 text-center">SG</span>
                        <span className="col-span-2 text-right">Pts</span>
                      </div>
                      {miniStandings.map(({ pos, row, club }) => {
                        const isMatchClub =
                          row.teamId === fixture.homeTeamId || row.teamId === fixture.awayTeamId;
                        const isUser = Boolean(userClubId && row.teamId === userClubId);
                        return (
                          <div
                            key={row.teamId}
                            className={`grid grid-cols-12 items-center text-xs px-1.5 py-1 rounded-lg tabular-nums ${
                              isUser
                                ? 'bg-emerald-500/15 text-emerald-300 font-bold'
                                : isMatchClub
                                ? 'bg-sky-500/10 text-white font-semibold'
                                : 'text-slate-200'
                            }`}
                          >
                            <span className="col-span-1 font-mono font-bold text-slate-400">
                              {pos}
                            </span>
                            <div className="col-span-6 flex items-center gap-1.5 min-w-0">
                              <ClubCrest club={club} size="xs" rounded="full" />
                              <span className="truncate">
                                {club?.shortName || club?.name || row.teamId}
                              </span>
                            </div>
                            <span className="col-span-1 text-center font-mono text-slate-300">
                              {row.played}
                            </span>
                            <span className="col-span-2 text-center font-mono text-slate-300">
                              {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                            </span>
                            <span className="col-span-2 text-right font-mono font-black">
                              {row.points}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* PRE-MATCH CONTENT */
            preMatchData && (
              <>
                {/* Tactical Formations & Team Strength Comparison */}
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] overflow-hidden">
                  <div className="px-3.5 py-2 border-b border-white/[0.06] flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    <span>Formação e Força</span>
                    <span className="font-mono text-slate-300 tabular-nums">
                      {preMatchData.homeFormation} · {preMatchData.awayFormation}
                    </span>
                  </div>
                  <div className="p-3.5 space-y-2.5">
                    {[
                      { label: 'Força Geral', h: preMatchData.homeOvr, a: preMatchData.awayOvr },
                      { label: 'Ataque', h: preMatchData.homeSectors.att, a: preMatchData.awaySectors.att },
                      { label: 'Meio-Campo', h: preMatchData.homeSectors.mid, a: preMatchData.awaySectors.mid },
                      { label: 'Defesa', h: preMatchData.homeSectors.def, a: preMatchData.awaySectors.def },
                    ].map((metric) => {
                      const total = Math.max(1, metric.h + metric.a);
                      return (
                        <div key={metric.label} className="space-y-1">
                          <div className="grid grid-cols-3 text-xs tabular-nums">
                            <span className="font-mono font-black text-white">{metric.h}</span>
                            <span className="text-center text-[11px] text-slate-300">
                              {metric.label}
                            </span>
                            <span className="text-right font-mono font-black text-white">
                              {metric.a}
                            </span>
                          </div>
                          <div className="flex h-1.5 rounded-full overflow-hidden bg-slate-800 gap-0.5">
                            <div
                              className="h-full rounded-l-full"
                              style={{
                                width: `${Math.round((metric.h / total) * 100)}%`,
                                backgroundColor: homePrimary,
                              }}
                            />
                            <div
                              className="h-full rounded-r-full"
                              style={{
                                width: `${Math.round((metric.a / total) * 100)}%`,
                                backgroundColor: awayPrimary,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Key Players Side by Side */}
                {(preMatchData.homeTop.length > 0 || preMatchData.awayTop.length > 0) && (
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] overflow-hidden">
                    <div className="px-3.5 py-2 border-b border-white/[0.06] text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-amber-300" />
                      <span>Destaques para o Confronto</span>
                    </div>
                    <div className="grid grid-cols-2 divide-x divide-white/[0.06] p-2.5 gap-2">
                      <div className="space-y-1.5 pr-1">
                        {preMatchData.homeTop.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between gap-2 text-xs tabular-nums"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-white truncate">{p.name}</div>
                              <div className="text-[10px] text-slate-400">{p.detailedRole}</div>
                            </div>
                            <span className="font-mono font-black text-emerald-400 shrink-0">
                              {p.overall}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="space-y-1.5 pl-2">
                        {preMatchData.awayTop.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between gap-2 text-xs tabular-nums"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-white truncate">{p.name}</div>
                              <div className="text-[10px] text-slate-400">{p.detailedRole}</div>
                            </div>
                            <span className="font-mono font-black text-sky-400 shrink-0">
                              {p.overall}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Head-to-Head & Recent Form */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3.5 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-sky-300" />
                      <span>Retrospecto Direto</span>
                    </div>
                    {preMatchData.h2hTotal === 0 ? (
                      <div className="text-xs text-slate-400">
                        Primeiro confronto registrado nesta temporada.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 text-center tabular-nums">
                        <div>
                          <div className="text-lg font-black text-white font-mono">
                            {preMatchData.homeWins}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {homeClub?.shortName || 'Casa'}
                          </div>
                        </div>
                        <div>
                          <div className="text-lg font-black text-amber-300 font-mono">
                            {preMatchData.draws}
                          </div>
                          <div className="text-[10px] text-slate-400">Empates</div>
                        </div>
                        <div>
                          <div className="text-lg font-black text-white font-mono">
                            {preMatchData.awayWins}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {awayClub?.shortName || 'Fora'}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3.5 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                      Forma Recente
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-300 truncate max-w-[110px]">
                          {homeClub?.shortName || 'Casa'}
                        </span>
                        <div className="flex items-center gap-1">
                          {preMatchData.homeForm.length > 0 ? (
                            preMatchData.homeForm.map((res, i) => (
                              <span
                                key={i}
                                className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black ${
                                  res === 'V'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : res === 'E'
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-rose-500/20 text-rose-300'
                                }`}
                              >
                                {res}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-slate-500">—</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-300 truncate max-w-[110px]">
                          {awayClub?.shortName || 'Fora'}
                        </span>
                        <div className="flex items-center gap-1">
                          {preMatchData.awayForm.length > 0 ? (
                            preMatchData.awayForm.map((res, i) => (
                              <span
                                key={i}
                                className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black ${
                                  res === 'V'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : res === 'E'
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-rose-500/20 text-rose-300'
                                }`}
                              >
                                {res}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-slate-500">—</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pre-match Mini Standings */}
                {miniStandings.length > 0 && (
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] overflow-hidden">
                    <div className="px-3.5 py-2 border-b border-white/[0.06] text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                      Classificação Atual (Top 5)
                    </div>
                    <div className="px-3 py-1.5">
                      {miniStandings.map(({ pos, row, club }) => {
                        const isMatchClub =
                          row.teamId === fixture.homeTeamId || row.teamId === fixture.awayTeamId;
                        return (
                          <div
                            key={row.teamId}
                            className={`grid grid-cols-12 items-center text-xs px-1.5 py-1 rounded-lg tabular-nums ${
                              isMatchClub
                                ? 'bg-sky-500/15 text-white font-bold'
                                : 'text-slate-300'
                            }`}
                          >
                            <span className="col-span-1 font-mono text-slate-400">{pos}</span>
                            <div className="col-span-6 flex items-center gap-1.5 min-w-0">
                              <ClubCrest club={club} size="xs" rounded="full" />
                              <span className="truncate">
                                {club?.shortName || club?.name || row.teamId}
                              </span>
                            </div>
                            <span className="col-span-1 text-center font-mono">{row.played}</span>
                            <span className="col-span-2 text-center font-mono">
                              {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                            </span>
                            <span className="col-span-2 text-right font-mono font-black">
                              {row.points}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {canPlayNow && onPlayMatch && (
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onPlayMatch();
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer transition-colors shadow-lg"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Jogar Partida</span>
                    </button>
                  </div>
                )}
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
};
