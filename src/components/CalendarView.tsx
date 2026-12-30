import React, { useState, useMemo, useEffect } from 'react';
import {
  Club,
  CompetitionType,
  Fixture,
  InternationalMatchFixture,
  NationalTeamState,
  PreSeasonCupId,
  PreSeasonDecisionState,
  PreSeasonHistoryRecord,
  PreSeasonTournamentState,
  SmartAdvanceSummary,
} from '../types/game';
import { PreSeasonTournamentPanel } from './PreSeasonTournamentPanel';
import { ClubCrest } from './ClubCrest';
import { MatchDetailsModal } from './MatchDetailsModal';
import { soundEngine } from '../services/soundEngine';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Play,
  FastForward,
  Dumbbell,
  Trophy,
  List,
  Grid,
  Globe,
  Plane,
  Zap,
  X,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import {
  MONTH_NAMES,
  WEEKDAY_NAMES,
  addDays,
  formatShortDate,
  daysBetween,
  getMonthCalendarGrid,
  toDateString,
  formatEuropeanSeason,
  getEuropeanSeasonEndCutoffDate,
} from '../utils/calendarUtils';
import { COMPETITIONS_CATALOG } from '../utils/competitionsEngine';
import { getMatchRivalryInfo } from '../utils/rivalryEngine';
import {
  MIN_MATCH_REST_HOURS,
  getHoursBetweenFixtures,
} from '../utils/scheduleConflictResolver';
import {
  FifaCalendarWindow,
  getAllInternationalFixtures,
  getClubReleasedPlayersForFifa,
  getFifaCalendarWindowsForYear,
  getFifaWindowForDate,
  getNationalTeamById,
  getTeamAllInternationalFixtures,
  getUpcomingOrActiveFifaWindow,
  getUpcomingUserSelecaoFixture,
} from '../utils/nationalTeamEngine';
import { getTransferWindowStatus } from '../utils/transferWindowEngine';
import {
  FriendlyPackageId,
  getFriendlyPackagesForClub,
} from '../utils/friendlyTourEngine';
import { isSplitCalendarClub } from '../utils/worldLeaguesEngine';

const MONTH_SHORT_LABELS = [
  'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN',
  'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ',
];

export interface OfficialFifaScheduleItem {
  id: string;
  season: string;
  periodLabel: string;
  name: string;
  badge: string;
  startDate: string;
  endDate: string;
  description: string;
  matchesNote: string;
  region?: 'CONMEBOL' | 'UEFA' | 'GLOBAL';
  isSuper?: boolean;
  isEuro?: boolean;
  isWorldCup?: boolean;
  isCopaAmerica?: boolean;
  isWomensWorldCup?: boolean;
  isCentenario?: boolean;
  isUefaClub?: boolean;
  isSupercup?: boolean;
}

export const OFFICIAL_FIFA_SCHEDULE_2026_2030: OfficialFifaScheduleItem[] = [
  // 2026 (Pré & Pós-Copa do Mundo)
  {
    id: 'fifa_guide_2026_mar',
    season: 'Temporada 2026',
    periodLabel: '23 a 31 de março de 2026',
    name: 'Amistosos de Março 2026 (Pré-Copa)',
    badge: 'Amistosos (2 jogos)',
    startDate: '2026-03-23',
    endDate: '2026-03-31',
    matchesNote: '2 jogos preparatórios oficiais por seleção',
    description: '23 a 31 de março de 2026: Amistosos Internacionais preparatórios pré-Copa (2 jogos).',
    region: 'GLOBAL',
  },
  {
    id: 'fifa_guide_2026_jun',
    season: 'Temporada 2026',
    periodLabel: '1 a 9 de junho de 2026',
    name: 'Amistosos de Junho 2026 (Pré-Copa)',
    badge: 'Amistosos (2 jogos)',
    startDate: '2026-06-01',
    endDate: '2026-06-09',
    matchesNote: '2 jogos finais antes da Copa do Mundo',
    description: '1 a 9 de junho de 2026: Amistosos Internacionais finais preparatórios para a Copa do Mundo (2 jogos).',
    region: 'GLOBAL',
  },
  {
    id: 'uefa_supercup_2026',
    season: 'Temporada 2026',
    periodLabel: '12 de agosto de 2026 (quarta-feira)',
    name: 'Supercopa da UEFA 2026 (Salzburgo)',
    badge: 'Supercopa da UEFA',
    startDate: '2026-08-12',
    endDate: '2026-08-12',
    matchesNote: 'Paris Saint-Germain x Aston Villa · Red Bull Arena (Áustria)',
    description: '12 de agosto de 2026: Supercopa da UEFA na Red Bull Arena (Stadion Salzburg), em Salzburgo, entre PSG e Aston Villa.',
    region: 'UEFA',
    isSupercup: true,
  },
  {
    id: 'comm_shield_2026',
    season: 'Temporada 2026',
    periodLabel: '16 de agosto de 2026 (domingo)',
    name: 'FA Community Shield 2026 (Cardiff)',
    badge: 'Supercopa da Inglaterra',
    startDate: '2026-08-16',
    endDate: '2026-08-16',
    matchesNote: 'Arsenal (Campeão) x Manchester City · Millennium Stadium (Cardiff)',
    description: '16 de agosto de 2026: Decisão da Supercopa da Inglaterra no Millennium Stadium em Cardiff.',
    region: 'UEFA',
    isSupercup: true,
  },
  {
    id: 'ger_supercup_2026',
    season: 'Temporada 2026',
    periodLabel: '22 de agosto de 2026 (sábado)',
    name: 'Franz Beckenbauer Supercup (Alemanha)',
    badge: 'Supercopa da Alemanha',
    startDate: '2026-08-22',
    endDate: '2026-08-22',
    matchesNote: 'Bayern de Munique x Borussia Dortmund · Allianz Arena (Munique)',
    description: '22 de agosto de 2026: Supercopa da Alemanha entre Bayern de Munique e Borussia Dortmund.',
    region: 'UEFA',
    isSupercup: true,
  },
  {
    id: 'esp_laliga_start_2026',
    season: 'Temporada 2026',
    periodLabel: '14 a 16 de agosto de 2026',
    name: 'Estreia de La Liga 2026/27 (Espanha)',
    badge: 'Abertura La Liga',
    startDate: '2026-08-14',
    endDate: '2026-08-16',
    matchesNote: 'Real Madrid estreia contra a Real Sociedad no Bernabéu',
    description: '14 a 16 de agosto de 2026: Início oficial de La Liga até 30 de maio de 2027. Barcelona defende o título.',
    region: 'UEFA',
    isUefaClub: true,
  },
  {
    id: 'eng_premier_start_2026',
    season: 'Temporada 2026',
    periodLabel: '21 e 22 de agosto de 2026',
    name: 'Estreia da Premier League 2026/27 (Inglaterra)',
    badge: 'Abertura Premier League',
    startDate: '2026-08-21',
    endDate: '2026-08-22',
    matchesNote: 'Arsenal (atual campeão) estreia em casa contra o Coventry',
    description: '21 e 22 de agosto de 2026: Início oficial da Premier League até 30 de maio de 2027.',
    region: 'UEFA',
    isUefaClub: true,
  },
  {
    id: 'ger_bundesliga_start_2026',
    season: 'Temporada 2026',
    periodLabel: '28 de agosto de 2026 (sexta-feira)',
    name: 'Abertura da Bundesliga 2026/27 (Alemanha)',
    badge: 'Abertura Bundesliga',
    startDate: '2026-08-28',
    endDate: '2026-08-28',
    matchesNote: 'Bayern de Munique (campeão) x Stuttgart na Allianz Arena',
    description: '28 de agosto de 2026: Jogo de abertura oficial da Bundesliga até 22 de maio de 2027.',
    region: 'UEFA',
    isUefaClub: true,
  },
  {
    id: 'fifa_guide_2026_wc',
    season: 'Temporada 2026',
    periodLabel: 'junho/julho (11 de junho a 19 de julho de 2026)',
    name: 'Copa do Mundo FIFA de 2026 (EUA, México e Canadá)',
    badge: 'Copa do Mundo (48 Seleções)',
    startDate: '2026-06-11',
    endDate: '2026-07-19',
    matchesNote: 'Edição histórica com 48 seleções',
    description: '11 de junho a 19 de julho: Copa do Mundo FIFA de 2026 (Estados Unidos, México e Canadá).',
    region: 'GLOBAL',
    isWorldCup: true,
  },
  {
    id: 'fifa_guide_2026_super_sep_oct',
    season: 'Temporada 2026',
    periodLabel: '21 de setembro a 6 de outubro de 2026',
    name: 'Data FIFA de Setembro/Outubro 2026',
    badge: 'Data FIFA (4 jogos)',
    startDate: '2026-09-21',
    endDate: '2026-10-06',
    matchesNote: 'Janela estendida de 16 dias com 4 jogos por seleção',
    description: '21 de setembro a 6 de outubro de 2026: Data FIFA estendida com 4 jogos por seleção.',
    region: 'GLOBAL',
    isSuper: true,
  },
  {
    id: 'fifa_guide_2026_nov',
    season: 'Temporada 2026',
    periodLabel: '9 a 17 de novembro de 2026',
    name: 'Data FIFA de Novembro 2026',
    badge: 'Data FIFA (2 jogos)',
    startDate: '2026-11-09',
    endDate: '2026-11-17',
    matchesNote: '2 jogos oficiais por seleção',
    description: '9 a 17 de novembro de 2026: Data FIFA tradicional (2 jogos).',
    region: 'GLOBAL',
  },

  // 2027
  {
    id: 'bra_supercopa_2027',
    season: 'Temporada 2027',
    periodLabel: '24 de janeiro de 2027 (domingo)',
    name: 'Supercopa do Brasil 2027 (Estádio Castelão)',
    badge: 'Supercopa do Brasil',
    startDate: '2027-01-24',
    endDate: '2027-01-24',
    matchesNote: 'Flamengo × Palmeiras · Estádio Castelão, em Fortaleza (jogo único)',
    description: '24 de janeiro de 2027: Decisão da Supercopa do Brasil entre Flamengo e Palmeiras no Estádio Castelão, em Fortaleza.',
    region: 'CONMEBOL',
    isSupercup: true,
  },
  {
    id: 'esp_supercup_2027',
    season: 'Temporada 2027',
    periodLabel: '2 a 7 de fevereiro de 2027',
    name: 'Supercopa da Espanha 2027',
    badge: 'Supercopa da Espanha',
    startDate: '2027-02-02',
    endDate: '2027-02-06',
    matchesNote: 'Semis: Barcelona x Atl. Madrid (02/02), Real Sociedad x Real Madrid (03/02) · Final: 06/02',
    description: '2 a 7 de fevereiro de 2027: Supercopa da Espanha com semifinais nos dias 2 e 3 e Grande Final em 6 de fevereiro de 2027.',
    region: 'UEFA',
    isSupercup: true,
  },
  {
    id: 'bra_copas_regionais_2027',
    season: 'Temporada 2027',
    periodLabel: '24 de março a 13 de junho de 2027',
    name: 'Copas Regionais 2027 · Copa do Nordeste & Copa Verde',
    badge: 'Copas Regionais CBF',
    startDate: '2027-03-24',
    endDate: '2027-06-13',
    matchesNote: 'Copa do Nordeste (20 clubes) e Copa Verde (24 clubes) · 10 datas oficiais de 24/03 até as Finais em 13/06',
    description: '24 de março a 13 de junho de 2027: Disputa oficial da Copa do Nordeste e da Copa Verde pelo calendário CBF 2027.',
    region: 'CONMEBOL',
  },
  {
    id: 'fifa_guide_2027_mar',
    season: 'Temporada 2027',
    periodLabel: '22 a 30 de março de 2027',
    name: 'Data FIFA de Março 2027 · Quartas Nations League & Início Elim. Euro 2028',
    badge: 'Nations League QF (Ida/Volta) & Elim. Euro (Grupos G–L)',
    startDate: '2027-03-22',
    endDate: '2027-03-30',
    matchesNote: '2 jogos oficiais · Quartas Nations League 2026/27 (25–30/03) + Grupos de 5 da Euro 2028',
    description: '22 a 30 de março de 2027: Quartas de Final ida e volta da UEFA Nations League 2026/27 (Top 2 da Liga A), início dos 6 grupos de 5 (G–L) das Eliminatórias da Eurocopa 2028 e abertura das Eliminatórias CONMEBOL.',
    region: 'GLOBAL',
  },
  {
    id: 'uel_final_2027',
    season: 'Temporada 2027',
    periodLabel: '26 de maio de 2027 (quarta-feira)',
    name: 'Final da UEFA Europa League 2026/27 (Frankfurt)',
    badge: 'Final UEFA Europa League',
    startDate: '2027-05-26',
    endDate: '2027-05-26',
    matchesNote: 'Waldstadion, em Frankfurt, na Alemanha',
    description: '26 de maio de 2027: Grande Final da UEFA Europa League no Waldstadion, em Frankfurt.',
    region: 'UEFA',
    isUefaClub: true,
  },
  {
    id: 'uecl_final_2027',
    season: 'Temporada 2027',
    periodLabel: '2 de junho de 2027 (quarta-feira)',
    name: 'Final da UEFA Conference League 2026/27 (Istambul)',
    badge: 'Final UEFA Conference League',
    startDate: '2027-06-02',
    endDate: '2027-06-02',
    matchesNote: 'Beşiktaş Stadium, em Istambul, na Turquia',
    description: '2 de junho de 2027: Grande Final da UEFA Conference League no Beşiktaş Stadium, em Istambul.',
    region: 'UEFA',
    isUefaClub: true,
  },
  {
    id: 'ucl_final_2027',
    season: 'Temporada 2027',
    periodLabel: '5 de junho de 2027 (sábado)',
    name: 'Final da UEFA Champions League 2026/27 (Madrid)',
    badge: 'Final UEFA Champions League',
    startDate: '2027-06-05',
    endDate: '2027-06-05',
    matchesNote: 'Estádio Metropolitano, em Madrid, na Espanha',
    description: '5 de junho de 2027: Grande Final da UEFA Champions League no Estádio Metropolitano, em Madrid.',
    region: 'UEFA',
    isUefaClub: true,
  },
  {
    id: 'fifa_guide_2027_jun',
    season: 'Temporada 2027',
    periodLabel: '7 a 15 de junho de 2027',
    name: 'Data FIFA de Junho 2027 · Final Four UEFA Nations League 2026/27',
    badge: 'Final Four Nations League & Elim. Euro (G–L)',
    startDate: '2027-06-07',
    endDate: '2027-06-15',
    matchesNote: 'Final Four Nations League 2026/27 + Rodadas 3–4 Elim. Euro (Grupos G–L) · Sem parada do Brasileirão',
    description: '7 a 15 de junho de 2027: Decisão do título no Final Four da UEFA Nations League 2026/27 (Semifinais e Final) e rodadas 3 e 4 dos grupos de 5 das Eliminatórias da Eurocopa 2028.',
    region: 'UEFA',
  },
  {
    id: 'fifa_guide_2027_copa_ouro',
    season: 'Temporada 2027',
    periodLabel: '17 de junho a 11 de julho de 2027',
    name: 'Copa Ouro da CONCACAF 2027 (16 Seleções)',
    badge: 'Copa Ouro Bienal · CONCACAF',
    startDate: '2027-06-17',
    endDate: '2027-07-11',
    matchesNote: '16 seleções (4 grupos de 4 + Quartas, Semis e Final)',
    description: '17 de junho a 11 de julho de 2027: Copa Ouro da CONCACAF em ciclo bienal oficial (anos ímpares: 2027, 2029, 2031, 2033, 2035, 2037).',
    region: 'GLOBAL',
    isCopaAmerica: true,
  },
  {
    id: 'fifa_guide_2027_super_sep_oct',
    season: 'Temporada 2027',
    periodLabel: '20 de setembro a 5 de outubro de 2027',
    name: 'Super Data FIFA de Setembro/Outubro 2027',
    badge: 'Super Data FIFA (16 dias / até 4 jogos)',
    startDate: '2027-09-20',
    endDate: '2027-10-05',
    matchesNote: 'Janela estendida oficial de 16 dias / até 4 jogos · Eliminatórias OFC & CONCACAF',
    description: '20 de setembro a 5 de outubro: Super Data FIFA (janela estendida), com Eliminatórias da Copa da Oceania (OFC) e abertura das Eliminatórias CONCACAF para a Copa 2030.',
    region: 'GLOBAL',
    isSuper: true,
  },
  {
    id: 'fifa_guide_2027_nov',
    season: 'Temporada 2027',
    periodLabel: '8 a 16 de novembro de 2027',
    name: 'Data FIFA de Novembro 2027 · Fim Grupos Elim. Euro 2028',
    badge: 'Fim Fase Grupos Eliminatórias Euro 2028 (20 Diretos)',
    startDate: '2027-11-08',
    endDate: '2027-11-16',
    matchesNote: '2 jogos oficiais · 12 líderes + 8 melhores 2ºs (PPG) + proteção de até 2 anfitriões UK/IRL',
    description: '8 a 16 de novembro de 2027: Encerramento dos 12 grupos (6×4 + 6×5) das Eliminatórias da Eurocopa 2028, definindo os 20 classificados diretos e as chaves da Repescagem de março.',
    region: 'GLOBAL',
  },

  // 2028
  {
    id: 'fifa_guide_2028_mar',
    season: 'Temporada 2028',
    periodLabel: '20 a 28 de março de 2028',
    name: 'Data FIFA de Março 2028 · Repescagem da Eurocopa 2028',
    badge: 'Play-Off Euro 2028 (2 a 4 Vagas Finais)',
    startDate: '2028-03-20',
    endDate: '2028-03-28',
    matchesNote: 'Play-Off Euro 2028 definindo as 24 seleções + Amistosos FIFA',
    description: '20 a 28 de março de 2028: Repescagem decisiva (Play-Off) da Eurocopa 2028 completando as 24 seleções classificadas, além de amistosos internacionais.',
    region: 'GLOBAL',
  },
  {
    id: 'fifa_guide_2028_may_jun',
    season: 'Temporada 2028',
    periodLabel: '29 de maio a 6 de junho de 2028',
    name: 'Data FIFA Pré-Torneios de 2028',
    badge: 'Amistosos Preparatórios Oficiais',
    startDate: '2028-05-29',
    endDate: '2028-06-06',
    matchesNote: 'Amistosos oficiais preparatórios para a Copa América e Euro',
    description: '29 de maio a 6 de junho de 2028: Janela Padrão (Amistosos preparatórios oficiais).',
    region: 'GLOBAL',
  },
  {
    id: 'fifa_guide_2028_copa_america',
    season: 'Temporada 2028',
    periodLabel: 'junho/julho de 2028',
    name: 'CONMEBOL Copa América 2028 (16 Seleções · 4×4 + Mata-Mata)',
    badge: 'Copa América 2028',
    startDate: '2028-06-11',
    endDate: '2028-07-14',
    matchesNote: '10 CONMEBOL + EUA, México, Canadá, Rússia, Costa Rica e Jamaica',
    description: 'Junho/Julho de 2028: Copa América com 16 seleções (4 grupos de 4, Quartas, Semifinal e Final em jogo único): Argentina, Equador, Colômbia, Uruguai, Brasil, Paraguai, Bolívia, Venezuela, Peru, Chile, Estados Unidos, México, Canadá, Rússia, Costa Rica e Jamaica.',
    region: 'CONMEBOL',
    isCopaAmerica: true,
  },
  {
    id: 'fifa_guide_2028_euro',
    season: 'Temporada 2028',
    periodLabel: '9 de junho a 9 de julho de 2028',
    name: 'UEFA Eurocopa 2028 (Reino Unido e Irlanda · 24 Seleções · 51 Jogos)',
    badge: 'Eurocopa 2028 · Final em Wembley (09/07)',
    startDate: '2028-06-09',
    endDate: '2028-07-09',
    matchesNote: '24 seleções (6 grupos de 4 + Oitavas, Quartas, Semis e Final · sem disputa de 3º lugar)',
    description: '9 de junho a 9 de julho de 2028: UEFA Eurocopa 2028 no Reino Unido e Irlanda (Inglaterra, Escócia, País de Gales e Irlanda), com 51 partidas e Grande Final em Wembley Stadium (Londres).',
    region: 'UEFA',
    isEuro: true,
  },
  {
    id: 'fifa_guide_2028_other_continentals',
    season: 'Temporada 2028',
    periodLabel: 'junho/julho de 2028',
    name: 'Copa da África (CAN · 32 Sel.), Copa da Ásia (32 Sel.) e Copa da Oceania',
    badge: 'Copas Continentais 2028',
    startDate: '2028-06-14',
    endDate: '2028-07-15',
    matchesNote: 'CAF (32 sel. · UGA/TAN/KEN) · AFC (32 sel. · 8×4 + Oitavas a Final) · OFC (8 sel.)',
    description: 'Junho/Julho de 2028: Disputa simultânea da Copa Africana de Nações (CAN, 32 seleções em Uganda, Tanzânia e Quênia · 8 grupos de 4 + Oitavas, Quartas, Semis e Final), Copa da Ásia (AFC, 32 seleções em 8 grupos de 4 + Mata-Mata) e Copa da Oceania (OFC, 8 seleções). Na CONCACAF, 6 seleções disputam a Copa América 2028 enquanto a Copa Ouro ocorre em anos ímpares (2027 e 2029).',
    region: 'GLOBAL',
    isCopaAmerica: true,
  },
  {
    id: 'fifa_guide_2028_super_sep_oct',
    season: 'Temporada 2028',
    periodLabel: '18 de setembro a 3 de outubro de 2028',
    name: 'Super Data FIFA de Set/Out 2028 · Nova UEFA Nations League (3 Ligas)',
    badge: 'Nova Nations League UEFA (3 Ligas · Suíço) & CONCACAF',
    startDate: '2028-09-18',
    endDate: '2028-10-03',
    matchesNote: 'Janela de 16 dias / 4 rodadas · Estreia da Nations League Reformada (Ligas A, B e C · 3×6)',
    description: '18 de setembro a 3 de outubro de 2028: Super Data FIFA (4 jogos) marcando a estreia da UEFA Nations League 2028/29 reformada (extinção da Liga D · 3 Ligas A/B/C com 18 seleções em 3 grupos de 6 no Sistema Suíço) e da Liga das Nações CONCACAF 2028/29.',
    region: 'GLOBAL',
    isSuper: true,
  },
  {
    id: 'fifa_guide_2028_nov',
    season: 'Temporada 2028',
    periodLabel: '13 a 21 de novembro de 2028',
    name: 'Data FIFA de Novembro 2028 · Abertura Elim. Copa (CAF & AFC)',
    badge: 'Janela Padrão (2 jogos)',
    startDate: '2028-11-13',
    endDate: '2028-11-21',
    matchesNote: '2 jogos oficiais · Início Elim. Copa África (54 sel. · 9×6) e Ásia (48 sel. · 8×6)',
    description: '13 a 21 de novembro: Data FIFA tradicional (2 jogos) com abertura das Eliminatórias da Copa 2030 na África (54 seleções em 9 grupos de 6, sem Zanzibar e Reunião) e na Ásia (48 seleções em 8 grupos de 6).',
    region: 'GLOBAL',
  },

  // 2029
  {
    id: 'fifa_guide_2029_mar',
    season: 'Temporada 2029',
    periodLabel: '19 a 27 de março de 2029',
    name: 'Data FIFA de Março 2029 · Quartas Nations League & Liga 2 UEFA Copa 2030',
    badge: 'Nations League QF (Ida/Volta) & Elim. Copa UEFA Liga 2',
    startDate: '2029-03-19',
    endDate: '2029-03-27',
    matchesNote: '2 jogos oficiais · Quartas Nations League 2028/29 + Abertura Liga 2 UEFA (18 sel.)',
    description: '19 a 27 de março de 2029: Quartas de Final ida e volta da UEFA Nations League 2028/29 e início da Liga 2 das Eliminatórias Europeias da Copa 2030 (18 seleções em 3 grupos de 6).',
    region: 'GLOBAL',
  },
  {
    id: 'fifa_guide_2029_jun',
    season: 'Temporada 2029',
    periodLabel: '4 a 12 de junho de 2029',
    name: 'Data FIFA de Junho 2029 · Final Four Nations League & Liga 2 UEFA',
    badge: 'Final Four UEFA Nations League 2028/29',
    startDate: '2029-06-04',
    endDate: '2029-06-12',
    matchesNote: 'Final Four UEFA Nations League 2028/29 + Rodadas 3–4 Liga 2 UEFA & Eliminatórias',
    description: '4 a 12 de junho de 2029: Final Four da UEFA Nations League 2028/29 e rodadas 3 e 4 da Liga 2 das Eliminatórias Europeias da Copa 2030.',
    region: 'GLOBAL',
  },
  {
    id: 'fifa_guide_2029_super_mundial',
    season: 'Temporada 2029',
    periodLabel: '14 de junho a 13 de julho de 2029',
    name: 'Super Mundial de Clubes FIFA 2029 (32 Clubes)',
    badge: 'Paralisação Meio do Ano · Brasileirão & Ligas',
    startDate: '2029-06-14',
    endDate: '2029-07-13',
    matchesNote: '32 clubes das 6 confederações · Pausa oficial no meio da temporada',
    description: '14 de junho a 13 de julho de 2029: Super Mundial de Clubes FIFA com paralisação oficial do calendário brasileiro e mundial (ciclo quadrienal 2029, 2033...).',
    region: 'GLOBAL',
    isWorldCup: true,
  },
  {
    id: 'fifa_guide_2029_copa_ouro',
    season: 'Temporada 2029',
    periodLabel: '17 de junho a 11 de julho de 2029',
    name: 'Copa Ouro da CONCACAF 2029 (16 Seleções)',
    badge: 'Copa Ouro Bienal · CONCACAF',
    startDate: '2029-06-17',
    endDate: '2029-07-11',
    matchesNote: '16 seleções (4 grupos de 4 + Quartas, Semis e Final)',
    description: '17 de junho a 11 de julho de 2029: Copa Ouro da CONCACAF 2029 (segunda edição do ciclo 2026–2030, servindo de grande ensaio pré-Copa 2030).',
    region: 'GLOBAL',
    isCopaAmerica: true,
  },
  {
    id: 'fifa_guide_2029_super_sep_oct',
    season: 'Temporada 2029',
    periodLabel: '29 de setembro a 9 de outubro de 2029',
    name: 'Data FIFA de Set/Out 2029 · Liga 1 UEFA, Play-Off AFC & Finais OFC/CONCACAF',
    badge: 'UEFA Liga 1 (R1–R4) · Play-Off AFC · Finais OFC/CONCACAF',
    startDate: '2029-09-29',
    endDate: '2029-10-09',
    matchesNote: 'UEFA Liga 1 (36 sel. · 3×12 · 4 jogos) & Fim Liga 2 · Play-Off AFC · Finais OFC & CONCACAF',
    description: '29 de setembro a 9 de outubro de 2029: Data FIFA estendida (4 jogos) com estreia da Liga 1 UEFA (36 seleções em 3 grupos de 12 · Sistema Suíço) e encerramento da Liga 2 UEFA, Play-Off da Ásia (8 segundos em Quartas, Semis e Final), conclusão da Oceania e Fase Final da CONCACAF para a Copa 2030.',
    region: 'GLOBAL',
    isSuper: true,
  },
  {
    id: 'fifa_guide_2029_nov',
    season: 'Temporada 2029',
    periodLabel: 'Fim de 2029 (12 a 20 de novembro)',
    name: 'Finais Liga 1 UEFA, CONMEBOL (17ª–18ª) & Play-Off CAF',
    badge: 'UEFA 12 Diretos · CONMEBOL Top 6 · Play-Off CAF',
    startDate: '2029-11-12',
    endDate: '2029-11-20',
    matchesNote: 'UEFA Liga 1 R5–R6 (ESP/POR + 10 diretos) · CONMEBOL 18 rodadas · Play-Off CAF (4 melhores 2ºs)',
    description: '12 a 20 de novembro de 2029: Fechamento da Liga 1 das Eliminatórias UEFA (12 vagas diretas incluindo Espanha e Portugal), encerramento das 18 rodadas da CONMEBOL (Top 6 diretos + 7º Repescagem) e Play-Off da África (Semifinais e Final em jogo único).',
    region: 'CONMEBOL',
  },
  {
    id: 'fifa_guide_2029_wc_draw',
    season: 'Temporada 2029',
    periodLabel: 'Fim de 2029 (Dezembro)',
    name: 'Sorteio Oficial dos Grupos da Copa do Mundo de 2030',
    badge: 'Sorteio Oficial dos Grupos Copa 2030',
    startDate: '2029-12-05',
    endDate: '2029-12-05',
    matchesNote: 'Definição das chaves do Mundial 2030',
    description: 'Fim de 2029: Sorteio oficial dos grupos da Copa do Mundo de 2030.',
    region: 'GLOBAL',
  },

  // 2030 (Rumo à Copa)
  {
    id: 'fifa_guide_2030_mar',
    season: 'Temporada 2030 (Ano da Copa)',
    periodLabel: 'Março de 2030 (18 a 26 de março)',
    name: 'Play-Off UEFA (4 Vagas) & Repescagem Intercontinental',
    badge: 'Play-Off UEFA (16 Sel. → 4 Vagas) & Repescagem Mundial',
    startDate: '2030-03-18',
    endDate: '2030-03-26',
    matchesNote: '4 chaves eliminatórias UEFA (12 Liga 1 + 4 Liga 2) + Repescagem Intercontinental',
    description: 'Março de 2030: Repescagem Europeia (Play-Off UEFA com 16 seleções em 4 chaves de Semifinal e Final por 4 vagas na Copa 2030) e Repescagem Intercontinental FIFA.',
    region: 'GLOBAL',
  },
  {
    id: 'fifa_guide_2030_pre_wc',
    season: 'Temporada 2030 (Ano da Copa)',
    periodLabel: '3 a 11 de junho de 2030',
    name: 'Período de Liberação & Amistosos Finais Pré-Copa',
    badge: 'Liberação & Amistosos Finais',
    startDate: '2030-06-03',
    endDate: '2030-06-11',
    matchesNote: 'Concentração oficial e testes preparatórios pré-Copa',
    description: '3 a 11 de junho: Período de liberação e amistosos finais pré-Copa.',
    region: 'GLOBAL',
  },
  {
    id: 'fifa_guide_2030_centenario',
    season: 'Temporada 2030 (Ano da Copa)',
    periodLabel: '8 a 9 de junho de 2030',
    name: 'Jogos Comemorativos dos 100 Anos da Copa do Mundo na América do Sul',
    badge: '100 Anos Centenário (América do Sul)',
    startDate: '2030-06-08',
    endDate: '2030-06-09',
    matchesNote: 'Montevidéu no Uruguai, Buenos Aires na Argentina e Assunção no Paraguai',
    description: '8 a 9 de junho de 2030: Jogos comemorativos dos 100 anos da Copa do Mundo na América do Sul (Montevidéu no Uruguai, Buenos Aires na Argentina e Assunção no Paraguai).',
    region: 'CONMEBOL',
    isCentenario: true,
  },
  {
    id: 'fifa_guide_2030_opening_main',
    season: 'Temporada 2030 (Ano da Copa)',
    periodLabel: '13 a 14 de junho de 2030',
    name: 'Cerimônia de Abertura Oficial e Sedes Principais',
    badge: 'Espanha, Portugal e Marrocos',
    startDate: '2030-06-13',
    endDate: '2030-06-14',
    matchesNote: 'Abertura oficial nas sedes principais europeias e africana',
    description: '13 a 14 de junho de 2030: Cerimônia de abertura oficial e jogos nas sedes principais (Espanha, Portugal e Marrocos).',
    region: 'GLOBAL',
  },
  {
    id: 'fifa_guide_2030_wc_total',
    season: 'Temporada 2030 (Ano da Copa)',
    periodLabel: 'junho/julho (8 de junho a 21 de julho de 2030)',
    name: 'Copa do Mundo FIFA de 2030 (Período Total)',
    badge: 'Copa do Mundo 2030 (Centenário)',
    startDate: '2030-06-08',
    endDate: '2030-07-21',
    matchesNote: '8 de junho a 21 de julho de 2030 · Período total da Copa do Mundo FIFA 2030',
    description: '8 de junho a 21 de julho de 2030: Copa do Mundo FIFA de 2030 (jogos comemorativos na América do Sul e sedes na Espanha, Portugal e Marrocos).',
    region: 'GLOBAL',
    isWorldCup: true,
  },
  {
    id: 'fifa_guide_2030_super_sep_oct',
    season: 'Temporada 2030 (Ano da Copa)',
    periodLabel: '23 de setembro a 8 de outubro de 2030',
    name: 'Data FIFA de Setembro/Outubro 2030',
    badge: 'Data FIFA (4 jogos)',
    startDate: '2030-09-23',
    endDate: '2030-10-08',
    matchesNote: '4 jogos oficiais por seleção',
    description: '23 de setembro a 8 de outubro de 2030: Data FIFA pós-Copa com 4 jogos por seleção.',
    region: 'GLOBAL',
    isSuper: true,
  },
  {
    id: 'fifa_guide_2030_nov',
    season: 'Temporada 2030 (Ano da Copa)',
    periodLabel: '11 a 19 de novembro de 2030',
    name: 'Data FIFA de Novembro 2030',
    badge: 'Data FIFA (2 jogos)',
    startDate: '2030-11-11',
    endDate: '2030-11-19',
    matchesNote: '2 jogos oficiais por seleção',
    description: '11 a 19 de novembro de 2030: Data FIFA oficial de novembro (2 jogos).',
    region: 'GLOBAL',
  },
];

function getEstadualTournamentTitle(cupPhase?: string): string | null {
  if (!cupPhase) return null;
  if (cupPhase.includes('•')) {
    const parts = cupPhase.split('•').map((s) => s.trim());
    const candidate =
      parts[0].startsWith('Semifinal') || parts[0].startsWith('Grande Final')
        ? parts[1]
        : parts[0];
    return candidate || null;
  }
  return null;
}

function getCompetitionDisplayInfo(fix: Fixture): {
  compName: string;
  fullCompName: string;
  compactCompName: string;
  phaseOrRound: string;
  color: string;
} {
  const meta = COMPETITIONS_CATALOG[fix.competition] || COMPETITIONS_CATALOG.serie_a;

  if (fix.competition === 'estadual') {
    const estTitle =
      fix.groupName || getEstadualTournamentTitle(fix.cupPhase) || 'Campeonato Estadual';
    const compactEst = estTitle.replace(/\s*\([A-Z]{2}\)\s*$/, '');
    let phaseLabel = `Rodada ${fix.round}`;
    if (fix.cupPhase) {
      if (fix.cupPhase.startsWith('Semifinal')) phaseLabel = 'Semifinal';
      else if (fix.cupPhase.startsWith('Grande Final')) phaseLabel = 'Grande Final';
      else if (fix.cupPhase.includes('•')) {
        const suffix = fix.cupPhase.split('•').slice(1).join(' • ').trim();
        phaseLabel = suffix || phaseLabel;
      }
      if (fix.leg && !phaseLabel.includes('Ida') && !phaseLabel.includes('Volta')) {
        phaseLabel = `${phaseLabel} (${fix.leg === 1 ? 'Ida' : 'Volta'})`;
      }
    }
    return {
      compName: estTitle,
      fullCompName: estTitle,
      compactCompName: compactEst,
      phaseOrRound: phaseLabel,
      color: meta.primaryColor,
    };
  }

  const phaseOrRound = fix.cupPhase
    ? `${fix.cupPhase}${fix.leg ? (fix.leg === 1 ? ' (Ida)' : ' (Volta)') : ''}`
    : `Rodada ${fix.round}`;

  return {
    compName: meta.shortName,
    fullCompName: meta.name,
    compactCompName: meta.shortName,
    phaseOrRound,
    color: meta.primaryColor,
  };
}

function getInternationalCompDisplayInfo(fix: InternationalMatchFixture): {
  compName: string;
  fullCompName: string;
  compactCompName: string;
  phaseOrRound: string;
  color: string;
} {
  switch (fix.competition) {
    case 'world_cup':
      return {
        compName: `Copa do Mundo ${fix.seasonYear}`,
        fullCompName: fix.competitionName,
        compactCompName: 'Copa do Mundo',
        phaseOrRound: fix.phase,
        color: '#fbbf24',
      };
    case 'copa_america':
      return {
        compName: `Copa América ${fix.seasonYear}`,
        fullCompName: fix.competitionName,
        compactCompName: 'Copa América',
        phaseOrRound: fix.phase,
        color: '#38bdf8',
      };
    case 'eurocopa':
      return {
        compName: `Eurocopa ${fix.seasonYear}`,
        fullCompName: fix.competitionName,
        compactCompName: 'Eurocopa',
        phaseOrRound: fix.phase,
        color: '#60a5fa',
      };
    case 'copa_africana':
      return {
        compName: `Copa Africana ${fix.seasonYear}`,
        fullCompName: fix.competitionName,
        compactCompName: 'Copa Africana',
        phaseOrRound: fix.phase,
        color: '#34d399',
      };
    case 'copa_asia':
      return {
        compName: `Copa da Ásia ${fix.seasonYear}`,
        fullCompName: fix.competitionName,
        compactCompName: 'Copa da Ásia',
        phaseOrRound: fix.phase,
        color: '#fb923c',
      };
    case 'copa_oceania':
      return {
        compName: `Copa da Oceania ${fix.seasonYear}`,
        fullCompName: fix.competitionName,
        compactCompName: 'Copa da OFC',
        phaseOrRound: fix.phase,
        color: '#22d3ee',
      };
    case 'copa_ouro':
      return {
        compName: `Copa Ouro ${fix.seasonYear}`,
        fullCompName: fix.competitionName,
        compactCompName: 'Copa Ouro',
        phaseOrRound: fix.phase,
        color: '#facc15',
      };
    case 'nations_league':
      return {
        compName: `UEFA Nations League ${fix.seasonYear}`,
        fullCompName: fix.competitionName,
        compactCompName: 'Nations League',
        phaseOrRound: fix.phase,
        color: '#818cf8',
      };
    case 'continental_qualifiers':
      return {
        compName: 'Eliminatórias Continentais',
        fullCompName: fix.competitionName,
        compactCompName: 'Elim. Continentais',
        phaseOrRound: fix.phase,
        color: '#2dd4bf',
      };
    case 'finalissima':
      return {
        compName: `Finalíssima ${fix.seasonYear}`,
        fullCompName: fix.competitionName,
        compactCompName: 'Finalíssima',
        phaseOrRound: fix.phase,
        color: '#facc15',
      };
    case 'friendly':
      return {
        compName: 'Amistoso Data FIFA',
        fullCompName: fix.competitionName,
        compactCompName: 'Data FIFA',
        phaseOrRound: fix.phase,
        color: '#c084fc',
      };
    case 'wc_qualifiers':
    default:
      return {
        compName: 'Eliminatórias da Copa',
        fullCompName: fix.competitionName,
        compactCompName: 'Eliminatórias',
        phaseOrRound: fix.phase,
        color: '#4ade80',
      };
  }
}

interface CalendarViewProps {
  userClub: Club;
  allClubs: Club[];
  currentDate: string; // YYYY-MM-DD
  fixtures: Fixture[];
  currentRound: number;
  totalRounds: number;
  seasonYear: number;
  europeSeasonYear?: number;
  pendingTransfersCount?: number;
  nationalTeam?: NationalTeamState;
  onOpenSelecaoTab?: () => void;
  onPlaySelecaoMatch?: (fixtureId?: string) => void;
  onAdvanceDay: () => void;
  onAdvanceToMatch: () => void;
  onPlayMatch: () => void;
  onInstantResult?: () => void;
  onFinishSeason?: () => void;
  onSimulateUntilDate?: (targetDate: string) => void;
  onSimulateSeason?: () => void;
  simulationSummary?: SmartAdvanceSummary | null;
  onDismissSimulationSummary?: () => void;
  onScheduleFriendlyTour?: (
    pkgId: FriendlyPackageId,
    matchCount?: 1 | 2 | 3
  ) => { success: boolean; message: string };
  preSeasonTournament?: PreSeasonTournamentState | null;
  preSeasonHistory?: PreSeasonHistoryRecord[];
  preSeasonDecision?: PreSeasonDecisionState | null;
  initialDisplayMode?: 'calendar' | 'list' | 'preseason';
  onStartPreSeason?: (
    cupId: PreSeasonCupId,
    useYouthAndReserves: boolean,
    matchCount?: 1 | 2 | 3
  ) => void;
  onPlayPreSeasonRound?: () => void;
  onDeclinePreSeason?: () => void;
  onReconsiderPreSeason?: () => void;
}

type CalendarListEntry =
  | { kind: 'club'; date: string; time: string; fix: Fixture }
  | { kind: 'intl'; date: string; time: string; fix: InternationalMatchFixture }
  | { kind: 'fifa_release'; date: string; time: string; win: FifaCalendarWindow }
  | {
      kind: 'cup_reserved';
      date: string;
      time: string;
      compKey: CompetitionType;
      compName: string;
      shortName: string;
      phaseOrRound: string;
      color: string;
    };

export const CalendarView: React.FC<CalendarViewProps> = ({
  userClub,
  allClubs,
  currentDate,
  fixtures,
  currentRound,
  totalRounds,
  seasonYear,
  europeSeasonYear,
  pendingTransfersCount = 0,
  nationalTeam,
  onOpenSelecaoTab,
  onPlaySelecaoMatch,
  onAdvanceDay,
  onAdvanceToMatch,
  onPlayMatch,
  onInstantResult,
  onFinishSeason,
  onSimulateUntilDate,
  onSimulateSeason,
  simulationSummary = null,
  onDismissSimulationSummary,
  onScheduleFriendlyTour,
  preSeasonTournament = null,
  preSeasonHistory = [],
  preSeasonDecision = null,
  initialDisplayMode = 'calendar',
  onStartPreSeason,
  onPlayPreSeasonRound,
  onDeclinePreSeason,
  onReconsiderPreSeason,
}) => {
  const clubById = useMemo(
    () => new Map<string, Club>(allClubs.map((c) => [c.id, c])),
    [allClubs]
  );
  const windowStatus = useMemo(
    () => getTransferWindowStatus(currentDate, userClub),
    [currentDate, userClub]
  );
  const [showFriendlyModal, setShowFriendlyModal] = useState<boolean>(false);
  const [tourMatchCount, setTourMatchCount] = useState<1 | 2 | 3>(2);
  const [showFifaScheduleModal, setShowFifaScheduleModal] = useState<boolean>(false);
  const [selectedMatchDetailFixture, setSelectedMatchDetailFixture] = useState<Fixture | null>(null);
  const [fifaModalRegion, setFifaModalRegion] = useState<'ALL' | 'CONMEBOL' | 'UEFA' | 'GLOBAL'>('ALL');
  const [friendlyFeedback, setFriendlyFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const friendlyPackages = useMemo(
    () => getFriendlyPackagesForClub(userClub),
    [userClub]
  );

  const [currentYear, currentMonth] = useMemo(() => {
    if (!currentDate) return [seasonYear, 0];
    const [y, m] = currentDate.split('-').map(Number);
    return [y, m - 1];
  }, [currentDate, seasonYear]);

  const [viewYear, setViewYear] = useState<number>(currentYear);
  const [viewMonth, setViewMonth] = useState<number>(currentMonth);
  const [selectedDate, setSelectedDate] = useState<string>(currentDate);
  const [simTargetDate, setSimTargetDate] = useState<string>('');
  const [displayMode, setDisplayMode] = useState<'calendar' | 'list' | 'preseason'>(initialDisplayMode);
  const [filterMode, setFilterMode] = useState<'my_club' | 'selecao' | 'all'>('my_club');

  const seasonMaxSimDate = useMemo(() => {
    if (isSplitCalendarClub(userClub)) {
      return getEuropeanSeasonEndCutoffDate(europeSeasonYear ?? seasonYear);
    }
    return `${seasonYear}-12-31`;
  }, [userClub, europeSeasonYear, seasonYear]);

  useEffect(() => {
    setDisplayMode(initialDisplayMode);
  }, [initialDisplayMode]);

  // Keep calendar synced when currentDate advances across months
  useEffect(() => {
    setViewYear(currentYear);
    setViewMonth(currentMonth);
    setSelectedDate(currentDate);
    setSimTargetDate((prev) => (prev && prev < currentDate ? '' : prev));
  }, [currentDate, currentYear, currentMonth]);

  const handlePrevMonth = () => {
    soundEngine.playClick();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    soundEngine.playClick();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleJumpToCurrent = () => {
    soundEngine.playClick();
    setViewYear(currentYear);
    setViewMonth(currentMonth);
    setSelectedDate(currentDate);
  };

  const jumpToCalendarDate = (targetDateStr: string) => {
    if (!targetDateStr) return;
    soundEngine.playClick();
    const [yy, mm] = targetDateStr.split('-').map(Number);
    if (yy && mm) {
      setViewYear(yy);
      setViewMonth(mm - 1);
    }
    setSelectedDate(targetDateStr);
    setDisplayMode('calendar');
  };

  // Coached National Team data
  const coachedTeamId = useMemo(
    () => (nationalTeam?.isUserCoach ? nationalTeam.userTeamId || 'nt_bra' : null),
    [nationalTeam]
  );

  const coachedSelecao = useMemo(
    () => (coachedTeamId ? getNationalTeamById(coachedTeamId) : null),
    [coachedTeamId]
  );

  const coachedSelecaoFixtures = useMemo(() => {
    if (!nationalTeam || !coachedTeamId) return [];
    return getTeamAllInternationalFixtures(nationalTeam, coachedTeamId);
  }, [nationalTeam, coachedTeamId]);

  const allInternationalFixtures = useMemo(() => {
    if (!nationalTeam) return [];
    return getAllInternationalFixtures(nationalTeam);
  }, [nationalTeam]);

  const coachedSelecaoByDate = useMemo(() => {
    const map = new Map<string, InternationalMatchFixture[]>();
    coachedSelecaoFixtures.forEach((f) => {
      if (!f.date) return;
      const list = map.get(f.date) || [];
      list.push(f);
      map.set(f.date, list);
    });
    return map;
  }, [coachedSelecaoFixtures]);

  const intlFixturesByDate = useMemo(() => {
    const map = new Map<string, InternationalMatchFixture[]>();
    allInternationalFixtures.forEach((f) => {
      if (!f.date) return;
      const list = map.get(f.date) || [];
      list.push(f);
      map.set(f.date, list);
    });
    return map;
  }, [allInternationalFixtures]);

  // Club athletes called up across all National Teams (must be released in Data FIFA)
  const releasedClubPlayers = useMemo(
    () => getClubReleasedPlayersForFifa(userClub, allClubs, nationalTeam),
    [userClub, allClubs, nationalTeam]
  );

  const releasedStartersCount = useMemo(
    () => releasedClubPlayers.filter((p) => p.isClubStarter).length,
    [releasedClubPlayers]
  );

  const releasedNtIds = useMemo(
    () => new Set(releasedClubPlayers.map((p) => p.nationalTeamId)),
    [releasedClubPlayers]
  );

  // Active or next upcoming Data FIFA / Tournament release window
  const activeOrUpcomingFifa = useMemo(
    () => getUpcomingOrActiveFifaWindow(currentDate),
    [currentDate]
  );

  const currentDayFifaWindow = useMemo(
    () => getFifaWindowForDate(currentDate),
    [currentDate]
  );

  const selectedDayFifaWindow = useMemo(
    () => getFifaWindowForDate(selectedDate),
    [selectedDate]
  );

  // FIFA windows overlapping the currently viewed month in the calendar grid
  const viewedMonthFifaWindows = useMemo(() => {
    const monthStart = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
    const monthEnd = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    return getFifaCalendarWindowsForYear(viewYear).filter(
      (win) => win.releaseStartDate <= monthEnd && win.endDate >= monthStart
    );
  }, [viewYear, viewMonth]);

  // Next club fixture
  const nextUserFixture = useMemo(() => {
    const unplayed = fixtures.filter(
      (f) => !f.played && (f.homeTeamId === userClub.id || f.awayTeamId === userClub.id)
    );
    return unplayed.sort((a, b) => (a.date || '').localeCompare(b.date || ''))[0] || null;
  }, [fixtures, userClub.id]);

  // Exact rest hours between last played club match and next scheduled match (66h rule)
  const nextMatchRestHours = useMemo(() => {
    if (!nextUserFixture?.date) return null;
    const played = fixtures
      .filter(
        (f) =>
          f.played &&
          Boolean(f.date) &&
          (f.homeTeamId === userClub.id || f.awayTeamId === userClub.id)
      )
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const lastPlayed = played[0];
    if (!lastPlayed?.date) return null;
    const hrs = getHoursBetweenFixtures(
      lastPlayed.date,
      lastPlayed.time,
      nextUserFixture.date,
      nextUserFixture.time
    );
    return Math.round(hrs);
  }, [fixtures, userClub.id, nextUserFixture]);

  // Next coached Seleção fixture
  const nextSelecaoFixture = useMemo(
    () => getUpcomingUserSelecaoFixture(nationalTeam, currentDate),
    [nationalTeam, currentDate]
  );

  // Check if user has summer Seleção fixtures before August 1st (critical for split-year clubs ending in May)
  const hasSummerSelecaoMatchesLeft = useMemo(() => {
    if (!nextSelecaoFixture || !nextSelecaoFixture.date) return false;
    const calYear = Number(currentDate.slice(0, 4)) || seasonYear;
    if (isSplitCalendarClub(userClub)) {
      return nextSelecaoFixture.date <= `${calYear}-07-31`;
    }
    return nextSelecaoFixture.date <= `${calYear}-12-31`;
  }, [nextSelecaoFixture, currentDate, seasonYear, userClub]);

  const isTodayClubMatchDay = useMemo(() => {
    if (!nextUserFixture || !nextUserFixture.date) return false;
    return nextUserFixture.date === currentDate;
  }, [nextUserFixture, currentDate]);

  const isTodaySelecaoMatchDay = useMemo(() => {
    if (!nextSelecaoFixture) return false;
    return (
      nextSelecaoFixture.date === currentDate ||
      nextSelecaoFixture.status === 'READY_FOR_USER'
    );
  }, [nextSelecaoFixture, currentDate]);

  const isTodayAnyMatchDay = isTodayClubMatchDay || isTodaySelecaoMatchDay;

  // Next combined event (Club or Coached Seleção — whichever comes first)
  const nextCombinedEvent = useMemo(() => {
    const clubDate = nextUserFixture?.date || null;
    const selDate = nextSelecaoFixture?.date || null;

    if (clubDate && selDate) {
      if (selDate < clubDate) {
        return { kind: 'selecao' as const, date: selDate };
      }
      return { kind: 'club' as const, date: clubDate };
    }
    if (clubDate) return { kind: 'club' as const, date: clubDate };
    if (selDate) return { kind: 'selecao' as const, date: selDate };
    return null;
  }, [nextUserFixture, nextSelecaoFixture]);

  const daysToNextMatch = useMemo(() => {
    if (!nextCombinedEvent) return null;
    return Math.max(0, daysBetween(currentDate, nextCombinedEvent.date));
  }, [nextCombinedEvent, currentDate]);

  const nextOpponent = useMemo(() => {
    if (!nextUserFixture) return null;
    const oppId =
      nextUserFixture.homeTeamId === userClub.id
        ? nextUserFixture.awayTeamId
        : nextUserFixture.homeTeamId;
    return clubById.get(oppId);
  }, [nextUserFixture, userClub.id, clubById]);

  const nextMatchRivalry = useMemo(
    () => getMatchRivalryInfo(userClub, nextOpponent),
    [userClub, nextOpponent]
  );

  // Map club fixtures by date
  const fixturesByDate = useMemo(() => {
    const map = new Map<string, Fixture[]>();
    fixtures.forEach((f) => {
      if (!f.date) return;
      const list = map.get(f.date) || [];
      list.push(f);
      map.set(f.date, list);
    });
    return map;
  }, [fixtures]);

  // Map competitions scheduled on each date ONLY for competitions that clubs from the user's country participate in
  const competitionsByDate = useMemo(() => {
    type DayCompetitionEntry = {
      compKey: CompetitionType;
      shortName: string;
      fullName: string;
      color: string;
      matchCount: number;
      phaseOrRound: string;
      priority: number;
      hasUserMatch: boolean;
    };

    const normalizeCountry = (c?: Club | null): string => {
      if (!c) return '';
      if (c.country && c.country.trim()) return c.country.trim().toLowerCase();
      if (c.division === 'A' || c.division === 'B' || c.division === 'C' || c.division === 'D') {
        return 'brasil';
      }
      return '';
    };

    const userCountry = normalizeCountry(userClub);

    // Determine all competitions across the season where at least one club from the user's country plays
    const countryCompetitions = new Set<CompetitionType>();
    fixtures.forEach((f) => {
      if (f.homeTeamId === userClub.id || f.awayTeamId === userClub.id) {
        countryCompetitions.add(f.competition);
        return;
      }
      if (!userCountry) return;
      const homeCountry = normalizeCountry(clubById.get(f.homeTeamId));
      const awayCountry = normalizeCountry(clubById.get(f.awayTeamId));
      if (homeCountry === userCountry || awayCountry === userCountry) {
        countryCompetitions.add(f.competition);
      }
    });

    const getCompetitionPriority = (compKey: CompetitionType): number => {
      const key = String(compKey).toLowerCase();
      if (
        key.includes('mundial') ||
        key.includes('intercontinental') ||
        key.includes('club_world') ||
        key.includes('libertadores') ||
        key.includes('champions') ||
        key.includes('sul_americana') ||
        key.includes('europa') ||
        key.includes('conference') ||
        key.includes('recopa') ||
        key.includes('supercopa') ||
        key.includes('super_cup')
      ) {
        return 1;
      }
      if (
        key === 'copa_brasil' ||
        key.includes('copa_') ||
        key.includes('_cup') ||
        key.includes('cup_') ||
        key.includes('trophy')
      ) {
        return 2;
      }
      if (key === 'estadual') {
        return 4;
      }
      return 3;
    };

    const map = new Map<string, DayCompetitionEntry[]>();

    fixturesByDate.forEach((dayFixtures, dateStr) => {
      const byComp = new Map<CompetitionType, DayCompetitionEntry>();

      dayFixtures.forEach((f) => {
        if (!countryCompetitions.has(f.competition)) return;

        const info = getCompetitionDisplayInfo(f);
        const existing = byComp.get(f.competition);
        const isUserMatch = f.homeTeamId === userClub.id || f.awayTeamId === userClub.id;
        if (existing) {
          existing.matchCount += 1;
          if (isUserMatch) existing.hasUserMatch = true;
        } else {
          const catalogMeta = COMPETITIONS_CATALOG[f.competition];
          const shortName =
            f.competition === 'estadual'
              ? 'Estaduais'
              : catalogMeta?.shortName || info.compactCompName;
          const fullName =
            f.competition === 'estadual'
              ? 'Campeonatos Estaduais'
              : catalogMeta?.name || info.fullCompName;
          byComp.set(f.competition, {
            compKey: f.competition,
            shortName,
            fullName,
            color: catalogMeta?.primaryColor || info.color,
            matchCount: 1,
            phaseOrRound: info.phaseOrRound,
            priority: getCompetitionPriority(f.competition),
            hasUserMatch: isUserMatch,
          });
        }
      });

      const sorted = Array.from(byComp.values()).sort(
        (a, b) =>
          a.priority - b.priority ||
          b.matchCount - a.matchCount ||
          a.shortName.localeCompare(b.shortName)
      );

      if (sorted.length > 0) {
        map.set(dateStr, sorted);
      }
    });

    return map;
  }, [fixtures, fixturesByDate, clubById, userClub]);

  // Reserved domestic cup dates (TBD_* placeholders) for cups where user's club is still alive
  const reservedDomesticCupDatesByDate = useMemo(() => {
    type ReservedCupSlot = {
      compKey: CompetitionType;
      compName: string;
      shortName: string;
      phaseOrRound: string;
      color: string;
    };
    const resultMap = new Map<string, ReservedCupSlot[]>();
    const byComp = new Map<CompetitionType, Fixture[]>();

    const isDomesticCupComp = (comp: CompetitionType): boolean =>
      comp === 'copa_brasil' ||
      comp === 'copa_nordeste' ||
      comp === 'copa_verde' ||
      comp === 'eng_fa_cup' ||
      comp === 'eng_efl_cup' ||
      comp === 'eng_efl_trophy' ||
      comp.startsWith('eu_cup_') ||
      comp.startsWith('sa_cup_') ||
      comp.startsWith('wl_cup_');

    fixtures.forEach((f) => {
      if (!isDomesticCupComp(f.competition)) return;
      const list = byComp.get(f.competition) || [];
      list.push(f);
      byComp.set(f.competition, list);
    });

    byComp.forEach((compFixtures, compKey) => {
      const userMatches = compFixtures.filter(
        (f) => f.homeTeamId === userClub.id || f.awayTeamId === userClub.id
      );
      if (userMatches.length === 0) return;

      // Determine whether userClub has already been eliminated
      const hasFutureUserMatch = userMatches.some((f) => !f.played);
      let isAlive = hasFutureUserMatch;

      if (!isAlive) {
        const playedUser = userMatches
          .filter((f) => f.played)
          .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.round - a.round);
        const latestFix = playedUser[0];
        if (latestFix) {
          const isFinal =
            (latestFix.cupPhase || '').toLowerCase().includes('final') &&
            !(latestFix.cupPhase || '').toLowerCase().includes('semifinal') &&
            !(latestFix.cupPhase || '').toLowerCase().includes('quartas') &&
            !(latestFix.cupPhase || '').toLowerCase().includes('oitavas');
          if (!isFinal) {
            if (latestFix.aggregateWinnerId) {
              isAlive = latestFix.aggregateWinnerId === userClub.id;
            } else if (
              latestFix.leg === 2 &&
              latestFix.aggregateHomeScore !== undefined &&
              latestFix.aggregateAwayScore !== undefined
            ) {
              const userAgg =
                latestFix.homeTeamId === userClub.id
                  ? latestFix.aggregateHomeScore
                  : latestFix.aggregateAwayScore;
              const oppAgg =
                latestFix.homeTeamId === userClub.id
                  ? latestFix.aggregateAwayScore
                  : latestFix.aggregateHomeScore;
              isAlive = userAgg >= oppAgg;
            } else if (latestFix.leg === 1) {
              isAlive = true;
            } else {
              const userGoals =
                latestFix.homeTeamId === userClub.id
                  ? latestFix.homeScore ?? 0
                  : latestFix.awayScore ?? 0;
              const oppGoals =
                latestFix.homeTeamId === userClub.id
                  ? latestFix.awayScore ?? 0
                  : latestFix.homeScore ?? 0;
              isAlive = userGoals >= oppGoals;
            }
          }
        }
      }

      if (!isAlive) return;

      const meta = COMPETITIONS_CATALOG[compKey] || COMPETITIONS_CATALOG.copa_brasil;
      const maxUserRound = userMatches.reduce((mx, f) => Math.max(mx, f.round || 0), 0);
      const seenDates = new Set<string>();

      compFixtures.forEach((f) => {
        if (f.played || !f.date) return;
        const isTbdPlaceholder =
          f.homeTeamId.toUpperCase().startsWith('TBD') ||
          f.awayTeamId.toUpperCase().startsWith('TBD');
        if (!isTbdPlaceholder) return;
        if (f.date < currentDate) return;
        if (f.round <= maxUserRound && hasFutureUserMatch) return;
        // Skip if user already has a concrete fixture in this cup on that same date
        if (userMatches.some((um) => um.date === f.date)) return;
        if (seenDates.has(f.date)) return;
        seenDates.add(f.date);

        const phaseText = f.cupPhase
          ? `${f.cupPhase}${f.leg ? (f.leg === 1 ? ' (Ida)' : ' (Volta)') : ''}`
          : `Rodada ${f.round}`;
        const existing = resultMap.get(f.date) || [];
        existing.push({
          compKey,
          compName: meta.name,
          shortName: meta.shortName,
          phaseOrRound: phaseText,
          color: meta.primaryColor,
        });
        resultMap.set(f.date, existing);
      });
    });

    return resultMap;
  }, [fixtures, userClub.id, currentDate]);

  // Monthly grid days
  const calendarGrid = useMemo(() => {
    return getMonthCalendarGrid(viewYear, viewMonth);
  }, [viewYear, viewMonth]);

  // Selected date's club fixtures
  const selectedDateClubFixtures = useMemo(() => {
    if (filterMode === 'selecao') return [];
    const allOnDate = fixturesByDate.get(selectedDate) || [];
    if (filterMode === 'my_club') {
      return allOnDate.filter(
        (f) => f.homeTeamId === userClub.id || f.awayTeamId === userClub.id
      );
    }
    return allOnDate;
  }, [fixturesByDate, selectedDate, filterMode, userClub.id]);

  // Selected date's international fixtures
  const selectedDateIntlFixtures = useMemo(() => {
    const allOnDate = intlFixturesByDate.get(selectedDate) || [];
    if (filterMode === 'my_club') {
      if (!coachedTeamId) return [];
      return allOnDate.filter(
        (f) => f.homeTeamId === coachedTeamId || f.awayTeamId === coachedTeamId
      );
    }
    if (filterMode === 'selecao' && coachedTeamId) {
      // Show coached Seleção first + all other international games on that date
      return allOnDate;
    }
    return allOnDate;
  }, [intlFixturesByDate, selectedDate, filterMode, coachedTeamId]);

  const selectedUserFixture = useMemo(() => {
    if (filterMode === 'selecao') return undefined;
    const onDate = fixturesByDate.get(selectedDate) || [];
    return onDate.find(
      (f) => f.homeTeamId === userClub.id || f.awayTeamId === userClub.id
    );
  }, [fixturesByDate, selectedDate, userClub.id, filterMode]);

  const selectedSelecaoFixture = useMemo(() => {
    if (!coachedTeamId) return undefined;
    const onDate = coachedSelecaoByDate.get(selectedDate) || [];
    return onDate[0];
  }, [coachedSelecaoByDate, selectedDate, coachedTeamId]);

  // Unified chronological list of fixtures & Data FIFA release periods for list view
  const chronologicalEntries = useMemo<CalendarListEntry[]>(() => {
    const entries: CalendarListEntry[] = [];
    const activeCalYearPrefix = `${viewYear}-`;

    const minClubDate = fixtures.reduce(
      (mn, f) => (f.date && f.date < mn ? f.date : mn),
      `${currentYear}-01-01`
    );
    const maxClubDate = fixtures.reduce(
      (mx, f) => (f.date && f.date > mx ? f.date : mx),
      `${currentYear}-12-31`
    );
    const rangeEnd =
      maxClubDate > `${currentYear}-12-31`
        ? `${Number(maxClubDate.slice(0, 4))}-07-31`
        : `${currentYear}-12-31`;

    // Include official Data FIFA athlete release milestones in list view so user always sees when players leave
    const yearsToInspect = Array.from(
      new Set([currentYear, viewYear, Number(rangeEnd.slice(0, 4)) || currentYear])
    );
    yearsToInspect.forEach((yr) => {
      getFifaCalendarWindowsForYear(yr).forEach((win) => {
        const inRange =
          (win.releaseStartDate >= minClubDate && win.releaseStartDate <= rangeEnd) ||
          win.releaseStartDate.startsWith(activeCalYearPrefix);
        if (inRange) {
          entries.push({
            kind: 'fifa_release',
            date: win.releaseStartDate,
            time: '08:00',
            win,
          });
        }
      });
    });

    if (filterMode !== 'selecao') {
      fixtures.forEach((f) => {
        if (!f.date) return;
        if (
          filterMode === 'my_club' &&
          f.homeTeamId !== userClub.id &&
          f.awayTeamId !== userClub.id
        ) {
          return;
        }
        entries.push({
          kind: 'club',
          date: f.date,
          time: f.time || '16:00',
          fix: f,
        });
      });

      reservedDomesticCupDatesByDate.forEach((slots, dateStr) => {
        if (
          (dateStr >= minClubDate && dateStr <= rangeEnd) ||
          dateStr.startsWith(activeCalYearPrefix)
        ) {
          slots.forEach((slot) => {
            entries.push({
              kind: 'cup_reserved',
              date: dateStr,
              time: '19:30',
              ...slot,
            });
          });
        }
      });
    }

    if (filterMode === 'my_club') {
      if (coachedTeamId) {
        coachedSelecaoFixtures.forEach((sf) => {
          if (!sf.date) return;
          if (
            (sf.date >= minClubDate && sf.date <= rangeEnd) ||
            sf.date.startsWith(activeCalYearPrefix)
          ) {
            entries.push({
              kind: 'intl',
              date: sf.date,
              time: sf.time || '20:00',
              fix: sf,
            });
          }
        });
      } else if (releasedNtIds.size > 0) {
        // Show Seleção games involving called-up athletes from user's club
        allInternationalFixtures.forEach((sf) => {
          if (!sf.date) return;
          if (!releasedNtIds.has(sf.homeTeamId) && !releasedNtIds.has(sf.awayTeamId)) return;
          if (
            (sf.date >= minClubDate && sf.date <= rangeEnd) ||
            sf.date.startsWith(activeCalYearPrefix)
          ) {
            entries.push({
              kind: 'intl',
              date: sf.date,
              time: sf.time || '20:00',
              fix: sf,
            });
          }
        });
      }
    } else if (filterMode === 'selecao') {
      const source = coachedTeamId ? coachedSelecaoFixtures : allInternationalFixtures;
      source.forEach((sf) => {
        if (!sf.date) return;
        if (coachedTeamId || sf.date.startsWith(activeCalYearPrefix)) {
          entries.push({
            kind: 'intl',
            date: sf.date,
            time: sf.time || '20:00',
            fix: sf,
          });
        }
      });
    } else if (filterMode === 'all') {
      allInternationalFixtures.forEach((sf) => {
        if (!sf.date) return;
        if (sf.date.startsWith(activeCalYearPrefix)) {
          entries.push({
            kind: 'intl',
            date: sf.date,
            time: sf.time || '20:00',
            fix: sf,
          });
        }
      });
    }

    return entries.sort(
      (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)
    );
  }, [
    fixtures,
    reservedDomesticCupDatesByDate,
    filterMode,
    userClub.id,
    coachedTeamId,
    coachedSelecaoFixtures,
    allInternationalFixtures,
    releasedNtIds,
    viewYear,
    currentYear,
  ]);

  const triggerPlaySelecao = (fixtureId?: string) => {
    soundEngine.playClick();
    if (onPlaySelecaoMatch) {
      onPlaySelecaoMatch(fixtureId);
    } else if (onOpenSelecaoTab) {
      onOpenSelecaoTab();
    }
  };

  // Upcoming agenda items for right sidebar ("Próximos compromissos")
  const upcomingAgendaItems = useMemo(() => {
    const items: Array<
      | {
          kind: 'club';
          id: string;
          date: string;
          time: string;
          opponent: Club | null;
          isHome: boolean;
          compName: string;
          phaseOrRound: string;
        }
      | {
          kind: 'selecao';
          id: string;
          date: string;
          time: string;
          oppNtCode: string;
          oppNtName: string;
          oppBg: string;
          oppText: string;
          isHome: boolean;
          compName: string;
          phaseOrRound: string;
        }
    > = [];

    fixtures
      .filter(
        (f) =>
          !f.played &&
          Boolean(f.date) &&
          f.date! >= currentDate &&
          (f.homeTeamId === userClub.id || f.awayTeamId === userClub.id)
      )
      .forEach((f) => {
        const isHome = f.homeTeamId === userClub.id;
        const oppId = isHome ? f.awayTeamId : f.homeTeamId;
        const opp = clubById.get(oppId) ?? null;
        const compInfo = getCompetitionDisplayInfo(f);
        items.push({
          kind: 'club',
          id: f.id,
          date: f.date!,
          time: f.time || '16:00',
          opponent: opp,
          isHome,
          compName: compInfo.compName,
          phaseOrRound: compInfo.phaseOrRound,
        });
      });

    if (coachedTeamId) {
      coachedSelecaoFixtures
        .filter((sf) => !sf.played && Boolean(sf.date) && sf.date! >= currentDate)
        .forEach((sf) => {
          const isHome = sf.homeTeamId === coachedTeamId;
          const oppNt = getNationalTeamById(isHome ? sf.awayTeamId : sf.homeTeamId);
          const sInfo = getInternationalCompDisplayInfo(sf);
          items.push({
            kind: 'selecao',
            id: sf.id,
            date: sf.date!,
            time: sf.time || '20:00',
            oppNtCode: oppNt.code,
            oppNtName: oppNt.name,
            oppBg: oppNt.primaryColor,
            oppText: oppNt.textColor,
            isHome,
            compName: sInfo.compName,
            phaseOrRound: sInfo.phaseOrRound,
          });
        });
    }

    return items
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
      .slice(0, 14);
  }, [fixtures, currentDate, userClub.id, clubById, coachedTeamId, coachedSelecaoFixtures]);

  const isSimTargetValid = Boolean(simTargetDate && simTargetDate >= currentDate);

  const fmtWindowTarget = useMemo(() => {
    if (windowStatus.isOpen) {
      return `${windowStatus.daysUntilChange} dias até o fechamento · ${windowStatus.closesOnDisplay}`;
    }
    return `Reabre em ${windowStatus.daysUntilChange} dias · ${windowStatus.nextOpenDisplay}`;
  }, [windowStatus]);

  const currentDateBR = formatShortDate(currentDate);

  const userClubMatchDates = useMemo(() => {
    const set = new Set<string>();
    fixtures.forEach((f) => {
      if (!f.date) return;
      if (f.homeTeamId === userClub.id || f.awayTeamId === userClub.id) {
        set.add(f.date);
      }
    });
    return set;
  }, [fixtures, userClub.id]);

  const userFixtureMonthsInViewYear = useMemo(() => {
    const set = new Set<number>();
    const prefix = `${viewYear}-`;
    fixtures.forEach((f) => {
      if (!f.date || !f.date.startsWith(prefix)) return;
      if (f.homeTeamId === userClub.id || f.awayTeamId === userClub.id) {
        const m = Number(f.date.slice(5, 7)) - 1;
        if (!Number.isNaN(m)) set.add(m);
      }
    });
    return set;
  }, [fixtures, userClub.id, viewYear]);

  const seasonLabelText =
    userClub.division === 'EU'
      ? `Calendário Europeu ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
      : isSplitCalendarClub(userClub)
      ? `Temporada ${formatEuropeanSeason(europeSeasonYear ?? seasonYear)}`
      : `Temporada ${seasonYear}`;

  return (
    <div className="space-y-4">
      {/* Top Action Toolbar: Simular até a data / Simular temporada */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-black text-white tracking-tight">
                Avançar calendário
              </h2>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                · {seasonLabelText} · Rodada {currentRound}/{totalRounds}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Rodízio automático abaixo de 75% de condição física · Escalação salva preservada com até 5 substituições por partida.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-2.5 shrink-0">
            <div>
              <label
                htmlFor="calendar-sim-target-date"
                className="block text-[11px] font-semibold text-slate-400 mb-1"
              >
                Data de destino
              </label>
              <input
                id="calendar-sim-target-date"
                type="date"
                min={currentDate}
                max={seasonMaxSimDate}
                value={simTargetDate}
                onChange={(e) => setSimTargetDate(e.target.value)}
                className="h-9 px-3 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-white focus:outline-none focus:border-emerald-400 tabular-nums [color-scheme:dark]"
              />
            </div>

            <button
              type="button"
              disabled={!isSimTargetValid || !onSimulateUntilDate}
              onClick={() => {
                if (!isSimTargetValid || !onSimulateUntilDate) return;
                soundEngine.playClick();
                onSimulateUntilDate(simTargetDate);
              }}
              className={`h-9 px-4 rounded-lg text-xs font-black whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                isSimTargetValid && onSimulateUntilDate
                  ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
              }`}
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>Simular até a data</span>
            </button>

            <button
              type="button"
              disabled={!onSimulateSeason && !onFinishSeason}
              onClick={() => {
                soundEngine.playClick();
                if (onSimulateSeason) {
                  onSimulateSeason();
                } else if (onFinishSeason) {
                  onFinishSeason();
                }
              }}
              className="h-9 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-100 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              Simular temporada
            </button>
          </div>
        </div>
      </div>

      {/* Simulation Digest Card */}
      {simulationSummary && (
        <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <h3 className="text-sm font-black text-white">Simulação concluída</h3>
                <span className="text-xs font-mono text-emerald-300 tabular-nums">
                  {formatShortDate(simulationSummary.fromDate)} → {formatShortDate(simulationSummary.toDate)} ({simulationSummary.daysAdvanced}{' '}
                  {simulationSummary.daysAdvanced === 1 ? 'dia' : 'dias'})
                </span>
              </div>
              {simulationSummary.pausedReason && (
                <p className="text-xs text-amber-300">{simulationSummary.pausedReason}</p>
              )}
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 tabular-nums pt-0.5">
                {simulationSummary.playedMatchesSummary && simulationSummary.playedMatchesSummary.length > 0 && (() => {
                  const wins = simulationSummary.playedMatchesSummary!.filter((m) => m.outcome === 'W').length;
                  const draws = simulationSummary.playedMatchesSummary!.filter((m) => m.outcome === 'D').length;
                  const losses = simulationSummary.playedMatchesSummary!.filter((m) => m.outcome === 'L').length;
                  return (
                    <span className="font-bold text-white">
                      {simulationSummary.playedMatchesSummary!.length} jogo(s):{' '}
                      <span className="text-emerald-400">{wins}V</span> ·{' '}
                      <span className="text-amber-300">{draws}E</span> ·{' '}
                      <span className="text-rose-400">{losses}D</span>
                    </span>
                  );
                })()}
                {typeof simulationSummary.autoRotatedMatchesCount === 'number' &&
                  simulationSummary.autoRotatedMatchesCount > 0 && (
                    <span className="text-sky-300">
                      Rodízio automático aplicado em {simulationSummary.autoRotatedMatchesCount}{' '}
                      {simulationSummary.autoRotatedMatchesCount === 1 ? 'jogo' : 'jogos'}
                    </span>
                  )}
                {simulationSummary.offersReceived > 0 && (
                  <span className="text-amber-300">
                    {simulationSummary.offersReceived} proposta(s) recebida(s)
                  </span>
                )}
              </div>
            </div>

            {onDismissSimulationSummary && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onDismissSimulationSummary();
                }}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 cursor-pointer shrink-0"
                title="Fechar resumo"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {simulationSummary.trophiesWon && simulationSummary.trophiesWon.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300 font-bold bg-amber-950/30 border border-amber-500/30 rounded-lg px-3 py-2">
              <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Títulos conquistados: {simulationSummary.trophiesWon.join(' · ')}</span>
            </div>
          )}

          {simulationSummary.playedMatchesSummary && simulationSummary.playedMatchesSummary.length > 0 && (
            <div className="max-h-44 overflow-y-auto border border-slate-800 rounded-lg divide-y divide-slate-800/80 bg-slate-950/60">
              {simulationSummary.playedMatchesSummary.map((m, i) => (
                <div
                  key={`${m.date}-${i}`}
                  className="px-3 py-2 flex items-center justify-between gap-3 text-xs tabular-nums"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-slate-400 shrink-0">
                      {formatShortDate(m.date)}
                    </span>
                    <span className="text-[11px] text-slate-500 shrink-0">
                      {m.isHome ? 'Casa' : 'Fora'}
                    </span>
                    <span className="font-bold text-white truncate">
                      vs {m.opponentShortName}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate hidden sm:inline">
                      ({m.competitionName})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 font-mono">
                    {m.rotatedCount > 0 && (
                      <span className="text-[11px] text-sky-400 font-sans">
                        {m.rotatedCount} alt.
                      </span>
                    )}
                    <span
                      className={`font-black px-1.5 py-0.5 rounded ${
                        m.outcome === 'W'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : m.outcome === 'D'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {m.homeScore} x {m.awayScore}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {(simulationSummary.medicalRecoveries.length > 0 ||
            simulationSummary.newInjuries.length > 0 ||
            simulationSummary.squadEvolutions.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px] text-slate-300">
              {simulationSummary.medicalRecoveries.length > 0 && (
                <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
                  <div className="font-bold text-emerald-400 mb-0.5">Altas médicas</div>
                  <div className="text-slate-300 truncate" title={simulationSummary.medicalRecoveries.join(', ')}>
                    {simulationSummary.medicalRecoveries.slice(0, 3).join(', ')}
                    {simulationSummary.medicalRecoveries.length > 3
                      ? ` +${simulationSummary.medicalRecoveries.length - 3}`
                      : ''}
                  </div>
                </div>
              )}
              {simulationSummary.newInjuries.length > 0 && (
                <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
                  <div className="font-bold text-rose-400 mb-0.5">Lesões no período</div>
                  <div className="text-slate-300 truncate" title={simulationSummary.newInjuries.join(', ')}>
                    {simulationSummary.newInjuries.slice(0, 3).join(', ')}
                    {simulationSummary.newInjuries.length > 3
                      ? ` +${simulationSummary.newInjuries.length - 3}`
                      : ''}
                  </div>
                </div>
              )}
              {simulationSummary.squadEvolutions.length > 0 && (
                <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
                  <div className="font-bold text-sky-400 mb-0.5">Evolução do elenco</div>
                  <div className="text-slate-300 truncate" title={simulationSummary.squadEvolutions.join(', ')}>
                    {simulationSummary.squadEvolutions.slice(0, 3).join(', ')}
                    {simulationSummary.squadEvolutions.length > 3
                      ? ` +${simulationSummary.squadEvolutions.length - 3}`
                      : ''}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Main Matchday Calendar Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
        {/* Month Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {MONTH_NAMES[viewMonth]}
            </h2>
            <span className="text-lg sm:text-xl font-bold text-slate-400 font-mono tabular-nums">
              {viewYear}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Scope Switcher */}
            <div className="inline-flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFilterMode('my_club');
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  filterMode === 'my_club'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Meu Time
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFilterMode('selecao');
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  filterMode === 'selecao'
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Seleções
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFilterMode('all');
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  filterMode === 'all'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Todos
              </button>
            </div>

            {/* View Switcher */}
            <div className="inline-flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDisplayMode('calendar');
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                  displayMode === 'calendar'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Mês</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setDisplayMode('list');
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                  displayMode === 'list'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Lista</span>
              </button>
              {onStartPreSeason && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setDisplayMode('preseason');
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                    displayMode === 'preseason'
                      ? 'bg-amber-400 text-slate-950 font-black'
                      : 'text-amber-300 hover:text-white'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Pré-Temp.</span>
                </button>
              )}
            </div>

            {onScheduleFriendlyTour && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setFriendlyFeedback(null);
                  setShowFriendlyModal(true);
                }}
                className="h-8 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
              >
                <Plane className="w-3.5 h-3.5 text-emerald-400" />
                <span>Amistosos</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowFifaScheduleModal(true);
              }}
              className="h-8 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-violet-400" />
              <span>Datas FIFA</span>
            </button>

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleJumpToCurrent}
                className="h-8 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Hoje
              </button>
              <button
                type="button"
                onClick={handlePrevMonth}
                className="h-8 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Mês Anterior</span>
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="h-8 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1"
              >
                <span className="hidden sm:inline">Próximo Mês</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 12-Month Horizontal Selector Strip */}
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {MONTH_SHORT_LABELS.map((shortLabel, idx) => {
            const isActiveMonth = idx === viewMonth;
            const hasClubMatchInMonth = userFixtureMonthsInViewYear.has(idx);
            return (
              <button
                key={shortLabel}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setViewMonth(idx);
                }}
                className={`h-8 rounded-lg text-xs font-bold tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                  isActiveMonth
                    ? 'bg-emerald-400 text-slate-950 font-black'
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <span>{shortLabel}</span>
                {hasClubMatchInMonth && !isActiveMonth && (
                  <span className="w-1 h-1 rounded-full bg-emerald-400/80" />
                )}
              </button>
            );
          })}
        </div>

        {/* Main 12-Column Split Grid: Calendar Left (8) + Agenda Rail Right (4) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left 8 Columns */}
          <div className="xl:col-span-8 min-w-0">
            {displayMode === 'preseason' && onStartPreSeason && onPlayPreSeasonRound ? (
              <PreSeasonTournamentPanel
                year={seasonYear}
                currentDate={currentDate}
                currentRound={currentRound}
                userClub={userClub}
                allClubs={allClubs}
                allFixtures={fixtures}
                tournament={preSeasonTournament}
                history={preSeasonHistory}
                decision={preSeasonDecision}
                onStartTournament={onStartPreSeason}
                onPlayNextRound={onPlayPreSeasonRound}
                onDeclinePreSeason={onDeclinePreSeason}
                onReconsiderPreSeason={onReconsiderPreSeason}
              />
            ) : displayMode === 'list' ? (
              <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/70 divide-y divide-slate-800/80 max-h-[680px] overflow-y-auto">
                {chronologicalEntries.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    Nenhum compromisso encontrado para o filtro selecionado.
                  </div>
                ) : (
                  chronologicalEntries.map((entry, idx) => {
                    if (entry.kind === 'fifa_release') {
                      return (
                        <div
                          key={`fifa-${entry.date}-${idx}`}
                          onClick={() => jumpToCalendarDate(entry.date)}
                          className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-900/80 cursor-pointer text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono text-slate-400 tabular-nums shrink-0">
                              {formatShortDate(entry.date)}
                            </span>
                            <Plane className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                            <span className="font-bold text-violet-200 truncate">
                              {entry.win.name} · Liberação de convocados
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-400 shrink-0">
                            até {formatShortDate(entry.win.endDate)}
                          </span>
                        </div>
                      );
                    }

                    if (entry.kind === 'cup_reserved') {
                      return (
                        <div
                          key={`cup-${entry.date}-${idx}`}
                          onClick={() => jumpToCalendarDate(entry.date)}
                          className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-900/80 cursor-pointer text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono text-slate-400 tabular-nums shrink-0">
                              {formatShortDate(entry.date)}
                            </span>
                            <Trophy className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span className="font-bold text-slate-200 truncate">
                              {entry.compName} · {entry.phaseOrRound}
                            </span>
                          </div>
                          <span className="text-[11px] text-emerald-400 shrink-0">
                            Data reservada
                          </span>
                        </div>
                      );
                    }

                    if (entry.kind === 'intl') {
                      const sf = entry.fix;
                      const h = getNationalTeamById(sf.homeTeamId);
                      const a = getNationalTeamById(sf.awayTeamId);
                      const info = getInternationalCompDisplayInfo(sf);
                      const isCoached =
                        coachedTeamId &&
                        (sf.homeTeamId === coachedTeamId || sf.awayTeamId === coachedTeamId);
                      return (
                        <div
                          key={`intl-${sf.id}-${idx}`}
                          onClick={() => jumpToCalendarDate(entry.date)}
                          className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-900/80 cursor-pointer text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono text-slate-400 tabular-nums shrink-0">
                              {formatShortDate(entry.date)}
                            </span>
                            <Globe className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <div className="min-w-0">
                              <div className="font-bold text-white truncate">
                                {h.name} x {a.name}
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {info.compName} · {info.phaseOrRound}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                            {sf.played ? (
                              <span className="font-black text-amber-300">
                                {sf.homeScore} x {sf.awayScore}
                              </span>
                            ) : (
                              <span className="text-slate-400">{sf.time || '20:00'}</span>
                            )}
                            {isCoached && !sf.played && sf.date === currentDate && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  triggerPlaySelecao(sf.id);
                                }}
                                className="px-2.5 py-1 rounded bg-amber-400 text-slate-950 font-black text-[11px] cursor-pointer font-sans"
                              >
                                Jogar
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    }

                    const f = entry.fix;
                    const home = clubById.get(f.homeTeamId);
                    const away = clubById.get(f.awayTeamId);
                    const info = getCompetitionDisplayInfo(f);
                    const isUserFixture =
                      f.homeTeamId === userClub.id || f.awayTeamId === userClub.id;
                    const opp = f.homeTeamId === userClub.id ? away : home;

                    return (
                      <div
                        key={`club-${f.id}-${idx}`}
                        onClick={() => jumpToCalendarDate(entry.date)}
                        className={`px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-900/80 cursor-pointer text-xs ${
                          f.date === currentDate ? 'bg-emerald-950/20' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-slate-400 tabular-nums shrink-0">
                            {formatShortDate(entry.date)}
                          </span>
                          <ClubCrest club={isUserFixture ? opp : home} size="xs" />
                          <div className="min-w-0">
                            <div className="font-bold text-white truncate">
                              {isUserFixture
                                ? `${f.homeTeamId === userClub.id ? 'vs' : '@'} ${opp?.name || 'A definir'}`
                                : `${home?.shortName || f.homeTeamId} x ${away?.shortName || f.awayTeamId}`}
                            </div>
                            <div
                              className="text-[11px] truncate font-medium"
                              style={{ color: info.color }}
                            >
                              {info.compName} · {info.phaseOrRound}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                          {f.played ? (
                            <span className="font-black text-slate-200">
                              {f.homeScore} x {f.awayScore}
                            </span>
                          ) : (
                            <span className="text-slate-400">{f.time || '16:00'}</span>
                          )}
                          {isUserFixture && !f.played && f.date === currentDate && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                soundEngine.playClick();
                                onPlayMatch();
                              }}
                              className="px-2.5 py-1 rounded bg-emerald-400 text-slate-950 font-black text-[11px] cursor-pointer font-sans"
                            >
                              Jogar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {viewedMonthFifaWindows.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-950/80 border border-slate-800 text-xs">
                    <div className="flex flex-wrap items-center gap-3 text-violet-300">
                      <span className="font-bold flex items-center gap-1.5">
                        <Plane className="w-3.5 h-3.5 text-violet-400" />
                        Data FIFA neste mês:
                      </span>
                      {viewedMonthFifaWindows.map((win) => (
                        <span key={win.id} className="text-slate-300 tabular-nums">
                          {win.shortLabel} ({formatShortDate(win.releaseStartDate)} a{' '}
                          {formatShortDate(win.endDate)})
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setShowFifaScheduleModal(true);
                      }}
                      className="text-[11px] font-bold text-violet-300 hover:text-white underline cursor-pointer shrink-0"
                    >
                      Ver guia FIFA
                    </button>
                  </div>
                )}

                <div className="overflow-x-auto pb-1">
                  <div className="min-w-[610px] space-y-1.5">
                    {/* Weekday Header Row */}
                    <div className="grid grid-cols-7 gap-1.5 text-center">
                      {WEEKDAY_NAMES.map((name, i) => (
                        <div
                          key={name}
                          className={`py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                            i === 0 || i === 6 ? 'text-slate-300' : 'text-slate-500'
                          }`}
                        >
                          {name}
                        </div>
                      ))}
                    </div>

                    {/* Monthly Calendar Cells */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {calendarGrid.map((dateObj, idx) => {
                        const dateStr = toDateString(dateObj);
                        const isCurrentMonth = dateObj.getMonth() === viewMonth;
                        const isToday = dateStr === currentDate;
                        const isSelected = dateStr === selectedDate;
                        const dayNum = dateObj.getDate();

                        const fifaWindow = getFifaWindowForDate(dateStr);
                        const isFifaReleaseStart = fifaWindow?.releaseStartDate === dateStr;
                        const dayWindowStatus = getTransferWindowStatus(dateStr, userClub);

                        const userMatchesOnDay =
                          filterMode !== 'selecao'
                            ? fixtures.filter(
                                (f) =>
                                  f.date === dateStr &&
                                  (f.homeTeamId === userClub.id || f.awayTeamId === userClub.id)
                              )
                            : [];
                        const userMatch =
                          userMatchesOnDay.find((f) => !f.played) || userMatchesOnDay[0];

                        const selecaoMatch = coachedTeamId
                          ? (coachedSelecaoByDate.get(dateStr) || [])[0]
                          : undefined;

                        const allIntlMatchesOnDay = intlFixturesByDate.get(dateStr) || [];
                        const hasGlobalIntlMatch = allIntlMatchesOnDay.length > 0;

                        const clubMatchesOnDay =
                          filterMode === 'all' ? fixturesByDate.get(dateStr) || [] : [];
                        const hasOtherClubMatches = clubMatchesOnDay.length > 0;

                        const oppClub = userMatch
                          ? clubById.get(
                              userMatch.homeTeamId === userClub.id
                                ? userMatch.awayTeamId
                                : userMatch.homeTeamId
                            ) ?? null
                          : null;

                        const isHomeClubMatch = userMatch?.homeTeamId === userClub.id;
                        const userMatchCompInfo = userMatch
                          ? getCompetitionDisplayInfo(userMatch)
                          : null;

                        const selecaoOpp =
                          selecaoMatch && coachedTeamId
                            ? getNationalTeamById(
                                selecaoMatch.homeTeamId === coachedTeamId
                                  ? selecaoMatch.awayTeamId
                                  : selecaoMatch.homeTeamId
                              )
                            : null;
                        const isSelecaoHome =
                          selecaoMatch && coachedTeamId
                            ? selecaoMatch.homeTeamId === coachedTeamId
                            : false;
                        const selecaoCompInfo = selecaoMatch
                          ? getInternationalCompDisplayInfo(selecaoMatch)
                          : null;

                        const reservedCupsOnDay =
                          filterMode !== 'selecao'
                            ? reservedDomesticCupDatesByDate.get(dateStr) || []
                            : [];
                        const primaryReservedCup =
                          !userMatch && !selecaoMatch && reservedCupsOnDay.length > 0
                            ? reservedCupsOnDay[0]
                            : null;

                        const dayCompetitions = competitionsByDate.get(dateStr) || [];
                        const otherDayCompetitions = userMatch
                          ? dayCompetitions.filter((c) => c.compKey !== userMatch.competition)
                          : dayCompetitions;
                        const maxInlineComps = userMatch ? 1 : selecaoMatch ? 1 : 2;
                        const visibleDayComps = otherDayCompetitions.slice(0, maxInlineComps);
                        const hiddenDayCompsCount = Math.max(
                          0,
                          otherDayCompetitions.length - visibleDayComps.length
                        );

                        const prevDateStr = addDays(dateStr, -1);
                        const nextDateStr = addDays(dateStr, 1);
                        const routineLabel =
                          !isCurrentMonth ||
                          userMatch ||
                          selecaoMatch ||
                          hasGlobalIntlMatch ||
                          fifaWindow ||
                          primaryReservedCup ||
                          dayCompetitions.length > 0
                            ? null
                            : userClubMatchDates.has(nextDateStr)
                            ? 'Preparação'
                            : userClubMatchDates.has(prevDateStr)
                            ? 'Recuperação'
                            : dateObj.getDay() === 0
                            ? 'Descanso'
                            : 'Treino';

                        const distinctIntlComps = hasGlobalIntlMatch
                          ? Array.from(
                              new Set(
                                allIntlMatchesOnDay.map(
                                  (m) => getInternationalCompDisplayInfo(m).compactCompName
                                )
                              )
                            )
                          : [];

                        return (
                          <div
                            key={idx}
                            onClick={() => {
                              soundEngine.playClick();
                              setSelectedDate(dateStr);
                            }}
                            className={`min-h-[104px] p-2 rounded-lg border transition-colors cursor-pointer flex flex-col justify-between ${
                              isToday
                                ? 'border-emerald-400 ring-1 ring-emerald-400 bg-slate-950'
                                : isSelected
                                ? 'border-sky-400 ring-1 ring-sky-400 bg-slate-950'
                                : isCurrentMonth
                                ? 'border-slate-800 bg-slate-950/75 hover:border-slate-700 hover:bg-slate-900/90'
                                : 'border-slate-800/40 bg-slate-950/35 opacity-45 hover:opacity-80'
                            }`}
                          >
                            {/* Top Cell Row */}
                            <div className="space-y-0.5">
                              <div className="flex items-center justify-between gap-1">
                                <span
                                  className={`text-xs font-black font-mono tabular-nums ${
                                    isToday
                                      ? 'text-emerald-400'
                                      : isSelected
                                      ? 'text-sky-300'
                                      : isCurrentMonth
                                      ? 'text-slate-200'
                                      : 'text-slate-600'
                                  }`}
                                >
                                  {dayNum}
                                </span>

                                {isToday ? (
                                  <span className="text-[9px] font-black uppercase tracking-wider text-emerald-400">
                                    HOJE
                                  </span>
                                ) : userMatch ? (
                                  <span className="text-[9px] font-mono text-slate-400 tabular-nums">
                                    R{userMatch.round}
                                  </span>
                                ) : selecaoMatch ? (
                                  <span className="text-[9px] font-black uppercase text-amber-300">
                                    {coachedSelecao?.code || 'SEL'}
                                  </span>
                                ) : primaryReservedCup ? (
                                  <span className="text-[8px] font-bold uppercase text-emerald-400">
                                    COPA
                                  </span>
                                ) : fifaWindow && isCurrentMonth ? (
                                  <span className="text-[8px] font-bold uppercase text-violet-300">
                                    FIFA
                                  </span>
                                ) : null}
                              </div>

                              {isCurrentMonth && dayWindowStatus.isOpen && (
                                <div className="text-[8px] font-bold uppercase tracking-wider text-slate-500 truncate">
                                  Mercado aberto
                                </div>
                              )}
                            </div>

                            {/* Center Cell Content */}
                            <div className="my-1 space-y-1">
                              {userMatch && userMatchCompInfo && (
                                <div
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    soundEngine.playClick();
                                    setSelectedMatchDetailFixture(userMatch);
                                  }}
                                  title="Clique para ver informações da partida"
                                  className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-400/60 rounded-md p-1.5 space-y-1 cursor-pointer transition-colors"
                                >
                                  <div
                                    className="text-[9px] font-bold truncate leading-none"
                                    style={{ color: userMatchCompInfo.color }}
                                  >
                                    {isHomeClubMatch ? 'CASA' : 'FORA'} · {userMatchCompInfo.compactCompName}
                                  </div>
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <ClubCrest club={oppClub} size="xs" />
                                    <span className="text-[11px] font-bold text-white truncate">
                                      {oppClub ? oppClub.shortName : 'A Definir'}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                                    {userMatch.played ? (
                                      <span
                                        className={`font-black ${
                                          (isHomeClubMatch &&
                                            (userMatch.homeScore ?? 0) > (userMatch.awayScore ?? 0)) ||
                                          (!isHomeClubMatch &&
                                            (userMatch.awayScore ?? 0) > (userMatch.homeScore ?? 0))
                                            ? 'text-emerald-400'
                                            : userMatch.homeScore === userMatch.awayScore
                                            ? 'text-amber-300'
                                            : 'text-rose-400'
                                        }`}
                                      >
                                        {userMatch.homeScore} x {userMatch.awayScore}
                                      </span>
                                    ) : (
                                      <>
                                        <span className="text-slate-400">
                                          {userMatch.time || '16:00'}
                                        </span>
                                        <span className="text-[9px] font-sans text-slate-400">
                                          Ver detalhes
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              )}

                              {selecaoMatch && selecaoCompInfo && selecaoOpp && (
                                <div className="bg-slate-900 border border-amber-500/35 rounded-md p-1.5 space-y-0.5">
                                  <div
                                    className="text-[9px] font-bold truncate leading-none"
                                    style={{ color: selecaoCompInfo.color }}
                                  >
                                    {selecaoCompInfo.compactCompName}
                                  </div>
                                  <div className="text-[11px] font-bold text-amber-100 truncate">
                                    {isSelecaoHome ? 'vs' : '@'} {selecaoOpp.name}
                                  </div>
                                  <div className="text-[10px] font-mono tabular-nums text-amber-300">
                                    {selecaoMatch.played
                                      ? `${selecaoMatch.homeScore} x ${selecaoMatch.awayScore}`
                                      : selecaoMatch.time || '20:00'}
                                  </div>
                                </div>
                              )}

                              {!userMatch && !selecaoMatch && hasGlobalIntlMatch && (
                                <div className="flex items-center gap-1 text-[10px] text-amber-300 font-semibold truncate">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                                  <span className="truncate">
                                    {distinctIntlComps[0]}
                                  </span>
                                </div>
                              )}

                              {visibleDayComps.length > 0 && (
                                <div className="space-y-0.5">
                                  {visibleDayComps.map((comp) => (
                                    <div
                                      key={`${dateStr}-${comp.compKey}`}
                                      className="flex items-center gap-1 text-[9.5px] leading-tight px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-800/90 min-w-0"
                                      title={`${comp.fullName} · ${comp.phaseOrRound} · ${comp.matchCount} jogo(s)`}
                                    >
                                      <span
                                        className="w-1.5 h-1.5 rounded-full shrink-0"
                                        style={{ backgroundColor: comp.color }}
                                      />
                                      <span
                                        className="font-semibold truncate"
                                        style={{ color: comp.color }}
                                      >
                                        {comp.shortName}
                                      </span>
                                    </div>
                                  ))}
                                  {hiddenDayCompsCount > 0 && (
                                    <div className="text-[9px] font-mono text-slate-400 px-1">
                                      +{hiddenDayCompsCount} comp.
                                    </div>
                                  )}
                                </div>
                              )}

                              {!userMatch &&
                                !selecaoMatch &&
                                !hasGlobalIntlMatch &&
                                dayCompetitions.length === 0 &&
                                fifaWindow && (
                                  <div className="text-[10px] text-violet-300 font-semibold truncate">
                                    {isFifaReleaseStart ? 'Liberar convocados' : fifaWindow.shortLabel}
                                  </div>
                                )}

                              {!userMatch &&
                                !selecaoMatch &&
                                !hasGlobalIntlMatch &&
                                dayCompetitions.length === 0 &&
                                !fifaWindow &&
                                primaryReservedCup && (
                                  <div className="flex items-center gap-1 text-[9.5px] leading-tight px-1.5 py-0.5 rounded bg-slate-900/90 border border-emerald-500/25 min-w-0">
                                    <span
                                      className="w-1.5 h-1.5 rounded-full shrink-0"
                                      style={{ backgroundColor: primaryReservedCup.color }}
                                    />
                                    <span className="font-semibold text-emerald-300 truncate">
                                      {primaryReservedCup.shortName}
                                    </span>
                                  </div>
                                )}
                            </div>

                            {/* Bottom Cell Footer */}
                            <div className="min-h-[14px] flex items-center justify-between">
                              {routineLabel && (
                                <span
                                  className={`text-[10px] font-medium ${
                                    routineLabel === 'Preparação'
                                      ? 'text-sky-400/90'
                                      : routineLabel === 'Recuperação'
                                      ? 'text-emerald-400/80'
                                      : 'text-slate-500'
                                  }`}
                                >
                                  {routineLabel}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right 4 Columns: Matchday Agenda Rail */}
          <div className="xl:col-span-4 space-y-3">
            {/* DATA ATUAL */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Data Atual
                </span>
                <CalendarIcon className="w-3.5 h-3.5 text-slate-500" />
              </div>
              <div className="text-lg font-black text-white font-mono tabular-nums">
                {currentDateBR}
              </div>

              {currentDayFifaWindow ? (
                <div className="text-[11px] text-violet-300 bg-violet-950/35 border border-violet-500/30 rounded-lg px-2.5 py-1.5">
                  Período ativo: {currentDayFifaWindow.name}
                  {releasedStartersCount > 0
                    ? ` (${releasedStartersCount} titular(es) convocado(s))`
                    : ''}
                </div>
              ) : activeOrUpcomingFifa ? (
                <button
                  type="button"
                  onClick={() => jumpToCalendarDate(activeOrUpcomingFifa.window.releaseStartDate)}
                  className="text-[11px] text-slate-400 hover:text-violet-300 text-left cursor-pointer transition-colors"
                >
                  Próx. Data FIFA: {activeOrUpcomingFifa.window.shortLabel} (
                  {formatShortDate(activeOrUpcomingFifa.window.releaseStartDate)})
                </button>
              ) : null}

              <div className="flex flex-wrap gap-2 pt-0.5">
                {isTodayClubMatchDay ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onPlayMatch();
                      }}
                      className="flex-1 h-9 px-3 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Jogar Hoje</span>
                    </button>
                    {onInstantResult && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onInstantResult();
                        }}
                        className="h-9 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-100 cursor-pointer whitespace-nowrap"
                      >
                        Simular
                      </button>
                    )}
                  </>
                ) : isTodaySelecaoMatchDay ? (
                  <button
                    type="button"
                    onClick={() => triggerPlaySelecao(nextSelecaoFixture?.id)}
                    className="flex-1 h-9 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Jogar Seleção</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onAdvanceDay();
                      }}
                      className="flex-1 h-9 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                    >
                      Avançar +1 dia
                    </button>
                    {nextCombinedEvent && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onAdvanceToMatch();
                        }}
                        className="h-9 px-3 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer whitespace-nowrap flex items-center gap-1"
                      >
                        <FastForward className="w-3.5 h-3.5" />
                        <span>Próx. Jogo</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* JANELA DE TRANSFERÊNCIAS */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Janela de Transferências
              </div>
              <div
                className={`text-sm font-black tracking-wide ${
                  windowStatus.isOpen ? 'text-emerald-400' : 'text-slate-300'
                }`}
              >
                {windowStatus.isOpen ? 'ABERTA' : 'FECHADA'}
              </div>
              <div className="text-xs text-slate-400 tabular-nums">{fmtWindowTarget}</div>
              {pendingTransfersCount > 0 && (
                <div className="text-xs text-amber-300 font-semibold pt-0.5">
                  {pendingTransfersCount} proposta(s) aguardando decisão
                </div>
              )}
            </div>

            {/* PRÓXIMO COMPROMISSO */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Próximo Compromisso
                </span>
                {daysToNextMatch !== null && (
                  <span className="text-[11px] font-mono font-bold text-emerald-400 tabular-nums">
                    {daysToNextMatch === 0 ? 'Hoje' : `Em ${daysToNextMatch}d`}
                  </span>
                )}
              </div>

              {nextUserFixture ? (
                (() => {
                  const nextComp = getCompetitionDisplayInfo(nextUserFixture);
                  const isHome = nextUserFixture.homeTeamId === userClub.id;
                  return (
                    <div
                      onClick={() => nextUserFixture.date && jumpToCalendarDate(nextUserFixture.date)}
                      className="space-y-2.5 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <ClubCrest club={nextOpponent} size="md" />
                        <div className="min-w-0">
                          <div className="text-sm font-black text-white truncate group-hover:text-emerald-300 transition-colors">
                            {nextOpponent ? nextOpponent.name : 'Adversário a definir'}
                          </div>
                          <div className="text-xs text-slate-400 truncate">
                            {nextComp.compName} · {nextComp.phaseOrRound} · {isHome ? 'Casa' : 'Fora'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums border-t border-slate-800/80 pt-2">
                        <span>{nextUserFixture.date ? formatShortDate(nextUserFixture.date) : '-'}</span>
                        <span>{nextUserFixture.time || '16:00'}</span>
                      </div>
                      {nextMatchRivalry?.isDerby && (
                        <div className="text-[11px] font-bold text-amber-300">
                          Clássico · {nextMatchRivalry.derbyName}
                        </div>
                      )}
                      {nextMatchRestHours !== null && nextMatchRestHours < MIN_MATCH_REST_HOURS && (
                        <div className="flex items-center gap-1.5 text-[11px] text-amber-300">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          <span>Intervalo curto ({nextMatchRestHours}h de descanso)</span>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : nextSelecaoFixture ? (
                (() => {
                  const selOpp = getNationalTeamById(
                    nextSelecaoFixture.homeTeamId === coachedTeamId
                      ? nextSelecaoFixture.awayTeamId
                      : nextSelecaoFixture.homeTeamId
                  );
                  const selComp = getInternationalCompDisplayInfo(nextSelecaoFixture);
                  return (
                    <div
                      onClick={() => nextSelecaoFixture.date && jumpToCalendarDate(nextSelecaoFixture.date)}
                      className="space-y-2 cursor-pointer"
                    >
                      <div className="text-sm font-black text-amber-200">{selOpp.name}</div>
                      <div className="text-xs text-slate-400">
                        {selComp.compName} · {selComp.phaseOrRound}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {nextSelecaoFixture.date ? formatShortDate(nextSelecaoFixture.date) : '-'} ·{' '}
                        {nextSelecaoFixture.time || '20:00'}
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="text-xs text-slate-400 space-y-1">
                  <div>
                    {hasSummerSelecaoMatchesLeft
                      ? 'Aguardando próximo compromisso de Seleção.'
                      : 'Sem partidas restantes no calendário do clube.'}
                  </div>
                </div>
              )}
            </div>

            {/* AGENDA · Próximos compromissos */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Agenda
                </div>
                <div className="text-sm font-black text-white">Próximos compromissos</div>
              </div>

              {upcomingAgendaItems.length === 0 ? (
                <div className="text-xs text-slate-500">Nenhum compromisso futuro agendado.</div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {upcomingAgendaItems.map((item) => {
                    if (item.kind === 'selecao') {
                      return (
                        <button
                          key={`agenda-sel-${item.id}`}
                          type="button"
                          onClick={() => jumpToCalendarDate(item.date)}
                          className="w-full text-left p-2.5 rounded-lg bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 transition-colors cursor-pointer space-y-1"
                        >
                          <div className="text-[11px] font-mono text-amber-300 tabular-nums">
                            {formatShortDate(item.date)} · {item.time}
                          </div>
                          <div className="text-xs font-bold text-white truncate">
                            {item.oppNtName}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {item.compName} · {item.phaseOrRound}
                          </div>
                        </button>
                      );
                    }

                    return (
                      <button
                        key={`agenda-club-${item.id}`}
                        type="button"
                        onClick={() => jumpToCalendarDate(item.date)}
                        className="w-full text-left p-2.5 rounded-lg bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer flex items-center gap-2.5"
                      >
                        <ClubCrest club={item.opponent} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-mono text-emerald-400 tabular-nums">
                            {formatShortDate(item.date)} · {item.time}
                          </div>
                          <div className="text-xs font-bold text-white truncate">
                            {item.opponent ? item.opponent.name : 'A definir'}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {item.compName} · {item.phaseOrRound} · {item.isHome ? 'Casa' : 'Fora'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* DIA SELECIONADO */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Dia Selecionado
                </span>
                <span className="text-xs font-mono font-bold text-sky-300 tabular-nums">
                  {formatShortDate(selectedDate)}
                </span>
              </div>

              {selectedUserFixture &&
                (() => {
                  const info = getCompetitionDisplayInfo(selectedUserFixture);
                  const home = clubById.get(selectedUserFixture.homeTeamId);
                  const away = clubById.get(selectedUserFixture.awayTeamId);
                  return (
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold" style={{ color: info.color }}>
                          {info.fullCompName}
                        </span>
                        <span className="text-slate-400 font-mono">{info.phaseOrRound}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-white">
                        <span className="truncate">{home?.shortName || 'A definir'}</span>
                        <span className="font-mono text-emerald-400 tabular-nums shrink-0">
                          {selectedUserFixture.played
                            ? `${selectedUserFixture.homeScore} x ${selectedUserFixture.awayScore}`
                            : selectedUserFixture.time || '16:00'}
                        </span>
                        <span className="truncate text-right">{away?.shortName || 'A definir'}</span>
                      </div>
                      {!selectedUserFixture.played && selectedDate === currentDate && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            onPlayMatch();
                          }}
                          className="w-full h-8 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs cursor-pointer"
                        >
                          Ir para a partida
                        </button>
                      )}
                    </div>
                  );
                })()}

              {selectedSelecaoFixture &&
                (() => {
                  const info = getInternationalCompDisplayInfo(selectedSelecaoFixture);
                  const h = getNationalTeamById(selectedSelecaoFixture.homeTeamId);
                  const a = getNationalTeamById(selectedSelecaoFixture.awayTeamId);
                  return (
                    <div className="p-3 rounded-lg bg-slate-900 border border-amber-500/35 space-y-1.5">
                      <div className="text-[11px] font-bold" style={{ color: info.color }}>
                        {info.compName} · {info.phaseOrRound}
                      </div>
                      <div className="flex items-center justify-between text-xs font-bold text-white">
                        <span>{h.name}</span>
                        <span className="font-mono text-amber-300 tabular-nums">
                          {selectedSelecaoFixture.played
                            ? `${selectedSelecaoFixture.homeScore} x ${selectedSelecaoFixture.awayScore}`
                            : selectedSelecaoFixture.time || '20:00'}
                        </span>
                        <span>{a.name}</span>
                      </div>
                    </div>
                  );
                })()}

              {(() => {
                const selectedDayComps = competitionsByDate.get(selectedDate) || [];
                const selectedDayIntlComps = Array.from(
                  new Set(
                    selectedDateIntlFixtures.map(
                      (m) => getInternationalCompDisplayInfo(m).compactCompName
                    )
                  )
                );

                if (selectedDayComps.length === 0 && selectedDayIntlComps.length === 0) {
                  return null;
                }

                return (
                  <div className="pt-2 border-t border-slate-800 space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Competições nesta data
                    </div>
                    <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                      {selectedDayIntlComps.map((intlName) => (
                        <div
                          key={`sel-intl-${intlName}`}
                          className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                            <span className="font-semibold text-amber-300 truncate">{intlName}</span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
                            Seleções
                          </span>
                        </div>
                      ))}
                      {selectedDayComps.map((comp) => (
                        <div
                          key={`sel-comp-${comp.compKey}`}
                          className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px]"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: comp.color }}
                            />
                            <span className="font-semibold text-slate-200 truncate">
                              {comp.shortName}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 tabular-nums shrink-0">
                            {comp.matchCount}j
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {!selectedUserFixture &&
                !selectedSelecaoFixture &&
                (competitionsByDate.get(selectedDate) || []).length === 0 &&
                selectedDateIntlFixtures.length === 0 && (
                  <div className="text-xs text-slate-400 flex items-center gap-2">
                    <Dumbbell className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>
                      {selectedDayFifaWindow
                        ? `${selectedDayFifaWindow.name} (${formatShortDate(
                            selectedDayFifaWindow.releaseStartDate
                          )} a ${formatShortDate(selectedDayFifaWindow.endDate)})`
                        : 'Dia de preparação, recuperação física e rotina do elenco.'}
                    </span>
                  </div>
                )}

              {selectedDate > currentDate && onSimulateUntilDate && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSimulateUntilDate(selectedDate);
                  }}
                  className="w-full h-8 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-emerald-300 hover:text-emerald-200 cursor-pointer transition-colors"
                >
                  Simular até {formatShortDate(selectedDate)}
                </button>
              )}
            </div>

            {/* LEGENDA DO CALENDÁRIO */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Legenda do Calendário
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 shrink-0" />
                  <span>Dia atual</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 shrink-0" />
                  <span>Dia selecionado</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-slate-700 border border-slate-500 shrink-0" />
                  <span>Jogo do clube</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-violet-400 shrink-0" />
                  <span>Data FIFA / Seleção</span>
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-400 shrink-0" />
                  <span>Competições do país (nacionais e continentais)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Pre-Season Tours & Lucrative Friendlies */}
      {showFriendlyModal && onScheduleFriendlyTour && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-3xl p-5 sm:p-6 space-y-4 my-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Departamento Comercial & Internacionalização
                </div>
                <h3 className="text-lg font-black text-white mt-0.5">
                  Excursões de Pré-Temporada & Amistosos Lucrativos
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  As excursões e amistosos respeitam a janela oficial do seu clube (Europa: 20 a 31 de julho · Brasil: 10 a 15 de fevereiro · Resto da América do Sul: 15 a 25 de janeiro · Demais países: último jogo 7 dias antes da estreia).
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-slate-300">
                    Quantidade de amistosos:
                  </span>
                  <div className="inline-flex rounded-lg bg-slate-950 border border-slate-700 p-0.5">
                    {([1, 2, 3] as const).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setTourMatchCount(cnt)}
                        className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                          tourMatchCount === cnt
                            ? 'bg-emerald-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {cnt} {cnt === 1 ? 'Jogo' : 'Jogos'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowFriendlyModal(false)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white cursor-pointer shrink-0"
              >
                Fechar
              </button>
            </div>

            {friendlyFeedback && (
              <div
                className={`p-3.5 rounded-xl border text-xs font-semibold ${
                  friendlyFeedback.ok
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                    : 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                }`}
              >
                {friendlyFeedback.text}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {friendlyPackages.map((pkg) => {
                const totalFee = pkg.commercialFeePerMatch * tourMatchCount;
                const fmtMoney = (v: number) =>
                  new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                    maximumFractionDigits: 0,
                  }).format(v);

                return (
                  <div
                    key={pkg.id}
                    className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-emerald-500/40 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs text-slate-400 tabular-nums">
                            {tourMatchCount} {tourMatchCount === 1 ? 'jogo' : 'jogos'} · {pkg.staminaNote}
                          </div>
                          <h4 className="text-sm font-black text-white mt-0.5">
                            {pkg.badge} {pkg.title}
                          </h4>
                        </div>
                        <div className="text-right font-mono tabular-nums shrink-0">
                          <div className="text-[10px] text-slate-400">Cota Total</div>
                          <div className="text-sm font-black text-emerald-400">
                            {fmtMoney(totalFee)}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {pkg.subtitle}
                      </p>

                      <div className="text-[11px] text-sky-300 font-medium">
                        {pkg.xpBonusLabel}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        const res = onScheduleFriendlyTour(pkg.id, tourMatchCount);
                        setFriendlyFeedback({ ok: res.success, text: res.message });
                      }}
                      className="w-full py-2 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-colors cursor-pointer tabular-nums"
                    >
                      Agendar {tourMatchCount} {tourMatchCount === 1 ? 'Jogo' : 'Jogos'} (+{fmtMoney(totalFee)})
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Calendário Oficial FIFA 2026-2030 na América do Sul & Europa */}
      {showFifaScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center p-2 sm:p-5 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-4xl w-full p-5 sm:p-6 space-y-5 my-auto max-h-[92vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center">
                    <Globe className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      Calendário Internacional de Datas FIFA & Marcos (2026–2030)
                    </h3>
                    <p className="text-xs text-emerald-400 font-mono font-bold">
                      América do Sul (CONMEBOL & Brasil) · Europa (UEFA) · Copas do Mundo FIFA
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed pt-1">
                  Planejamento oficial alinhado à CBF, FIFA e CONMEBOL: Copa do Mundo (2026, 2030, 2034...), calendário contínuo sem parada de Copa em 2027 (e 2031...), Copa América & Euro (2028, 2032...), Super Mundial de Clubes (2029, 2033...) e Datas FIFA oficiais. Clique em qualquer marco para navegar diretamente até ele.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowFifaScheduleModal(false);
                }}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 cursor-pointer transition-colors"
                title="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Region Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {[
                { id: 'ALL', label: 'Todos os Marcos', icon: '🌐' },
                { id: 'CONMEBOL', label: 'América do Sul (CONMEBOL & Brasil)', icon: '🌎' },
                { id: 'UEFA', label: 'Europa (UEFA)', icon: '🇪🇺' },
                { id: 'GLOBAL', label: 'Torneios Mundiais & Copas', icon: '🏆' },
              ].map((tab) => {
                const count = OFFICIAL_FIFA_SCHEDULE_2026_2030.filter((item) => {
                  if (tab.id === 'ALL') return true;
                  if (tab.id === 'CONMEBOL') {
                    return item.region === 'CONMEBOL' || item.isCopaAmerica || item.isWomensWorldCup || item.isCentenario;
                  }
                  if (tab.id === 'UEFA') {
                    return item.region === 'UEFA' || item.isEuro;
                  }
                  if (tab.id === 'GLOBAL') {
                    return item.isWorldCup || item.isCentenario || item.isCopaAmerica || item.isEuro || item.id.includes('draw');
                  }
                  return true;
                }).length;

                const isSelected = fifaModalRegion === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setFifaModalRegion(tab.id as 'ALL' | 'CONMEBOL' | 'UEFA' | 'GLOBAL');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-emerald-500 text-slate-950 font-black shadow-md shadow-emerald-950/40 ring-1 ring-emerald-400'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        isSelected ? 'bg-slate-950/20 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Grouped by Seasons */}
            <div className="space-y-6">
              {[
                'Temporada 2026',
                'Temporada 2027',
                'Temporada 2028',
                'Temporada 2029',
                'Temporada 2030 (Ano da Copa)',
              ].map((seasonName) => {
                const items = OFFICIAL_FIFA_SCHEDULE_2026_2030.filter((it) => {
                  if (it.season !== seasonName) return false;
                  if (fifaModalRegion === 'ALL') return true;
                  if (fifaModalRegion === 'CONMEBOL') {
                    return it.region === 'CONMEBOL' || it.isCopaAmerica || it.isWomensWorldCup || it.isCentenario;
                  }
                  if (fifaModalRegion === 'UEFA') {
                    return it.region === 'UEFA' || it.isEuro;
                  }
                  if (fifaModalRegion === 'GLOBAL') {
                    return it.isWorldCup || it.isCentenario || it.isCopaAmerica || it.isEuro || it.id.includes('draw');
                  }
                  return true;
                });

                if (items.length === 0) return null;

                return (
                  <div key={seasonName} className="space-y-3">
                    <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/80">
                      <h4 className="font-black text-sm text-sky-300 uppercase tracking-wider flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                        {seasonName}
                      </h4>
                      <span className="text-[11px] font-mono text-slate-500 font-bold">
                        {items.length} {items.length === 1 ? 'evento' : 'eventos'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {items.map((item) => {
                        const isPast = currentDate > item.endDate;
                        const isNow = currentDate >= item.startDate && currentDate <= item.endDate;

                        return (
                          <div
                            key={item.id}
                            className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                              isNow
                                ? 'bg-violet-950/40 border-violet-400 ring-1 ring-violet-400 shadow-lg shadow-violet-900/30'
                                : item.isCentenario
                                ? 'bg-gradient-to-br from-amber-950/40 via-yellow-950/20 to-slate-900 border-amber-400/60 hover:border-amber-300 ring-1 ring-amber-400/30'
                                : item.isWomensWorldCup
                                ? 'bg-gradient-to-br from-rose-950/40 via-pink-950/20 to-slate-900 border-rose-500/50 hover:border-rose-400'
                                : item.isCopaAmerica
                                ? 'bg-gradient-to-br from-emerald-950/40 via-teal-950/20 to-slate-900 border-emerald-500/50 hover:border-emerald-400'
                                : item.isSuper
                                ? 'bg-gradient-to-br from-fuchsia-950/30 via-slate-950 to-slate-900 border-fuchsia-500/40 hover:border-fuchsia-400'
                                : item.isWorldCup
                                ? 'bg-gradient-to-br from-amber-950/30 via-slate-950 to-slate-900 border-amber-500/40 hover:border-amber-400'
                                : item.isEuro
                                ? 'bg-gradient-to-br from-sky-950/30 via-slate-950 to-slate-900 border-sky-500/40 hover:border-sky-400'
                                : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                            }`}
                          >
                            <div className="space-y-2">
                              {/* Top row: Period & Status badge */}
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-0.5">
                                  <div className="text-[11px] font-black text-white font-mono tabular-nums flex items-center gap-1.5">
                                    {item.isSuper ? (
                                      <Zap className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />
                                    ) : item.isCentenario ? (
                                      <Trophy className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                                    ) : item.isWomensWorldCup ? (
                                      <Trophy className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                                    ) : item.isCopaAmerica ? (
                                      <Trophy className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                    ) : item.isWorldCup || item.isEuro ? (
                                      <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                    ) : (
                                      <Plane className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                                    )}
                                    <span>{item.periodLabel}</span>
                                  </div>
                                  <div className="text-xs font-black text-slate-200">
                                    {item.name}
                                  </div>
                                </div>

                                <div className="shrink-0 flex flex-col items-end gap-1">
                                  {isNow ? (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500 text-slate-950">
                                      EM ANDAMENTO
                                    </span>
                                  ) : isPast ? (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-400">
                                      Concluída
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-violet-950/60 text-violet-300 border border-violet-500/30">
                                      Agendada
                                    </span>
                                  )}

                                  <div className="flex items-center gap-1">
                                    {item.region === 'CONMEBOL' ? (
                                      <span className="text-[8px] font-black uppercase px-1 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                        CONMEBOL
                                      </span>
                                    ) : item.region === 'UEFA' ? (
                                      <span className="text-[8px] font-black uppercase px-1 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                                        UEFA
                                      </span>
                                    ) : (
                                      <span className="text-[8px] font-black uppercase px-1 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
                                        MUNDIAL
                                      </span>
                                    )}

                                    <span
                                      className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                                        item.isCentenario
                                          ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40 font-black'
                                          : item.isWomensWorldCup
                                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold'
                                          : item.isCopaAmerica
                                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold'
                                          : item.isSuper
                                          ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                                          : item.isWorldCup
                                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                          : item.isEuro
                                          ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                          : 'bg-slate-800 text-slate-300'
                                      }`}
                                    >
                                      {item.badge}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Description */}
                              <p className="text-xs text-slate-300 leading-relaxed">
                                {item.description}
                              </p>
                              {item.matchesNote && (
                                <p className="text-[11px] text-slate-400 italic">
                                  Nota: {item.matchesNote}
                                </p>
                              )}
                            </div>

                            {/* Jump Button */}
                            <button
                              type="button"
                              onClick={() => {
                                jumpToCalendarDate(item.startDate);
                                setShowFifaScheduleModal(false);
                              }}
                              className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                isNow
                                  ? 'bg-violet-500 hover:bg-violet-400 text-white font-black'
                                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700'
                              }`}
                            >
                              <CalendarIcon className="w-3.5 h-3.5" />
                              <span>Ver no Calendário ({formatShortDate(item.startDate)})</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {/* Match Pre/Post Details Modal */}
      <MatchDetailsModal
        isOpen={Boolean(selectedMatchDetailFixture)}
        fixture={selectedMatchDetailFixture}
        allClubs={allClubs}
        userClubId={userClub.id}
        allFixtures={fixtures}
        seasonYear={seasonYear}
        canPlayNow={Boolean(
          selectedMatchDetailFixture &&
            !selectedMatchDetailFixture.played &&
            selectedMatchDetailFixture.date === currentDate &&
            (selectedMatchDetailFixture.homeTeamId === userClub.id ||
              selectedMatchDetailFixture.awayTeamId === userClub.id)
        )}
        onPlayMatch={onPlayMatch}
        onClose={() => setSelectedMatchDetailFixture(null)}
      />
    </div>
  );
};
