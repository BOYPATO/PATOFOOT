import {
  Club,
  CompetitionType,
  Fixture,
  InboxMessage,
  SouthAmericanCupId,
  SouthAmericanLeagueId,
  Standing,
  TrophyRecord,
} from '../types/game';
import { assignVariedMatchDaySlot, getRoundDate, getSeasonStartDate } from './calendarUtils';
import { generateInitialStandings } from '../data/initialData';
import { getClubSectorRatings } from './clubRatingsEngine';
import {
  generateArgentina30RoundSchedule,
  resolveArgentinaChampions,
} from './argentinaLeagueEngine';
import {
  generatePrimeraNacionalSchedule,
  resolveDefaultArgentina2027Tier,
  resolvePrimeraNacionalOutcome,
} from './argentinaPrimeraNacionalEngine';
import { resolveDefaultBoliviaTier } from '../data/boliviaSegunda2026';
import {
  generateChilePrimeraBSchedule,
  resolveChilePrimeraBOutcome,
  resolveDefaultChile2027Tier,
} from './chilePrimeraBEngine';
import {
  generateColombiaLigaSchedule,
  resolveColombiaChampions,
  resolveDefaultColombia2027Tier,
} from './colombiaLeagueEngine';
import {
  generateColombiaPrimeraBSchedule,
  resolveColombiaBOutcome,
} from './colombiaPrimeraBEngine';
import {
  generateEcuadorLigaSchedule,
  resolveDefaultEcuador2027Tier,
  resolveEcuadorSeasonOutcome,
} from './ecuadorLeagueEngine';
import {
  generateEcuadorSerieBSchedule,
  isEcuadorAffiliateClub,
  resolveEcuadorBOutcome,
} from './ecuadorSegundaEngine';
import {
  generateParaguayLigaSchedule,
  resolveDefaultParaguay2027Tier,
  resolveParaguayChampions,
} from './paraguayLeagueEngine';
import {
  generateParaguayIntermediaSchedule,
  resolveParaguayBOutcome,
} from './paraguaySegundaEngine';
import {
  generatePeruLigaSchedule,
  resolveDefaultPeru2027Tier,
  resolvePeruChampions,
} from './peruLeagueEngine';
import {
  generatePeruLiga2Schedule,
  isPeruAffiliateClub,
  resolvePeruBOutcome,
} from './peruSegundaEngine';
import {
  generateUruguayLigaSchedule,
  resolveDefaultUruguay2027Tier,
  resolveUruguaySeasonOutcome,
} from './uruguayLeagueEngine';
import {
  generateUruguaySegundaSchedule,
  resolveUruguayBOutcome,
} from './uruguaySegundaEngine';
import {
  generateVenezuelaLigaSchedule,
  resolveDefaultVenezuela2027Tier,
  resolveVenezuelaSeasonOutcome,
} from './venezuelaLeagueEngine';
import {
  generateVenezuelaSegundaSchedule,
  isVenezuelaAffiliateClub,
  resolveVenezuelaBOutcome,
} from './venezuelaSegundaEngine';

export interface SouthAmericanLeagueConfig {
  id: SouthAmericanLeagueId;
  name: string;
  shortName: string;
  country: string;
  flagCode: string;
  flagEmoji: string;
  federation: string;
  clubsCount: number;
  totalRounds: number;
  libertadoresBerths: number; // Vagas totais (ex: ARG 6, outros 4)
  libertadoresDirectBerths: number; // Fase de Grupos direta (ex: ARG 5, outros 2)
  libertadoresPhase2Berths: number; // Pré-Libertadores Fase 2 (ex: ARG 1, CHI 2, COL 2, outros 1)
  libertadoresPhase1Berths: number; // Pré-Libertadores Fase 1 (ex: ARG 0, CHI 0, COL 0, outros 1)
  sulamericanaBerths: number; // Vagas totais nacionais (ex: ARG 6, outros 4)
  sulamericanaDirectBerths: number; // Fase de Grupos direta (ex: ARG 6, outros 0)
  sulamericanaPreliminaryBerths: number; // Fase Preliminar nacional (ex: ARG 0, outros 4)
  relegationSlots: number;
  championPrize: number;
  runnerUpPrize: number;
  primaryColor: string;
  secondaryColor: string;
  formatSummary: string;
  continentalCriteriaSummary?: string;
}

export const SOUTH_AMERICAN_LEAGUE_IDS: SouthAmericanLeagueId[] = [
  'liga_arg',
  'liga_arg_2',
  'liga_col',
  'liga_col_2',
  'liga_uru',
  'liga_uru_2',
  'liga_equ',
  'liga_equ_2',
  'liga_chi',
  'liga_chi_2',
  'liga_par',
  'liga_par_2',
  'liga_per',
  'liga_per_2',
  'liga_bol',
  'liga_bol_2',
  'liga_ven',
  'liga_ven_2',
];

/**
 * Configuração Oficial CONMEBOL do Brasil (Série A + Copa do Brasil):
 * - 5 vagas na Libertadores: Campeão da Copa do Brasil + 4 primeiros colocados do Brasileirão Série A (Fase de Grupos).
 * - 4 vagas na Sul-Americana: 4 clubes logo após as vagas da Libertadores no Brasileirão Série A (Fase de Grupos).
 */
export const BRAZIL_CONMEBOL_CONFIG = {
  country: 'Brasil',
  flagCode: 'BRA',
  flagEmoji: '🇧🇷',
  leagueId: 'serie_a' as CompetitionType,
  libertadoresTotal: 5,
  libertadoresDirectBerths: 5,
  libertadoresPhase2Berths: 0,
  libertadoresPhase1Berths: 0,
  sulamericanaTotal: 4,
  sulamericanaDirectBerths: 4,
  sulamericanaPreliminaryBerths: 0,
  criteriaLibertadores:
    'Campeão da Copa do Brasil + 4 primeiros colocados do Brasileirão Série A (se o campeão da Copa terminar no G-4, o 5º colocado herda a vaga).',
  criteriaSulamericana:
    'Os 4 clubes imediatamente abaixo da zona da Libertadores no Brasileirão Série A.',
};

/**
 * Configuração das 9 Ligas Nacionais da CONMEBOL (além do Brasileirão).
 * Distribuição exata de 32 vagas na Libertadores e 32 vagas na Sul-Americana:
 * - Libertadores (32 vagas diretas): Brasil (5: CdB + G-4), Argentina (5: Copa Argentina + G-4),
 *   Uruguai (3), Equador (3), Colômbia (3), Chile (3), Paraguai (3), Peru (3), Bolívia (2), Venezuela (2).
 * - Sul-Americana (32 vagas diretas): Brasil (4), Argentina (4), Uruguai (3), Equador (3),
 *   Colômbia (3), Chile (3), Paraguai (3), Peru (3), Bolívia (3), Venezuela (3) — sempre os times logo após as vagas da Libertadores.
 */
export const SOUTH_AMERICAN_LEAGUES_META: Record<SouthAmericanLeagueId, SouthAmericanLeagueConfig> = {
  liga_arg: {
    id: 'liga_arg',
    name: 'Liga Profesional Argentina',
    shortName: 'Liga Argentina',
    country: 'Argentina',
    flagCode: 'ARG',
    flagEmoji: '🇦🇷',
    federation: 'AFA',
    clubsCount: 30,
    totalRounds: 30,
    libertadoresBerths: 6,
    libertadoresDirectBerths: 5,
    libertadoresPhase2Berths: 1,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 6,
    sulamericanaDirectBerths: 6,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 2,
    championPrize: 38_000_000,
    runnerUpPrize: 20_000_000,
    primaryColor: '#38bdf8',
    secondaryColor: '#0284c7',
    formatSummary:
      '30 clubes em pontos corridos de 30 rodadas (clássicos garantidos). 3 títulos nacionais: Apertura (R1–15 + mata-mata de 16), Clausura (tabela zerada R16–30 + mata-mata de 16) e Campeão da Liga (tabela geral). 2 rebaixados: último da geral + pior nos promedios (3 temp.).',
    continentalCriteriaSummary:
      'Libertadores (6): Campeões do Apertura, Clausura, Liga Geral e Copa Argentina + melhores da Tabela Geral (repasse automático em duplicidade ou título CONMEBOL). Sul-Americana (6): 6 seguintes da Tabela Geral fora da Libertadores, com trava de rebaixamento (rebaixados não ficam com a vaga).',
  },
  liga_arg_2: {
    id: 'liga_arg_2',
    name: 'Primera Nacional Argentina',
    shortName: 'Primera Nacional',
    country: 'Argentina',
    flagCode: 'ARG',
    flagEmoji: '🇦🇷',
    federation: 'AFA',
    clubsCount: 36,
    totalRounds: 36,
    libertadoresBerths: 0,
    libertadoresDirectBerths: 0,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 0,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 4,
    championPrize: 12_000_000,
    runnerUpPrize: 7_000_000,
    primaryColor: '#0ea5e9',
    secondaryColor: '#0369a1',
    formatSummary:
      '36 clubes em 2 zonas de 18 (Zona A e Zona B), 36 rodadas (34 intra-zona + 2 interzonais). Desempate: Pontos → Saldo → Gols Pró → Vitórias. 1º acesso na Final (1ºA×1ºB); 2º acesso no Torneio Reducido (2º–8º + perdedor da Final nas Quartas). 4 rebaixados (2 últimos de cada zona: B Metro ou Federal A).',
    continentalCriteriaSummary:
      'Segunda divisão nacional: não distribui vagas continentais pela tabela (apenas por eventual título da Copa Argentina).',
  },
  liga_col: {
    id: 'liga_col',
    name: 'Liga BetPlay Dimayor',
    shortName: 'Liga Colômbia',
    country: 'Colômbia',
    flagCode: 'COL',
    flagEmoji: '🇨🇴',
    federation: 'FCF / Dimayor',
    clubsCount: 20,
    totalRounds: 38,
    libertadoresBerths: 4,
    libertadoresDirectBerths: 2,
    libertadoresPhase2Berths: 2,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 4,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 4,
    relegationSlots: 2,
    championPrize: 24_000_000,
    runnerUpPrize: 13_000_000,
    primaryColor: '#facc15',
    secondaryColor: '#1d4ed8',
    formatSummary:
      '20 clubes em 2 torneios curtos (Apertura e Finalización): 19 rodadas regulares + Quadrangulares Semifinais (2 grupos de 4) + Final ida e volta. A Reclasificación soma todas as fases do ano. 2 rebaixados pelos Promedios (média das 3 últimas temporadas).',
    continentalCriteriaSummary:
      'Libertadores (4): Campeões Apertura e Finalización (Grupos) + 2 melhores não campeões na Reclasificación (Fase 2). Sul-Americana (4, Preliminar): Campeão da Copa BetPlay (se não rebaixado) + 3 melhores seguintes da Reclasificación com repasse automático.',
  },
  liga_col_2: {
    id: 'liga_col_2',
    name: 'Torneo BetPlay Dimayor',
    shortName: 'Torneo BetPlay',
    country: 'Colômbia',
    flagCode: 'COL',
    flagEmoji: '🇨🇴',
    federation: 'FCF / Dimayor',
    clubsCount: 16,
    totalRounds: 30,
    libertadoresBerths: 0,
    libertadoresDirectBerths: 0,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 0,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 0,
    championPrize: 8_000_000,
    runnerUpPrize: 4_800_000,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    formatSummary:
      '16 clubes em 2 torneios anuais (Torneo I e II): 15 rodadas regulares + Quadrangulares (2 grupos de 4) + Final ida e volta. 2 acessos à Liga BetPlay (Gran Final, Repechaje ou direto pelo bicampeonato / Top-2 da Reclasificación). Sem rebaixamento.',
    continentalCriteriaSummary:
      'Segunda divisão nacional: não distribui vagas continentais pela tabela (apenas por eventual título da Copa BetPlay estando na elite).',
  },
  liga_uru: {
    id: 'liga_uru',
    name: 'Liga AUF Uruguaya',
    shortName: 'Liga Uruguai',
    country: 'Uruguai',
    flagCode: 'URU',
    flagEmoji: '🇺🇾',
    federation: 'AUF',
    clubsCount: 16,
    totalRounds: 40,
    libertadoresBerths: 4,
    libertadoresDirectBerths: 2,
    libertadoresPhase2Berths: 1,
    libertadoresPhase1Berths: 1,
    sulamericanaBerths: 4,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 4,
    relegationSlots: 3,
    championPrize: 20_000_000,
    runnerUpPrize: 11_000_000,
    primaryColor: '#60a5fa',
    secondaryColor: '#1e3a8a',
    formatSummary:
      '16 clubes · 37 jogos na Anual: Torneo Inicial (2×8 + final, vaga Sula), Apertura (15R), Clausura (15R) e Finais (SF + Final). Z-3 pelo Promedio (2 temporadas).',
    continentalCriteriaSummary:
      'Libertadores (4): Campeão e Vice (Grupos), melhor da Anual (Fase 2), Campeão Copa AUF Uruguay se não rebaixado (Fase 1). Sul-Americana (4): Campeão do Torneo Inicial + melhores da Anual.',
  },
  liga_uru_2: {
    id: 'liga_uru_2',
    name: 'Segunda División Profesional',
    shortName: 'Segunda URU',
    country: 'Uruguai',
    flagCode: 'URU',
    flagEmoji: '🇺🇾',
    federation: 'AUF',
    clubsCount: 14,
    totalRounds: 37,
    libertadoresBerths: 0,
    libertadoresDirectBerths: 0,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 0,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 2,
    championPrize: 4_200_000,
    runnerUpPrize: 2_500_000,
    primaryColor: '#2563eb',
    secondaryColor: '#eff6ff',
    formatSummary:
      '14 clubes: Torneo Competencia (2×7 + final), Fase Regular (26R) e Playoffs do 3º acesso (3º–6º). Top 2 sobem direto; Z-2 pelo Promedio (2026+2027).',
    continentalCriteriaSummary:
      'Acesso: 3 vagas (campeão, vice e vencedor dos playoffs). Rebaixamento: 2 últimos pelo promedio. Todos os 14 clubes disputam a Copa AUF Uruguay.',
  },
  liga_equ: {
    id: 'liga_equ',
    name: 'LigaPro Ecuabet Serie A',
    shortName: 'Liga Equador',
    country: 'Equador',
    flagCode: 'EQU',
    flagEmoji: '🇪🇨',
    federation: 'FEF / LigaPro',
    clubsCount: 16,
    totalRounds: 30,
    libertadoresBerths: 4,
    libertadoresDirectBerths: 2,
    libertadoresPhase2Berths: 1,
    libertadoresPhase1Berths: 1,
    sulamericanaBerths: 4,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 4,
    relegationSlots: 2,
    championPrize: 22_000_000,
    runnerUpPrize: 12_000_000,
    primaryColor: '#fbbf24',
    secondaryColor: '#1e40af',
    formatSummary:
      '16 clubes · R1–30 + Copa de la Liga (Mai–Jun) + Play-In/Playoffs (1º–12º) + Quadrangular (Z-2). 4 Lib + 4 Sula.',
    continentalCriteriaSummary:
      'Lib (4): Campeão LigaPro (G), Líder R30 (G), Vice LigaPro (F2), Campeão Copa Ecuador (F1). Sula (4): 3 da tabela R30 + Campeão Copa de la Liga.',
  },
  liga_equ_2: {
    id: 'liga_equ_2',
    name: 'LigaPro Serie B',
    shortName: 'Serie B Equador',
    country: 'Equador',
    flagCode: 'EQU',
    flagEmoji: '🇪🇨',
    federation: 'FEF / LigaPro',
    clubsCount: 12,
    totalRounds: 22,
    libertadoresBerths: 0,
    libertadoresDirectBerths: 0,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 0,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 2,
    championPrize: 4_500_000,
    runnerUpPrize: 2_500_000,
    primaryColor: '#0284c7',
    secondaryColor: '#fbbf24',
    formatSummary:
      '12 clubes · 22 rodadas + Hexagonal Acesso (1º–6º) e Permanência (7º–12º, Z-2). 3 filiais impedidas de subir.',
    continentalCriteriaSummary:
      '2 acessos para os 2 melhores clubes independentes (IDV Juniors, San Antonio e Aucas Juniors bloqueados). Z-2 cai à Segunda Categoría.',
  },
  liga_chi: {
    id: 'liga_chi',
    name: 'Campeonato Nacional Primera División',
    shortName: 'Liga Chile',
    country: 'Chile',
    flagCode: 'CHI',
    flagEmoji: '🇨🇱',
    federation: 'ANFP',
    clubsCount: 16,
    totalRounds: 30,
    libertadoresBerths: 3,
    libertadoresDirectBerths: 3,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 3,
    sulamericanaDirectBerths: 3,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 2,
    championPrize: 21_000_000,
    runnerUpPrize: 11_500_000,
    primaryColor: '#ef4444',
    secondaryColor: '#1d4ed8',
    formatSummary:
      '16 clubes em 30 rodadas. 3 vagas diretas na Libertadores (1º–3º), 3 na Sul-Americana (4º–6º) e Z-2 para a Primera B.',
    continentalCriteriaSummary:
      'Libertadores: 1º ao 3º colocado do Campeonato Chileno. Sul-Americana: 4º ao 6º colocado (logo após as vagas da Libertadores). Rebaixamento: 15º e 16º caem para a Primera B.',
  },
  liga_chi_2: {
    id: 'liga_chi_2',
    name: 'Primera B / Liga de Ascenso',
    shortName: 'Primera B Chile',
    country: 'Chile',
    flagCode: 'CHI',
    flagEmoji: '🇨🇱',
    federation: 'ANFP',
    clubsCount: 16,
    totalRounds: 30,
    libertadoresBerths: 0,
    libertadoresDirectBerths: 0,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 0,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 1,
    championPrize: 8_500_000,
    runnerUpPrize: 5_000_000,
    primaryColor: '#1d4ed8',
    secondaryColor: '#ef4444',
    formatSummary:
      '16 clubes em 30 rodadas (turno e returno). Campeão (Cóndor) sobe direto; 2º–8º disputam a Liguilla de Ascenso (2º direto na Semifinal) pela 2ª vaga; 16º cai (Z-1).',
    continentalCriteriaSummary:
      'Acesso: 1º colocado direto + vencedor da Liguilla (2º–8º). Rebaixamento: 16º colocado desce para a Segunda División Profesional.',
  },
  liga_par: {
    id: 'liga_par',
    name: 'Copa de Primera APF',
    shortName: 'Liga Paraguai',
    country: 'Paraguai',
    flagCode: 'PAR',
    flagEmoji: '🇵🇾',
    federation: 'APF',
    clubsCount: 12,
    totalRounds: 44,
    libertadoresBerths: 3,
    libertadoresDirectBerths: 2,
    libertadoresPhase2Berths: 1,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 4,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 4,
    relegationSlots: 2,
    championPrize: 20_000_000,
    runnerUpPrize: 10_500_000,
    primaryColor: '#f87171',
    secondaryColor: '#1e40af',
    formatSummary:
      '12 clubes em dois torneios de 22 rodadas: Apertura (29/jan–27/jun) e Clausura (16/jul–5/dez). Desempate oficial APF (confronto direto → saldo geral → gols). Z-2 pelo Promedio (3 anos).',
    continentalCriteriaSummary:
      'Libertadores: Campeão Apertura e Campeão Clausura (Grupos), melhor da Acumulada (Pré-Fase 2) e Campeão Copa Paraguay (Pré-Fase 1). Sul-Americana: 4 seguintes da Acumulada.',
  },
  liga_par_2: {
    id: 'liga_par_2',
    name: 'División Intermedia APF',
    shortName: 'Intermedia PAR',
    country: 'Paraguai',
    flagCode: 'PAR',
    flagEmoji: '🇵🇾',
    federation: 'APF',
    clubsCount: 16,
    totalRounds: 30,
    libertadoresBerths: 0,
    libertadoresDirectBerths: 0,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 0,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 3,
    championPrize: 4_500_000,
    runnerUpPrize: 2_600_000,
    primaryColor: '#1e40af',
    secondaryColor: '#ef4444',
    formatSummary:
      '16 clubes em 30 rodadas (26/mar–30/out, turno e returno). Campeão e vice sobem à Copa de Primera; 3 piores no Promedio caem. Limite Sub-25 e 1.300 min Sub-19.',
    continentalCriteriaSummary:
      'Acesso: 1º e 2º sobem diretamente. Rebaixamento: 3 piores no Promedio descem para a 3ª divisão. Todos os 16 clubes jogam a Copa Paraguay.',
  },
  liga_per: {
    id: 'liga_per',
    name: 'Liga 1 FPF',
    shortName: 'Liga Peru',
    country: 'Peru',
    flagCode: 'PER',
    flagEmoji: '🇵🇪',
    federation: 'FPF',
    clubsCount: 18,
    totalRounds: 34,
    libertadoresBerths: 4,
    libertadoresDirectBerths: 2,
    libertadoresPhase2Berths: 1,
    libertadoresPhase1Berths: 1,
    sulamericanaBerths: 4,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 4,
    relegationSlots: 2,
    championPrize: 17_500_000,
    runnerUpPrize: 9_500_000,
    primaryColor: '#dc2626',
    secondaryColor: '#ffffff',
    formatSummary:
      '18 clubes em Apertura (R1–17), Clausura (R18–34) e Tabela Acumulada. 2027: até 6 estrangeiros inscritos (5 em campo), 1 Sub-23 em campo e 2.200 min Sub-20 (1.100/turno, teto 120/jogo). Z-2 cai para a Liga 2.',
    continentalCriteriaSummary:
      'Libertadores: Campeão Apertura e Campeão Clausura (Grupos, cascata p/ Acumulada), 2ª Fase Pré (1) e 1ª Fase Pré (1). Sul-Americana: 4 seguintes da Acumulada.',
  },
  liga_per_2: {
    id: 'liga_per_2',
    name: 'Liga 2 FPF',
    shortName: 'Liga 2 PER',
    country: 'Peru',
    flagCode: 'PER',
    flagEmoji: '🇵🇪',
    federation: 'FPF',
    clubsCount: 18,
    totalRounds: 34,
    libertadoresBerths: 0,
    libertadoresDirectBerths: 0,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 0,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 2,
    championPrize: 4_800_000,
    runnerUpPrize: 2_800_000,
    primaryColor: '#b91c1c',
    secondaryColor: '#fef2f2',
    formatSummary:
      '18 clubes em 34 rodadas (turno e returno). 2 acessos à Liga 1 (filiais Alianza Lima B e Sport Huancayo B não podem subir) e Z-2 cai para a Liga 3.',
    continentalCriteriaSummary:
      'Acesso: 2 melhores independentes sobem à Liga 1. Rebaixamento: 2 últimos descem para a Liga 3. Todos os 18 clubes disputam a Copa Peru.',
  },
  liga_bol: {
    id: 'liga_bol',
    name: 'División Profesional Boliviana',
    shortName: 'Liga Bolívia',
    country: 'Bolívia',
    flagCode: 'BOL',
    flagEmoji: '🇧🇴',
    federation: 'FBF',
    clubsCount: 16,
    totalRounds: 30,
    libertadoresBerths: 2,
    libertadoresDirectBerths: 2,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 3,
    sulamericanaDirectBerths: 3,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 2,
    championPrize: 15_000_000,
    runnerUpPrize: 8_000_000,
    primaryColor: '#16a34a',
    secondaryColor: '#eab308',
    formatSummary:
      '16 clubes em 30 rodadas. 2 vagas diretas na Libertadores (1º–2º), 3 vagas na Sul-Americana (3º–5º) e 2 rebaixados para a Segunda Divisão (15º–16º).',
    continentalCriteriaSummary:
      'Libertadores: 1º e 2º colocado do Campeonato Boliviano. Sul-Americana: 3º ao 5º colocado (logo após as vagas da Libertadores).',
  },
  liga_bol_2: {
    id: 'liga_bol_2',
    name: 'Segunda Divisão da Bolívia (Copa Simón Bolívar)',
    shortName: 'Bolívia 2ª Div.',
    country: 'Bolívia',
    flagCode: 'BOL',
    flagEmoji: '🇧🇴',
    federation: 'FBF',
    clubsCount: 16,
    totalRounds: 30,
    libertadoresBerths: 0,
    libertadoresDirectBerths: 0,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 0,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 2,
    championPrize: 6_000_000,
    runnerUpPrize: 3_500_000,
    primaryColor: '#15803d',
    secondaryColor: '#facc15',
    formatSummary:
      '16 clubes em turno e returno (30 rodadas). Os 2 primeiros colocados sobem para a División Profesional e os 2 últimos (15º–16º) são rebaixados.',
    continentalCriteriaSummary:
      'Segunda divisão nacional: não distribui vagas continentais pela tabela (apenas por eventual título da Copa da Bolívia).',
  },
  liga_ven: {
    id: 'liga_ven',
    name: 'Liga FUTVE Primera División',
    shortName: 'Liga Venezuela',
    country: 'Venezuela',
    flagCode: 'VEN',
    flagEmoji: '🇻🇪',
    federation: 'FVF / Liga FUTVE',
    clubsCount: 14,
    totalRounds: 40,
    libertadoresBerths: 4,
    libertadoresDirectBerths: 2,
    libertadoresPhase2Berths: 1,
    libertadoresPhase1Berths: 1,
    sulamericanaBerths: 4,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 4,
    relegationSlots: 1,
    championPrize: 14_500_000,
    runnerUpPrize: 7_500_000,
    primaryColor: '#9f1239',
    secondaryColor: '#facc15',
    formatSummary:
      '14 clubes · Apertura (13R + QF/SF/Final ida/volta), Clausura (13R + QF/SF/Final ida/volta) e Final Absoluta ida/volta. Z-1 rebaixado.',
    continentalCriteriaSummary:
      'Libertadores (4): Campeão Absoluto e 1º da Acumulada (Grupos), Fase 2 e Fase 1 pela Acumulada. Sul-Americana (4): próximos 4 da Tabela Acumulada.',
  },
  liga_ven_2: {
    id: 'liga_ven_2',
    name: 'Liga FUTVE 2',
    shortName: 'Liga FUTVE 2',
    country: 'Venezuela',
    flagCode: 'VEN',
    flagEmoji: '🇻🇪',
    federation: 'FVF',
    clubsCount: 17,
    totalRounds: 43,
    libertadoresBerths: 0,
    libertadoresDirectBerths: 0,
    libertadoresPhase2Berths: 0,
    libertadoresPhase1Berths: 0,
    sulamericanaBerths: 0,
    sulamericanaDirectBerths: 0,
    sulamericanaPreliminaryBerths: 0,
    relegationSlots: 0,
    championPrize: 3_500_000,
    runnerUpPrize: 2_000_000,
    primaryColor: '#b91c1c',
    secondaryColor: '#fef08a',
    formatSummary:
      '17 clubes · 2 grupos regionalizados (4 turnos) + Repescagem (jogo único) + Quartas, Semis e Final ida/volta. 1 acesso.',
    continentalCriteriaSummary:
      'Acesso: apenas o campeão independente sobe à Liga FUTVE. Todos os 17 clubes disputam a Copa Venezuela.',
  },
};

const COUNTRY_TO_LEAGUE_MAP: Record<string, SouthAmericanLeagueId> = {
  Argentina: 'liga_arg',
  'Colômbia': 'liga_col',
  Colombia: 'liga_col',
  Uruguai: 'liga_uru',
  Equador: 'liga_equ',
  Chile: 'liga_chi',
  Paraguai: 'liga_par',
  Peru: 'liga_per',
  'Bolívia': 'liga_bol',
  Bolivia: 'liga_bol',
  Venezuela: 'liga_ven',
};

export function isSouthAmericanLeague(comp?: CompetitionType | string | null): comp is SouthAmericanLeagueId {
  if (!comp) return false;
  return (SOUTH_AMERICAN_LEAGUE_IDS as string[]).includes(comp);
}

export function getSouthAmericanLeagueByCountry(country?: string | null): SouthAmericanLeagueId | null {
  if (!country) return null;
  return COUNTRY_TO_LEAGUE_MAP[country.trim()] || null;
}

export function getClubSouthAmericanLeagueId(
  club?: (Pick<Club, 'division' | 'country' | 'argentinaLeagueTier' | 'boliviaLeagueTier' | 'chileLeagueTier' | 'colombiaLeagueTier' | 'ecuadorLeagueTier' | 'paraguayLeagueTier' | 'peruLeagueTier' | 'uruguayLeagueTier' | 'venezuelaLeagueTier'> & { id?: string }) | null
): SouthAmericanLeagueId | null {
  if (!club || club.division !== 'SA') return null;
  if (club.country === 'Argentina') {
    const tier = resolveDefaultArgentina2027Tier({
      id: club.id || '',
      country: club.country,
      division: club.division,
      argentinaLeagueTier: club.argentinaLeagueTier,
    });
    if (tier === 1) return 'liga_arg';
    if (tier === 2) return 'liga_arg_2';
    return null;
  }
  if (club.country === 'Bolívia' || club.country === 'Bolivia') {
    const tier = resolveDefaultBoliviaTier({
      id: club.id || '',
      country: club.country,
      division: club.division,
      boliviaLeagueTier: club.boliviaLeagueTier,
    });
    if (tier === 1) return 'liga_bol';
    if (tier === 2) return 'liga_bol_2';
    return null;
  }
  if (club.country === 'Chile') {
    const tier = resolveDefaultChile2027Tier({
      id: club.id || '',
      country: club.country,
      division: club.division,
      chileLeagueTier: club.chileLeagueTier,
    });
    if (tier === 1) return 'liga_chi';
    if (tier === 2) return 'liga_chi_2';
    return null;
  }
  if (club.country === 'Colômbia' || club.country === 'Colombia') {
    const tier = resolveDefaultColombia2027Tier({
      id: club.id || '',
      country: club.country,
      division: club.division,
      colombiaLeagueTier: club.colombiaLeagueTier,
    });
    if (tier === 1) return 'liga_col';
    if (tier === 2) return 'liga_col_2';
    return null;
  }
  if (club.country === 'Equador') {
    const tier = resolveDefaultEcuador2027Tier({
      id: club.id || '',
      country: club.country,
      division: club.division,
      ecuadorLeagueTier: club.ecuadorLeagueTier,
    });
    if (tier === 1) return 'liga_equ';
    if (tier === 2) return 'liga_equ_2';
    return null;
  }
  if (club.country === 'Paraguai') {
    const tier = resolveDefaultParaguay2027Tier({
      id: club.id || '',
      country: club.country,
      division: club.division,
      paraguayLeagueTier: club.paraguayLeagueTier,
    });
    if (tier === 1) return 'liga_par';
    if (tier === 2) return 'liga_par_2';
    return null;
  }
  if (club.country === 'Peru') {
    const tier = resolveDefaultPeru2027Tier({
      id: club.id || '',
      country: club.country,
      division: club.division,
      peruLeagueTier: club.peruLeagueTier,
    });
    if (tier === 1) return 'liga_per';
    if (tier === 2) return 'liga_per_2';
    return null;
  }
  if (club.country === 'Uruguai') {
    const tier = resolveDefaultUruguay2027Tier({
      id: club.id || '',
      country: club.country,
      division: club.division,
      uruguayLeagueTier: club.uruguayLeagueTier,
    });
    if (tier === 1) return 'liga_uru';
    if (tier === 2) return 'liga_uru_2';
    return null;
  }
  if (club.country === 'Venezuela') {
    const tier = resolveDefaultVenezuela2027Tier({
      id: club.id || '',
      country: club.country,
      division: club.division,
      venezuelaLeagueTier: club.venezuelaLeagueTier,
    });
    if (tier === 1) return 'liga_ven';
    if (tier === 2) return 'liga_ven_2';
    return null;
  }
  if (
    club.id?.startsWith('sa_arg2_') ||
    club.id?.startsWith('sa_bol2_') ||
    club.id?.startsWith('sa_chi2_') ||
    club.id?.startsWith('sa_col2_') ||
    club.id?.startsWith('sa_equ2_') ||
    club.id?.startsWith('sa_par2_') ||
    club.id?.startsWith('sa_per2_') ||
    club.id?.startsWith('sa_uru2_') ||
    club.id?.startsWith('sa_ven2_')
  ) {
    return null;
  }
  return getSouthAmericanLeagueByCountry(club.country);
}

/**
 * Seleciona os clubes participantes de uma Liga Nacional Sul-Americana,
 * respeitando a contagem oficial de clubes da liga (par, para turno e returno exatos).
 */
export function getClubsForSouthAmericanLeague(clubs: Club[], leagueId: SouthAmericanLeagueId): Club[] {
  const meta = SOUTH_AMERICAN_LEAGUES_META[leagueId];
  const matching = clubs
    .filter((c) => {
      if (c.division !== 'SA') return false;
      if (leagueId === 'liga_arg') {
        if (c.country !== 'Argentina') return false;
        return resolveDefaultArgentina2027Tier(c) === 1;
      }
      if (leagueId === 'liga_arg_2') {
        if (c.country !== 'Argentina') return false;
        return resolveDefaultArgentina2027Tier(c) === 2;
      }
      if (leagueId === 'liga_bol') {
        if (c.country !== 'Bolívia' && c.country !== 'Bolivia') return false;
        return resolveDefaultBoliviaTier(c) === 1;
      }
      if (leagueId === 'liga_bol_2') {
        if (c.country !== 'Bolívia' && c.country !== 'Bolivia') return false;
        return resolveDefaultBoliviaTier(c) === 2;
      }
      if (leagueId === 'liga_chi') {
        if (c.country !== 'Chile') return false;
        return resolveDefaultChile2027Tier(c) === 1;
      }
      if (leagueId === 'liga_chi_2') {
        if (c.country !== 'Chile') return false;
        return resolveDefaultChile2027Tier(c) === 2;
      }
      if (leagueId === 'liga_col') {
        if (c.country !== 'Colômbia' && c.country !== 'Colombia') return false;
        return resolveDefaultColombia2027Tier(c) === 1;
      }
      if (leagueId === 'liga_col_2') {
        if (c.country !== 'Colômbia' && c.country !== 'Colombia') return false;
        return resolveDefaultColombia2027Tier(c) === 2;
      }
      if (leagueId === 'liga_equ') {
        if (c.country !== 'Equador') return false;
        return resolveDefaultEcuador2027Tier(c) === 1;
      }
      if (leagueId === 'liga_equ_2') {
        if (c.country !== 'Equador') return false;
        return resolveDefaultEcuador2027Tier(c) === 2;
      }
      if (leagueId === 'liga_par') {
        if (c.country !== 'Paraguai') return false;
        return resolveDefaultParaguay2027Tier(c) === 1;
      }
      if (leagueId === 'liga_par_2') {
        if (c.country !== 'Paraguai') return false;
        return resolveDefaultParaguay2027Tier(c) === 2;
      }
      if (leagueId === 'liga_per') {
        if (c.country !== 'Peru') return false;
        return resolveDefaultPeru2027Tier(c) === 1;
      }
      if (leagueId === 'liga_per_2') {
        if (c.country !== 'Peru') return false;
        return resolveDefaultPeru2027Tier(c) === 2;
      }
      if (leagueId === 'liga_uru') {
        if (c.country !== 'Uruguai') return false;
        return resolveDefaultUruguay2027Tier(c) === 1;
      }
      if (leagueId === 'liga_uru_2') {
        if (c.country !== 'Uruguai') return false;
        return resolveDefaultUruguay2027Tier(c) === 2;
      }
      if (leagueId === 'liga_ven') {
        if (c.country !== 'Venezuela') return false;
        return resolveDefaultVenezuela2027Tier(c) === 1;
      }
      if (leagueId === 'liga_ven_2') {
        if (c.country !== 'Venezuela') return false;
        return resolveDefaultVenezuela2027Tier(c) === 2;
      }
      return (
        !c.id.startsWith('sa_arg2_') &&
        !c.id.startsWith('sa_bol2_') &&
        !c.id.startsWith('sa_chi2_') &&
        !c.id.startsWith('sa_col2_') &&
        !c.id.startsWith('sa_equ2_') &&
        !c.id.startsWith('sa_par2_') &&
        !c.id.startsWith('sa_per2_') &&
        !c.id.startsWith('sa_uru2_') &&
        !c.id.startsWith('sa_ven2_') &&
        getSouthAmericanLeagueByCountry(c.country) === leagueId
      );
    })
    .sort((a, b) => {
      if (a.isUser && !b.isUser) return -1;
      if (!a.isUser && b.isUser) return 1;
      if (leagueId === 'liga_arg') {
        const aProm = a.argentinaLeagueTier === 1 ? 1 : 0;
        const bProm = b.argentinaLeagueTier === 1 ? 1 : 0;
        if (bProm !== aProm) return bProm - aProm;
      }
      if (leagueId === 'liga_bol') {
        const aProm = a.boliviaLeagueTier === 1 ? 1 : 0;
        const bProm = b.boliviaLeagueTier === 1 ? 1 : 0;
        if (bProm !== aProm) return bProm - aProm;
      }
      if (leagueId === 'liga_chi') {
        const aProm = a.chileLeagueTier === 1 ? 1 : 0;
        const bProm = b.chileLeagueTier === 1 ? 1 : 0;
        if (bProm !== aProm) return bProm - aProm;
      }
      if (leagueId === 'liga_col') {
        const aProm = a.colombiaLeagueTier === 1 ? 1 : 0;
        const bProm = b.colombiaLeagueTier === 1 ? 1 : 0;
        if (bProm !== aProm) return bProm - aProm;
      }
      if (leagueId === 'liga_equ') {
        const aProm = a.ecuadorLeagueTier === 1 ? 1 : 0;
        const bProm = b.ecuadorLeagueTier === 1 ? 1 : 0;
        if (bProm !== aProm) return bProm - aProm;
      }
      if (leagueId === 'liga_par') {
        const aProm = a.paraguayLeagueTier === 1 ? 1 : 0;
        const bProm = b.paraguayLeagueTier === 1 ? 1 : 0;
        if (bProm !== aProm) return bProm - aProm;
      }
      if (leagueId === 'liga_per') {
        const aProm = a.peruLeagueTier === 1 ? 1 : 0;
        const bProm = b.peruLeagueTier === 1 ? 1 : 0;
        if (bProm !== aProm) return bProm - aProm;
      }
      if (b.reputation !== a.reputation) return b.reputation - a.reputation;
      return a.shortName.localeCompare(b.shortName);
    });

  const allowOddCount = leagueId === 'liga_ven_2';
  const targetCount = allowOddCount
    ? Math.min(matching.length, meta.clubsCount)
    : matching.length >= meta.clubsCount
      ? meta.clubsCount
      : matching.length % 2 === 0
      ? matching.length
      : Math.max(0, matching.length - 1);

  return matching.slice(0, targetCount);
}

/**
 * Gera tabela completa de jogos em turno e returno para uma liga sul-americana,
 * distribuindo proporcionalmente as rodadas entre fevereiro e o fim de novembro (slots 1..38).
 */
export function generateSouthAmericanLeagueSchedule(
  leagueClubs: Club[],
  leagueId: SouthAmericanLeagueId,
  seasonYear: number = 2026
): Fixture[] {
  if (leagueId === 'liga_arg') {
    return generateArgentina30RoundSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_arg_2') {
    return generatePrimeraNacionalSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_chi_2') {
    return generateChilePrimeraBSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_col') {
    return generateColombiaLigaSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_col_2') {
    return generateColombiaPrimeraBSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_equ') {
    return generateEcuadorLigaSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_equ_2') {
    return generateEcuadorSerieBSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_par') {
    return generateParaguayLigaSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_par_2') {
    return generateParaguayIntermediaSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_per') {
    return generatePeruLigaSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_per_2') {
    return generatePeruLiga2Schedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_uru') {
    return generateUruguayLigaSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_uru_2') {
    return generateUruguaySegundaSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_ven') {
    return generateVenezuelaLigaSchedule(leagueClubs, seasonYear);
  }
  if (leagueId === 'liga_ven_2') {
    return generateVenezuelaSegundaSchedule(leagueClubs, seasonYear);
  }
  const numTeams = leagueClubs.length;
  if (numTeams < 2) return [];

  const evenTeams = numTeams % 2 === 0 ? leagueClubs : leagueClubs.slice(0, numTeams - 1);
  const count = evenTeams.length;
  const meta = SOUTH_AMERICAN_LEAGUES_META[leagueId];
  const halfRounds = count - 1;
  const singleRoundOnly = meta?.totalRounds === halfRounds;
  const totalRounds = singleRoundOnly ? halfRounds : halfRounds * 2;
  const matchesPerRound = count / 2;

  const rawTeamIds = evenTeams.map((c) => c.id);
  const teamIds = [...rawTeamIds];
  for (let i = teamIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [teamIds[i], teamIds[j]] = [teamIds[j], teamIds[i]];
  }
  const clubMap = new Map<string, Club>();
  evenTeams.forEach((c) => clubMap.set(c.id, c));

  const fixtures: Fixture[] = [];
  const custom2027Window =
    seasonYear === 2027 && leagueId === 'liga_bol'
      ? { start: '2027-01-31', end: '2027-12-12' }
      : seasonYear === 2027 && leagueId === 'liga_chi'
      ? { start: '2027-01-31', end: '2027-12-05' }
      : null;
  const minSeasonDate = custom2027Window ? custom2027Window.start : getSeasonStartDate(seasonYear);
  const maxSeasonDate = custom2027Window ? custom2027Window.end : `${seasonYear}-12-20`;
  const roundBaseDates: string[] = Array.from({ length: totalRounds }, (_, idx) => {
    if (custom2027Window) {
      if (totalRounds <= 1) return custom2027Window.start;
      const startMs = Date.parse(`${custom2027Window.start}T12:00:00Z`);
      const endMs = Date.parse(`${custom2027Window.end}T12:00:00Z`);
      const d = new Date(startMs + ((endMs - startMs) * idx) / (totalRounds - 1));
      return d.toISOString().slice(0, 10);
    }
    const rNum = idx + 1;
    const slotIdx =
      totalRounds <= 1
        ? 1
        : Math.max(1, Math.min(38, Math.round(1 + ((rNum - 1) * 37) / (totalRounds - 1))));
    return getRoundDate(slotIdx, seasonYear).date;
  });

  for (let round = 0; round < halfRounds; round++) {
    const firstHalfRound = round + 1;
    const secondHalfRound = round + 1 + halfRounds;

    const firstBaseDate = roundBaseDates[firstHalfRound - 1];
    const firstPrevDate = firstHalfRound > 1 ? roundBaseDates[firstHalfRound - 2] : undefined;
    const firstNextDate = firstHalfRound < totalRounds ? roundBaseDates[firstHalfRound] : undefined;

    const secondBaseDate = roundBaseDates[secondHalfRound - 1] || firstBaseDate;
    const secondPrevDate = secondHalfRound > 1 ? roundBaseDates[secondHalfRound - 2] : undefined;
    const secondNextDate = secondHalfRound < totalRounds ? roundBaseDates[secondHalfRound] : undefined;

    for (let match = 0; match < matchesPerRound; match++) {
      const homeIdx = (round + match) % (count - 1);
      let awayIdx = (count - 1 - match + round) % (count - 1);
      if (match === 0) {
        awayIdx = count - 1;
      }

      const isEvenRound = round % 2 === 0;
      const t1 = isEvenRound ? teamIds[homeIdx] : teamIds[awayIdx];
      const t2 = isEvenRound ? teamIds[awayIdx] : teamIds[homeIdx];

      const firstSlotInfo = assignVariedMatchDaySlot(
        firstBaseDate,
        match,
        firstHalfRound,
        totalRounds,
        `${leagueId}_${seasonYear}`,
        {
          minDate: minSeasonDate,
          maxDate: maxSeasonDate,
          prevRoundBaseDate: firstPrevDate,
          nextRoundBaseDate: firstNextDate,
          region: 'south_america',
          fallbackTime: match % 2 === 0 ? '18:30' : '21:00',
        }
      );
      const firstDate =
        custom2027Window && firstHalfRound === 1
          ? custom2027Window.start
          : custom2027Window && singleRoundOnly && firstHalfRound === totalRounds
          ? custom2027Window.end
          : firstSlotInfo.date;

      fixtures.push({
        id: `${leagueId}_${seasonYear}_r${firstHalfRound}_m${match}`,
        round: firstHalfRound,
        competition: leagueId,
        cupPhase: `${firstHalfRound}ª Rodada`,
        homeTeamId: t1,
        awayTeamId: t2,
        homeScore: null,
        awayScore: null,
        played: false,
        date: firstDate,
        time: firstSlotInfo.time,
        stadiumName: clubMap.get(t1)?.stadium.name,
      });

      if (!singleRoundOnly) {
        const secondSlotInfo = assignVariedMatchDaySlot(
          secondBaseDate,
          match,
          secondHalfRound,
          totalRounds,
          `${leagueId}_${seasonYear}`,
          {
            minDate: minSeasonDate,
            maxDate: maxSeasonDate,
            prevRoundBaseDate: secondPrevDate,
            nextRoundBaseDate: secondNextDate,
            region: 'south_america',
            fallbackTime: match % 2 === 0 ? '18:30' : '21:00',
          }
        );
        const secondDate =
          custom2027Window && secondHalfRound === totalRounds
            ? custom2027Window.end
            : secondSlotInfo.date;

        fixtures.push({
          id: `${leagueId}_${seasonYear}_r${secondHalfRound}_m${match}`,
          round: secondHalfRound,
          competition: leagueId,
          cupPhase: `${secondHalfRound}ª Rodada`,
          homeTeamId: t2,
          awayTeamId: t1,
          homeScore: null,
          awayScore: null,
          played: false,
          date: secondDate,
          time: secondSlotInfo.time,
          stadiumName: clubMap.get(t2)?.stadium.name,
        });
      }
    }
  }

  return fixtures.sort((a, b) => a.round - b.round);
}

/**
 * Gera simultaneamente os calendários e classificações iniciais de todas as 9 Ligas Nacionais da América do Sul.
 */
export function generateAllSouthAmericanLeagues(
  clubs: Club[],
  seasonYear: number = 2026
): {
  fixturesSouthAmerica: Record<SouthAmericanLeagueId, Fixture[]>;
  standingsSouthAmerica: Record<SouthAmericanLeagueId, Standing[]>;
} {
  const fixturesSouthAmerica = {} as Record<SouthAmericanLeagueId, Fixture[]>;
  const standingsSouthAmerica = {} as Record<SouthAmericanLeagueId, Standing[]>;

  for (const leagueId of SOUTH_AMERICAN_LEAGUE_IDS) {
    const leagueClubs = getClubsForSouthAmericanLeague(clubs, leagueId);
    fixturesSouthAmerica[leagueId] = generateSouthAmericanLeagueSchedule(leagueClubs, leagueId, seasonYear);
    standingsSouthAmerica[leagueId] = generateInitialStandings(leagueClubs.map((c) => c.id));
  }

  return { fixturesSouthAmerica, standingsSouthAmerica };
}

export type ConmebolEntryStage =
  | 'libertadores_grupos'
  | 'libertadores_pre_fase2'
  | 'libertadores_pre_fase1'
  | 'sulamericana_grupos'
  | 'sulamericana_preliminar';

export interface QualifiedClubEntry {
  clubId: string;
  country: string;
  leagueId: CompetitionType;
  positionInLeague: number; // 0 se veio exclusivamente por copa sem estar na tabela principal
  competition: 'libertadores' | 'sulamericana';
  stage: ConmebolEntryStage;
  stageName: string; // 'Fase de Grupos', 'Pré-Libertadores (Fase 2)', etc.
  reason:
    | 'Campeão da Libertadores'
    | 'Campeão da Sul-Americana'
    | 'Campeão da Copa do Brasil'
    | 'Campeão da Copa Argentina'
    | 'Campeão do Apertura'
    | 'Campeão do Clausura'
    | 'Campeão do Finalización'
    | 'Campeão da Liga'
    | 'Vice da Copa do Brasil'
    | 'Campeão da Copa Colômbia'
    | 'Vice da Copa Nacional'
    | 'Campeão da Copa Nacional'
    | 'Campeão Nacional'
    | 'Vice-Campeão Nacional'
    | 'Vaga Direta Liga'
    | 'Pré-Libertadores Liga'
    | 'Sul-Americana Liga'
    | 'Campeão LigaPro (Playoffs)'
    | 'Líder da Fase Regular (R30)'
    | 'Vice-Campeão LigaPro (Playoffs)'
    | 'Campeão Copa Ecuador'
    | 'Vice Copa Ecuador (Repasse)'
    | 'Campeão Copa de la Liga'
    | 'Vice Copa de la Liga (Repasse)'
    | 'Campeão do Torneo Inicial'
    | 'Campeão Copa AUF Uruguay'
    | 'Classificado Fase 3 (Repescagem)';
}

export interface CountryContinentalSummary {
  country: string;
  flagCode: string;
  flagEmoji: string;
  leagueId: CompetitionType;
  leagueName: string;
  // Totais oficiais fixos
  totalLibertadoresBerths: number; // ex: BRA 7, ARG 6, outros 4
  libertadoresDirectBerths: number; // Grupos: BRA 5, ARG 5, outros 2
  libertadoresPhase2Berths: number; // Pré F2: BRA 2, ARG 1, CHI 2, COL 2, outros 1
  libertadoresPhase1Berths: number; // Pré F1: BRA 0, ARG 0, CHI 0, COL 0, outros 1
  totalSulamericanaBerths: number; // ex: BRA 6, ARG 6, outros 4
  sulamericanaDirectBerths: number; // Grupos: BRA 6, ARG 6, outros 0
  sulamericanaPreliminaryBerths: number; // Preliminar: outros 4
  // Posições de corte na tabela da liga nacional
  effectiveLibertadoresDirectCutoff: number;
  effectiveLibertadoresPreCutoff: number;
  effectiveSulamericanaCutoff: number;
  // Listas de clubes classificados
  libertadoresClubs: QualifiedClubEntry[];
  sulamericanaClubs: QualifiedClubEntry[];
  libertadoresGrupos: QualifiedClubEntry[];
  libertadoresPreFase2: QualifiedClubEntry[];
  libertadoresPreFase1: QualifiedClubEntry[];
  sulamericanaGrupos: QualifiedClubEntry[];
  sulamericanaPreliminar: QualifiedClubEntry[];
  // Campos de compatibilidade para código existente
  baseLibertadoresBerths: number;
  baseSulamericanaBerths: number;
  effectiveLibertadoresPositionCutoff: number;
  effectiveSulamericanaPositionCutoff: number;
  criteriaLibertadores?: string;
  criteriaSulamericana?: string;
}

export interface ConmebolQualificationReport {
  libertadoresIds: string[]; // 32 clubes para Fase de Grupos (28 diretos + 4 melhores/placeholders da Pré)
  libertadoresDirect28Ids: string[]; // Exatos 28 classificados diretos à Fase de Grupos (2 CONMEBOL + 26 nacionais)
  libertadoresPhase2Ids: string[]; // Exatos 13 clubes entrando direto na 2ª Fase Preliminar
  libertadoresPhase1Ids: string[]; // Exatos 6 clubes entrando na 1ª Fase Preliminar
  libertadoresDefendingChampId?: string;
  sulamericanaDefendingChampId?: string;
  conmebolExtraEntries: QualifiedClubEntry[]; // Até 2 vagas extras CONMEBOL (Campeão Libertadores + Campeão Sul-Americana)
  sulamericanaIds: string[]; // 32 clubes fallback de compatibilidade para Fase de Grupos da Sul-Americana
  sulamericanaDirect12Ids: string[]; // Exatos 12 clubes diretos na Fase de Grupos (6 Brasil + 6 Argentina)
  sulamericanaPhase1ByCountry: Record<string, string[]>; // 8 países x 4 clubes = 32 clubes na Primeira Fase nacional
  sulamericanaPhase1Ids: string[]; // Todos os 32 clubes da Primeira Fase nacional da Sul-Americana
  libertadoresEntries: QualifiedClubEntry[]; // Entradas dos 47 da Libertadores
  sulamericanaEntries: QualifiedClubEntry[]; // Entradas dos 44 nacionais da Sul-Americana (12 Grupos + 32 1ª Fase)
  allLibertadoresEntries: QualifiedClubEntry[]; // Todos os 47 clubes participantes da Libertadores (28 Grupos + 13 Pré F2 + 6 Pré F1)
  allSulamericanaEntries: QualifiedClubEntry[]; // Todos os 44 clubes nacionais da Sul-Americana
  preLibertadoresPhase3EliminatedIds: string[]; // 4 eliminados da Fase 3 transferidos para a Sul-Americana
  byLeague: Partial<Record<CompetitionType, CountryContinentalSummary>>;
  orderedCountries: CountryContinentalSummary[];
}

export interface ConmebolCountrySlotConfig {
  country: string;
  flagCode: string;
  flagEmoji: string;
  leagueId: CompetitionType;
  libertadoresTotal: number;
  libertadoresGrupos: number;
  libertadoresPreFase2: number;
  libertadoresPreFase1: number;
  sulamericanaTotal: number;
  sulamericanaGrupos: number;
  sulamericanaPreliminar: number;
  criteriaLibertadores: string;
  criteriaSulamericana: string;
}

export const CONMEBOL_COUNTRY_DISTRIBUTION_TABLE: ConmebolCountrySlotConfig[] = [
  {
    country: 'Brasil',
    flagCode: 'BRA',
    flagEmoji: '🇧🇷',
    leagueId: 'serie_a',
    libertadoresTotal: 7,
    libertadoresGrupos: 5,
    libertadoresPreFase2: 2,
    libertadoresPreFase1: 0,
    sulamericanaTotal: 6,
    sulamericanaGrupos: 6,
    sulamericanaPreliminar: 0,
    criteriaLibertadores:
      'Grupos (5): G4 do Brasileirão (1º–4º) + Campeão da Copa do Brasil. 2ª Fase Pré (2): 5º do Brasileirão + Vice da Copa do Brasil (ciclo 2026/2027). Vagas extras (G6–G8) abertas em caso de duplicidade com G4/G5 ou títulos continentais. Rebaixados à Série B não disputam a Libertadores.',
    criteriaSulamericana:
      'Grupos (6): 6º ao 11º da Série A fora da Libertadores (podendo descer até 14º com G6–G8). Eliminados brasileiros na 3ª fase preliminar da Libertadores entram nos grupos via repescagem.',
  },
  {
    country: 'Argentina',
    flagCode: 'ARG',
    flagEmoji: '🇦🇷',
    leagueId: 'liga_arg',
    libertadoresTotal: 6,
    libertadoresGrupos: 5,
    libertadoresPreFase2: 1,
    libertadoresPreFase1: 0,
    sulamericanaTotal: 6,
    sulamericanaGrupos: 6,
    sulamericanaPreliminar: 0,
    criteriaLibertadores:
      'Grupos (5): Campeão do Apertura, Campeão do Clausura, Campeão da Liga Geral, Campeão da Copa Argentina + próximo(s) da Tabela Geral. 2ª Fase Pré (1): seguinte da Tabela Geral. Acúmulo de títulos ou vaga CONMEBOL desce automaticamente para o próximo da Tabela Anual.',
    criteriaSulamericana:
      'Grupos (6): Os 6 melhores colocados da Tabela Anual fora da Libertadores. Trava de rebaixamento: clubes rebaixados na temporada (último da geral ou pior nos promedios) não ficam com a vaga na Sul-Americana.',
  },
  {
    country: 'Chile',
    flagCode: 'CHI',
    flagEmoji: '🇨🇱',
    leagueId: 'liga_chi',
    libertadoresTotal: 4,
    libertadoresGrupos: 2,
    libertadoresPreFase2: 2,
    libertadoresPreFase1: 0,
    sulamericanaTotal: 4,
    sulamericanaGrupos: 0,
    sulamericanaPreliminar: 4,
    criteriaLibertadores:
      'Grupos (2): Campeão e Vice da Primeira Divisão. 2ª Fase Pré (2): 3º colocado e Campeão da Copa do Chile.',
    criteriaSulamericana:
      '1ª Fase (4): Os 4 melhores colocados seguintes do Campeonato Chileno (geralmente do 4º ao 7º lugar) fora da Libertadores.',
  },
  {
    country: 'Colômbia',
    flagCode: 'COL',
    flagEmoji: '🇨🇴',
    leagueId: 'liga_col',
    libertadoresTotal: 4,
    libertadoresGrupos: 2,
    libertadoresPreFase2: 2,
    libertadoresPreFase1: 0,
    sulamericanaTotal: 4,
    sulamericanaGrupos: 0,
    sulamericanaPreliminar: 4,
    criteriaLibertadores:
      'Grupos (2): Campeões Apertura e Finalización (Colômbia 1 e 2). 2ª Fase Pré (2): 2 melhores não campeões na Reclasificación (se mesmo campeão nos 2 semestres, puxa 3).',
    criteriaSulamericana:
      '1ª Fase (4): Campeão da Copa BetPlay (precisa estar na 1ª divisão / não rebaixado) + 3 melhores seguintes da Reclasificación fora da Libertadores, com repasse automático.',
  },
  {
    country: 'Bolívia',
    flagCode: 'BOL',
    flagEmoji: '🇧🇴',
    leagueId: 'liga_bol',
    libertadoresTotal: 4,
    libertadoresGrupos: 2,
    libertadoresPreFase2: 1,
    libertadoresPreFase1: 1,
    sulamericanaTotal: 4,
    sulamericanaGrupos: 0,
    sulamericanaPreliminar: 4,
    criteriaLibertadores:
      'Grupos (2): Campeão do Campeonato Boliviano (Liga) e Campeão da Copa da Bolívia. 2ª Fase Pré (1): Vice-campeão da Liga. 1ª Fase Pré (1): 3º colocado da Liga.',
    criteriaSulamericana:
      '1ª Fase (4): Vice-campeão da Copa da Bolívia + 3 melhores seguintes da Tabela Acumulada (4º ao 6º) fora da Libertadores.',
  },
  {
    country: 'Equador',
    flagCode: 'EQU',
    flagEmoji: '🇪🇨',
    leagueId: 'liga_equ',
    libertadoresTotal: 4,
    libertadoresGrupos: 2,
    libertadoresPreFase2: 1,
    libertadoresPreFase1: 1,
    sulamericanaTotal: 4,
    sulamericanaGrupos: 0,
    sulamericanaPreliminar: 4,
    criteriaLibertadores:
      'Grupos (2): Campeão LigaPro (Equador 1) e Líder da fase regular R30 (Equador 2). Fase 2 Pré (1): Vice LigaPro (Equador 3). Fase 1 Pré (1): Campeão Copa Ecuador (cascata: vice → tabela R30).',
    criteriaSulamericana:
      '1ª Fase (4): 3 melhores da tabela R30 fora da Libertadores + Campeão da Copa de la Liga (cascata: vice → tabela R30).',
  },
  {
    country: 'Paraguai',
    flagCode: 'PAR',
    flagEmoji: '🇵🇾',
    leagueId: 'liga_par',
    libertadoresTotal: 4,
    libertadoresGrupos: 2,
    libertadoresPreFase2: 1,
    libertadoresPreFase1: 1,
    sulamericanaTotal: 4,
    sulamericanaGrupos: 0,
    sulamericanaPreliminar: 4,
    criteriaLibertadores:
      'Grupos (2): Campeão Apertura e Campeão Clausura (duplicidade desce para Tabela Acumulada). 2ª Fase Pré (1): Melhor da Acumulada fora dos grupos. 1ª Fase Pré (1): Campeão da Copa Paraguay.',
    criteriaSulamericana:
      '1ª Fase (4): Os 4 melhores colocados da Tabela Acumulada fora da Libertadores.',
  },
  {
    country: 'Peru',
    flagCode: 'PER',
    flagEmoji: '🇵🇪',
    leagueId: 'liga_per',
    libertadoresTotal: 4,
    libertadoresGrupos: 2,
    libertadoresPreFase2: 1,
    libertadoresPreFase1: 1,
    sulamericanaTotal: 4,
    sulamericanaGrupos: 0,
    sulamericanaPreliminar: 4,
    criteriaLibertadores:
      'Grupos (2): Campeão do Apertura e Campeão do Clausura (duplicidade desce para Tabela Acumulada). 2ª Fase Pré (1): Melhor da Acumulada fora dos grupos. 1ª Fase Pré (1): Seguinte da Acumulada.',
    criteriaSulamericana:
      '1ª Fase (4): Os 4 melhores colocados da Tabela Acumulada fora da Libertadores.',
  },
  {
    country: 'Uruguai',
    flagCode: 'URU',
    flagEmoji: '🇺🇾',
    leagueId: 'liga_uru',
    libertadoresTotal: 4,
    libertadoresGrupos: 2,
    libertadoresPreFase2: 1,
    libertadoresPreFase1: 1,
    sulamericanaTotal: 4,
    sulamericanaGrupos: 0,
    sulamericanaPreliminar: 4,
    criteriaLibertadores:
      'Grupos (2): Campeão e Vice do Campeonato Uruguaio. 2ª Fase Pré (1): Melhor da Tabela Anual fora dos grupos. 1ª Fase Pré (1): Campeão da Copa AUF Uruguay (somente se permanecer na 1ª divisão; caso contrário desce para a Anual).',
    criteriaSulamericana:
      '1ª Fase (4): Campeão do Torneo Inicial (se fora da Libertadores) + melhores seguintes da Tabela Anual.',
  },
  {
    country: 'Venezuela',
    flagCode: 'VEN',
    flagEmoji: '🇻🇪',
    leagueId: 'liga_ven',
    libertadoresTotal: 4,
    libertadoresGrupos: 2,
    libertadoresPreFase2: 1,
    libertadoresPreFase1: 1,
    sulamericanaTotal: 4,
    sulamericanaGrupos: 0,
    sulamericanaPreliminar: 4,
    criteriaLibertadores:
      'Grupos (2): Campeão da Liga FUTVE (final absoluta) e 1º da Tabela Acumulada. 2ª Fase Pré (1): Vice-campeão da Liga FUTVE. 1ª Fase Pré (1): Melhor seguinte da Tabela Acumulada.',
    criteriaSulamericana:
      '1ª Fase (4): Vice-campeões dos torneios curtos (Apertura/Clausura) fora da Libertadores e melhores seguintes da Tabela Acumulada.',
  },
];

/**
 * Ranking de Clubes da CONMEBOL (determinístico por força técnica, reputação, capacidade e títulos)
 * utilizado para definição dos Potes da Pré-Libertadores (1ª e 2ª Fase), mando da 3ª Fase e Potes 1–4 dos Grupos.
 */
export function getConmebolClubRankingScore(club?: Club): number {
  if (!club) return 0;
  const sectorOvr = getClubSectorRatings(club).overall;
  const repScore = (club.reputation || 3) * 18;
  const ovrScore = sectorOvr * 2.4;
  const stadiumScore = Math.min(18, (club.stadium?.capacity || 20000) / 5000);
  const countryWeight =
    club.country === 'Brasil' || !club.country
      ? 9
      : club.country === 'Argentina'
        ? 8.5
        : club.country === 'Uruguai' || club.country === 'Colômbia' || club.country === 'Equador'
          ? 4.5
          : club.country === 'Paraguai' || club.country === 'Chile'
            ? 3.5
            : 2;
  return repScore + ovrScore + stadiumScore + countryWeight;
}

export function sortClubsByConmebolRanking(
  clubIds: string[],
  clubs: Club[],
  pinnedFirstId?: string
): string[] {
  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  return Array.from(new Set(clubIds)).sort((aId, bId) => {
    if (pinnedFirstId) {
      if (aId === pinnedFirstId && bId !== pinnedFirstId) return -1;
      if (bId === pinnedFirstId && aId !== pinnedFirstId) return 1;
    }
    const diff = getConmebolClubRankingScore(clubMap.get(bId)) - getConmebolClubRankingScore(clubMap.get(aId));
    if (Math.abs(diff) > 0.001) return diff;
    return aId.localeCompare(bId);
  });
}

/**
 * Calcula o sistema oficial de classificação continental da CONMEBOL (47 clubes na Libertadores):
 * - Fase de Grupos (28 vagas diretas):
 *   · 2 vagas extras CONMEBOL: Campeão da Libertadores + Campeão da Sul-Americana
 *   · Brasil (5), Argentina (5), Chile/Colômbia/Bolívia/Equador/Paraguai/Peru/Uruguai/Venezuela (2 cada)
 * - 2ª Fase Preliminar (13 vagas diretas):
 *   · Brasil (2: Vice CdB + 5º), Argentina (1), Chile (2), Colômbia (2), BOL/EQU/PAR/PER/URU/VEN (1 cada)
 * - 1ª Fase Preliminar (6 vagas diretas):
 *   · Bolívia, Equador, Paraguai, Peru, Uruguai e Venezuela (1 cada -> disputam 3 vagas para a 2ª Fase)
 * - Duplicidade de conquistas: repasse automático para o melhor colocado seguinte da tabela nacional da federação.
 */
export function computeConmebolContinentalQualifiers(params: {
  clubs: Club[];
  standingsA: Standing[];
  standingsSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Standing[]>>;
  libertadoresChampId?: string;
  sulamericanaChampId?: string;
  copaBrasilChampId?: string;
  copaBrasilRunnerUpId?: string;
  domesticCupChampions?: Partial<Record<SouthAmericanCupId, string>>;
  domesticCupRunnersUp?: Partial<Record<SouthAmericanCupId, string>>;
  argentinaAperturaChampId?: string;
  argentinaClausuraChampId?: string;
  argentinaLigaChampId?: string;
  argentinaRelegatedIds?: string[];
  colombiaAperturaChampId?: string;
  colombiaFinalizacionChampId?: string;
  colombiaRelegatedIds?: string[];
  ecuadorChampId?: string;
  ecuadorRunnerUpId?: string;
  ecuadorRegularLeaderId?: string;
  ecuadorCopaLigaChampId?: string;
  ecuadorCopaLigaRunnerUpId?: string;
  paraguayAperturaChampId?: string;
  paraguayClausuraChampId?: string;
  peruAperturaChampId?: string;
  peruClausuraChampId?: string;
  uruguayChampionId?: string;
  uruguayRunnerUpId?: string;
  uruguayInicialChampId?: string;
  uruguayRelegatedIds?: string[];
  venezuelaChampionId?: string;
  venezuelaRunnerUpId?: string;
  venezuelaAperturaChampId?: string;
  venezuelaClausuraChampId?: string;
  targetSeasonYear?: number;
  reservePendingCupSlots?: boolean;
}): ConmebolQualificationReport {
  const {
    clubs,
    standingsA,
    standingsSouthAmerica,
    libertadoresChampId,
    sulamericanaChampId,
    copaBrasilChampId,
    copaBrasilRunnerUpId,
    domesticCupChampions = {},
    domesticCupRunnersUp = {},
    argentinaAperturaChampId,
    argentinaClausuraChampId,
    argentinaLigaChampId,
    argentinaRelegatedIds = [],
    colombiaAperturaChampId,
    colombiaFinalizacionChampId,
    colombiaRelegatedIds = [],
    ecuadorChampId,
    ecuadorRunnerUpId,
    ecuadorRegularLeaderId,
    ecuadorCopaLigaChampId,
    ecuadorCopaLigaRunnerUpId,
    paraguayAperturaChampId,
    paraguayClausuraChampId,
    peruAperturaChampId,
    peruClausuraChampId,
    uruguayChampionId,
    uruguayRunnerUpId,
    uruguayInicialChampId,
    uruguayRelegatedIds = [],
    venezuelaChampionId,
    venezuelaRunnerUpId,
    venezuelaAperturaChampId,
    venezuelaClausuraChampId,
    targetSeasonYear = 2027,
    reservePendingCupSlots = false,
  } = params;
  const argRelegatedSet = new Set(argentinaRelegatedIds);
  const colRelegatedSet = new Set(colombiaRelegatedIds);
  const uruRelegatedSet = new Set(uruguayRelegatedIds);

  const clubMap = new Map<string, Club>();
  clubs.forEach((c) => clubMap.set(c.id, c));

  const byLeague: Partial<Record<CompetitionType, CountryContinentalSummary>> = {};
  const orderedCountries: CountryContinentalSummary[] = [];

  const conmebolExtraEntries: QualifiedClubEntry[] = [];
  const allLibertadoresEntries: QualifiedClubEntry[] = [];
  const allSulamericanaEntries: QualifiedClubEntry[] = [];

  const direct28Pool: string[] = [];
  const phase2Pool: string[] = [];
  const phase1Pool: string[] = [];
  const sulaDirect12Pool: string[] = [];
  const sulaPhase1ByCountry: Record<string, string[]> = {};
  const sulaPhase1Pool: string[] = [];
  const directSulamericanaGroupPool: string[] = [];

  const allocatedGlobally = new Set<string>();

  const resolveCountryAndLeague = (club?: Club): { country: string; leagueId: CompetitionType } => {
    if (!club || !club.country || club.country === 'Brasil') {
      return { country: 'Brasil', leagueId: 'serie_a' };
    }
    const saLeague = getClubSouthAmericanLeagueId(club) || getSouthAmericanLeagueByCountry(club.country);
    return {
      country: club.country,
      leagueId: (saLeague || 'serie_a') as CompetitionType,
    };
  };

  // 0. Vagas Extras CONMEBOL (2 vagas diretas na Fase de Grupos)
  if (libertadoresChampId && clubMap.has(libertadoresChampId)) {
    allocatedGlobally.add(libertadoresChampId);
    const meta = resolveCountryAndLeague(clubMap.get(libertadoresChampId));
    const entry: QualifiedClubEntry = {
      clubId: libertadoresChampId,
      country: meta.country,
      leagueId: meta.leagueId,
      positionInLeague: 0,
      competition: 'libertadores',
      stage: 'libertadores_grupos',
      stageName: 'Fase de Grupos (Vaga CONMEBOL 1)',
      reason: 'Campeão da Libertadores',
    };
    conmebolExtraEntries.push(entry);
    allLibertadoresEntries.push(entry);
    direct28Pool.push(libertadoresChampId);
  }

  if (
    sulamericanaChampId &&
    clubMap.has(sulamericanaChampId) &&
    !allocatedGlobally.has(sulamericanaChampId)
  ) {
    allocatedGlobally.add(sulamericanaChampId);
    const meta = resolveCountryAndLeague(clubMap.get(sulamericanaChampId));
    const entry: QualifiedClubEntry = {
      clubId: sulamericanaChampId,
      country: meta.country,
      leagueId: meta.leagueId,
      positionInLeague: 0,
      competition: 'libertadores',
      stage: 'libertadores_grupos',
      stageName: 'Fase de Grupos (Vaga CONMEBOL 2)',
      reason: 'Campeão da Sul-Americana',
    };
    conmebolExtraEntries.push(entry);
    allLibertadoresEntries.push(entry);
    direct28Pool.push(sulamericanaChampId);
  }

  // Itera cada um dos 10 países configurados na hierarquia oficial de vagas (Vaga 1..N)
  for (const cfg of CONMEBOL_COUNTRY_DISTRIBUTION_TABLE) {
    const isBrazil = cfg.country === 'Brasil';
    const isArgentina = cfg.country === 'Argentina';
    const leagueStandings = isBrazil
      ? standingsA && standingsA.length > 0
        ? standingsA
        : generateInitialStandings(clubs.filter((c) => c.division === 'A').map((c) => c.id))
      : standingsSouthAmerica?.[cfg.leagueId as SouthAmericanLeagueId] &&
        standingsSouthAmerica[cfg.leagueId as SouthAmericanLeagueId]!.length > 0
      ? standingsSouthAmerica[cfg.leagueId as SouthAmericanLeagueId]!
      : generateInitialStandings(
          getClubsForSouthAmericanLeague(clubs, cfg.leagueId as SouthAmericanLeagueId).map((c) => c.id)
        );

    const posMap = new Map<string, number>();
    leagueStandings.forEach((row, idx) => {
      posMap.set(row.teamId, idx + 1);
    });

    const countryLibGrupos: QualifiedClubEntry[] = [];
    const countryLibPre2: QualifiedClubEntry[] = [];
    const countryLibPre1: QualifiedClubEntry[] = [];
    const countrySulaClubs: QualifiedClubEntry[] = [];

    const allocatedThisCountry = new Set<string>();
    // Clubes do país que já ganharam vaga extra CONMEBOL não consomem vaga doméstica — ela repassa ao próximo da tabela!
    conmebolExtraEntries.forEach((extra) => {
      if (extra.country === cfg.country) {
        allocatedThisCountry.add(extra.clubId);
      }
    });

    const tryAddLib = (
      cid: string | undefined,
      stage: 'libertadores_grupos' | 'libertadores_pre_fase2' | 'libertadores_pre_fase1',
      reason: QualifiedClubEntry['reason']
    ): boolean => {
      if (!cid || !clubMap.has(cid)) return false;
      if (allocatedThisCountry.has(cid) || allocatedGlobally.has(cid)) return false;
      allocatedThisCountry.add(cid);
      allocatedGlobally.add(cid);
      const entry: QualifiedClubEntry = {
        clubId: cid,
        country: cfg.country,
        leagueId: cfg.leagueId,
        positionInLeague: posMap.get(cid) || 0,
        competition: 'libertadores',
        stage,
        stageName:
          stage === 'libertadores_grupos'
            ? 'Fase de Grupos'
            : stage === 'libertadores_pre_fase2'
              ? '2ª Fase Preliminar'
              : '1ª Fase Preliminar',
        reason,
      };
      if (stage === 'libertadores_grupos') {
        countryLibGrupos.push(entry);
        direct28Pool.push(cid);
      } else if (stage === 'libertadores_pre_fase2') {
        countryLibPre2.push(entry);
        phase2Pool.push(cid);
      } else {
        countryLibPre1.push(entry);
        phase1Pool.push(cid);
      }
      return true;
    };

    const nextAvailableFromLeague = (): { teamId: string; pos: number } | undefined => {
      for (let i = 0; i < leagueStandings.length; i++) {
        const cid = leagueStandings[i].teamId;
        if (!allocatedThisCountry.has(cid) && !allocatedGlobally.has(cid) && clubMap.has(cid)) {
          return { teamId: cid, pos: i + 1 };
        }
      }
      return undefined;
    };

    // --- FASE 1: Vagas Diretas na Fase de Grupos (conforme critérios de cada país) ---
    if (isBrazil) {
      const serieAHasPlayed = leagueStandings.some((row) => row.played > 0);
      // Regra CONMEBOL: nenhum clube rebaixado à Série B (Z4: 17º–20º na Série A) pode disputar a Libertadores
      const isBrazilRelegatedToSerieB = (cid?: string): boolean => {
        if (!cid || !serieAHasPlayed || leagueStandings.length < 17) return false;
        const pos = posMap.get(cid);
        return typeof pos === 'number' && pos >= 17;
      };

      const nextEligibleBrazilSerieA = (): { teamId: string; pos: number } | undefined => {
        for (let i = 0; i < leagueStandings.length; i++) {
          const cid = leagueStandings[i].teamId;
          if (
            !allocatedThisCountry.has(cid) &&
            !allocatedGlobally.has(cid) &&
            clubMap.has(cid) &&
            !isBrazilRelegatedToSerieB(cid)
          ) {
            return { teamId: cid, pos: i + 1 };
          }
        }
        return undefined;
      };

      // Brasil 1..4 (G4): 1º ao 4º do Brasileirão Série A -> Fase de Grupos
      // Brasil 5: Campeão da Copa do Brasil -> Fase de Grupos (se não rebaixado à Série B)
      const cdbChampValid = Boolean(
        copaBrasilChampId &&
          clubMap.has(copaBrasilChampId) &&
          !isBrazilRelegatedToSerieB(copaBrasilChampId)
      );
      if (cdbChampValid) {
        tryAddLib(copaBrasilChampId, 'libertadores_grupos', 'Campeão da Copa do Brasil');
      }

      // Completa as 5 vagas diretas nos Grupos via Série A (se CdB já no G4/rebaixado ou título continental, repassa ao próximo da tabela)
      const directGroupTarget =
        reservePendingCupSlots && !cdbChampValid
          ? cfg.libertadoresGrupos - 1
          : cfg.libertadoresGrupos;
      while (countryLibGrupos.length < directGroupTarget) {
        const next = nextEligibleBrazilSerieA();
        if (!next) break;
        tryAddLib(
          next.teamId,
          'libertadores_grupos',
          next.pos === 1
            ? 'Campeão Nacional'
            : next.pos === 2
              ? 'Vice-Campeão Nacional'
              : 'Vaga Direta Liga'
        );
      }

      // Brasil 6 (2ª Fase Preliminar): Vice-campeão da Copa do Brasil (ciclo 2026/2027, se não rebaixado à Série B)
      const use2026ViceCdbRule = targetSeasonYear >= 2026;
      const cdbRunnerUpValid = Boolean(
        use2026ViceCdbRule &&
          copaBrasilRunnerUpId &&
          clubMap.has(copaBrasilRunnerUpId) &&
          !isBrazilRelegatedToSerieB(copaBrasilRunnerUpId)
      );
      if (cdbRunnerUpValid) {
        tryAddLib(copaBrasilRunnerUpId, 'libertadores_pre_fase2', 'Vice da Copa do Brasil');
      }

      // Brasil 7 (5º colocado da Série A, ou repasse G6/G7/G8 quando houver duplicidade/rebaixamento na CdB ou título continental)
      while (countryLibPre2.length < cfg.libertadoresPreFase2) {
        const next = nextEligibleBrazilSerieA();
        if (!next) break;
        tryAddLib(next.teamId, 'libertadores_pre_fase2', 'Pré-Libertadores Liga');
      }
    } else if (isArgentina) {
      // Novo regulamento AFA (out/2026):
      // - 2 rebaixados (último da tabela geral + pior nos promedios de 3 temporadas)
      // - Trava de rebaixamento: clubes rebaixados não ficam com vagas continentais pela tabela anual
      // - Acúmulo de títulos (Apertura/Clausura/Liga Geral/Copa Argentina/CONMEBOL) desce automaticamente para o próximo da tabela anual
      const nextEligibleArgLeague = (): { teamId: string; pos: number } | undefined => {
        for (let i = 0; i < leagueStandings.length; i++) {
          const cid = leagueStandings[i].teamId;
          if (
            !allocatedThisCountry.has(cid) &&
            !allocatedGlobally.has(cid) &&
            clubMap.has(cid) &&
            !argRelegatedSet.has(cid)
          ) {
            return { teamId: cid, pos: i + 1 };
          }
        }
        return undefined;
      };

      // Argentina 1: Campeão da Liga (Tabela Geral) -> Grupos
      const effectiveLigaChampId = argentinaLigaChampId || leagueStandings[0]?.teamId;
      if (effectiveLigaChampId && !argRelegatedSet.has(effectiveLigaChampId)) {
        tryAddLib(effectiveLigaChampId, 'libertadores_grupos', 'Campeão da Liga');
      }
      // Argentina 2: Campeão do Apertura (se já decidido) -> Grupos
      if (argentinaAperturaChampId && !argRelegatedSet.has(argentinaAperturaChampId)) {
        tryAddLib(argentinaAperturaChampId, 'libertadores_grupos', 'Campeão do Apertura');
      }
      // Argentina 3: Campeão do Clausura (se já decidido) -> Grupos
      if (argentinaClausuraChampId && !argRelegatedSet.has(argentinaClausuraChampId)) {
        tryAddLib(argentinaClausuraChampId, 'libertadores_grupos', 'Campeão do Clausura');
      }
      // Argentina 4: Campeão da Copa Argentina -> Grupos
      const copaArgId = domesticCupChampions.sa_copa_argentina;
      const copaArgValid = Boolean(
        copaArgId && clubMap.has(copaArgId) && !argRelegatedSet.has(copaArgId)
      );
      if (copaArgValid) {
        tryAddLib(copaArgId, 'libertadores_grupos', 'Campeão da Copa Argentina');
      }
      // Repasse automático: completa as 5 vagas diretas nos Grupos pela Tabela Geral (pulando duplicados e rebaixados)
      const directGroupTarget =
        reservePendingCupSlots && !copaArgValid
          ? cfg.libertadoresGrupos - 1
          : cfg.libertadoresGrupos;
      while (countryLibGrupos.length < directGroupTarget) {
        const next = nextEligibleArgLeague();
        if (!next) break;
        tryAddLib(next.teamId, 'libertadores_grupos', 'Vaga Direta Liga');
      }
      // Argentina 6: 2ª Fase Preliminar (melhor elegível seguinte da Tabela Geral)
      while (countryLibPre2.length < cfg.libertadoresPreFase2) {
        const next = nextEligibleArgLeague();
        if (!next) break;
        tryAddLib(next.teamId, 'libertadores_pre_fase2', 'Pré-Libertadores Liga');
      }
    } else {
      // Demais 8 países: Vagas 1 e 2 = Fase de Grupos
      if (cfg.country === 'Colômbia') {
        // Colômbia 1 (Grupos): Campeão Apertura; Colômbia 2 (Grupos): Campeão Finalización
        if (colombiaAperturaChampId) {
          tryAddLib(colombiaAperturaChampId, 'libertadores_grupos', 'Campeão do Apertura');
        }
        if (colombiaFinalizacionChampId) {
          tryAddLib(colombiaFinalizacionChampId, 'libertadores_grupos', 'Campeão do Finalización');
        }
        while (countryLibGrupos.length < cfg.libertadoresGrupos) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_grupos', 'Vaga Direta Liga');
        }
      } else if (cfg.country === 'Bolívia') {
        // Bolívia: Campeão da Liga + Campeão da Copa da Bolívia nos Grupos
        const bol1 = nextAvailableFromLeague();
        if (bol1) tryAddLib(bol1.teamId, 'libertadores_grupos', 'Campeão Nacional');
        const copaBol = domesticCupChampions.sa_copa_bolivia;
        if (copaBol && clubMap.has(copaBol)) {
          tryAddLib(copaBol, 'libertadores_grupos', 'Campeão da Copa Nacional');
        }
        while (countryLibGrupos.length < cfg.libertadoresGrupos) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_grupos', 'Vaga Direta Liga');
        }
      } else if (cfg.country === 'Equador') {
        // Equador 1 (Grupos): Campeão da LigaPro (playoffs); Equador 2 (Grupos): Líder da fase regular (30 rodadas)
        if (ecuadorChampId) {
          tryAddLib(ecuadorChampId, 'libertadores_grupos', 'Campeão LigaPro (Playoffs)');
        }
        if (ecuadorRegularLeaderId) {
          tryAddLib(ecuadorRegularLeaderId, 'libertadores_grupos', 'Líder da Fase Regular (R30)');
        }
        while (countryLibGrupos.length < cfg.libertadoresGrupos) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_grupos', 'Vaga Direta Liga');
        }
      } else if (cfg.country === 'Paraguai') {
        // Paraguai 1 e 2 (Grupos): Campeão Apertura + Campeão Clausura (duplicidade desce para Acumulada)
        if (paraguayAperturaChampId) {
          tryAddLib(paraguayAperturaChampId, 'libertadores_grupos', 'Campeão do Apertura');
        }
        if (paraguayClausuraChampId) {
          tryAddLib(paraguayClausuraChampId, 'libertadores_grupos', 'Campeão do Clausura');
        }
        while (countryLibGrupos.length < cfg.libertadoresGrupos) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_grupos', 'Vaga Direta Liga');
        }
      } else if (cfg.country === 'Peru') {
        // Peru 1 e 2 (Grupos): Campeão Apertura + Campeão Clausura (duplicidade desce para Tabela Acumulada)
        if (peruAperturaChampId) {
          tryAddLib(peruAperturaChampId, 'libertadores_grupos', 'Campeão do Apertura');
        }
        if (peruClausuraChampId) {
          tryAddLib(peruClausuraChampId, 'libertadores_grupos', 'Campeão do Clausura');
        }
        while (countryLibGrupos.length < cfg.libertadoresGrupos) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_grupos', 'Vaga Direta Liga');
        }
      } else if (cfg.country === 'Uruguai') {
        // Uruguai 1 e 2 (Grupos): Campeão e Vice do Campeonato Uruguaio
        if (uruguayChampionId) {
          tryAddLib(uruguayChampionId, 'libertadores_grupos', 'Campeão Nacional');
        }
        if (uruguayRunnerUpId) {
          tryAddLib(uruguayRunnerUpId, 'libertadores_grupos', 'Vice-Campeão Nacional');
        }
        while (countryLibGrupos.length < cfg.libertadoresGrupos) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_grupos', 'Vaga Direta Liga');
        }
      } else if (cfg.country === 'Venezuela') {
        // Venezuela 1 e 2 (Grupos): Campeão Absoluto e melhor da Acumulada / Vice
        if (venezuelaChampionId) {
          tryAddLib(venezuelaChampionId, 'libertadores_grupos', 'Campeão Nacional');
        }
        if (venezuelaRunnerUpId && venezuelaRunnerUpId !== venezuelaChampionId) {
          tryAddLib(venezuelaRunnerUpId, 'libertadores_grupos', 'Vice-Campeão Nacional');
        } else {
          if (venezuelaAperturaChampId) {
            tryAddLib(venezuelaAperturaChampId, 'libertadores_grupos', 'Campeão do Apertura');
          }
          if (venezuelaClausuraChampId) {
            tryAddLib(venezuelaClausuraChampId, 'libertadores_grupos', 'Campeão do Clausura');
          }
        }
        while (countryLibGrupos.length < cfg.libertadoresGrupos) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_grupos', 'Vaga Direta Liga');
        }
      } else {
        while (countryLibGrupos.length < cfg.libertadoresGrupos) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(
            next.teamId,
            'libertadores_grupos',
            next.pos === 1
              ? 'Campeão Nacional'
              : next.pos === 2
                ? 'Vice-Campeão Nacional'
                : 'Vaga Direta Liga'
          );
        }
      }

      // Vagas da 2ª Fase Preliminar (Chile 3 e 4 [Copa Chile], Colômbia 3 e 4, demais países: Vaga 3)
      if (cfg.country === 'Chile') {
        const chi3 = nextAvailableFromLeague();
        if (chi3) tryAddLib(chi3.teamId, 'libertadores_pre_fase2', 'Pré-Libertadores Liga');
        const copaChi = domesticCupChampions.sa_copa_chile;
        if (copaChi) {
          tryAddLib(copaChi, 'libertadores_pre_fase2', 'Campeão da Copa Nacional');
        }
        while (countryLibPre2.length < cfg.libertadoresPreFase2) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_pre_fase2', 'Pré-Libertadores Liga');
        }
      } else if (cfg.country === 'Colômbia') {
        // Colômbia 3 e 4 (Fase 2 Pré): 2 melhores não campeões (nem da Copa BetPlay) na Reclasificación
        const copaColChamp = domesticCupChampions.sa_copa_colombia;
        while (countryLibPre2.length < cfg.libertadoresPreFase2) {
          let next: { teamId: string; pos: number } | undefined;
          for (let i = 0; i < leagueStandings.length; i++) {
            const cid = leagueStandings[i].teamId;
            if (
              !allocatedThisCountry.has(cid) &&
              !allocatedGlobally.has(cid) &&
              clubMap.has(cid) &&
              cid !== copaColChamp
            ) {
              next = { teamId: cid, pos: i + 1 };
              break;
            }
          }
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_pre_fase2', 'Pré-Libertadores Liga');
        }
      } else if (cfg.country === 'Equador') {
        // Equador 3 (Fase 2 Pré): Vice-campeão da LigaPro (cascata: tabela R30)
        if (ecuadorRunnerUpId) {
          tryAddLib(ecuadorRunnerUpId, 'libertadores_pre_fase2', 'Vice-Campeão LigaPro (Playoffs)');
        }
        while (countryLibPre2.length < cfg.libertadoresPreFase2) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_pre_fase2', 'Pré-Libertadores Liga');
        }
      } else {
        while (countryLibPre2.length < cfg.libertadoresPreFase2) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_pre_fase2', 'Pré-Libertadores Liga');
        }
      }

      // Vaga da 1ª Fase Preliminar (Bolívia, Equador, Paraguai, Peru, Uruguai e Venezuela — Vaga 4)
      if (cfg.libertadoresPreFase1 > 0) {
        if (cfg.country === 'Paraguai' && domesticCupChampions.sa_copa_paraguay) {
          tryAddLib(
            domesticCupChampions.sa_copa_paraguay,
            'libertadores_pre_fase1',
            'Campeão da Copa Nacional'
          );
        } else if (cfg.country === 'Equador') {
          // Equador 4 (Fase 1 Pré): Campeão Copa Ecuador -> Vice Copa Ecuador -> próximo tabela R30
          if (domesticCupChampions.sa_copa_ecuador) {
            tryAddLib(
              domesticCupChampions.sa_copa_ecuador,
              'libertadores_pre_fase1',
              'Campeão Copa Ecuador'
            );
          }
          if (countryLibPre1.length < cfg.libertadoresPreFase1 && domesticCupRunnersUp.sa_copa_ecuador) {
            tryAddLib(
              domesticCupRunnersUp.sa_copa_ecuador,
              'libertadores_pre_fase1',
              'Vice Copa Ecuador (Repasse)'
            );
          }
        } else if (cfg.country === 'Uruguai' && domesticCupChampions.sa_copa_uruguay) {
          // Regra oficial AUF: Campeão da Copa AUF Uruguay só fica com Uruguai 4 se estiver na 1ª divisão
          // na temporada seguinte (NÃO rebaixado e NÃO de divisão inferior). Vice NÃO herda: desce para a Anual.
          const copaUruId = domesticCupChampions.sa_copa_uruguay;
          const copaUruClub = clubMap.get(copaUruId);
          const copaUruEligible =
            copaUruClub &&
            resolveDefaultUruguay2027Tier(copaUruClub) === 1 &&
            !uruRelegatedSet.has(copaUruId);
          if (copaUruEligible) {
            tryAddLib(copaUruId, 'libertadores_pre_fase1', 'Campeão Copa AUF Uruguay');
          }
        }
        while (countryLibPre1.length < cfg.libertadoresPreFase1) {
          const next = nextAvailableFromLeague();
          if (!next) break;
          tryAddLib(next.teamId, 'libertadores_pre_fase1', 'Pré-Libertadores Liga');
        }
      }
    }

    // --- Sul-Americana (44 vagas nacionais: BRA 6 + ARG 6 direto nos Grupos; demais 8 países: 4 cada na 1ª Fase nacional) ---
    let effectiveSulaCutoff = 0;
    const isSulaDirectGroupCountry = cfg.sulamericanaGrupos > 0;
    const sulaStage: ConmebolEntryStage = isSulaDirectGroupCountry
      ? 'sulamericana_grupos'
      : 'sulamericana_preliminar';
    const sulaStageName = isSulaDirectGroupCountry ? 'Fase de Grupos' : '1ª Fase Nacional';

    const countrySulaGrupos: QualifiedClubEntry[] = [];
    const countrySulaPrelim: QualifiedClubEntry[] = [];

    const tryAddSula = (cid: string | undefined, reason: QualifiedClubEntry['reason']): boolean => {
      if (!cid || !clubMap.has(cid)) return false;
      if (allocatedThisCountry.has(cid) || allocatedGlobally.has(cid)) return false;
      allocatedThisCountry.add(cid);
      allocatedGlobally.add(cid);
      const pos = posMap.get(cid) || 0;
      if (pos > effectiveSulaCutoff) effectiveSulaCutoff = pos;
      const entry: QualifiedClubEntry = {
        clubId: cid,
        country: cfg.country,
        leagueId: cfg.leagueId,
        positionInLeague: pos,
        competition: 'sulamericana',
        stage: sulaStage,
        stageName: sulaStageName,
        reason,
      };
      countrySulaClubs.push(entry);
      if (isSulaDirectGroupCountry) {
        countrySulaGrupos.push(entry);
        sulaDirect12Pool.push(cid);
        directSulamericanaGroupPool.push(cid);
      } else {
        countrySulaPrelim.push(entry);
        if (!sulaPhase1ByCountry[cfg.flagCode]) sulaPhase1ByCountry[cfg.flagCode] = [];
        sulaPhase1ByCountry[cfg.flagCode].push(cid);
        sulaPhase1Pool.push(cid);
      }
      return true;
    };

    // Critérios especiais de copa nacional para Sul-Americana 1ª Fase (Colômbia 1, Bolívia 1; Chile: 4 pela liga)
    // Colômbia: Campeão da Copa BetPlay só herda vaga na Sula se estiver na 1ª divisão e NÃO for rebaixado na temporada
    if (cfg.country === 'Colômbia' && domesticCupChampions.sa_copa_colombia) {
      const copaColId = domesticCupChampions.sa_copa_colombia;
      const copaColClub = clubMap.get(copaColId);
      const copaColInTier1 =
        copaColClub &&
        resolveDefaultColombia2027Tier(copaColClub) === 1 &&
        !colRelegatedSet.has(copaColId);
      if (copaColInTier1) {
        tryAddSula(copaColId, 'Campeão da Copa Colômbia');
      }
    } else if (cfg.country === 'Bolívia' && domesticCupRunnersUp.sa_copa_bolivia) {
      tryAddSula(domesticCupRunnersUp.sa_copa_bolivia, 'Vice da Copa Nacional');
    } else if (cfg.country === 'Equador') {
      // Equador 4 (Sul-Americana): Campeão da Copa de la Liga (cascata: vice -> próximo tabela R30)
      if (ecuadorCopaLigaChampId) {
        tryAddSula(ecuadorCopaLigaChampId, 'Campeão Copa de la Liga');
      } else if (ecuadorCopaLigaRunnerUpId) {
        tryAddSula(ecuadorCopaLigaRunnerUpId, 'Vice Copa de la Liga (Repasse)');
      }
      if (countrySulaClubs.length === 0 && ecuadorCopaLigaRunnerUpId) {
        tryAddSula(ecuadorCopaLigaRunnerUpId, 'Vice Copa de la Liga (Repasse)');
      }
    } else if (cfg.country === 'Uruguai' && uruguayInicialChampId) {
      // Uruguai: Campeão do Torneo Inicial garante vaga na Sul-Americana (se não for à Libertadores)
      tryAddSula(uruguayInicialChampId, 'Campeão do Torneo Inicial');
    }

    while (countrySulaClubs.length < cfg.sulamericanaTotal) {
      // Trava de rebaixamento oficial na Argentina e Colômbia: rebaixado na temporada não fica com vaga na Sul-Americana
      const next =
        isArgentina || cfg.country === 'Colômbia'
          ? (() => {
              const blockedSet = isArgentina ? argRelegatedSet : colRelegatedSet;
              for (let i = 0; i < leagueStandings.length; i++) {
                const cid = leagueStandings[i].teamId;
                if (
                  !allocatedThisCountry.has(cid) &&
                  !allocatedGlobally.has(cid) &&
                  clubMap.has(cid) &&
                  !blockedSet.has(cid)
                ) {
                  return { teamId: cid, pos: i + 1 };
                }
              }
              return undefined;
            })()
          : nextAvailableFromLeague();
      if (!next) break;
      tryAddSula(next.teamId, 'Sul-Americana Liga');
    }

    // Compatibilidade: inclui os 2 melhores ranqueados de cada país preliminar no fallback de 32
    if (!isSulaDirectGroupCountry && sulaPhase1ByCountry[cfg.flagCode]?.length) {
      const top2ForFallback = sortClubsByConmebolRanking(
        sulaPhase1ByCountry[cfg.flagCode],
        clubs
      ).slice(0, 2);
      directSulamericanaGroupPool.push(...top2ForFallback);
    }

    const countryLibAll = [...countryLibGrupos, ...countryLibPre2, ...countryLibPre1];
    allLibertadoresEntries.push(...countryLibAll);
    allSulamericanaEntries.push(...countrySulaClubs);

    const maxDirectPos = countryLibGrupos.reduce((m, e) => Math.max(m, e.positionInLeague || 0), 0);
    const maxPrePos = countryLibAll.reduce((m, e) => Math.max(m, e.positionInLeague || 0), maxDirectPos);

    const summary: CountryContinentalSummary = {
      country: cfg.country,
      flagCode: cfg.flagCode,
      flagEmoji: cfg.flagEmoji,
      leagueId: cfg.leagueId,
      leagueName: isBrazil
        ? 'Brasileirão Série A'
        : SOUTH_AMERICAN_LEAGUES_META[cfg.leagueId as SouthAmericanLeagueId]?.name || cfg.country,
      totalLibertadoresBerths: cfg.libertadoresTotal,
      libertadoresDirectBerths: cfg.libertadoresGrupos,
      libertadoresPhase2Berths: cfg.libertadoresPreFase2,
      libertadoresPhase1Berths: cfg.libertadoresPreFase1,
      totalSulamericanaBerths: cfg.sulamericanaTotal,
      sulamericanaDirectBerths: cfg.sulamericanaGrupos,
      sulamericanaPreliminaryBerths: cfg.sulamericanaPreliminar,
      effectiveLibertadoresDirectCutoff: maxDirectPos,
      effectiveLibertadoresPreCutoff: maxPrePos,
      effectiveSulamericanaCutoff: effectiveSulaCutoff,
      libertadoresClubs: countryLibAll,
      sulamericanaClubs: countrySulaClubs,
      libertadoresGrupos: countryLibGrupos,
      libertadoresPreFase2: countryLibPre2,
      libertadoresPreFase1: countryLibPre1,
      sulamericanaGrupos: countrySulaGrupos,
      sulamericanaPreliminar: countrySulaPrelim,
      baseLibertadoresBerths: cfg.libertadoresTotal,
      baseSulamericanaBerths: cfg.sulamericanaTotal,
      effectiveLibertadoresPositionCutoff: maxPrePos,
      effectiveSulamericanaPositionCutoff: effectiveSulaCutoff,
      criteriaLibertadores: cfg.criteriaLibertadores,
      criteriaSulamericana: cfg.criteriaSulamericana,
    };

    byLeague[cfg.leagueId] = summary;
    orderedCountries.push(summary);
  }

  // Garante exatamente 28 diretos + 13 Pré-Fase 2 + 6 Pré-Fase 1 = 47 clubes únicos (preenchendo qualquer vaga ainda aberta no fallback)
  const usedLibSet = new Set<string>();
  const direct28Final: string[] = [];
  const phase2Final: string[] = [];
  const phase1Final: string[] = [];

  for (const id of direct28Pool) {
    if (clubMap.has(id) && !usedLibSet.has(id) && direct28Final.length < 28) {
      usedLibSet.add(id);
      direct28Final.push(id);
    }
  }
  for (const id of phase2Pool) {
    if (clubMap.has(id) && !usedLibSet.has(id) && phase2Final.length < 13) {
      usedLibSet.add(id);
      phase2Final.push(id);
    }
  }
  for (const id of phase1Pool) {
    if (clubMap.has(id) && !usedLibSet.has(id) && phase1Final.length < 6) {
      usedLibSet.add(id);
      phase1Final.push(id);
    }
  }

  const sulaInitialSet = new Set(directSulamericanaGroupPool);
  const saPoolRanked = sortClubsByConmebolRanking(
    clubs.filter((c) => c.division === 'A' || c.division === 'SA').map((c) => c.id),
    clubs
  );

  const fillLibBucket = (bucket: string[], targetLen: number) => {
    for (const cid of saPoolRanked) {
      if (bucket.length >= targetLen) break;
      if (!usedLibSet.has(cid) && !sulaInitialSet.has(cid)) {
        usedLibSet.add(cid);
        bucket.push(cid);
      }
    }
    for (const cid of saPoolRanked) {
      if (bucket.length >= targetLen) break;
      if (!usedLibSet.has(cid)) {
        usedLibSet.add(cid);
        bucket.push(cid);
      }
    }
  };

  fillLibBucket(direct28Final, 28);
  fillLibBucket(phase2Final, 13);
  fillLibBucket(phase1Final, 6);

  // Para compatibilidade com código legado que espera 32 IDs (28 diretos + 4 melhores da Pré)
  const top4PreFallback = sortClubsByConmebolRanking([...phase2Final, ...phase1Final], clubs).slice(0, 4);
  const finalLibertadores32Ids = [...direct28Final, ...top4PreFallback].slice(0, 32);

  // Garante exatamente 12 diretos (BRA/ARG) + 32 Primeira Fase (8 países x 4 clubes) = 44 clubes nacionais da Sul-Americana
  const sulaDirect12Final: string[] = [];
  const usedSulaSet = new Set<string>();
  for (const id of sulaDirect12Pool) {
    if (clubMap.has(id) && !usedLibSet.has(id) && !usedSulaSet.has(id) && sulaDirect12Final.length < 12) {
      usedSulaSet.add(id);
      sulaDirect12Final.push(id);
    }
  }
  if (sulaDirect12Final.length < 12) {
    const brArgFallback = sortClubsByConmebolRanking(
      clubs
        .filter(
          (c) =>
            (c.division === 'A' || c.country === 'Argentina' || c.country === 'Brasil') &&
            !usedLibSet.has(c.id) &&
            !usedSulaSet.has(c.id)
        )
        .map((c) => c.id),
      clubs
    );
    for (const cid of brArgFallback) {
      if (sulaDirect12Final.length >= 12) break;
      usedSulaSet.add(cid);
      sulaDirect12Final.push(cid);
    }
  }

  const sulaPhase1ByCountryFinal: Record<string, string[]> = {};
  const sulaPhase1Final: string[] = [];
  for (const cfg of CONMEBOL_COUNTRY_DISTRIBUTION_TABLE) {
    if (cfg.sulamericanaPreliminar <= 0) continue;
    const raw = (sulaPhase1ByCountry[cfg.flagCode] || []).filter(
      (id) => clubMap.has(id) && !usedLibSet.has(id) && !usedSulaSet.has(id)
    );
    const bucket: string[] = [];
    for (const id of raw) {
      if (bucket.length >= 4) break;
      usedSulaSet.add(id);
      bucket.push(id);
    }
    if (bucket.length < 4) {
      const sameCountryFallback = sortClubsByConmebolRanking(
        clubs
          .filter(
            (c) =>
              c.country === cfg.country &&
              !usedLibSet.has(c.id) &&
              !usedSulaSet.has(c.id)
          )
          .map((c) => c.id),
        clubs
      );
      for (const cid of sameCountryFallback) {
        if (bucket.length >= 4) break;
        usedSulaSet.add(cid);
        bucket.push(cid);
      }
    }
    sulaPhase1ByCountryFinal[cfg.flagCode] = bucket;
    sulaPhase1Final.push(...bucket);
  }

  // Fallback de compatibilidade (32 clubes: 12 BRA/ARG + 16 top-2 de cada país da 1ª Fase + 4 adicionais)
  const finalSulamericana32Ids = Array.from(
    new Set([...sulaDirect12Final, ...directSulamericanaGroupPool])
  ).filter((id) => !usedLibSet.has(id));
  if (finalSulamericana32Ids.length < 32) {
    for (const cid of saPoolRanked) {
      if (!usedLibSet.has(cid) && !finalSulamericana32Ids.includes(cid)) {
        finalSulamericana32Ids.push(cid);
        if (finalSulamericana32Ids.length >= 32) break;
      }
    }
  }

  const libertadoresEntriesFinal = allLibertadoresEntries.filter((e) => usedLibSet.has(e.clubId));

  const sulamericanaEntriesFinal = allSulamericanaEntries.filter((e) => usedSulaSet.has(e.clubId));

  return {
    libertadoresIds: finalLibertadores32Ids,
    libertadoresDirect28Ids: direct28Final,
    libertadoresPhase2Ids: phase2Final,
    libertadoresPhase1Ids: phase1Final,
    libertadoresDefendingChampId:
      libertadoresChampId && clubMap.has(libertadoresChampId) ? libertadoresChampId : undefined,
    sulamericanaDefendingChampId:
      sulamericanaChampId && clubMap.has(sulamericanaChampId) ? sulamericanaChampId : undefined,
    conmebolExtraEntries,
    sulamericanaIds: finalSulamericana32Ids.slice(0, 32),
    sulamericanaDirect12Ids: sulaDirect12Final,
    sulamericanaPhase1ByCountry: sulaPhase1ByCountryFinal,
    sulamericanaPhase1Ids: sulaPhase1Final,
    libertadoresEntries: libertadoresEntriesFinal,
    sulamericanaEntries: sulamericanaEntriesFinal,
    allLibertadoresEntries,
    allSulamericanaEntries,
    preLibertadoresPhase3EliminatedIds: [],
    byLeague,
    orderedCountries,
  };
}

const shuffleListLocal = <T,>(arr: T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Emparelhamento de Pote 1 vs Pote 2 com trava oficial de mesmo país (Pré-Libertadores Fase 1 e Fase 2).
 * Retorna pares [pote2Id (mandante da Ida), pote1Id (mandante da Volta)].
 */
function pairPotsWithCountryBlock(
  pot1: string[],
  pot2: string[],
  clubs: Club[],
  options?: { shuffle?: boolean }
): Array<[string, string]> {
  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  const getCountry = (id: string): string | null => {
    if (id.toUpperCase().startsWith('TBD_')) return null;
    return clubMap.get(id)?.country || 'Brasil';
  };

  const p1 = options?.shuffle ? shuffleListLocal(pot1) : [...pot1];
  const p2Pool = options?.shuffle ? shuffleListLocal(pot2) : [...pot2];

  // Backtracking exato para garantir 0 confrontos do mesmo país sempre que matematicamente possível
  const result: Array<[string, string]> = [];
  const used = new Array<boolean>(p2Pool.length).fill(false);

  const solve = (idx: number): boolean => {
    if (idx >= p1.length) return true;
    const c1 = getCountry(p1[idx]);
    for (let j = 0; j < p2Pool.length; j++) {
      if (used[j]) continue;
      const c2 = getCountry(p2Pool[j]);
      if (c1 && c2 && c1 === c2) continue;
      used[j] = true;
      result[idx] = [p2Pool[j], p1[idx]];
      if (solve(idx + 1)) return true;
      used[j] = false;
    }
    return false;
  };

  if (solve(0)) {
    return result;
  }

  // Fallback seguro se matematicamente impossível evitar
  return p1.map((p1Id, i) => [p2Pool[i] || 'tbd', p1Id]);
}

/**
 * Sorteio oficial da 1ª Fase Preliminar da Libertadores (6 clubes):
 * - Pote 1: 3 melhores no Ranking da CONMEBOL (decidem a volta em casa)
 * - Pote 2: 3 piores no Ranking da CONMEBOL (mandam a ida em casa)
 * - Trava de mesmo país aplicada.
 */
export function drawLibertadoresPreliminaryPhase1(
  phase1Ids: string[],
  clubs: Club[],
  options?: { shuffle?: boolean }
): {
  pot1: string[];
  pot2: string[];
  ties: Array<{ idaHomeId: string; voltaHomeId: string }>;
} {
  const ranked = sortClubsByConmebolRanking(phase1Ids, clubs).slice(0, 6);
  const pot1 = ranked.slice(0, 3);
  const pot2 = ranked.slice(3, 6);
  const pairs = pairPotsWithCountryBlock(pot1, pot2, clubs, options);
  return {
    pot1,
    pot2,
    ties: pairs.map(([idaHomeId, voltaHomeId]) => ({ idaHomeId, voltaHomeId })),
  };
}

/**
 * Sorteio oficial da 2ª Fase Preliminar da Libertadores (16 clubes: 13 diretos + 3 vencedores da 1ª Fase):
 * - Pote 1: 8 melhores no Ranking da CONMEBOL dentre os 13 diretos (decidem a volta em casa)
 * - Pote 2: 5 piores dentre os 13 diretos + automaticamente os 3 vencedores da 1ª Fase (mandam a ida em casa)
 * - Trava de mesmo país aplicada entre clubes conhecidos.
 */
export function drawLibertadoresPreliminaryPhase2(
  phase2Direct13Ids: string[],
  clubs: Club[],
  options?: { shuffle?: boolean }
): {
  pot1: string[];
  pot2: string[];
  ties: Array<{ idaHomeId: string; voltaHomeId: string }>;
} {
  const ranked13 = sortClubsByConmebolRanking(phase2Direct13Ids, clubs).slice(0, 13);
  const pot1 = ranked13.slice(0, 8);
  const pot2 = [...ranked13.slice(8, 13), 'TBD_LIB_PRE1_W0', 'TBD_LIB_PRE1_W1', 'TBD_LIB_PRE1_W2'];
  const pairs = pairPotsWithCountryBlock(pot1, pot2, clubs, options);
  return {
    pot1,
    pot2,
    ties: pairs.map(([idaHomeId, voltaHomeId]) => ({ idaHomeId, voltaHomeId })),
  };
}

/**
 * Chaveamento oficial da 3ª Fase Preliminar da Libertadores 2027:
 * - Vaga G1: C1 x C8
 * - Vaga G2: C2 x C7
 * - Vaga G3: C3 x C6
 * - Vaga G4: C4 x C5
 */
export const LIB_PRE3_PAIRINGS_2027: ReadonlyArray<[number, number]> = [
  [0, 7], // G1: C1 x C8
  [1, 6], // G2: C2 x C7
  [2, 5], // G3: C3 x C6
  [3, 4], // G4: C4 x C5
];

/**
 * Confrontos e potes oficiais da CONMEBOL Libertadores 2027 (sorteio de Luque, Paraguai).
 * - 19 clubes na Pré-Libertadores (6 na 1ª Fase + 13 diretos na 2ª Fase) -> 4 vagas G1–G4 no Pote 4
 * - 28 clubes diretos divididos nos 4 potes oficiais conforme o Ranking da CONMEBOL
 */
export const OFFICIAL_LIBERTADORES_2027 = {
  // 1ª Fase Preliminar (idaHomeId x voltaHomeId — clube da direita decide em casa, 17h BRT)
  phase1Ties: [
    { key: 'E1', idaHomeId: 'bol_rpo', voltaHomeId: 'mel', idaDate: '2027-02-02', voltaDate: '2027-02-09', time: '17:00' }, // Real Potosí (BOL) x Melgar (PER)
    { key: 'E2', idaHomeId: 'lgu', voltaHomeId: 'nac', idaDate: '2027-02-04', voltaDate: '2027-02-11', time: '17:00' }, // Deportivo La Guaira (VEN) x Nacional (URU)
    { key: 'E3', idaHomeId: 'rec', voltaHomeId: 'uca_eq', idaDate: '2027-02-03', voltaDate: '2027-02-10', time: '17:00' }, // Recoleta (PAR) x Universidad Católica (EQU)
  ] as Array<{ key: string; idaHomeId: string; voltaHomeId: string; idaDate: string; voltaDate: string; time: string }>,
  phase1Ids: ['bol_rpo', 'mel', 'lgu', 'nac', 'rec', 'uca_eq'],

  // 2ª Fase Preliminar — Chaves C1 a C8 (clube da direita decide em casa)
  phase2Ties: [
    { key: 'C1', idaHomeId: 'coq', voltaHomeId: 'amc', idaDate: '2027-02-17', voltaDate: '2027-02-24' }, // Coquimbo Unido (CHI) x América de Cali (COL)
    { key: 'C2', idaHomeId: 'TBD_LIB_PRE1_W0', voltaHomeId: 'cap', idaDate: '2027-02-16', voltaDate: '2027-02-23' }, // Vencedor E1 x Athletico-PR (volta em Curitiba em 23/02)
    { key: 'C3', idaHomeId: 'TBD_LIB_PRE1_W1', voltaHomeId: 'ven_dtv', idaDate: '2027-02-18', voltaDate: '2027-02-25' }, // Vencedor E2 x Dep. Táchira (VEN)
    { key: 'C4', idaHomeId: 'auc', voltaHomeId: 'mct', idaDate: '2027-02-17', voltaDate: '2027-02-24' }, // Aucas (EQU) x Montevideo City Torque (URU)
    { key: 'C5', idaHomeId: 'TBD_LIB_PRE1_W2', voltaHomeId: 'lib', idaDate: '2027-02-18', voltaDate: '2027-02-25' }, // Vencedor E3 x Libertad (PAR)
    { key: 'C6', idaHomeId: 'irv', voltaHomeId: 'bol_str', idaDate: '2027-02-16', voltaDate: '2027-02-23' }, // Ind. Rivadavia (ARG) x The Strongest (BOL)
    { key: 'C7', idaHomeId: 'shu', voltaHomeId: 'atn', idaDate: '2027-02-18', voltaDate: '2027-02-25' }, // Sport Huancayo (PER) x Atlético Nacional (COL)
    { key: 'C8', idaHomeId: 'eve_cl', voltaHomeId: 'san', idaDate: '2027-02-16', voltaDate: '2027-02-23' }, // Everton (CHI) x Santos (volta na Vila Belmiro em 23/02)
  ] as Array<{ key: string; idaHomeId: string; voltaHomeId: string; idaDate: string; voltaDate: string }>,
  phase2Direct13Ids: [
    'coq',
    'amc',
    'cap',
    'ven_dtv',
    'auc',
    'mct',
    'lib',
    'irv',
    'bol_str',
    'shu',
    'atn',
    'eve_cl',
    'san',
  ],

  // Potes Oficiais da Fase de Grupos 2027 (28 diretos + 4 classificados da Pré-Libertadores no Pote 4)
  pots: [
    ['pal', 'fla', 'flu', 'boc', 'riv', 'idv', 'oli', 'pen'], // Pote 1
    ['cru', 'gre', 'ros', 'bol', 'ccl', 'jun', 'ali_pe', 'uni'], // Pote 2
    ['bah', 'arg_arj', 'pla', 'alw', 'sfe', 'uch', 'liv_uy', 'cbb'], // Pote 3
    ['bel', 'mac', 'nac_py', 'met', 'TBD_LIB_G1', 'TBD_LIB_G2', 'TBD_LIB_G3', 'TBD_LIB_G4'], // Pote 4
  ] as [string[], string[], string[], string[]],

  direct28Ids: [
    'pal', 'fla', 'flu', 'boc', 'riv', 'idv', 'oli', 'pen',
    'cru', 'gre', 'ros', 'bol', 'ccl', 'jun', 'ali_pe', 'uni',
    'bah', 'arg_arj', 'pla', 'alw', 'sfe', 'uch', 'liv_uy', 'cbb',
    'bel', 'mac', 'nac_py', 'met',
  ],
};

/**
 * Confrontos, clubes e Ranking Oficial CONMEBOL 2027 da Copa Sul-Americana 2027:
 * - 12 diretos (6 Brasil + 6 Argentina) na Fase de Grupos
 * - 32 na Fase Preliminar Nacional (16 confrontos ida e volta, sorteio de 17/12/2026; direita decide em casa)
 * - 4 eliminados da 3ª Fase da Pré-Libertadores (entram no Pote 4 sem trava de país)
 * - Final Única: 20/11/2027 no Estádio Ramón Tahuichi Aguilera (Santa Cruz de la Sierra, Bolívia)
 */
export const OFFICIAL_SULAMERICANA_2027 = {
  direct12Ids: [
    // Brasil (6)
    'cam', 'cor', 'cfc', 'rbb', 'sao', 'vas',
    // Argentina (6)
    'bac', 'est', 'glp', 'ins', 'lan', 'vel',
  ],
  phase1Ties: [
    // Bolívia
    { countryCode: 'BOL', tieIndexInCountry: 1 as const, idaHomeId: 'nap_bo', voltaHomeId: 'aur' }, // Nacional Potosí x Aurora
    { countryCode: 'BOL', tieIndexInCountry: 2 as const, idaHomeId: 'gua_bo', voltaHomeId: 'ori' }, // Guabirá x Oriente Petrolero
    // Chile
    { countryCode: 'CHI', tieIndexInCountry: 1 as const, idaHomeId: 'uca', voltaHomeId: 'lse' }, // Universidad Católica x La Serena
    { countryCode: 'CHI', tieIndexInCountry: 2 as const, idaHomeId: 'nub', voltaHomeId: 'lim_cl' }, // Ñublense x Deportes Limache
    // Colômbia
    { countryCode: 'COL', tieIndexInCountry: 1 as const, idaHomeId: 'med', voltaHomeId: 'onc' }, // Independiente Medellín x Once Caldas
    { countryCode: 'COL', tieIndexInCountry: 2 as const, idaHomeId: 'cal', voltaHomeId: 'buc' }, // Deportivo Cali x Atlético Bucaramanga
    // Equador
    { countryCode: 'EQU', tieIndexInCountry: 1 as const, idaHomeId: 'lib_ec', voltaHomeId: 'ldu' }, // Libertad-EQU x LDU Quito
    { countryCode: 'EQU', tieIndexInCountry: 2 as const, idaHomeId: 'equ_gua', voltaHomeId: 'bsc' }, // Guayaquil City x Barcelona SC
    // Paraguai
    { countryCode: 'PAR', tieIndexInCountry: 1 as const, idaHomeId: 'gua_py', voltaHomeId: 'cer' }, // Guaraní x Cerro Porteño
    { countryCode: 'PAR', tieIndexInCountry: 2 as const, idaHomeId: 'ame_py', voltaHomeId: 'tri' }, // Sportivo Ameliano x Sportivo Trinidense
    // Peru
    { countryCode: 'PER', tieIndexInCountry: 1 as const, idaHomeId: 'cie', voltaHomeId: 'scr' }, // Cienciano x Sporting Cristal
    { countryCode: 'PER', tieIndexInCountry: 2 as const, idaHomeId: 'cus', voltaHomeId: 'dga' }, // Cusco FC x Deportivo Garcilaso
    // Uruguai
    { countryCode: 'URU', tieIndexInCountry: 1 as const, idaHomeId: 'wan', voltaHomeId: 'uru_mal' }, // Montevideo Wanderers x Deportivo Maldonado
    { countryCode: 'URU', tieIndexInCountry: 2 as const, idaHomeId: 'uru_alb', voltaHomeId: 'rac_uy' }, // Albion x Racing Club
    // Venezuela
    { countryCode: 'VEN', tieIndexInCountry: 1 as const, idaHomeId: 'ucv', voltaHomeId: 'por_ve' }, // UCV x Portuguesa
    { countryCode: 'VEN', tieIndexInCountry: 2 as const, idaHomeId: 'eme_ve', voltaHomeId: 'pca' }, // Estudiantes de Mérida x Puerto Cabello
  ],
  phase1ByCountry: {
    BOL: ['nap_bo', 'aur', 'gua_bo', 'ori'],
    CHI: ['uca', 'lse', 'nub', 'lim_cl'],
    COL: ['med', 'onc', 'cal', 'buc'],
    EQU: ['lib_ec', 'ldu', 'equ_gua', 'bsc'],
    PAR: ['gua_py', 'cer', 'ame_py', 'tri'],
    PER: ['cie', 'scr', 'cus', 'dga'],
    URU: ['wan', 'uru_mal', 'uru_alb', 'rac_uy'],
    VEN: ['ucv', 'por_ve', 'eme_ve', 'pca'],
  } as Record<string, string[]>,
  phase1Ids: [
    'nap_bo', 'aur', 'gua_bo', 'ori',
    'uca', 'lse', 'nub', 'lim_cl',
    'med', 'onc', 'cal', 'buc',
    'lib_ec', 'ldu', 'equ_gua', 'bsc',
    'gua_py', 'cer', 'ame_py', 'tri',
    'cie', 'scr', 'cus', 'dga',
    'wan', 'uru_mal', 'uru_alb', 'rac_uy',
    'ucv', 'por_ve', 'eme_ve', 'pca',
  ],
  /**
   * Pontuação Oficial no Ranking CONMEBOL 2027 (divulgado em 14/12/2026) — todos os 32 da Fase Preliminar
   * e posicionamento relativo dos 12 clubes diretos (BRA/ARG) para definir os Potes 1–4 do sorteio de 17/03/2027.
   */
  officialRankingPoints2027: {
    // 12 Diretos (BRA/ARG) — pontos coerentes com as posições oficiais divulgadas (5º, 7º, 11º, 15º, 22º, 29º, 39º, 44º, 125º, 198º, S/R)
    cam: 6600.0, // 5º
    sao: 5900.0, // 7º
    est: 4900.0, // 11º
    cor: 4300.0, // 15º
    lan: 3500.0, // 22º
    vel: 2800.0, // 29º
    rbb: 1850.0, // 39º
    vas: 1620.0, // 44º
    glp: 260.0, // 125º
    cfc: 60.0, // 198º
    ins: 0.0, // S/R
    bac: 0.0, // S/R
    // 32 da Fase Preliminar (pontuação oficial exata)
    ldu: 5447.0, // 9º
    cer: 3889.4, // 17º
    bsc: 2976.6, // 28º
    uca: 2567.7, // 31º
    scr: 2209.2, // 34º
    med: 1703.1, // 43º
    gua_py: 1352.0, // 49º
    cal: 1199.8, // 55º
    cie: 1061.2, // 58º
    onc: 976.8, // 60º
    ucv: 467.5, // 88º
    pca: 428.9, // 92º
    rac_uy: 428.1, // 93º
    buc: 422.2, // 95º
    ori: 414.5, // 98º
    nap_bo: 396.5, // 101º
    wan: 356.2, // 110º
    ame_py: 343.2, // 111º
    nub: 339.5, // 112º
    eme_ve: 304.6, // 115º
    cus: 271.0, // 124º
    por_ve: 238.0, // 129º
    dga: 171.0, // 142º
    tri: 121.4, // 165º
    gua_bo: 99.5, // 177º
    aur: 42.3, // 216º
    uru_mal: 17.5, // 246º
    lib_ec: 15.0, // 255º
    equ_gua: 7.5, // 265º
    lim_cl: 0.0, // S/R
    lse: 0.0, // S/R
    uru_alb: 0.0, // S/R
  } as Record<string, number>,
  finalStadium: 'Estádio Ramón Tahuichi Aguilera (Santa Cruz de la Sierra, Bolívia)',
};

/**
 * Sorteio oficial da Fase de Grupos da Libertadores (32 clubes: 28 diretos + 4 da 3ª Fase G1–G4):
 * - Pote 1 (Cabeças de chave): Atual campeão da Libertadores (direto no Grupo A) + 7 melhores no Ranking CONMEBOL
 * - Pote 2: Atual campeão da Sul-Americana + 7 próximos melhores no Ranking CONMEBOL
 * - Pote 3: Próximos 8 no Ranking CONMEBOL
 * - Pote 4: 4 piores ranqueados dentre os 28 diretos + 4 classificados da 3ª Fase Preliminar (G1, G2, G3, G4)
 * - Bloqueio de mesmo país: estrito entre os 28 diretos; EXCEÇÃO oficial para G1–G4 (podem cair no grupo de time do mesmo país).
 */
export function seedLibertadoresGroupsWithConmebolPots(params: {
  direct28Ids: string[];
  phase3Slots?: string[];
  clubs: Club[];
  libertadoresChampId?: string;
  sulamericanaChampId?: string;
  shufflePots?: boolean;
  fixedPots?: [string[], string[], string[], string[]];
}): {
  groups: string[][];
  pots: [string[], string[], string[], string[]];
} {
  const {
    direct28Ids,
    phase3Slots = ['TBD_LIB_G1', 'TBD_LIB_G2', 'TBD_LIB_G3', 'TBD_LIB_G4'],
    clubs,
    libertadoresChampId,
    sulamericanaChampId,
    shufflePots = false,
    fixedPots,
  } = params;

  const clubMap = new Map(clubs.map((c) => [c.id, c]));

  let pot1Base: string[];
  let pot2Base: string[];
  let pot3Base: string[];
  let pot4Base: string[];

  if (
    fixedPots &&
    fixedPots.length === 4 &&
    fixedPots.every((p) => p.length === 8)
  ) {
    pot1Base = [...fixedPots[0]];
    pot2Base = [...fixedPots[1]];
    pot3Base = [...fixedPots[2]];
    pot4Base = [...fixedPots[3]];
  } else {
    const uniqueDirect = Array.from(new Set(direct28Ids)).filter((id) => clubMap.has(id)).slice(0, 28);
    const rankedDirect = sortClubsByConmebolRanking(uniqueDirect, clubs, libertadoresChampId);

    // Pote 1: Campeão da Libertadores (Grupo A) + 7 melhores ranqueados
    pot1Base = rankedDirect.slice(0, 8);
    const restAfterPot1 = rankedDirect.slice(8);

    // Pote 2: Campeão da Sul-Americana (caso não esteja no Pote 1) + 7 próximos melhores ranqueados
    const pot2Ordered =
      sulamericanaChampId && restAfterPot1.includes(sulamericanaChampId)
        ? [sulamericanaChampId, ...restAfterPot1.filter((id) => id !== sulamericanaChampId)]
        : restAfterPot1;
    pot2Base = pot2Ordered.slice(0, 8);
    const restAfterPot2 = pot2Ordered.slice(8);

    // Pote 3: 8 clubes seguintes no ranking
    pot3Base = restAfterPot2.slice(0, 8);

    // Pote 4: 4 piores ranqueados dentre os diretos + 4 classificados da 3ª Fase Preliminar (G1..G4)
    const pot4Direct4 = restAfterPot2.slice(8, 12);
    pot4Base = [...pot4Direct4, ...phase3Slots.slice(0, 4)];
  }

  const pot1 = shufflePots
    ? libertadoresChampId && pot1Base[0] === libertadoresChampId
      ? [pot1Base[0], ...shuffleListLocal(pot1Base.slice(1))]
      : shuffleListLocal(pot1Base)
    : pot1Base;
  const pot2 = shufflePots ? shuffleListLocal(pot2Base) : pot2Base;
  const pot3 = shufflePots ? shuffleListLocal(pot3Base) : pot3Base;
  const pot4 = shufflePots ? shuffleListLocal(pot4Base) : pot4Base;

  const pots: [string[], string[], string[], string[]] = [pot1, pot2, pot3, pot4];
  const groups: string[][] = Array.from({ length: 8 }, () => []);

  // Pote 1 define cabeças de chave dos Grupos A..H (com atual campeão sempre no Grupo A)
  pot1.forEach((cid, idx) => {
    if (groups[idx]) groups[idx].push(cid);
  });

  const preQualSlotSet = new Set(phase3Slots);
  const getCountry = (cid: string): string | null => {
    // Exceção oficial CONMEBOL: times vindos da 3ª Fase Preliminar (G1–G4) podem cair no mesmo grupo de outro clube do seu país
    if (preQualSlotSet.has(cid) || cid.toUpperCase().startsWith('TBD_')) return null;
    return clubMap.get(cid)?.country || 'Brasil';
  };

  for (let potIdx = 1; potIdx < 4; potIdx++) {
    const potClubs = [...pots[potIdx]];
    const usedGroupIndices = new Set<number>();

    // Aloca primeiro os clubes diretos (que possuem trava de país) e depois os G1–G4 (sem trava)
    const orderedForAllocation =
      potIdx === 3
        ? [
            ...potClubs.filter((id) => getCountry(id) !== null),
            ...potClubs.filter((id) => getCountry(id) === null),
          ]
        : potClubs;

    for (const clubId of orderedForAllocation) {
      const cCountry = getCountry(clubId);
      let chosenGroup = -1;

      for (let g = 0; g < 8; g++) {
        if (usedGroupIndices.has(g)) continue;
        if (!cCountry) {
          chosenGroup = g;
          break;
        }
        const hasSameCountry = groups[g].some((memberId) => {
          const mc = getCountry(memberId);
          return mc !== null && mc === cCountry;
        });
        if (!hasSameCountry) {
          chosenGroup = g;
          break;
        }
      }

      if (chosenGroup === -1) {
        const remainingGroup = Array.from({ length: 8 }, (_, idx) => idx).find(
          (g) => !usedGroupIndices.has(g)
        );
        if (remainingGroup !== undefined) {
          let swapped = false;
          for (const prevGroup of Array.from(usedGroupIndices)) {
            const prevClubFromThisPot = groups[prevGroup][potIdx];
            if (!prevClubFromThisPot) continue;
            const prevClubCountry = getCountry(prevClubFromThisPot);

            const canClubGoToPrev =
              !cCountry ||
              !groups[prevGroup]
                .slice(0, potIdx)
                .some((m) => getCountry(m) !== null && getCountry(m) === cCountry);
            const canPrevGoToRemaining =
              !prevClubCountry ||
              !groups[remainingGroup]
                .slice(0, potIdx)
                .some((m) => getCountry(m) !== null && getCountry(m) === prevClubCountry);

            if (canClubGoToPrev && canPrevGoToRemaining) {
              groups[prevGroup][potIdx] = clubId;
              groups[remainingGroup].push(prevClubFromThisPot);
              usedGroupIndices.add(remainingGroup);
              swapped = true;
              break;
            }
          }
            if (!swapped) {
              chosenGroup = remainingGroup;
            }
          }
        }

        if (chosenGroup !== -1) {
          groups[chosenGroup].push(clubId);
          usedGroupIndices.add(chosenGroup);
        }
      }
    }

  return { groups, pots };
}

export const SULA_PRE1_COUNTRY_CODES = [
  'BOL',
  'CHI',
  'COL',
  'EQU',
  'PAR',
  'PER',
  'URU',
  'VEN',
] as const;

export const SULA_COUNTRY_CODE_TO_NAME: Record<string, string> = {
  BOL: 'Bolívia',
  CHI: 'Chile',
  COL: 'Colômbia',
  EQU: 'Equador',
  PAR: 'Paraguai',
  PER: 'Peru',
  URU: 'Uruguai',
  VEN: 'Venezuela',
};

export interface SulamericanaPreliminaryTie {
  countryCode: string;
  countryName: string;
  tieIndexInCountry: 1 | 2;
  slotId: string; // ex: TBD_SULA_PRE1_BOL_1
  idaHomeId: string;
  voltaHomeId: string; // melhor ranqueado CONMEBOL decide a volta em casa (2027+) ou manda jogo único (2026)
  referenceRankingScore: number;
}

/**
 * Sorteia os 16 confrontos nacionais da Primeira Fase da Copa Sul-Americana:
 * - 8 países (exceto Brasil e Argentina) x 4 clubes = 32 clubes -> 2 duelos nacionais por país = 16 classificados.
 */
export function drawSulamericanaPreliminaryPhase1(
  phase1ByCountry: Record<string, string[]>,
  clubs: Club[],
  options?: { shuffle?: boolean }
): SulamericanaPreliminaryTie[] {
  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  const ties: SulamericanaPreliminaryTie[] = [];

  for (const code of SULA_PRE1_COUNTRY_CODES) {
    const countryName = SULA_COUNTRY_CODE_TO_NAME[code];
    const sourceList = phase1ByCountry[code] || (countryName ? phase1ByCountry[countryName] : undefined) || [];
    const rawIds = sourceList.filter((id) => clubMap.has(id)).slice(0, 4);
    if (rawIds.length < 4) continue;
    const ordered = options?.shuffle
      ? shuffleListLocal(rawIds)
      : sortClubsByConmebolRanking(rawIds, clubs);

    // Em modo não-embaralhado: 1º x 4º e 2º x 3º; em modo sorteado: [0]x[1] e [2]x[3]
    const pairs: Array<[string, string]> = options?.shuffle
      ? [
          [ordered[0], ordered[1]],
          [ordered[2], ordered[3]],
        ]
      : [
          [ordered[0], ordered[3]],
          [ordered[1], ordered[2]],
        ];

    pairs.forEach(([idA, idB], idx) => {
      const scoreA = getConmebolClubRankingScore(clubMap.get(idA));
      const scoreB = getConmebolClubRankingScore(clubMap.get(idB));
      const voltaHomeId = scoreA >= scoreB ? idA : idB;
      const idaHomeId = scoreA >= scoreB ? idB : idA;
      const tieNum = (idx + 1) as 1 | 2;
      ties.push({
        countryCode: code,
        countryName: SULA_COUNTRY_CODE_TO_NAME[code] || code,
        tieIndexInCountry: tieNum,
        slotId: `TBD_SULA_PRE1_${code}_${tieNum}`,
        idaHomeId,
        voltaHomeId,
        referenceRankingScore: Math.max(scoreA, scoreB),
      });
    });
  }

  return ties;
}

/**
 * Resolve o país de um slot da Sul-Americana (tanto clubes reais quanto placeholders TBD_SULA_PRE1_{CODE}_*).
 */
export function resolveSulamericanaSlotCountry(slotId: string, clubMap: Map<string, Club>): string | null {
  if (slotId.startsWith('TBD_SULA_PRE1_')) {
    const parts = slotId.split('_');
    const code = parts[3];
    return SULA_COUNTRY_CODE_TO_NAME[code] || null;
  }
  if (slotId.toUpperCase().startsWith('TBD_')) return null;
  return clubMap.get(slotId)?.country || 'Brasil';
}

/**
 * Sorteio oficial da Fase de Grupos da Copa Sul-Americana (32 clubes):
 * - 12 diretos de Brasil e Argentina + 16 vencedores da Primeira Fase (2 por país) + 4 eliminados da 3ª Fase da Libertadores (Pote 4).
 * - Potes 1, 2, 3 (8 clubes cada pelo Ranking CONMEBOL) e Pote 4 (4 piores ranqueados + 4 eliminados da Libertadores).
 * - RESTRIÇÃO ABSOLUTA DE PAÍS: nenhum grupo pode conter dois clubes do mesmo país em nenhuma hipótese.
 */
export function seedSulamericanaGroupsWithConmebolPots(params: {
  direct12Ids: string[];
  phase1Ties: SulamericanaPreliminaryTie[];
  libPhase3LoserSlots?: string[];
  clubs: Club[];
  shufflePots?: boolean;
  rankingScoreOverride?: (slotId: string) => number | undefined;
}): {
  groups: string[][];
  pots: [string[], string[], string[], string[]];
} {
  const {
    direct12Ids,
    phase1Ties,
    libPhase3LoserSlots = ['TBD_SULA_LIB3_L1', 'TBD_SULA_LIB3_L2', 'TBD_SULA_LIB3_L3', 'TBD_SULA_LIB3_L4'],
    clubs,
    shufflePots = false,
    rankingScoreOverride,
  } = params;

  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  const tieScoreMap = new Map<string, number>();
  phase1Ties.forEach((t) => tieScoreMap.set(t.slotId, t.referenceRankingScore));

  const getScore = (slotId: string): number => {
    const overridden = rankingScoreOverride?.(slotId);
    if (overridden !== undefined) return overridden;
    if (tieScoreMap.has(slotId)) return tieScoreMap.get(slotId)!;
    return getConmebolClubRankingScore(clubMap.get(slotId));
  };

  const base28 = [
    ...Array.from(new Set(direct12Ids)).filter((id) => clubMap.has(id)).slice(0, 12),
    ...phase1Ties.slice(0, 16).map((t) => t.slotId),
  ].sort((a, b) => getScore(b) - getScore(a) || a.localeCompare(b));

  const pot1Base = base28.slice(0, 8);
  const pot2Base = base28.slice(8, 16);
  const pot3Base = base28.slice(16, 24);
  const pot4Base = [...base28.slice(24, 28), ...libPhase3LoserSlots.slice(0, 4)];

  const pot1 = shufflePots ? shuffleListLocal(pot1Base) : pot1Base;
  const pot2 = shufflePots ? shuffleListLocal(pot2Base) : pot2Base;
  const pot3 = shufflePots ? shuffleListLocal(pot3Base) : pot3Base;
  const pot4 = shufflePots ? shuffleListLocal(pot4Base) : pot4Base;

  const pots: [string[], string[], string[], string[]] = [pot1, pot2, pot3, pot4];
  const groups: string[][] = Array.from({ length: 8 }, () => []);

  pot1.forEach((id, idx) => {
    if (groups[idx]) groups[idx].push(id);
  });

  // Backtracking exato por pote para garantir 0 conflitos de país nos 8 grupos
  for (let potIdx = 1; potIdx < 4; potIdx++) {
    const potItems = [...pots[potIdx]];
    const assignment: string[] = new Array(8);
    const usedGroup = new Array<boolean>(8).fill(false);

    // Ordena itens com país conhecido primeiro para facilitar backtracking
    const orderedItems = [
      ...potItems.filter((id) => resolveSulamericanaSlotCountry(id, clubMap) !== null),
      ...potItems.filter((id) => resolveSulamericanaSlotCountry(id, clubMap) === null),
    ];

    const solve = (itemIdx: number): boolean => {
      if (itemIdx >= orderedItems.length) return true;
      const item = orderedItems[itemIdx];
      const itemCountry = resolveSulamericanaSlotCountry(item, clubMap);
      for (let g = 0; g < 8; g++) {
        if (usedGroup[g]) continue;
        if (itemCountry) {
          const conflict = groups[g].some(
            (m) => resolveSulamericanaSlotCountry(m, clubMap) === itemCountry
          );
          if (conflict) continue;
        }
        usedGroup[g] = true;
        assignment[g] = item;
        if (solve(itemIdx + 1)) return true;
        usedGroup[g] = false;
      }
      return false;
    };

    if (solve(0)) {
      for (let g = 0; g < 8; g++) {
        if (assignment[g]) groups[g].push(assignment[g]);
      }
    } else {
      orderedItems.forEach((item, idx) => {
        if (groups[idx]) groups[idx].push(item);
      });
    }
  }

  return { groups, pots };
}

/**
 * Sorteio realista de 8 grupos (Grupo A ao Grupo H) estilo CONMEBOL (usado pela Sul-Americana e fallback genérico):
 * - Divide os 32 classificados em 4 Potes de 8 por Ranking CONMEBOL (com atual campeão cabeça de chave do Grupo A).
 * - Evita clubes do mesmo país no mesmo grupo sempre que matematicamente possível.
 */
export function seedContinentalGroupsWithCountryProtection(
  qualifiedIds: string[],
  clubs: Club[],
  defendingChampId?: string,
  options?: { shufflePots?: boolean }
): string[][] {
  const clubMap = new Map<string, Club>();
  clubs.forEach((c) => clubMap.set(c.id, c));

  const uniqueIds = Array.from(new Set(qualifiedIds)).slice(0, 32);
  const ranked = sortClubsByConmebolRanking(uniqueIds, clubs, defendingChampId);

  let pot1 = ranked.slice(0, 8);
  let pot2 = ranked.slice(8, 16);
  let pot3 = ranked.slice(16, 24);
  let pot4 = ranked.slice(24, 32);

  if (options?.shufflePots) {
    if (defendingChampId && pot1[0] === defendingChampId) {
      pot1 = [pot1[0], ...shuffleListLocal(pot1.slice(1))];
    } else {
      pot1 = shuffleListLocal(pot1);
    }
    pot2 = shuffleListLocal(pot2);
    pot3 = shuffleListLocal(pot3);
    pot4 = shuffleListLocal(pot4);
  }

  const pots: string[][] = [pot1, pot2, pot3, pot4];
  const groups: string[][] = Array.from({ length: 8 }, () => []);

  pots[0].forEach((clubId, idx) => {
    groups[idx].push(clubId);
  });

  const getCountry = (cid: string) => clubMap.get(cid)?.country || 'Brasil';

  for (let potIdx = 1; potIdx < 4; potIdx++) {
    const potClubs = [...pots[potIdx]];
    const usedGroupIndices = new Set<number>();

    for (const clubId of potClubs) {
      const cCountry = getCountry(clubId);
      let chosenGroup = -1;
      for (let g = 0; g < 8; g++) {
        if (usedGroupIndices.has(g)) continue;
        const hasSameCountry = groups[g].some((memberId) => getCountry(memberId) === cCountry);
        if (!hasSameCountry) {
          chosenGroup = g;
          break;
        }
      }

      if (chosenGroup === -1) {
        const remainingGroup = Array.from({ length: 8 }, (_, idx) => idx).find(
          (g) => !usedGroupIndices.has(g)
        );
        if (remainingGroup !== undefined) {
          let swapped = false;
          for (const prevGroup of Array.from(usedGroupIndices)) {
            const prevClubFromThisPot = groups[prevGroup][potIdx];
            if (!prevClubFromThisPot) continue;
            const prevClubCountry = getCountry(prevClubFromThisPot);

            const canClubGoToPrev = !groups[prevGroup]
              .slice(0, potIdx)
              .some((m) => getCountry(m) === cCountry);
            const canPrevGoToRemaining = !groups[remainingGroup]
              .slice(0, potIdx)
              .some((m) => getCountry(m) === prevClubCountry);

            if (canClubGoToPrev && canPrevGoToRemaining) {
              groups[prevGroup][potIdx] = clubId;
              groups[remainingGroup].push(prevClubFromThisPot);
              usedGroupIndices.add(remainingGroup);
              swapped = true;
              break;
            }
          }
          if (!swapped) {
            chosenGroup = remainingGroup;
          }
        }
      }

      if (chosenGroup !== -1) {
        groups[chosenGroup].push(clubId);
        usedGroupIndices.add(chosenGroup);
      }
    }
  }

  return groups;
}

/**
 * Credita premiações financeiras de encerramento para as 9 Ligas Sul-Americanas,
 * retorna os IDs dos 9 campeões nacionais + registros históricos de troféus
 * e mensagem de premiação caso o usuário comande um clube de liga sul-americana.
 */
export function awardSouthAmericanLeagueEndPrizes(params: {
  clubs: Club[];
  standingsSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Standing[]>>;
  fixturesSouthAmerica?: Partial<Record<SouthAmericanLeagueId, Fixture[]>>;
  userClubId: string;
  seasonYear: number;
  endDate: string;
  skipFinancialCredit?: boolean;
}): {
  updatedClubs: Club[];
  championClubIds: string[];
  trophies: TrophyRecord[];
  userInboxMessage: InboxMessage | null;
} {
  const {
    clubs,
    standingsSouthAmerica,
    fixturesSouthAmerica,
    userClubId,
    seasonYear,
    endDate,
    skipFinancialCredit = false,
  } = params;
  const clubMap = new Map<string, Club>();
  clubs.forEach((c) => clubMap.set(c.id, c));

  const prizeByClub = new Map<string, number>();
  const championClubIds: string[] = [];
  const trophies: TrophyRecord[] = [];
  let userInboxMessage: InboxMessage | null = null;

  for (const leagueId of SOUTH_AMERICAN_LEAGUE_IDS) {
    const table = standingsSouthAmerica?.[leagueId] || [];
    if (table.length === 0) continue;
    const meta = SOUTH_AMERICAN_LEAGUES_META[leagueId];

    const arg2Outcome =
      leagueId === 'liga_arg_2'
        ? resolvePrimeraNacionalOutcome(fixturesSouthAmerica?.liga_arg_2, table, clubs)
        : null;
    const chi2Outcome =
      leagueId === 'liga_chi_2'
        ? resolveChilePrimeraBOutcome(fixturesSouthAmerica?.liga_chi_2, table)
        : null;
    const col2Outcome =
      leagueId === 'liga_col_2'
        ? resolveColombiaBOutcome(fixturesSouthAmerica?.liga_col_2, table)
        : null;

    const equOutcome =
      leagueId === 'liga_equ'
        ? resolveEcuadorSeasonOutcome(fixturesSouthAmerica?.liga_equ, table)
        : null;
    const equ2Outcome =
      leagueId === 'liga_equ_2'
        ? resolveEcuadorBOutcome(fixturesSouthAmerica?.liga_equ_2, table)
        : null;
    const par2Outcome =
      leagueId === 'liga_par_2'
        ? resolveParaguayBOutcome(fixturesSouthAmerica?.liga_par_2, table, undefined, seasonYear)
        : null;
    const per2Outcome =
      leagueId === 'liga_per_2'
        ? resolvePeruBOutcome(table)
        : null;
    const uruOutcome =
      leagueId === 'liga_uru'
        ? resolveUruguaySeasonOutcome(fixturesSouthAmerica?.liga_uru, table)
        : null;
    const uru2Outcome =
      leagueId === 'liga_uru_2'
        ? resolveUruguayBOutcome(fixturesSouthAmerica?.liga_uru_2, table, undefined, seasonYear)
        : null;
    const venOutcome =
      leagueId === 'liga_ven'
        ? resolveVenezuelaSeasonOutcome(fixturesSouthAmerica?.liga_ven, table)
        : null;
    const ven2Outcome =
      leagueId === 'liga_ven_2'
        ? resolveVenezuelaBOutcome(fixturesSouthAmerica?.liga_ven_2, table)
        : null;

    const champId =
      arg2Outcome?.championId ||
      chi2Outcome?.championId ||
      col2Outcome?.granFinalWinnerId ||
      col2Outcome?.torneoIChampId ||
      equOutcome?.ligaChampId ||
      equ2Outcome?.championId ||
      par2Outcome?.championId ||
      per2Outcome?.championId ||
      uruOutcome?.championId ||
      uru2Outcome?.promotedIds[0] ||
      venOutcome?.championId ||
      ven2Outcome?.championId ||
      table[0]?.teamId;
    const runnerId =
      arg2Outcome?.championRunnerUpId ||
      chi2Outcome?.runnerUpId ||
      col2Outcome?.torneoIIChampId ||
      equOutcome?.ligaRunnerUpId ||
      equ2Outcome?.runnerUpId ||
      par2Outcome?.runnerUpId ||
      per2Outcome?.runnerUpId ||
      uruOutcome?.runnerUpId ||
      uru2Outcome?.promotedIds[1] ||
      venOutcome?.runnerUpId ||
      ven2Outcome?.runnerUpId ||
      table[1]?.teamId;
    if (champId) {
      championClubIds.push(champId);
      const champClub = clubMap.get(champId);
      const runnerClub = runnerId ? clubMap.get(runnerId) : undefined;
      trophies.push({
        year: seasonYear,
        competition:
          leagueId === 'liga_arg'
            ? `${meta.name} (Tabela Geral)`
            : leagueId === 'liga_arg_2'
              ? 'Primera Nacional (AFA)'
              : leagueId === 'liga_bol_2'
                ? 'Segunda Divisão Bolívia (Copa Simón Bolívar)'
                : leagueId === 'liga_chi_2'
                  ? 'Primera B Chile (Cóndor - ANFP)'
                  : leagueId === 'liga_col'
                    ? `${meta.name} (Reclasificación)`
                    : leagueId === 'liga_col_2'
                      ? 'Torneo BetPlay DIMAYOR (Gran Final)'
                      : leagueId === 'liga_equ'
                        ? 'LigaPro Ecuabet Serie A (Playoffs)'
                        : leagueId === 'liga_equ_2'
                          ? 'LigaPro Serie B (Equador)'
                          : leagueId === 'liga_par'
                            ? `${meta.name} (Tabela Acumulada)`
                            : leagueId === 'liga_par_2'
                              ? 'División Intermedia (APF)'
                              : leagueId === 'liga_per'
                                ? `${meta.name} (Tabela Acumulada)`
                                : leagueId === 'liga_per_2'
                                  ? 'Liga 2 FPF (Peru)'
                                  : leagueId === 'liga_uru'
                                    ? 'Liga AUF Uruguaya (Campeonato Uruguaio)'
                                    : leagueId === 'liga_uru_2'
                                      ? 'Segunda División Profesional (AUF)'
                                      : leagueId === 'liga_ven'
                                        ? 'Liga FUTVE (Final Absoluta)'
                                        : leagueId === 'liga_ven_2'
                                          ? 'Liga FUTVE 2 (FVF)'
                                          : meta.name,
        championTeamName: champClub?.name || champId,
        runnerUpTeamName: runnerClub?.name || runnerId || 'Vice-campeão',
        userWon: champId === userClubId,
      });
    }

    // Uruguai: Troféus de Torneo Inicial, Apertura e Clausura
    if (leagueId === 'liga_uru' && uruOutcome) {
      const addUruShort = (id: string | null, label: string) => {
        if (!id) return;
        championClubIds.push(id);
        const c = clubMap.get(id);
        trophies.push({
          year: seasonYear,
          competition: label,
          championTeamName: c?.name || id,
          runnerUpTeamName: '—',
          userWon: id === userClubId,
        });
      };
      addUruShort(uruOutcome.inicialChampId, 'Torneo Inicial (Copa de la Liga AUF)');
      addUruShort(uruOutcome.aperturaChampId, 'Torneo Apertura (AUF)');
      addUruShort(uruOutcome.clausuraChampId, 'Torneo Clausura (AUF)');
    }

    // Venezuela: Troféus de Apertura e Clausura
    if (leagueId === 'liga_ven' && venOutcome) {
      const addVenShort = (id: string | null, runner: string | null, label: string) => {
        if (!id) return;
        championClubIds.push(id);
        const c = clubMap.get(id);
        const r = runner ? clubMap.get(runner) : undefined;
        trophies.push({
          year: seasonYear,
          competition: label,
          championTeamName: c?.name || id,
          runnerUpTeamName: r?.name || runner || 'Vice-campeão',
          userWon: id === userClubId,
        });
      };
      addVenShort(venOutcome.aperturaChampId, venOutcome.aperturaRunnerUpId, 'Torneo Apertura (Liga FUTVE)');
      addVenShort(venOutcome.clausuraChampId, venOutcome.clausuraRunnerUpId, 'Torneo Clausura (Liga FUTVE)');
    }

    // Equador: Troféu de Líder da Fase Regular (R30) e Copa de la Liga
    if (leagueId === 'liga_equ' && equOutcome) {
      if (equOutcome.copaLigaChampId) {
        championClubIds.push(equOutcome.copaLigaChampId);
        const c = clubMap.get(equOutcome.copaLigaChampId);
        const r = equOutcome.copaLigaRunnerUpId ? clubMap.get(equOutcome.copaLigaRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Copa de la Liga (LigaPro)',
          championTeamName: c?.name || equOutcome.copaLigaChampId,
          runnerUpTeamName: r?.name || equOutcome.copaLigaRunnerUpId || 'Vice-campeão',
          userWon: equOutcome.copaLigaChampId === userClubId,
        });
      }
    }

    // Novo regulamento AFA: distribui também os troféus de Apertura e Clausura
    if (leagueId === 'liga_arg' && fixturesSouthAmerica?.liga_arg?.length) {
      const argChamps = resolveArgentinaChampions(fixturesSouthAmerica.liga_arg, table);
      if (argChamps.aperturaChampId) {
        championClubIds.push(argChamps.aperturaChampId);
        const c = clubMap.get(argChamps.aperturaChampId);
        const r = argChamps.aperturaRunnerUpId ? clubMap.get(argChamps.aperturaRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Torneo Apertura (AFA)',
          championTeamName: c?.name || argChamps.aperturaChampId,
          runnerUpTeamName: r?.name || argChamps.aperturaRunnerUpId || 'Vice-campeão',
          userWon: argChamps.aperturaChampId === userClubId,
        });
      }
      if (argChamps.clausuraChampId) {
        championClubIds.push(argChamps.clausuraChampId);
        const c = clubMap.get(argChamps.clausuraChampId);
        const r = argChamps.clausuraRunnerUpId ? clubMap.get(argChamps.clausuraRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Torneo Clausura (AFA)',
          championTeamName: c?.name || argChamps.clausuraChampId,
          runnerUpTeamName: r?.name || argChamps.clausuraRunnerUpId || 'Vice-campeão',
          userWon: argChamps.clausuraChampId === userClubId,
        });
      }
    }

    // Regulamento DIMAYOR: distribui troféus de Apertura e Finalización na Liga BetPlay
    if (leagueId === 'liga_col' && fixturesSouthAmerica?.liga_col?.length) {
      const colChamps = resolveColombiaChampions(fixturesSouthAmerica.liga_col, table);
      if (colChamps.aperturaChampId) {
        championClubIds.push(colChamps.aperturaChampId);
        const c = clubMap.get(colChamps.aperturaChampId);
        const r = colChamps.aperturaRunnerUpId ? clubMap.get(colChamps.aperturaRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Liga BetPlay Apertura (DIMAYOR)',
          championTeamName: c?.name || colChamps.aperturaChampId,
          runnerUpTeamName: r?.name || colChamps.aperturaRunnerUpId || 'Vice-campeão',
          userWon: colChamps.aperturaChampId === userClubId,
        });
      }
      if (colChamps.finalizacionChampId) {
        championClubIds.push(colChamps.finalizacionChampId);
        const c = clubMap.get(colChamps.finalizacionChampId);
        const r = colChamps.finalizacionRunnerUpId ? clubMap.get(colChamps.finalizacionRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Liga BetPlay Finalización (DIMAYOR)',
          championTeamName: c?.name || colChamps.finalizacionChampId,
          runnerUpTeamName: r?.name || colChamps.finalizacionRunnerUpId || 'Vice-campeão',
          userWon: colChamps.finalizacionChampId === userClubId,
        });
      }
    }

    // Regulamento APF: distribui troféus de Apertura e Clausura na Copa de Primera
    if (leagueId === 'liga_par' && fixturesSouthAmerica?.liga_par?.length) {
      const parChamps = resolveParaguayChampions(fixturesSouthAmerica.liga_par, table);
      if (parChamps.aperturaChampId) {
        championClubIds.push(parChamps.aperturaChampId);
        const c = clubMap.get(parChamps.aperturaChampId);
        const r = parChamps.aperturaRunnerUpId ? clubMap.get(parChamps.aperturaRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Torneo Apertura (APF)',
          championTeamName: c?.name || parChamps.aperturaChampId,
          runnerUpTeamName: r?.name || parChamps.aperturaRunnerUpId || 'Vice-campeão',
          userWon: parChamps.aperturaChampId === userClubId,
        });
      }
      if (parChamps.clausuraChampId) {
        championClubIds.push(parChamps.clausuraChampId);
        const c = clubMap.get(parChamps.clausuraChampId);
        const r = parChamps.clausuraRunnerUpId ? clubMap.get(parChamps.clausuraRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Torneo Clausura (APF)',
          championTeamName: c?.name || parChamps.clausuraChampId,
          runnerUpTeamName: r?.name || parChamps.clausuraRunnerUpId || 'Vice-campeão',
          userWon: parChamps.clausuraChampId === userClubId,
        });
      }
    }

    // Regulamento FPF: distribui troféus de Apertura e Clausura na Liga 1
    if (leagueId === 'liga_per' && fixturesSouthAmerica?.liga_per?.length) {
      const perChamps = resolvePeruChampions(fixturesSouthAmerica.liga_per, table);
      if (perChamps.aperturaChampId) {
        championClubIds.push(perChamps.aperturaChampId);
        const c = clubMap.get(perChamps.aperturaChampId);
        const r = perChamps.aperturaRunnerUpId ? clubMap.get(perChamps.aperturaRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Torneo Apertura (FPF)',
          championTeamName: c?.name || perChamps.aperturaChampId,
          runnerUpTeamName: r?.name || perChamps.aperturaRunnerUpId || 'Vice-campeão',
          userWon: perChamps.aperturaChampId === userClubId,
        });
      }
      if (perChamps.clausuraChampId) {
        championClubIds.push(perChamps.clausuraChampId);
        const c = clubMap.get(perChamps.clausuraChampId);
        const r = perChamps.clausuraRunnerUpId ? clubMap.get(perChamps.clausuraRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Torneo Clausura (FPF)',
          championTeamName: c?.name || perChamps.clausuraChampId,
          runnerUpTeamName: r?.name || perChamps.clausuraRunnerUpId || 'Vice-campeão',
          userWon: perChamps.clausuraChampId === userClubId,
        });
      }
    }

    // Torneo BetPlay DIMAYOR: distribui também os troféus de Torneo I e Torneo II
    if (leagueId === 'liga_col_2' && col2Outcome) {
      if (col2Outcome.torneoIChampId) {
        championClubIds.push(col2Outcome.torneoIChampId);
        const c = clubMap.get(col2Outcome.torneoIChampId);
        const r = col2Outcome.torneoIRunnerUpId ? clubMap.get(col2Outcome.torneoIRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Torneo BetPlay I (DIMAYOR)',
          championTeamName: c?.name || col2Outcome.torneoIChampId,
          runnerUpTeamName: r?.name || col2Outcome.torneoIRunnerUpId || 'Vice-campeão',
          userWon: col2Outcome.torneoIChampId === userClubId,
        });
      }
      if (col2Outcome.torneoIIChampId) {
        championClubIds.push(col2Outcome.torneoIIChampId);
        const c = clubMap.get(col2Outcome.torneoIIChampId);
        const r = col2Outcome.torneoIIRunnerUpId ? clubMap.get(col2Outcome.torneoIIRunnerUpId) : undefined;
        trophies.push({
          year: seasonYear,
          competition: 'Torneo BetPlay II (DIMAYOR)',
          championTeamName: c?.name || col2Outcome.torneoIIChampId,
          runnerUpTeamName: r?.name || col2Outcome.torneoIIRunnerUpId || 'Vice-campeão',
          userWon: col2Outcome.torneoIIChampId === userClubId,
        });
      }
    }

    if (skipFinancialCredit) continue;

    table.forEach((row, index) => {
      const pos = index + 1;
      let amount = 0;
      if (leagueId === 'liga_arg_2') {
        if (row.teamId === champId) amount = meta.championPrize;
        else if (row.teamId === runnerId || row.teamId === arg2Outcome?.reducidoWinnerId)
          amount = meta.runnerUpPrize;
        else if (pos <= 16) amount = Math.round(meta.runnerUpPrize * 0.45);
        else amount = Math.round(meta.runnerUpPrize * 0.2);
      } else if (leagueId === 'liga_bol_2') {
        if (pos === 1) amount = meta.championPrize;
        else if (pos === 2) amount = meta.runnerUpPrize;
        else if (pos <= 6) amount = Math.round(meta.runnerUpPrize * 0.45);
        else amount = Math.round(meta.runnerUpPrize * 0.2);
      } else if (leagueId === 'liga_chi_2') {
        if (row.teamId === champId) amount = meta.championPrize;
        else if (row.teamId === runnerId || row.teamId === chi2Outcome?.liguillaWinnerId)
          amount = meta.runnerUpPrize;
        else if (pos <= 8) amount = Math.round(meta.runnerUpPrize * 0.45);
        else amount = Math.round(meta.runnerUpPrize * 0.2);
      } else if (leagueId === 'liga_col_2') {
        if (col2Outcome?.promotedIds.includes(row.teamId)) amount = meta.championPrize;
        else if (row.teamId === col2Outcome?.torneoIChampId || row.teamId === col2Outcome?.torneoIIChampId)
          amount = meta.runnerUpPrize;
        else if (pos <= 8) amount = Math.round(meta.runnerUpPrize * 0.45);
        else amount = Math.round(meta.runnerUpPrize * 0.2);
      } else if (leagueId === 'liga_equ_2') {
        if (equ2Outcome?.championId === row.teamId) amount = meta.championPrize;
        else if (equ2Outcome?.promotedIds.includes(row.teamId)) amount = meta.runnerUpPrize;
        else if (pos <= 6) amount = Math.round(meta.runnerUpPrize * 0.45);
        else amount = Math.round(meta.runnerUpPrize * 0.2);
      } else if (leagueId === 'liga_par_2') {
        if (par2Outcome?.championId === row.teamId) amount = meta.championPrize;
        else if (par2Outcome?.promotedIds.includes(row.teamId)) amount = meta.runnerUpPrize;
        else if (pos <= 6) amount = Math.round(meta.runnerUpPrize * 0.45);
        else amount = Math.round(meta.runnerUpPrize * 0.2);
      } else if (leagueId === 'liga_per_2') {
        if (per2Outcome?.championId === row.teamId) amount = meta.championPrize;
        else if (per2Outcome?.promotedIds.includes(row.teamId)) amount = meta.runnerUpPrize;
        else if (pos <= 6) amount = Math.round(meta.runnerUpPrize * 0.45);
        else amount = Math.round(meta.runnerUpPrize * 0.2);
      } else if (leagueId === 'liga_uru_2') {
        if (uru2Outcome?.promotedIds[0] === row.teamId) amount = meta.championPrize;
        else if (uru2Outcome?.promotedIds.includes(row.teamId)) amount = meta.runnerUpPrize;
        else if (pos <= 6) amount = Math.round(meta.runnerUpPrize * 0.45);
        else amount = Math.round(meta.runnerUpPrize * 0.2);
      } else if (leagueId === 'liga_ven_2') {
        if (ven2Outcome?.championId === row.teamId) amount = meta.championPrize;
        else if (ven2Outcome?.promotedId === row.teamId || ven2Outcome?.runnerUpId === row.teamId)
          amount = meta.runnerUpPrize;
        else if (pos <= 8) amount = Math.round(meta.runnerUpPrize * 0.4);
        else amount = Math.round(meta.runnerUpPrize * 0.2);
      } else if (pos === 1) amount = meta.championPrize;
      else if (pos === 2) amount = meta.runnerUpPrize;
      else if (pos <= meta.libertadoresBerths) amount = Math.round(meta.runnerUpPrize * 0.65);
      else if (pos <= meta.libertadoresBerths + meta.sulamericanaBerths)
        amount = Math.round(meta.runnerUpPrize * 0.4);
      else amount = Math.round(meta.runnerUpPrize * 0.18);

      prizeByClub.set(row.teamId, (prizeByClub.get(row.teamId) || 0) + amount);

      if (row.teamId === userClubId) {
        const isArg2Promoted = Boolean(arg2Outcome?.promotedIds.includes(row.teamId));
        const isArg2Relegated = Boolean(arg2Outcome?.relegatedIds.includes(row.teamId));
        const isBol2Promoted = leagueId === 'liga_bol_2' && pos <= 2;
        const isBol2Relegated =
          leagueId === 'liga_bol_2' && pos > table.length - meta.relegationSlots;
        const isChi2Promoted = Boolean(chi2Outcome?.promotedIds.includes(row.teamId));
        const isChi2Relegated = Boolean(chi2Outcome?.relegatedIds.includes(row.teamId));
        const isCol2Promoted = Boolean(col2Outcome?.promotedIds.includes(row.teamId));
        const isEqu2Promoted = Boolean(equ2Outcome?.promotedIds.includes(row.teamId));
        const isEqu2Relegated = Boolean(equ2Outcome?.relegatedIds.includes(row.teamId));
        const isPar2Promoted = Boolean(par2Outcome?.promotedIds.includes(row.teamId));
        const isPar2Relegated = Boolean(par2Outcome?.relegatedIds.includes(row.teamId));
        const isPer2Promoted = Boolean(per2Outcome?.promotedIds.includes(row.teamId));
        const isPer2Relegated = Boolean(per2Outcome?.relegatedIds.includes(row.teamId));
        const isUru2Promoted = Boolean(uru2Outcome?.promotedIds.includes(row.teamId));
        const isUru2Relegated = Boolean(uru2Outcome?.relegatedIds.includes(row.teamId));
        const isVen2Promoted = Boolean(ven2Outcome?.promotedIds.includes(row.teamId));
        const qualNote =
          leagueId === 'liga_arg_2'
            ? isArg2Promoted
              ? 'Parabéns! Acesso garantido à Liga Profesional Argentina!'
              : isArg2Relegated
                ? 'Equipe rebaixada para a 3ª divisão argentina.'
                : 'Temporada encerrada na Primera Nacional.'
            : leagueId === 'liga_bol_2'
            ? isBol2Promoted
              ? 'Parabéns! Acesso garantido à División Profesional da Bolívia!'
              : isBol2Relegated
                ? 'Equipe rebaixada para a zona de descenso da 2ª divisão boliviana.'
                : 'Temporada encerrada na Segunda Divisão da Bolívia.'
            : leagueId === 'liga_chi_2'
            ? isChi2Promoted
              ? 'Parabéns! Acesso garantido à Liga de Primera do Chile!'
              : isChi2Relegated
                ? 'Equipe rebaixada para a Segunda División Profesional (3ª divisão chilena).'
                : 'Temporada encerrada na Primera B / Liga de Ascenso do Chile.'
            : leagueId === 'liga_col_2'
            ? isCol2Promoted
              ? 'Parabéns! Acesso garantido à Liga BetPlay Dimayor (1ª divisão da Colômbia)!'
              : 'Temporada encerrada no Torneo BetPlay Dimayor.'
            : leagueId === 'liga_equ_2'
            ? isEqu2Promoted
              ? 'Parabéns! Acesso garantido à LigaPro Ecuabet Serie A!'
              : isEqu2Relegated
                ? 'Equipe rebaixada para a Segunda Categoría do Equador.'
                : isEcuadorAffiliateClub(row.teamId)
                  ? 'Equipe filial: impedida de subir à Serie A pelo regulamento LigaPro.'
                  : 'Temporada encerrada na LigaPro Serie B.'
            : leagueId === 'liga_par_2'
            ? isPar2Promoted
              ? 'Parabéns! Acesso garantido à Copa de Primera APF!'
              : isPar2Relegated
                ? 'Equipe rebaixada pelo Promedio na División Intermedia APF.'
                : 'Temporada encerrada na División Intermedia APF.'
            : leagueId === 'liga_per_2'
            ? isPer2Promoted
              ? 'Parabéns! Acesso garantido à Liga 1 FPF do Peru!'
              : isPer2Relegated
                ? 'Equipe rebaixada para a Liga 3 do Peru.'
                : isPeruAffiliateClub(row.teamId)
                  ? 'Equipe filial: impedida de subir à Liga 1 pelo regulamento FPF.'
                  : 'Temporada encerrada na Liga 2 FPF.'
            : leagueId === 'liga_uru_2'
            ? isUru2Promoted
              ? 'Parabéns! Acesso garantido à Liga AUF Uruguaya!'
              : isUru2Relegated
                ? 'Equipe rebaixada pelo Promedio para a Primera Divisional C.'
                : 'Temporada encerrada na Segunda División Profesional.'
            : leagueId === 'liga_ven_2'
            ? isVen2Promoted
              ? 'Parabéns! Acesso garantido à Liga FUTVE (1ª divisão da Venezuela)!'
              : isVenezuelaAffiliateClub(row.teamId)
                ? 'Equipe filial: impedida de subir à Liga FUTVE pelo regulamento FVF.'
                : 'Temporada encerrada na Liga FUTVE 2.'
            : pos <= meta.libertadoresBerths
            ? 'Classificado para a CONMEBOL Libertadores!'
            : pos <= meta.libertadoresBerths + meta.sulamericanaBerths
            ? 'Classificado para a CONMEBOL Sul-Americana!'
            : 'Temporada encerrada no calendário nacional.';

        userInboxMessage = {
          id: `prize_${leagueId}_${seasonYear}_${Date.now()}`,
          date: endDate,
          round: meta.totalRounds,
          title:
            row.teamId === champId
              ? `CAMPEÃO! Título e Premiação da ${meta.name} ${seasonYear} (${meta.federation})`
              : `Premiação Final (${meta.federation}): ${pos}º Lugar na ${meta.name}`,
          message: `A federação (${meta.federation}) oficializou o encerramento da ${meta.name} ${seasonYear}. Sua equipe terminou na ${pos}ª colocação geral e recebeu R$ ${(
            amount / 1_000_000
          ).toFixed(1)}M de direitos e premiação. ${qualNote}`,
          type:
            row.teamId === champId || isArg2Promoted || isBol2Promoted || isChi2Promoted || isCol2Promoted || isEqu2Promoted || isPar2Promoted || isPer2Promoted || isVen2Promoted
              ? 'AWARD'
              : 'FINANCE',
          read: false,
        };
      }
    });
  }

  const updatedClubs = skipFinancialCredit
    ? clubs
    : clubs.map((club) => {
        const bonus = prizeByClub.get(club.id) || 0;
        if (bonus <= 0) return club;
        return {
          ...club,
          finances: {
            ...club.finances,
            balance: club.finances.balance + bonus,
            totalIncomeSeason: (club.finances.totalIncomeSeason || 0) + bonus,
          },
        };
      });

  return {
    updatedClubs,
    championClubIds,
    trophies,
    userInboxMessage,
  };
}
