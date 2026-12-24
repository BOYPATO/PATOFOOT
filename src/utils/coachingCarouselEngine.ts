import {
  Club,
  CoachMovementRecord,
  CoachStaff,
  CoachingCarouselState,
  Division,
  FormationType,
  GameSave,
  InboxMessage,
  ManagerCareerStint,
  ManagerJobOffer,
  PassingStyle,
  RealCoachProfile,
  Standing,
  TacticalMentality,
} from '../types/game';
import { formatShortDate } from './calendarUtils';
import { formatCurrency } from './individualAwardsEngine';
import {
  computeManagerSalary,
  generateBoardSeasonGoals,
  getClubSquadAvgOverall,
} from './boardCareerEngine';
import { recordFinanceLedgerMutation } from './financialFairPlayEngine';
import { resolveSoccerWikiManagerId } from './soccerWikiBrazilEngine';
import { resolveSoccerWikiEnglandManagerId } from './soccerWikiEnglandEngine';
import { resolveSoccerWikiCostaRicaManagerId } from './soccerWikiCostaRicaEngine';
import { resolveSoccerWikiJamaicaManagerId } from './soccerWikiJamaicaEngine';
import { resolveSoccerWikiHondurasManagerId } from './soccerWikiHondurasEngine';
import { resolveSoccerWikiPanamaManagerId } from './soccerWikiPanamaEngine';
import { resolveSoccerWikiGuatemalaManagerId } from './soccerWikiGuatemalaEngine';
import { getClubEconomyProfile } from './clubEconomyScale';
import {
  EUROPEAN_LEAGUES_META,
  getClubEuropeanLeagueId,
} from './europeLeaguesEngine';
import {
  getClubSouthAmericanLeagueId,
  SOUTH_AMERICAN_LEAGUES_META,
} from './southAmericaLeaguesEngine';
import {
  getClubWorldLeagueId,
  WORLD_LEAGUES_META,
} from './worldLeaguesEngine';
import { getClubEstadualConfig } from '../data/estaduais2026Config';

function resolveAnySoccerWikiCoachId(name: string) {
  return (
    resolveSoccerWikiManagerId(name) ||
    resolveSoccerWikiEnglandManagerId(name) ||
    resolveSoccerWikiCostaRicaManagerId(name) ||
    resolveSoccerWikiJamaicaManagerId(name) ||
    resolveSoccerWikiHondurasManagerId(name) ||
    resolveSoccerWikiPanamaManagerId(name) ||
    resolveSoccerWikiGuatemalaManagerId(name)
  );
}

function stripLegacyCoachPhoto(coach: RealCoachProfile): RealCoachProfile {
  const raw = coach as RealCoachProfile & { photoUrl?: unknown };
  if (!('photoUrl' in raw)) return coach;
  const { photoUrl: _p, ...clean } = raw;
  return clean;
}

// Catálogo de treinadores reais livres no mercado (Temporada 2026)
export const INITIAL_FREE_AGENT_REAL_COACHES: RealCoachProfile[] = [
  {
    id: 'rc_jorge_jesus',
    name: 'Jorge Jesus',
    nationality: 'Portugal',
    age: 71,
    prestige: 93,
    preferredFormation: '4-4-2',
    mentality: 'Pressão Total',
    passing: 'Curto (Posse)',
    styleLabel: 'Linha Alta & Sufoco Ofensivo',
    monthlySalaryDemand: 1_950_000,
    signingFee: 4_800_000,
  },
  {
    id: 'rc_filipe_luis',
    name: 'Filipe Luís',
    nationality: 'Brasil',
    age: 40,
    prestige: 89,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Pressão Pós-Perda & Jogo Apoiado',
    monthlySalaryDemand: 1_150_000,
    signingFee: 2_600_000,
  },
  {
    id: 'rc_luis_castro',
    name: 'Luís Castro',
    nationality: 'Portugal',
    age: 64,
    prestige: 88,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Controle Posicional Europeu',
    monthlySalaryDemand: 1_450_000,
    signingFee: 3_400_000,
  },
  {
    id: 'rc_vojvoda',
    name: 'Juan Pablo Vojvoda',
    nationality: 'Argentina',
    age: 50,
    prestige: 87,
    preferredFormation: '3-5-2',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Intensidade & Transição Vertical',
    monthlySalaryDemand: 1_100_000,
    signingFee: 2_500_000,
  },
  {
    id: 'rc_sampaoli',
    name: 'Jorge Sampaoli',
    nationality: 'Argentina',
    age: 65,
    prestige: 86,
    preferredFormation: '3-4-3',
    mentality: 'Pressão Total',
    passing: 'Curto (Posse)',
    styleLabel: 'Ataque Posicional & Amplitude',
    monthlySalaryDemand: 1_300_000,
    signingFee: 2_900_000,
  },
  {
    id: 'rc_fernando_diniz',
    name: 'Fernando Diniz',
    nationality: 'Brasil',
    age: 52,
    prestige: 85,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Posse Associativa & Aproximação',
    monthlySalaryDemand: 1_050_000,
    signingFee: 2_200_000,
    roleLabel: 'Treinador',
    freeSince: '07/10/2026',
    ppm: 1.47,
    lastTeam: 'SC Corinthians',
    trophies: 0,
  },
  {
    id: 'rc_felipao',
    name: 'Luiz Felipe Scolari',
    nationality: 'Brasil',
    age: 77,
    prestige: 85,
    preferredFormation: '4-2-3-1',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Copero & Solidez em Mata-Mata',
    monthlySalaryDemand: 980_000,
    signingFee: 2_100_000,
  },
  {
    id: 'rc_crespo',
    name: 'Hernán Crespo',
    nationality: 'Argentina',
    age: 50,
    prestige: 84,
    preferredFormation: '3-5-2',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Jogo Vertical Sul-Americano',
    monthlySalaryDemand: 950_000,
    signingFee: 2_000_000,
  },
  {
    id: 'rc_zubeldia',
    name: 'Luis Zubeldía',
    nationality: 'Argentina',
    age: 45,
    prestige: 84,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Compactação & Transição Rápida',
    monthlySalaryDemand: 920_000,
    signingFee: 1_950_000,
  },
  {
    id: 'rc_quinteros',
    name: 'Gustavo Quinteros',
    nationality: 'Argentina',
    age: 60,
    prestige: 83,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Equilíbrio Continental',
    monthlySalaryDemand: 880_000,
    signingFee: 1_850_000,
  },
  {
    id: 'rc_ramon_diaz',
    name: 'Ramón Díaz',
    nationality: 'Argentina',
    age: 66,
    prestige: 83,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Gestão de Vestiário & Ataque Direto',
    monthlySalaryDemand: 900_000,
    signingFee: 1_900_000,
  },
  {
    id: 'rc_roger_machado',
    name: 'Roger Machado',
    nationality: 'Brasil',
    age: 51,
    prestige: 82,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Organização Tática & Corredores',
    monthlySalaryDemand: 780_000,
    signingFee: 1_600_000,
    roleLabel: 'Treinador',
    freeSince: '13/05/2026',
    ppm: 1.67,
    lastTeam: 'São Paulo FC',
    trophies: 0,
  },
  {
    id: 'rc_mano_menezes',
    name: 'Mano Menezes',
    nationality: 'Brasil',
    age: 63,
    prestige: 81,
    preferredFormation: '4-2-3-1',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Consistência Defensiva & Transição',
    monthlySalaryDemand: 760_000,
    signingFee: 1_550_000,
  },
  {
    id: 'rc_pedro_caixinha',
    name: 'Pedro Caixinha',
    nationality: 'Portugal',
    age: 55,
    prestige: 81,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Pressão Alta & Jogo Vertical',
    monthlySalaryDemand: 740_000,
    signingFee: 1_500_000,
  },
  {
    id: 'rc_carille',
    name: 'Fábio Carille',
    nationality: 'Brasil',
    age: 52,
    prestige: 80,
    preferredFormation: '4-1-4-1',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Bloco Compacto & Eficiência',
    monthlySalaryDemand: 680_000,
    signingFee: 1_350_000,
  },
  {
    id: 'rc_pezzolano',
    name: 'Paulo Pezzolano',
    nationality: 'Uruguai',
    age: 42,
    prestige: 80,
    preferredFormation: '3-4-3',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Dinâmica Intensa Uruguaia',
    monthlySalaryDemand: 690_000,
    signingFee: 1_400_000,
  },
  {
    id: 'rc_luxemburgo',
    name: 'Vanderlei Luxemburgo',
    nationality: 'Brasil',
    age: 73,
    prestige: 79,
    preferredFormation: '4-4-2',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Leitura Clássica & Talento Individual',
    monthlySalaryDemand: 620_000,
    signingFee: 1_200_000,
  },
  {
    id: 'rc_osorio',
    name: 'Juan Carlos Osorio',
    nationality: 'Colômbia',
    age: 64,
    prestige: 78,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Rotação Tática & Amplitude',
    monthlySalaryDemand: 590_000,
    signingFee: 1_150_000,
  },
  {
    id: 'rc_leo_conde',
    name: 'Léo Condé',
    nationality: 'Brasil',
    age: 48,
    prestige: 78,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Equilíbrio & Bola Parada Forte',
    monthlySalaryDemand: 480_000,
    signingFee: 950_000,
    roleLabel: 'Treinador',
    freeSince: '15/09/2026',
    ppm: 1.5,
    lastTeam: 'Clube do Remo',
    trophies: 0,
  },
  {
    id: 'rc_antonio_oliveira',
    name: 'António Oliveira',
    nationality: 'Portugal',
    age: 43,
    prestige: 77,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Transição Rápida pelos Flancos',
    monthlySalaryDemand: 490_000,
    signingFee: 980_000,
  },
  {
    id: 'rc_guto_ferreira',
    name: 'Guto Ferreira',
    nationality: 'Brasil',
    age: 60,
    prestige: 76,
    preferredFormation: '4-4-2',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Especialista em Acessos',
    monthlySalaryDemand: 410_000,
    signingFee: 820_000,
  },
  {
    id: 'rc_rafael_paiva',
    name: 'Rafael Paiva',
    nationality: 'Brasil',
    age: 41,
    prestige: 75,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Valorização da Base & Equilíbrio',
    monthlySalaryDemand: 380_000,
    signingFee: 750_000,
  },
  {
    id: 'rc_ze_ricardo',
    name: 'Zé Ricardo',
    nationality: 'Brasil',
    age: 54,
    prestige: 74,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Organização de Setores',
    monthlySalaryDemand: 340_000,
    signingFee: 680_000,
  },
  {
    id: 'rc_jorginho',
    name: 'Jorginho',
    nationality: 'Brasil',
    age: 61,
    prestige: 74,
    preferredFormation: '4-4-2',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Transição Segura',
    monthlySalaryDemand: 330_000,
    signingFee: 650_000,
  },
  {
    id: 'rc_lisca',
    name: 'Lisca',
    nationality: 'Brasil',
    age: 53,
    prestige: 74,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Motivação & Choque de Gestão',
    monthlySalaryDemand: 320_000,
    signingFee: 620_000,
  },
  {
    id: 'rc_morinigo',
    name: 'Gustavo Morínigo',
    nationality: 'Paraguai',
    age: 48,
    prestige: 74,
    preferredFormation: '4-4-2',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Pegada Competitiva Paraguaia',
    monthlySalaryDemand: 310_000,
    signingFee: 600_000,
  },
  {
    id: 'rc_fabio_matias',
    name: 'Fábio Matias',
    nationality: 'Brasil',
    age: 46,
    prestige: 73,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Desenvolvimento de Jovens',
    monthlySalaryDemand: 280_000,
    signingFee: 540_000,
  },
  {
    id: 'rc_dal_pozzo',
    name: 'Gilmar Dal Pozzo',
    nationality: 'Brasil',
    age: 57,
    prestige: 73,
    preferredFormation: '4-4-2',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Firmeza Defensiva',
    monthlySalaryDemand: 270_000,
    signingFee: 520_000,
    roleLabel: 'Treinador',
    freeSince: '06/09/2026',
    ppm: 1.5,
    lastTeam: 'Sport Recife',
    trophies: 0,
  },
  {
    id: 'rc_barroca',
    name: 'Eduardo Barroca',
    nationality: 'Brasil',
    age: 43,
    prestige: 72,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Saída Apoiada desde a Defesa',
    monthlySalaryDemand: 250_000,
    signingFee: 480_000,
  },
  {
    id: 'rc_william_batista',
    name: 'William Batista',
    nationality: 'Brasil',
    age: 32,
    prestige: 72,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Escola Moderna de Construção',
    monthlySalaryDemand: 240_000,
    signingFee: 460_000,
  },
  {
    id: 'rc_chamusca',
    name: 'Marcelo Chamusca',
    nationality: 'Brasil',
    age: 59,
    prestige: 71,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Regularidade em Pontos Corridos',
    monthlySalaryDemand: 210_000,
    signingFee: 410_000,
  },
  {
    id: 'rc_dado',
    name: 'Dado Cavalcanti',
    nationality: 'Brasil',
    age: 44,
    prestige: 70,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Construção pelo Setor Central',
    monthlySalaryDemand: 190_000,
    signingFee: 360_000,
  },
  {
    id: 'rc_gareth_southgate',
    name: 'Gareth Southgate',
    nationality: 'Inglaterra',
    age: 56,
    prestige: 88,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Gestão de Seleções & Organização Tática',
    monthlySalaryDemand: 1_550_000,
    signingFee: 3_500_000,
    roleLabel: 'Treinador',
    freeSince: '16/07/2024',
    ppm: 1.67,
    lastTeam: 'Inglaterra',
    trophies: 0,
  },
  {
    id: 'rc_graham_potter',
    name: 'Graham Potter',
    nationality: 'Inglaterra',
    age: 50,
    prestige: 84,
    preferredFormation: '3-4-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Fluidez Tática & Construção Apoiada',
    monthlySalaryDemand: 1_100_000,
    signingFee: 2_400_000,
  },
  {
    id: 'rc_sean_dyche',
    name: 'Sean Dyche',
    nationality: 'Inglaterra',
    age: 55,
    prestige: 81,
    preferredFormation: '4-4-2',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Solidez Física & Bola Aérea Inglesa',
    monthlySalaryDemand: 890_000,
    signingFee: 1_900_000,
    roleLabel: 'Treinador',
    freeSince: '12/02/2026',
    ppm: 1.33,
    lastTeam: 'Nottingham Forest',
    trophies: 0,
  },
  {
    id: 'rc_gary_oneil',
    name: "Gary O'Neil",
    nationality: 'Inglaterra',
    age: 43,
    prestige: 79,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Transição Rápida & Adaptação ao Rival',
    monthlySalaryDemand: 680_000,
    signingFee: 1_400_000,
    roleLabel: 'Treinador',
    freeSince: '30/06/2026',
    ppm: 1.17,
    lastTeam: 'RC Strasbourg',
    trophies: 0,
  },
  {
    id: 'rc_steven_gerrard',
    name: 'Steven Gerrard',
    nationality: 'Inglaterra',
    age: 45,
    prestige: 78,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Intensidade no Meio & Liderança',
    monthlySalaryDemand: 720_000,
    signingFee: 1_500_000,
  },
  {
    id: 'rc_jurgen_klopp',
    name: 'Jürgen Klopp',
    nationality: 'Alemanha',
    age: 58,
    prestige: 96,
    preferredFormation: '4-3-3',
    mentality: 'Pressão Total',
    passing: 'Misto',
    styleLabel: 'Gegenpressing & Intensidade Máxima',
    monthlySalaryDemand: 2_800_000,
    signingFee: 6_500_000,
  },
  {
    id: 'rc_zinedine_zidane',
    name: 'Zinédine Zidane',
    nationality: 'França',
    age: 53,
    prestige: 95,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Gestão de Galácticos & Decisão Continental',
    monthlySalaryDemand: 2_600_000,
    signingFee: 6_000_000,
  },
  {
    id: 'rc_xavi_hernandez',
    name: 'Xavi Hernández',
    nationality: 'Espanha',
    age: 46,
    prestige: 88,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Jogo de Posição & Posse Catalã',
    monthlySalaryDemand: 1_800_000,
    signingFee: 4_100_000,
  },
  {
    id: 'rc_roberto_mancini',
    name: 'Roberto Mancini',
    nationality: 'Itália',
    age: 61,
    prestige: 87,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Organização Italiana & Versatilidade',
    monthlySalaryDemand: 1_650_000,
    signingFee: 3_600_000,
  },
  {
    id: 'rc_mauricio_pochettino',
    name: 'Mauricio Pochettino',
    nationality: 'Argentina',
    age: 54,
    prestige: 86,
    preferredFormation: '4-2-3-1',
    mentality: 'Pressão Total',
    passing: 'Curto (Posse)',
    styleLabel: 'Pressão Alta & Desenvolvimento de Jovens',
    monthlySalaryDemand: 1_600_000,
    signingFee: 3_500_000,
  },
  {
    id: 'rc_erik_ten_hag',
    name: 'Erik ten Hag',
    nationality: 'Holanda',
    age: 56,
    prestige: 85,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Transição Dinâmica & Rigor Tático',
    monthlySalaryDemand: 1_500_000,
    signingFee: 3_200_000,
  },
  {
    id: 'rc_sergio_conceicao',
    name: 'Sérgio Conceição',
    nationality: 'Portugal',
    age: 51,
    prestige: 86,
    preferredFormation: '4-4-2',
    mentality: 'Pressão Total',
    passing: 'Misto',
    styleLabel: 'Competitividade Feroz & Pressão Coletiva',
    monthlySalaryDemand: 1_550_000,
    signingFee: 3_400_000,
  },
  {
    id: 'rc_luciano_spalletti',
    name: 'Luciano Spalletti',
    nationality: 'Itália',
    age: 67,
    prestige: 88,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Amplitude Tática & Construção Apoiada',
    monthlySalaryDemand: 1_650_000,
    signingFee: 3_700_000,
  },
  {
    id: 'rc_joachim_low',
    name: 'Joachim Löw',
    nationality: 'Alemanha',
    age: 66,
    prestige: 85,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Posse Progressiva & Escola Alemã',
    monthlySalaryDemand: 1_350_000,
    signingFee: 2_800_000,
    roleLabel: 'Treinador',
    freeSince: '31/07/2021',
    ppm: 1.87,
    lastTeam: 'Alemanha',
    trophies: 0,
  },
  {
    id: 'rc_rafael_benitez',
    name: 'Rafael Benítez',
    nationality: 'Espanha',
    age: 65,
    prestige: 83,
    preferredFormation: '4-2-3-1',
    mentality: 'Defensivo',
    passing: 'Misto',
    styleLabel: 'Compactação Estratégica & Copas',
    monthlySalaryDemand: 1_150_000,
    signingFee: 2_300_000,
  },
  // Lista ampliada de técnicos reais livres no mercado (2026/27)
  {
    id: 'rc_didier_deschamps',
    name: 'Didier Deschamps',
    nationality: 'França',
    age: 58,
    prestige: 91,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Pragmatismo Campeão & Mata-Mata',
    monthlySalaryDemand: 1_950_000,
    signingFee: 4_500_000,
    roleLabel: 'Treinador',
    freeSince: '31/07/2026',
    ppm: 1.9,
    lastTeam: 'França',
    trophies: 1,
  },
  {
    id: 'rc_pep_guardiola',
    name: 'Pep Guardiola',
    nationality: 'Espanha',
    age: 55,
    prestige: 97,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Jogo de Posição & Domínio Total',
    monthlySalaryDemand: 3_200_000,
    signingFee: 7_500_000,
    roleLabel: 'Treinador',
    freeSince: '30/06/2026',
    ppm: 2.32,
    lastTeam: 'Manchester City FC',
    trophies: 0,
  },
  {
    id: 'rc_arne_slot',
    name: 'Arne Slot',
    nationality: 'Holanda',
    age: 48,
    prestige: 92,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Pressão Organizada & Ritmo Alto',
    monthlySalaryDemand: 2_300_000,
    signingFee: 5_200_000,
    roleLabel: 'Treinador',
    freeSince: '30/05/2026',
    ppm: 2.02,
    lastTeam: 'Liverpool FC',
    trophies: 0,
  },
  {
    id: 'rc_julian_nagelsmann',
    name: 'Julian Nagelsmann',
    nationality: 'Alemanha',
    age: 39,
    prestige: 91,
    preferredFormation: '4-2-3-1',
    mentality: 'Pressão Total',
    passing: 'Curto (Posse)',
    styleLabel: 'Fluidez Moderna & Intensidade Alemã',
    monthlySalaryDemand: 2_100_000,
    signingFee: 4_800_000,
    roleLabel: 'Treinador',
    freeSince: '03/07/2026',
    ppm: 1.95,
    lastTeam: 'Alemanha',
    trophies: 1,
  },
  {
    id: 'rc_michael_carrick',
    name: 'Michael Carrick',
    nationality: 'Inglaterra',
    age: 45,
    prestige: 82,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Construção Limpa & Mobilidade',
    monthlySalaryDemand: 1_100_000,
    signingFee: 2_400_000,
    roleLabel: 'Treinador',
    freeSince: '12/11/2026',
    ppm: 1.6,
    lastTeam: 'Manchester United FC',
    trophies: 0,
  },
  {
    id: 'rc_igor_tudor',
    name: 'Igor Tudor',
    nationality: 'Croácia',
    age: 48,
    prestige: 82,
    preferredFormation: '3-4-3',
    mentality: 'Pressão Total',
    passing: 'Misto',
    styleLabel: 'Marcação Individual & Ritmo Físico',
    monthlySalaryDemand: 1_150_000,
    signingFee: 2_500_000,
    roleLabel: 'Treinador',
    freeSince: '29/03/2026',
    ppm: 1.58,
    lastTeam: 'Tottenham Hotspur',
    trophies: 0,
  },
  {
    id: 'rc_ronald_koeman',
    name: 'Ronald Koeman',
    nationality: 'Holanda',
    age: 63,
    prestige: 86,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Escola Holandesa & Solidez',
    monthlySalaryDemand: 1_450_000,
    signingFee: 3_100_000,
    roleLabel: 'Treinador',
    freeSince: '31/07/2026',
    ppm: 1.83,
    lastTeam: 'Holanda',
    trophies: 0,
  },
  {
    id: 'rc_thiago_motta',
    name: 'Thiago Motta',
    nationality: 'Itália',
    age: 44,
    prestige: 84,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Saída Curta & Controle de Espaço',
    monthlySalaryDemand: 1_350_000,
    signingFee: 2_900_000,
    roleLabel: 'Treinador',
    freeSince: '23/03/2025',
    ppm: 1.56,
    lastTeam: 'Juventus FC',
    trophies: 0,
  },
  {
    id: 'rc_pierre_sage',
    name: 'Pierre Sage',
    nationality: 'França',
    age: 47,
    prestige: 84,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Protagonismo Coletivo & Transições',
    monthlySalaryDemand: 1_250_000,
    signingFee: 2_700_000,
    roleLabel: 'Treinador',
    freeSince: '12/11/2026',
    ppm: 1.91,
    lastTeam: 'Crystal Palace FC',
    trophies: 0,
  },
  {
    id: 'rc_eddie_howe',
    name: 'Eddie Howe',
    nationality: 'Inglaterra',
    age: 49,
    prestige: 86,
    preferredFormation: '4-3-3',
    mentality: 'Pressão Total',
    passing: 'Misto',
    styleLabel: 'Intensidade Inglesa & Pressão Alta',
    monthlySalaryDemand: 1_650_000,
    signingFee: 3_600_000,
    roleLabel: 'Treinador',
    freeSince: '31/07/2026',
    ppm: 1.54,
    lastTeam: 'Newcastle United',
    trophies: 0,
  },
  {
    id: 'rc_vitor_pereira',
    name: 'Vítor Pereira',
    nationality: 'Portugal',
    age: 58,
    prestige: 85,
    preferredFormation: '3-4-3',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Rigor Tático & Competitividade',
    monthlySalaryDemand: 1_300_000,
    signingFee: 2_800_000,
    roleLabel: 'Treinador',
    freeSince: '30/06/2026',
    ppm: 1.84,
    lastTeam: 'Nottingham Forest',
    trophies: 0,
  },
  {
    id: 'rc_rudi_garcia',
    name: 'Rudi Garcia',
    nationality: 'França',
    age: 62,
    prestige: 82,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Ataque pelos Lados & Experiência',
    monthlySalaryDemand: 1_080_000,
    signingFee: 2_300_000,
    roleLabel: 'Treinador',
    freeSince: '31/07/2026',
    ppm: 1.74,
    lastTeam: 'Bélgica',
    trophies: 0,
  },
  {
    id: 'rc_emerse_fae',
    name: 'Emerse Faé',
    nationality: 'Costa do Marfim',
    age: 42,
    prestige: 79,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Energia Coletiva & Força Física',
    monthlySalaryDemand: 680_000,
    signingFee: 1_450_000,
    roleLabel: 'Treinador',
    freeSince: '31/07/2026',
    ppm: 1.75,
    lastTeam: 'Costa do Marfim',
    trophies: 0,
  },
  {
    id: 'rc_ole_werner',
    name: 'Ole Werner',
    nationality: 'Alemanha',
    age: 38,
    prestige: 81,
    preferredFormation: '3-5-2',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Verticalidade Alemã & Jovens',
    monthlySalaryDemand: 940_000,
    signingFee: 2_000_000,
    roleLabel: 'Treinador',
    freeSince: '17/06/2026',
    ppm: 1.7,
    lastTeam: 'RB Leipzig',
    trophies: 0,
  },
  {
    id: 'rc_pape_thiaw',
    name: 'Pape Thiaw',
    nationality: 'Senegal',
    age: 45,
    prestige: 81,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Transição Africana & Organização',
    monthlySalaryDemand: 760_000,
    signingFee: 1_600_000,
    roleLabel: 'Treinador',
    freeSince: '11/07/2026',
    ppm: 2.22,
    lastTeam: 'Senegal',
    trophies: 0,
  },
  {
    id: 'rc_zsolt_low',
    name: 'Zsolt Löw',
    nationality: 'Hungria',
    age: 47,
    prestige: 76,
    preferredFormation: '4-2-3-1',
    mentality: 'Pressão Total',
    passing: 'Misto',
    styleLabel: 'Escola Red Bull & Pressing',
    monthlySalaryDemand: 620_000,
    signingFee: 1_250_000,
    roleLabel: 'Treinador',
    freeSince: '30/06/2025',
    ppm: 1.13,
    lastTeam: 'RB Leipzig',
    trophies: 0,
  },
  {
    id: 'rc_jon_dahl_tomasson',
    name: 'Jon Dahl Tomasson',
    nationality: 'Dinamarca',
    age: 50,
    prestige: 79,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Jogo Apoiado Nórdico & Ataque',
    monthlySalaryDemand: 720_000,
    signingFee: 1_500_000,
    roleLabel: 'Treinador',
    freeSince: '14/10/2025',
    ppm: 1.6,
    lastTeam: 'Suécia',
    trophies: 0,
  },
  {
    id: 'rc_kasper_hjulmand',
    name: 'Kasper Hjulmand',
    nationality: 'Dinamarca',
    age: 54,
    prestige: 83,
    preferredFormation: '3-4-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Leitura Tática & Gestão Humana',
    monthlySalaryDemand: 1_050_000,
    signingFee: 2_200_000,
    roleLabel: 'Treinador',
    freeSince: '30/06/2026',
    ppm: 1.5,
    lastTeam: 'Bayer 04 Leverkusen',
    trophies: 0,
  },
  {
    id: 'rc_rui_borges',
    name: 'Rui Borges',
    nationality: 'Portugal',
    age: 45,
    prestige: 83,
    preferredFormation: '4-4-2',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Disciplina Portuguesa & Verticalidade',
    monthlySalaryDemand: 980_000,
    signingFee: 2_100_000,
    roleLabel: 'Treinador',
    freeSince: '01/11/2026',
    ppm: 1.8,
    lastTeam: 'Sporting CP',
    trophies: 0,
  },
  {
    id: 'rc_vincenzo_montella',
    name: 'Vincenzo Montella',
    nationality: 'Itália',
    age: 52,
    prestige: 81,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Técnica Italiana & Ataque Fluido',
    monthlySalaryDemand: 960_000,
    signingFee: 2_050_000,
    roleLabel: 'Treinador',
    freeSince: '09/10/2026',
    ppm: 1.59,
    lastTeam: 'Peru',
    trophies: 0,
  },
  {
    id: 'rc_antonio_conte',
    name: 'Antonio Conte',
    nationality: 'Itália',
    age: 57,
    prestige: 92,
    preferredFormation: '3-5-2',
    mentality: 'Pressão Total',
    passing: 'Misto',
    styleLabel: 'Exigência Máxima & Alas Dominantes',
    monthlySalaryDemand: 2_400_000,
    signingFee: 5_500_000,
    roleLabel: 'Treinador',
    freeSince: '04/06/2026',
    ppm: 1.98,
    lastTeam: 'Napoli',
    trophies: 0,
  },
  {
    id: 'rc_sebastian_beccacece',
    name: 'Sebastián Beccacece',
    nationality: 'Argentina',
    age: 46,
    prestige: 80,
    preferredFormation: '3-4-3',
    mentality: 'Pressão Total',
    passing: 'Curto (Posse)',
    styleLabel: 'Intensidade Sul-Americana & Posse',
    monthlySalaryDemand: 780_000,
    signingFee: 1_650_000,
    roleLabel: 'Treinador',
    freeSince: '31/07/2026',
    ppm: 1.51,
    lastTeam: 'Equador',
    trophies: 0,
  },
  {
    id: 'rc_habib_beye',
    name: 'Habib Beye',
    nationality: 'Senegal',
    age: 49,
    prestige: 80,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Organização Moderna & Transição',
    monthlySalaryDemand: 820_000,
    signingFee: 1_750_000,
    roleLabel: 'Treinador',
    freeSince: '30/06/2026',
    ppm: 1.69,
    lastTeam: 'Olympique Marselha',
    trophies: 0,
  },
  {
    id: 'rc_marcelo_bielsa',
    name: 'Marcelo Bielsa',
    nationality: 'Argentina',
    age: 71,
    prestige: 87,
    preferredFormation: '3-4-3',
    mentality: 'Pressão Total',
    passing: 'Curto (Posse)',
    styleLabel: 'Ritmo Alucinante & Marcação Pressão',
    monthlySalaryDemand: 1_450_000,
    signingFee: 3_200_000,
    roleLabel: 'Treinador',
    freeSince: '30/06/2026',
    ppm: 1.67,
    lastTeam: 'Uruguai',
    trophies: 0,
  },
  {
    id: 'rc_sam_allardyce',
    name: 'Sam Allardyce',
    nationality: 'Inglaterra',
    age: 72,
    prestige: 76,
    preferredFormation: '4-4-2',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Sobrevivência & Bola Parada',
    monthlySalaryDemand: 680_000,
    signingFee: 1_350_000,
    roleLabel: 'Treinador',
    freeSince: '30/06/2023',
    ppm: 1.39,
    lastTeam: 'Leeds United FC',
    trophies: 0,
  },
  {
    id: 'rc_fabio_grosso',
    name: 'Fabio Grosso',
    nationality: 'Itália',
    age: 49,
    prestige: 80,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Amplitude & Equilíbrio Italiano',
    monthlySalaryDemand: 810_000,
    signingFee: 1_700_000,
    roleLabel: 'Treinador',
    freeSince: '06/09/2026',
    ppm: 1.7,
    lastTeam: 'ACF Fiorentina',
    trophies: 0,
  },
  {
    id: 'rc_hugo_oliveira',
    name: 'Hugo Oliveira',
    nationality: 'Portugal',
    age: 47,
    prestige: 75,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Desenvolvimento & Compactação',
    monthlySalaryDemand: 520_000,
    signingFee: 1_050_000,
    roleLabel: 'Treinador',
    freeSince: '18/11/2026',
    ppm: 1.46,
    lastTeam: 'RC Strasbourg',
    trophies: 0,
  },
  {
    id: 'rc_rui_barros',
    name: 'Rui Barros',
    nationality: 'Portugal',
    age: 61,
    prestige: 72,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Formação & Controle de Meio',
    monthlySalaryDemand: 390_000,
    signingFee: 780_000,
    roleLabel: 'Treinador',
    freeSince: '30/06/2024',
    ppm: 1.15,
    lastTeam: 'FC Porto',
    trophies: 0,
  },
  {
    id: 'rc_marcelino',
    name: 'Marcelino',
    nationality: 'Espanha',
    age: 61,
    prestige: 84,
    preferredFormation: '4-4-2',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Dupla Linha de 4 & Contra-Golpe',
    monthlySalaryDemand: 1_250_000,
    signingFee: 2_700_000,
    roleLabel: 'Treinador',
    freeSince: '30/06/2026',
    ppm: 1.63,
    lastTeam: 'Villarreal CF',
    trophies: 0,
  },
  {
    id: 'rc_rob_edwards',
    name: 'Rob Edwards',
    nationality: 'País de Gales',
    age: 43,
    prestige: 75,
    preferredFormation: '3-5-2',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Intensidade Física & Jogo Direto',
    monthlySalaryDemand: 580_000,
    signingFee: 1_150_000,
    roleLabel: 'Treinador',
    freeSince: '11/06/2026',
    ppm: 1.36,
    lastTeam: 'Wolverhampton Wanderers',
    trophies: 0,
  },
  {
    id: 'rc_stefano_pioli',
    name: 'Stefano Pioli',
    nationality: 'Itália',
    age: 61,
    prestige: 85,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Transição Dinâmica & Gestão',
    monthlySalaryDemand: 1_400_000,
    signingFee: 3_000_000,
    roleLabel: 'Treinador',
    freeSince: '04/11/2025',
    ppm: 1.56,
    lastTeam: 'ACF Fiorentina',
    trophies: 0,
  },
  {
    id: 'rc_mario_yepes',
    name: 'Mario Yepes',
    nationality: 'Colômbia',
    age: 50,
    prestige: 74,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Liderança Defensiva & Raça',
    monthlySalaryDemand: 410_000,
    signingFee: 820_000,
    roleLabel: 'Treinador',
    freeSince: '31/12/2021',
    ppm: 1.64,
    lastTeam: 'Colômbia',
    trophies: 0,
  },
  {
    id: 'rc_nuno_espirito_santo',
    name: 'Nuno Espírito Santo',
    nationality: 'Portugal',
    age: 52,
    prestige: 85,
    preferredFormation: '4-2-3-1',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Bloco Baixo & Contra-Ataque Letal',
    monthlySalaryDemand: 1_450_000,
    signingFee: 3_100_000,
    roleLabel: 'Treinador',
    freeSince: '03/11/2026',
    ppm: 1.68,
    lastTeam: 'West Ham United',
    trophies: 0,
  },
  {
    id: 'rc_otto_addo',
    name: 'Otto Addo',
    nationality: 'Gana',
    age: 51,
    prestige: 75,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Desenvolvimento & Transição Rápida',
    monthlySalaryDemand: 490_000,
    signingFee: 980_000,
    roleLabel: 'Treinador',
    freeSince: '31/03/2026',
    ppm: 1.36,
    lastTeam: 'Gana',
    trophies: 0,
  },
  {
    id: 'rc_masanaga_kageyama',
    name: 'Masanaga Kageyama',
    nationality: 'Japão',
    age: 59,
    prestige: 71,
    preferredFormation: '4-4-2',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Disciplina Japonesa & Posse',
    monthlySalaryDemand: 320_000,
    signingFee: 640_000,
    roleLabel: 'Treinador',
    freeSince: '07/10/2025',
    ppm: 1.29,
    lastTeam: 'Japão',
    trophies: 0,
  },
  {
    id: 'rc_vladimir_petkovic',
    name: 'Vladimir Petkovic',
    nationality: 'Suíça',
    age: 63,
    prestige: 83,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Solidez Internacional & Versatilidade',
    monthlySalaryDemand: 1_050_000,
    signingFee: 2_250_000,
    roleLabel: 'Treinador',
    freeSince: '03/08/2026',
    ppm: 1.76,
    lastTeam: 'Argélia',
    trophies: 0,
  },
  {
    id: 'rc_willy_sagnol',
    name: 'Willy Sagnol',
    nationality: 'França',
    age: 49,
    prestige: 80,
    preferredFormation: '3-5-2',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Compactação & Surpresa em Transição',
    monthlySalaryDemand: 790_000,
    signingFee: 1_650_000,
    roleLabel: 'Treinador',
    freeSince: '25/09/2026',
    ppm: 1.56,
    lastTeam: 'Geórgia',
    trophies: 0,
  },
  {
    id: 'rc_ismail_kartal',
    name: 'Ismail Kartal',
    nationality: 'Turquia',
    age: 65,
    prestige: 81,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Força em Casa & Bola Aérea',
    monthlySalaryDemand: 880_000,
    signingFee: 1_850_000,
    roleLabel: 'Treinador',
    freeSince: '27/10/2026',
    ppm: 1.79,
    lastTeam: 'Fenerbahçe',
    trophies: 0,
  },
  {
    id: 'rc_franck_haise',
    name: 'Franck Haise',
    nationality: 'França',
    age: 55,
    prestige: 82,
    preferredFormation: '3-4-3',
    mentality: 'Pressão Total',
    passing: 'Misto',
    styleLabel: 'Pressão Alta & Alas Agressivos',
    monthlySalaryDemand: 990_000,
    signingFee: 2_100_000,
    roleLabel: 'Treinador',
    freeSince: '27/11/2026',
    ppm: 1.55,
    lastTeam: 'Stade Rennais FC',
    trophies: 0,
  },
  {
    id: 'rc_ruben_baraja',
    name: 'Rubén Baraja',
    nationality: 'Espanha',
    age: 51,
    prestige: 77,
    preferredFormation: '4-4-2',
    mentality: 'Defensivo',
    passing: 'Misto',
    styleLabel: 'Garra Espanhola & Lançamento de Jovens',
    monthlySalaryDemand: 640_000,
    signingFee: 1_300_000,
    roleLabel: 'Treinador',
    freeSince: '23/12/2024',
    ppm: 1.37,
    lastTeam: 'Valencia CF',
    trophies: 0,
  },
  {
    id: 'rc_nemanja_filipovic',
    name: 'Nemanja Filipović',
    nationality: 'Sérvia',
    age: 51,
    prestige: 68,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Gestão Técnica & Planejamento',
    monthlySalaryDemand: 290_000,
    signingFee: 560_000,
    roleLabel: 'Diretor',
    freeSince: '12/10/2025',
    lastTeam: 'Sérvia',
    trophies: 0,
  },
  {
    id: 'rc_ralph_hasenhuttl',
    name: 'Ralph Hasenhüttl',
    nationality: 'Áustria',
    age: 59,
    prestige: 81,
    preferredFormation: '4-4-2',
    mentality: 'Pressão Total',
    passing: 'Misto',
    styleLabel: 'Pressing Contínuo & Transição',
    monthlySalaryDemand: 940_000,
    signingFee: 2_000_000,
    roleLabel: 'Treinador',
    freeSince: '04/05/2025',
    ppm: 1.45,
    lastTeam: 'VfL Wolfsburg',
    trophies: 0,
  },
  {
    id: 'rc_paul_simonis',
    name: 'Paul Simonis',
    nationality: 'Holanda',
    age: 41,
    prestige: 76,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Construção Holandesa Moderna',
    monthlySalaryDemand: 540_000,
    signingFee: 1_100_000,
    roleLabel: 'Treinador',
    freeSince: '09/11/2025',
    ppm: 1.33,
    lastTeam: 'VfL Wolfsburg',
    trophies: 0,
  },
  {
    id: 'rc_daniel_bauer',
    name: 'Daniel Bauer',
    nationality: 'Alemanha',
    age: 44,
    prestige: 77,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Eficiência Ofensiva & Intensidade',
    monthlySalaryDemand: 590_000,
    signingFee: 1_200_000,
    roleLabel: 'Treinador',
    freeSince: '08/03/2026',
    ppm: 1.84,
    lastTeam: 'VfL Wolfsburg',
    trophies: 0,
  },
  {
    id: 'rc_marc_brys',
    name: 'Marc Brys',
    nationality: 'Bélgica',
    age: 64,
    prestige: 76,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Experiência Belga & Organização',
    monthlySalaryDemand: 560_000,
    signingFee: 1_120_000,
    roleLabel: 'Treinador',
    freeSince: '01/12/2025',
    ppm: 1.39,
    lastTeam: 'Camarões',
    trophies: 0,
  },
  {
    id: 'rc_giovanni_van_bronckhorst',
    name: 'Giovanni van Bronckhorst',
    nationality: 'Holanda',
    age: 51,
    prestige: 84,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Posse Equilibrada & Copas Europeias',
    monthlySalaryDemand: 1_180_000,
    signingFee: 2_550_000,
    roleLabel: 'Treinador',
    freeSince: '14/12/2026',
    ppm: 1.85,
    lastTeam: 'Feyenoord',
    trophies: 0,
  },
  {
    id: 'rc_tite',
    name: 'Tite',
    nationality: 'Brasil',
    age: 65,
    prestige: 89,
    preferredFormation: '4-1-4-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Equilíbrio Entre Linhas & Solidez',
    monthlySalaryDemand: 1_650_000,
    signingFee: 3_600_000,
    roleLabel: 'Treinador',
    freeSince: '07/12/2026',
    ppm: 1.82,
    lastTeam: 'Botafogo FR',
    trophies: 0,
  },
  {
    id: 'rc_sylvinho',
    name: 'Sylvinho',
    nationality: 'Brasil',
    age: 52,
    prestige: 79,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Organização Defensiva & Coletividade',
    monthlySalaryDemand: 720_000,
    signingFee: 1_500_000,
    roleLabel: 'Treinador',
    freeSince: '19/05/2026',
    ppm: 1.46,
    lastTeam: 'Albânia',
    trophies: 0,
  },
  {
    id: 'rc_jairo_swirsky',
    name: 'Jairo Swirsky',
    nationality: 'Brasil',
    age: 58,
    prestige: 78,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Aproveitamento Alto & Jogo Direto',
    monthlySalaryDemand: 480_000,
    signingFee: 960_000,
    roleLabel: 'Treinador',
    freeSince: '20/11/2024',
    ppm: 3.0,
    lastTeam: 'SC Internacional',
    trophies: 0,
  },
  {
    id: 'rc_oswaldo_oliveira',
    name: 'Oswaldo de Oliveira',
    nationality: 'Brasil',
    age: 76,
    prestige: 76,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Experiência Clássica & Vestiário',
    monthlySalaryDemand: 420_000,
    signingFee: 820_000,
    roleLabel: 'Treinador',
    freeSince: '27/09/2019',
    ppm: 1.72,
    lastTeam: 'Fluminense FC',
    trophies: 0,
  },
  {
    id: 'rc_andre_jardine',
    name: 'André Jardine',
    nationality: 'Brasil',
    age: 47,
    prestige: 84,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Posse Criativa & Títulos',
    monthlySalaryDemand: 1_050_000,
    signingFee: 2_250_000,
    roleLabel: 'Treinador',
    freeSince: '01/12/2026',
    ppm: 1.77,
    lastTeam: 'Shabab Al-Ahli',
    trophies: 0,
  },
  {
    id: 'rc_fernando_seabra',
    name: 'Fernando Seabra',
    nationality: 'Brasil',
    age: 49,
    prestige: 79,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Pressão Coordenada & Base Forte',
    monthlySalaryDemand: 540_000,
    signingFee: 1_080_000,
    roleLabel: 'Treinador',
    freeSince: '27/10/2026',
    ppm: 1.49,
    lastTeam: 'Coritiba FC',
    trophies: 0,
  },
  {
    id: 'rc_jadson_viera',
    name: 'Jádson Viera',
    nationality: 'Uruguai',
    age: 45,
    prestige: 75,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Competitividade Sul-Americana',
    monthlySalaryDemand: 390_000,
    signingFee: 780_000,
    roleLabel: 'Treinador',
    freeSince: '31/12/2026',
    ppm: 1.48,
    lastTeam: 'Independiente',
    trophies: 0,
  },
  {
    id: 'rc_paulo_autuori',
    name: 'Paulo Autuori',
    nationality: 'Brasil',
    age: 70,
    prestige: 82,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Experiência Campeã & Gestão',
    monthlySalaryDemand: 780_000,
    signingFee: 1_550_000,
    roleLabel: 'Treinador',
    freeSince: '08/11/2026',
    ppm: 1.51,
    lastTeam: 'Fortaleza EC',
    trophies: 0,
  },
  {
    id: 'rc_david_luiz',
    name: 'David Luiz',
    nationality: 'Brasil',
    age: 39,
    prestige: 70,
    preferredFormation: '3-5-2',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Liderança de Campo & Transição',
    monthlySalaryDemand: 280_000,
    signingFee: 540_000,
    roleLabel: 'Interino',
    freeSince: '04/12/2026',
    lastTeam: 'Paphos FC',
    trophies: 0,
  },
  {
    id: 'rc_rafael_guanaes',
    name: 'Rafael Guanaes',
    nationality: 'Brasil',
    age: 45,
    prestige: 79,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Jogo Coletivo Moderno',
    monthlySalaryDemand: 520_000,
    signingFee: 1_040_000,
    roleLabel: 'Treinador',
    freeSince: '03/12/2026',
    ppm: 1.57,
    lastTeam: 'Mirassol FC',
    trophies: 0,
  },
  {
    id: 'rc_thiago_carpini',
    name: 'Thiago Carpini',
    nationality: 'Brasil',
    age: 42,
    prestige: 79,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Intensidade & Organização',
    monthlySalaryDemand: 510_000,
    signingFee: 1_020_000,
    roleLabel: 'Treinador',
    freeSince: '07/12/2026',
    ppm: 1.49,
    lastTeam: 'Clube do Remo',
    trophies: 0,
  },
];

// Perfis detalhados dos principais treinadores reais empregados nos clubes em 2026
const KNOWN_EMPLOYED_COACH_PROFILES: Record<
  string,
  {
    nationality: string;
    age: number;
    prestige: number;
    preferredFormation: FormationType;
    mentality: TacticalMentality;
    passing: PassingStyle;
    styleLabel: string;
  }
> = {
  'Leonardo Jardim': {
    nationality: 'Portugal',
    age: 51,
    prestige: 91,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Equilíbrio Europeu & Transição Letal',
  },
  'Abel Ferreira': {
    nationality: 'Portugal',
    age: 47,
    prestige: 93,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Cabeça Fria & Intensidade Competitiva',
  },
  'Dorival Júnior': {
    nationality: 'Brasil',
    age: 63,
    prestige: 89,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Toque Refinado & Decisão em Copas',
  },
  'Clarence Seedorf': {
    nationality: 'Holanda',
    age: 49,
    prestige: 86,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Escola Holandesa & Domínio de Meio',
  },
  Tite: {
    nationality: 'Brasil',
    age: 64,
    prestige: 90,
    preferredFormation: '4-1-4-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Equilíbrio Entre Linhas & Solidez',
  },
  'Eduardo Domínguez': {
    nationality: 'Argentina',
    age: 47,
    prestige: 86,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Competitividade & Jogo Vertical',
  },
  'Artur Jorge': {
    nationality: 'Portugal',
    age: 54,
    prestige: 89,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Ataque Vertical & Pressão Alta',
  },
  'Renato Gaúcho': {
    nationality: 'Brasil',
    age: 63,
    prestige: 86,
    preferredFormation: '4-2-3-1',
    mentality: 'Ofensivo',
    passing: 'Misto',
    styleLabel: 'Gestão de Estrelas & Poder Ofensivo',
  },
  'Eduardo Baptista': {
    nationality: 'Brasil',
    age: 53,
    prestige: 81,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Organização Tática & Bola Aérea',
  },
  Marcão: {
    nationality: 'Brasil',
    age: 53,
    prestige: 79,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Identidade Tricolor & Equilíbrio',
  },
  'Pedro Emanuel': {
    nationality: 'Portugal',
    age: 51,
    prestige: 81,
    preferredFormation: '4-3-3',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Disciplina Tática Portuguesa',
  },
  'Rogério Ceni': {
    nationality: 'Brasil',
    age: 53,
    prestige: 85,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Construção Limpa & Protagonismo',
  },
  'Odair Hellmann': {
    nationality: 'Brasil',
    age: 49,
    prestige: 81,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Compactação & Contra-Golpe Rápido',
  },
  Cuca: {
    nationality: 'Brasil',
    age: 62,
    prestige: 85,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Bola Longa, Velocidade & Encaixes',
  },
  'Vagner Mancini': {
    nationality: 'Brasil',
    age: 59,
    prestige: 79,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Transição Direta & Reação',
  },
  'Jair Ventura': {
    nationality: 'Brasil',
    age: 46,
    prestige: 78,
    preferredFormation: '4-1-4-1',
    mentality: 'Defensivo',
    passing: 'Longo (Contra-ataque)',
    styleLabel: 'Bloco Baixo & Contra-Ataque Veloz',
  },
  'Fernando Seabra': {
    nationality: 'Brasil',
    age: 48,
    prestige: 79,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Pressão Coordenada & Base Forte',
  },
  'Rafael Lacerda': {
    nationality: 'Brasil',
    age: 41,
    prestige: 76,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Competitividade & Força Local',
  },
  'Thiago Carpini': {
    nationality: 'Brasil',
    age: 41,
    prestige: 79,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Misto',
    styleLabel: 'Intensidade & Organização',
  },
  'Rafael Guanaes': {
    nationality: 'Brasil',
    age: 44,
    prestige: 79,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Jogo Coletivo Moderno',
  },
  'Paulo Autuori': {
    nationality: 'Brasil',
    age: 69,
    prestige: 83,
    preferredFormation: '4-2-3-1',
    mentality: 'Equilibrado',
    passing: 'Curto (Posse)',
    styleLabel: 'Experiência Campeã & Gestão',
  },
  'Marcelo Gallardo': {
    nationality: 'Argentina',
    age: 50,
    prestige: 92,
    preferredFormation: '4-3-3',
    mentality: 'Pressão Total',
    passing: 'Curto (Posse)',
    styleLabel: 'Dinâmica Monumental & Pressão',
  },
  'Fernando Gago': {
    nationality: 'Argentina',
    age: 39,
    prestige: 84,
    preferredFormation: '4-3-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Saída Limpa & Posse Ofensiva',
  },
  'Gabriel Milito': {
    nationality: 'Argentina',
    age: 45,
    prestige: 84,
    preferredFormation: '3-4-3',
    mentality: 'Ofensivo',
    passing: 'Curto (Posse)',
    styleLabel: 'Linha de Três & Posse Agressiva',
  },
};

// Mercado real de preparadores e auxiliares para o Centro de Treinamento
export const AVAILABLE_TECHNICAL_STAFF_POOL: CoachStaff[] = [
  // Preparadores Físicos
  {
    id: 'staff_paulo_paixao',
    name: 'Paulo Paixão',
    role: 'Preparador Físico',
    stars: 5,
    wage: 62_000,
    bonusDescription: '-32% desgaste físico nos treinos e recuperação acelerada',
  },
  {
    id: 'staff_bruno_mazziotti',
    name: 'Bruno Mazziotti',
    role: 'Preparador Físico',
    stars: 5,
    wage: 58_000,
    bonusDescription: '-30% desgaste físico e prevenção avançada de lesões',
  },
  {
    id: 'staff_cristiano_nunes',
    name: 'Cristiano Nunes',
    role: 'Preparador Físico',
    stars: 4,
    wage: 44_000,
    bonusDescription: '-25% desgaste físico e alta explosão muscular',
  },
  {
    id: 'staff_octavio_manera',
    name: 'Octavio Manera',
    role: 'Preparador Físico',
    stars: 4,
    wage: 42_000,
    bonusDescription: '-24% desgaste físico em calendário congestionado',
  },
  {
    id: 'staff_elliot_paiva',
    name: ' Marcos Seixas',
    role: 'Preparador Físico',
    stars: 3,
    wage: 28_000,
    bonusDescription: '-18% desgaste físico semanal do elenco',
  },

  // Treinadores de Ataque
  {
    id: 'staff_alex_cabecao',
    name: 'Alex de Souza',
    role: 'Treinador de Ataque',
    stars: 5,
    wage: 60_000,
    bonusDescription: '+40% de XP para Meias e Atacantes · Refino em finalização',
  },
  {
    id: 'staff_washington_cv',
    name: 'Washington Coração Valente',
    role: 'Treinador de Ataque',
    stars: 4,
    wage: 43_000,
    bonusDescription: '+32% de XP para Centroavantes · Posicionamento na área',
  },
  {
    id: 'staff_elano',
    name: 'Elano Blumer',
    role: 'Treinador de Ataque',
    stars: 4,
    wage: 40_000,
    bonusDescription: '+30% de XP para Pontas e Meias · Bola parada ofensiva',
  },
  {
    id: 'staff_borges',
    name: 'Humberlito Borges',
    role: 'Treinador de Ataque',
    stars: 3,
    wage: 26_000,
    bonusDescription: '+22% de XP em finalização de curta distância',
  },

  // Treinadores de Defesa
  {
    id: 'staff_juan_silveira',
    name: 'Juan Silveira',
    role: 'Treinador de Defesa',
    stars: 5,
    wage: 56_000,
    bonusDescription: '+38% de XP para Zagueiros e Laterais · Antecipação limpa',
  },
  {
    id: 'staff_ricardo_rocha',
    name: 'Ricardo Rocha',
    role: 'Treinador de Defesa',
    stars: 4,
    wage: 42_000,
    bonusDescription: '+30% de XP para Defensores · Liderança de linha alta',
  },
  {
    id: 'staff_chicão',
    name: 'Chicão',
    role: 'Treinador de Defesa',
    stars: 4,
    wage: 38_000,
    bonusDescription: '+28% de XP para Zagueiros · Jogo aéreo e faltas',
  },
  {
    id: 'staff_edu_dracena',
    name: 'Edu Dracena',
    role: 'Treinador de Defesa',
    stars: 3,
    wage: 27_000,
    bonusDescription: '+20% de XP em cobertura defensiva',
  },

  // Treinadores de Goleiros
  {
    id: 'staff_dida',
    name: 'Nelson Dida',
    role: 'Treinador de Goleiros',
    stars: 5,
    wage: 55_000,
    bonusDescription: '+42% de XP para Goleiros · Especialista em pênaltis',
  },
  {
    id: 'staff_taffarel_mkt',
    name: 'Cláudio Taffarel',
    role: 'Treinador de Goleiros',
    stars: 5,
    wage: 58_000,
    bonusDescription: '+45% de XP para Goleiros · Reflexo e saída de gol',
  },
  {
    id: 'staff_prass',
    name: 'Fernando Prass',
    role: 'Treinador de Goleiros',
    stars: 4,
    wage: 40_000,
    bonusDescription: '+32% de XP para Goleiros · Decisão sob pressão',
  },
  {
    id: 'staff_victor_bagy',
    name: 'Victor Bagy',
    role: 'Treinador de Goleiros',
    stars: 4,
    wage: 39_000,
    bonusDescription: '+30% de XP para Goleiros · Envergadura e 1 contra 1',
  },
  {
    id: 'staff_araha',
    name: 'Aranha',
    role: 'Treinador de Goleiros',
    stars: 3,
    wage: 25_000,
    bonusDescription: '+22% de XP para Goleiros jovens',
  },

  // Médicos-Chefes (Departamento Médico & Prevenção)
  {
    id: 'staff_rodrigo_lasmar',
    name: 'Dr. Rodrigo Lasmar',
    role: 'Médico-Chefe',
    stars: 5,
    wage: 62_000,
    bonusDescription: '-35% tempo de recuperação no DM · -30% risco de lesão muscular',
  },
  {
    id: 'staff_joaquim_grava',
    name: 'Dr. Joaquim Grava',
    role: 'Médico-Chefe',
    stars: 5,
    wage: 58_000,
    bonusDescription: '-32% tempo de recuperação no DM · Cirurgia e reabilitação de elite',
  },
  {
    id: 'staff_marcio_tannure',
    name: 'Dr. Márcio Tannure',
    role: 'Médico-Chefe',
    stars: 4,
    wage: 44_000,
    bonusDescription: '-24% tempo no DM · Controle fisiológico avançado',
  },
  {
    id: 'staff_gustavo_magliocca',
    name: 'Dr. André Pedrinelli',
    role: 'Médico-Chefe',
    stars: 4,
    wage: 40_000,
    bonusDescription: '-22% tempo no DM · Prevenção articular',
  },
  {
    id: 'staff_fabio_novo',
    name: 'Dr. Fábio Novo',
    role: 'Médico-Chefe',
    stars: 3,
    wage: 26_000,
    bonusDescription: '-15% tempo de recuperação de lesões leves e moderadas',
  },

  // Analistas de Desempenho & Tática
  {
    id: 'staff_matheus_bachi',
    name: 'Matheus Bachi',
    role: 'Analista de Desempenho',
    stars: 5,
    wage: 52_000,
    bonusDescription: '+45% velocidade de adaptação a nova posição · +Bola parada tática',
  },
  {
    id: 'staff_bruno_baquete',
    name: 'Bruno Baquete',
    role: 'Analista de Desempenho',
    stars: 4,
    wage: 38_000,
    bonusDescription: '+35% velocidade em reconversão de função · Leitura de adversários',
  },
  {
    id: 'staff_thomaz_araujo',
    name: 'Thomaz Araújo',
    role: 'Analista de Desempenho',
    stars: 4,
    wage: 36_000,
    bonusDescription: '+32% adaptação tática · +XP para Meio-Campistas e Laterais',
  },
  {
    id: 'staff_lucas_oliveira_ana',
    name: 'Lucas Oliveira',
    role: 'Analista de Desempenho',
    stars: 3,
    wage: 24_000,
    bonusDescription: '+20% adaptação a novas posições no CT',
  },
];

export function scaleCoachWageForClub(baseWeeklyWage: number, club?: Club): number {
  const mult = club ? getClubEconomyProfile(club).coachSalaryMult : 1.0;
  const raw = baseWeeklyWage * mult;
  const step = raw < 5_000 ? 250 : 1_000;
  return Math.max(1_500, Math.round(raw / step) * step);
}

export function getScaledTechnicalStaffPoolForClub(club: Club): CoachStaff[] {
  return AVAILABLE_TECHNICAL_STAFF_POOL.map((staff) => ({
    ...staff,
    wage: scaleCoachWageForClub(staff.wage, club),
  }));
}

export interface ClubStaffBonuses {
  dailyConditionBonus: number;
  extraMedicalRecoveryChance: number;
  injuryRiskMultiplier: number;
  retrainingSpeedMultiplier: number;
  setPieceBonus: number;
  gkXpMultiplier: number;
  defXpMultiplier: number;
  attXpMultiplier: number;
}

export function computeClubStaffBonuses(club: Club): ClubStaffBonuses {
  const coaches = club.coaches || [];
  const phys = coaches.find((c) => c.role === 'Preparador Físico');
  const med = coaches.find((c) => c.role === 'Médico-Chefe');
  const ana = coaches.find((c) => c.role === 'Analista de Desempenho');
  const gk = coaches.find((c) => c.role === 'Treinador de Goleiros');
  const def = coaches.find((c) => c.role === 'Treinador de Defesa');
  const att = coaches.find((c) => c.role === 'Treinador de Ataque');

  return {
    dailyConditionBonus: phys ? phys.stars * 1.6 : 0,
    extraMedicalRecoveryChance: med ? med.stars * 0.1 : 0, // up to 50% chance of +1 extra day healed per day!
    injuryRiskMultiplier: med ? Math.max(0.65, 1 - med.stars * 0.065) : 1,
    retrainingSpeedMultiplier: 1 + (ana ? ana.stars * 0.1 : 0),
    setPieceBonus: ana ? ana.stars * 0.004 : 0,
    gkXpMultiplier: 1 + (gk ? gk.stars * 0.07 : 0),
    defXpMultiplier: 1 + (def ? def.stars * 0.06 : 0),
    attXpMultiplier: 1 + (att ? att.stars * 0.06 : 0),
  };
}

export function buildRealCoachProfileFromName(
  coachName: string,
  club?: Club
): RealCoachProfile {
  const cleanName = coachName.trim();
  const fromFreePool = INITIAL_FREE_AGENT_REAL_COACHES.find(
    (c) => c.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (fromFreePool) {
    const swFree = resolveAnySoccerWikiCoachId(fromFreePool.name);
    const cleanFree = stripLegacyCoachPhoto(fromFreePool);
    return swFree
      ? {
          ...cleanFree,
          soccerWikiId: cleanFree.soccerWikiId ?? swFree.soccerWikiId,
        }
      : { ...cleanFree };
  }

  const swCoach = resolveAnySoccerWikiCoachId(cleanName);
  const known = KNOWN_EMPLOYED_COACH_PROFILES[cleanName];
  if (known) {
    const monthlySalaryDemand = Math.round((known.prestige * 13_500) / 10_000) * 10_000;
    return {
      id: `rc_${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      name: cleanName,
      nationality: known.nationality,
      age: known.age,
      prestige: known.prestige,
      preferredFormation: known.preferredFormation,
      mentality: known.mentality,
      passing: known.passing,
      styleLabel: known.styleLabel,
      monthlySalaryDemand,
      signingFee: monthlySalaryDemand * 2,
      soccerWikiId: swCoach?.soccerWikiId,
    };
  }

  const div = club?.division || 'C';
  const basePrestige =
    div === 'A'
      ? 79 + (club?.reputation || 3) * 2
      : div === 'SA'
      ? 78 + (club?.reputation || 3) * 2
      : div === 'B'
      ? 72 + (club?.reputation || 2) * 2
      : div === 'C'
      ? 66 + (club?.reputation || 2) * 2
      : 61 + (club?.reputation || 1) * 2;

  const hash = cleanName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const formations: FormationType[] = ['4-2-3-1', '4-3-3', '4-4-2', '3-5-2', '4-1-4-1'];
  const mentalities: TacticalMentality[] = ['Equilibrado', 'Ofensivo', 'Defensivo'];
  const styles = [
    'Equilíbrio Competitivo',
    'Transição Rápida',
    'Organização Defensiva',
    'Jogo Apoiado & Posse',
    'Bola Parada & Marcação Forte',
  ];

  const prestige = Math.min(92, Math.max(58, basePrestige));
  const salary =
    div === 'A' || div === 'SA'
      ? 520_000
      : div === 'B'
      ? 240_000
      : div === 'C'
      ? 110_000
      : 65_000;

  return {
    id: `rc_${cleanName.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
    name: cleanName,
    nationality: club?.country && club.country !== 'Brasil' ? club.country : 'Brasil',
    age: 41 + (hash % 22),
    prestige,
    preferredFormation: club?.tactics?.formation || formations[hash % formations.length],
    mentality: club?.tactics?.mentality || mentalities[hash % mentalities.length],
    passing: club?.tactics?.passing || 'Misto',
    styleLabel: styles[hash % styles.length],
    monthlySalaryDemand: salary,
    signingFee: salary * 2,
    soccerWikiId: swCoach?.soccerWikiId,
  };
}

export function normalizeCoachNameKey(name: string): string {
  return (name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

const INITIAL_FREE_COACH_BY_KEY = new Map<string, RealCoachProfile>(
  INITIAL_FREE_AGENT_REAL_COACHES.map((c) => [normalizeCoachNameKey(c.name), c])
);

export function getEmployedCoachNames(
  clubs: Club[],
  nationalTeam?: GameSave['nationalTeam']
): Set<string> {
  const employed = new Set<string>();
  clubs.forEach((c) => {
    if (c.managerName) employed.add(normalizeCoachNameKey(c.managerName));
  });
  if (nationalTeam?.teamCoaches) {
    Object.values(nationalTeam.teamCoaches).forEach((rec) => {
      if (rec?.coachName) employed.add(normalizeCoachNameKey(rec.coachName));
    });
  }
  return employed;
}

function enrichCoachWithTemplate(coach: RealCoachProfile): RealCoachProfile {
  const cleanCoach = stripLegacyCoachPhoto(coach);
  const tmpl = INITIAL_FREE_COACH_BY_KEY.get(normalizeCoachNameKey(cleanCoach.name));
  const merged: RealCoachProfile = tmpl
    ? {
        ...cleanCoach,
        roleLabel: cleanCoach.roleLabel ?? tmpl.roleLabel,
        freeSince: cleanCoach.freeSince ?? tmpl.freeSince,
        ppm: cleanCoach.ppm ?? tmpl.ppm,
        lastTeam: cleanCoach.lastTeam ?? tmpl.lastTeam,
        trophies: cleanCoach.trophies ?? tmpl.trophies,
      }
    : cleanCoach;
  if (merged.soccerWikiId) return merged;
  const sw = resolveAnySoccerWikiCoachId(merged.name);
  return sw ? { ...merged, soccerWikiId: sw.soccerWikiId } : merged;
}

export function createInitialCoachingCarousel(
  clubs: Club[],
  nationalTeam?: GameSave['nationalTeam']
): CoachingCarouselState {
  const clubCoachSecurity: Record<string, number> = {};
  const employedNames = getEmployedCoachNames(clubs, nationalTeam);

  clubs.forEach((c) => {
    const seedOffset = (c.id.charCodeAt(0) * 5 + c.id.charCodeAt(c.id.length - 1)) % 14;
    clubCoachSecurity[c.id] = 68 + seedOffset; // 68% to 81% starting security
  });

  const freeAgentCoaches = INITIAL_FREE_AGENT_REAL_COACHES.filter(
    (coach) => !employedNames.has(normalizeCoachNameKey(coach.name))
  ).map(enrichCoachWithTemplate);

  return {
    clubCoachSecurity,
    freeAgentCoaches,
    movementHistory: [],
  };
}

export function ensureCoachingCarouselState(state: GameSave): CoachingCarouselState {
  const existing = state.coachingCarousel;
  if (!existing) {
    return createInitialCoachingCarousel(state.clubs, state.nationalTeam);
  }

  const employedNames = getEmployedCoachNames(state.clubs, state.nationalTeam);
  const nextSecurity: Record<string, number> = { ...existing.clubCoachSecurity };
  state.clubs.forEach((c) => {
    if (typeof nextSecurity[c.id] !== 'number') {
      nextSecurity[c.id] = 72;
    }
  });

  const seenFreeKeys = new Set<string>();
  const cleanedFree = (existing.freeAgentCoaches || []).filter((coach) => {
    const key = normalizeCoachNameKey(coach.name);
    if (!key || employedNames.has(key) || seenFreeKeys.has(key)) return false;
    seenFreeKeys.add(key);
    return true;
  });

  // Top up from initial pool so newly added free agents appear immediately in existing saves too
  INITIAL_FREE_AGENT_REAL_COACHES.forEach((tmpl) => {
    const key = normalizeCoachNameKey(tmpl.name);
    if (key && !employedNames.has(key) && !seenFreeKeys.has(key)) {
      seenFreeKeys.add(key);
      cleanedFree.push(tmpl);
    }
  });

  return {
    clubCoachSecurity: nextSecurity,
    freeAgentCoaches: cleanedFree.map(enrichCoachWithTemplate),
    movementHistory: (existing.movementHistory || []).slice(0, 100),
  };
}

interface LeagueContextForCarousel {
  leagueKey: string;
  leagueLabel: string;
  table: Standing[];
  relegationSlots: number;
  targetPrestigeBase: number;
  isMajorVisibility: boolean;
}

function resolveClubLeagueContext(state: GameSave, club: Club): LeagueContextForCarousel {
  if (club.division === 'EU') {
    const euId = getClubEuropeanLeagueId(club);
    const meta = euId ? EUROPEAN_LEAGUES_META[euId] : undefined;
    return {
      leagueKey: `EU::${euId || 'unknown'}`,
      leagueLabel: meta?.shortName || meta?.name || club.country || 'Europa',
      table: euId ? state.standingsEurope?.[euId] || [] : [],
      relegationSlots: meta?.relegationSlots ?? 3,
      targetPrestigeBase: meta?.tier === 1 ? 84 : 74,
      isMajorVisibility: meta?.tier === 1 || club.reputation >= 4,
    };
  }
  if (club.division === 'SA') {
    const saId = getClubSouthAmericanLeagueId(club);
    const meta = saId ? SOUTH_AMERICAN_LEAGUES_META[saId] : undefined;
    return {
      leagueKey: `SA::${saId || 'unknown'}`,
      leagueLabel: meta?.shortName || club.country || 'América do Sul',
      table: saId ? state.standingsSouthAmerica?.[saId] || [] : [],
      relegationSlots: meta?.relegationSlots ?? 2,
      targetPrestigeBase: 81,
      isMajorVisibility: club.reputation >= 4,
    };
  }
  if (club.division === 'WL') {
    const wlId = getClubWorldLeagueId(club);
    const meta = wlId ? WORLD_LEAGUES_META[wlId] : undefined;
    return {
      leagueKey: `WL::${wlId || 'unknown'}`,
      leagueLabel: meta?.shortName || club.country || 'Liga Internacional',
      table: wlId ? state.standingsWorldLeagues?.[wlId] || [] : [],
      relegationSlots: meta?.relegationSlots ?? 2,
      targetPrestigeBase: 80,
      isMajorVisibility: club.reputation >= 4,
    };
  }
  if (club.division === 'EST') {
    const cfg = getClubEstadualConfig(club);
    const groupName = cfg?.name || 'Campeonato Potiguar (RN)';
    return {
      leagueKey: `EST::${cfg?.uf || club.state}`,
      leagueLabel: cfg?.shortName || `Estadual ${club.state}`,
      table: (state.standingsEstadual || []).filter((s) => s.group === groupName),
      relegationSlots: 2,
      targetPrestigeBase: 68,
      isMajorVisibility: false,
    };
  }
  if (club.division === 'D') {
    const table = state.standingsD || [];
    const row = table.find((s) => s.teamId === club.id);
    const groupTable = row?.group ? table.filter((s) => s.group === row.group) : table;
    return {
      leagueKey: `D::${row?.group || 'all'}`,
      leagueLabel: 'Série D',
      table: groupTable,
      relegationSlots: 2,
      targetPrestigeBase: 68,
      isMajorVisibility: false,
    };
  }
  const table =
    club.division === 'A'
      ? state.standingsA || []
      : club.division === 'B'
      ? state.standingsB || []
      : state.standingsC || [];
  return {
    leagueKey: `BR::${club.division}`,
    leagueLabel: `Série ${club.division}`,
    table,
    relegationSlots: 4,
    targetPrestigeBase: club.division === 'A' ? 83 : club.division === 'B' ? 75 : 70,
    isMajorVisibility: club.division === 'A',
  };
}

export function getCoachSecurityDescriptor(security: number): {
  label: string;
  colorClass: string;
  barClass: string;
} {
  if (security >= 78) {
    return {
      label: 'Prestigiado',
      colorClass: 'text-emerald-400',
      barClass: 'bg-emerald-400',
    };
  }
  if (security >= 56) {
    return {
      label: 'Cargo Estável',
      colorClass: 'text-sky-400',
      barClass: 'bg-sky-400',
    };
  }
  if (security >= 36) {
    return {
      label: 'Pressionado',
      colorClass: 'text-amber-400',
      barClass: 'bg-amber-400',
    };
  }
  return {
    label: 'Na Corda Bamba',
    colorClass: 'text-rose-400',
    barClass: 'bg-rose-500',
  };
}

/**
 * Avalia os treinadores de todos os clubes da CPU a cada rodada (Brasil, Europa, América do Sul e Mundo),
 * demite comandantes em crise e contrata treinadores reais livres no mercado (podendo convidar o usuário).
 */
export function processRoundCoachingCarousel(state: GameSave): GameSave {
  const carousel = ensureCoachingCarouselState(state);
  const updatedSecurity: Record<string, number> = { ...carousel.clubCoachSecurity };
  let freePool = [...carousel.freeAgentCoaches];
  const newMovements: CoachMovementRecord[] = [];
  const newInbox: InboxMessage[] = [];
  let updatedCareer = state.managerCareer;

  // Sync user club security with boardConfidence
  if (state.managerCareer) {
    updatedSecurity[state.userClubId] = state.managerCareer.boardConfidence;
  }

  // Build expected power rank per league group across ALL divisions
  const leagueClubsByKey = new Map<string, Club[]>();
  const ctxByClubId = new Map<string, LeagueContextForCarousel>();

  state.clubs.forEach((club) => {
    const ctx = resolveClubLeagueContext(state, club);
    ctxByClubId.set(club.id, ctx);
    const list = leagueClubsByKey.get(ctx.leagueKey) || [];
    list.push(club);
    leagueClubsByKey.set(ctx.leagueKey, list);
  });

  const expectedRanksByClub: Record<string, number> = {};
  leagueClubsByKey.forEach((groupClubs) => {
    groupClubs
      .map((c) => ({
        id: c.id,
        power: c.reputation * 7.5 + getClubSquadAvgOverall(c),
      }))
      .sort((a, b) => b.power - a.power)
      .forEach((entry, idx) => {
        expectedRanksByClub[entry.id] = idx + 1;
      });
  });

  const sackingCandidates: Array<{
    club: Club;
    ctx: LeagueContextForCarousel;
    currentPos: number;
    expectedPos: number;
    securityAfter: number;
    z4Start: number;
  }> = [];

  state.clubs.forEach((club) => {
    if (club.id === state.userClubId) return;

    const ctx = ctxByClubId.get(club.id);
    if (!ctx || ctx.table.length === 0) return;

    const rowIdx = ctx.table.findIndex((s) => s.teamId === club.id);
    const row = rowIdx >= 0 ? ctx.table[rowIdx] : undefined;
    if (!row || row.played < 4) return;

    const prevSec = updatedSecurity[club.id] ?? 72;
    const currentPos = rowIdx + 1;
    const expectedPos = expectedRanksByClub[club.id] || Math.ceil(ctx.table.length / 2);
    const underperformance = currentPos - expectedPos;
    const recentForm = (row.form || []).slice(-4);
    const recentWins = recentForm.filter((r) => r === 'V').length;
    const recentLosses = recentForm.filter((r) => r === 'D').length;
    const z4Start = Math.max(6, ctx.table.length - ctx.relegationSlots + 1);

    let delta = 0;
    if (underperformance >= 6) delta -= 7;
    else if (underperformance >= 3) delta -= 4;
    else if (underperformance <= -4) delta += 5;
    else if (underperformance <= -1) delta += 2;

    if (currentPos >= z4Start) delta -= 5;
    if (recentLosses >= 3) delta -= 6;
    if (recentWins >= 3) delta += 6;

    const nextSec = Math.max(10, Math.min(96, prevSec + delta));
    updatedSecurity[club.id] = nextSec;

    if (nextSec <= 24 && row.played >= 5) {
      sackingCandidates.push({
        club,
        ctx,
        currentPos,
        expectedPos,
        securityAfter: nextSec,
        z4Start,
      });
    }
  });

  // Sort worst security first; cap at 3 sackings globally per round
  sackingCandidates.sort((a, b) => a.securityAfter - b.securityAfter);
  const clubsToChangeCoach = sackingCandidates.slice(0, 3);

  if (clubsToChangeCoach.length === 0) {
    return {
      ...state,
      coachingCarousel: {
        ...carousel,
        clubCoachSecurity: updatedSecurity,
        freeAgentCoaches: freePool,
      },
    };
  }

  const clubReplacements = new Map<
    string,
    { newCoach: RealCoachProfile; severance: number; oldCoachName: string }
  >();

  const userClub = state.clubs.find((c) => c.id === state.userClubId);
  const userRep = updatedCareer?.managerReputation || 55;
  const userPendingOffersCount =
    updatedCareer?.jobOffers.filter((o) => o.status === 'PENDING').length || 0;
  let offeredUserThisRound = false;

  for (const item of clubsToChangeCoach) {
    const { club, ctx, currentPos, z4Start } = item;
    const oldCoachName = club.managerName;
    const oldCoachProfile = buildRealCoachProfileFromName(oldCoachName, club);

    const targetPrestige =
      club.reputation >= 5
        ? Math.max(ctx.targetPrestigeBase, 88)
        : club.reputation === 4
        ? Math.max(ctx.targetPrestigeBase - 2, 82)
        : Math.min(ctx.targetPrestigeBase, 76);

    const affordableCandidates = freePool
      .filter(
        (c) =>
          c.name.toLowerCase() !== oldCoachName.toLowerCase() &&
          club.finances.balance >= c.signingFee * 0.35
      )
      .sort(
        (a, b) =>
          Math.abs(a.prestige - targetPrestige) - Math.abs(b.prestige - targetPrestige)
      );

    const hiredCoach = affordableCandidates[0] || freePool[0];
    if (!hiredCoach) continue;

    freePool = freePool.filter((c) => c.id !== hiredCoach.id);
    if (
      !freePool.some(
        (c) => normalizeCoachNameKey(c.name) === normalizeCoachNameKey(oldCoachProfile.name)
      )
    ) {
      freePool.push({
        ...oldCoachProfile,
        prestige: Math.max(60, oldCoachProfile.prestige - 1),
        roleLabel: oldCoachProfile.roleLabel || 'Treinador',
        freeSince: formatShortDate(state.currentDate),
        lastTeam: club.name,
      });
    }

    const severance = Math.min(
      Math.max(180_000, Math.round(club.finances.balance * 0.04)),
      oldCoachProfile.monthlySalaryDemand * 2
    );

    clubReplacements.set(club.id, {
      newCoach: hiredCoach,
      severance,
      oldCoachName,
    });

    updatedSecurity[club.id] = 75;

    const reasonText =
      currentPos >= z4Start
        ? `Queda para a zona de rebaixamento (${currentPos}º lugar · ${ctx.leagueLabel})`
        : `Campanha abaixo da meta (${currentPos}º lugar · ${ctx.leagueLabel})`;

    const movement: CoachMovementRecord = {
      id: `cmov_${club.id}_r${state.currentRound}_${Date.now()}_${newMovements.length}`,
      entityType: 'CLUB',
      date: state.currentDate,
      round: state.currentRound,
      seasonYear: state.currentSeasonYear,
      clubId: club.id,
      clubName: club.name,
      clubDivision: club.division,
      sackedCoachName: oldCoachName,
      hiredCoachName: hiredCoach.name,
      severancePaid: severance,
      reason: reasonText,
      eventType: 'SACKED_AND_HIRED',
    };
    newMovements.push(movement);

    const isRelevantToUser =
      club.division === userClub?.division ||
      ctx.isMajorVisibility ||
      (userClub?.rivals || []).includes(club.id);

    if (isRelevantToUser) {
      newInbox.push({
        id: `msg_carousel_${club.id}_r${state.currentRound}_${Date.now()}_${newInbox.length}`,
        title: `Dança das Cadeiras: ${club.shortName} demite ${oldCoachName} e anuncia ${hiredCoach.name}`,
        message: `Pressionada pelos resultados (${reasonText}), a diretoria do ${club.name} pagou rescisão de ${formatCurrency(
          severance
        )} para encerrar o ciclo de ${oldCoachName}. O clube anunciou ${
          hiredCoach.name
        } (${hiredCoach.styleLabel}, esquema ${hiredCoach.preferredFormation}).`,
        date: formatShortDate(state.currentDate),
        round: state.currentRound,
        read: false,
        type: 'BOARD',
      });
    }

    // If user manager is thriving and matches the sacking club's level, the club board can reach out immediately!
    const sameHemisphere = (club.division === 'EU') === (userClub?.division === 'EU');
    const qualifiesByRep = userRep >= club.reputation * 15 - 6;
    const alreadyOffered = updatedCareer?.jobOffers.some(
      (o) => o.clubId === club.id && o.status === 'PENDING'
    );
    if (
      !offeredUserThisRound &&
      updatedCareer &&
      !updatedCareer.lastDismissal &&
      updatedCareer.boardConfidence >= 64 &&
      userPendingOffersCount < 3 &&
      qualifiesByRep &&
      !alreadyOffered &&
      (sameHemisphere || userRep >= 70) &&
      Math.random() < (userPendingOffersCount === 0 ? 0.65 : 0.3)
    ) {
      offeredUserThisRound = true;
      const offeredSalary = Math.round(
        computeManagerSalary(club, Math.max(userRep, 55)) * 1.15
      );
      const urgentOffer: ManagerJobOffer = {
        id: `job_offer_vacant_${club.id}_r${state.currentRound}_${Date.now()}`,
        clubId: club.id,
        clubName: club.name,
        clubShortName: club.shortName,
        clubDivision: club.division,
        clubReputation: club.reputation,
        clubSquadAvgOvr: getClubSquadAvgOverall(club),
        clubColors: club.colors,
        transferBudgetPreview: Math.max(0, club.finances.balance),
        offeredMonthlySalary: offeredSalary,
        contractYears: 2,
        reason: `Após demitir ${oldCoachName} (${reasonText}), a diretoria abriu negociação para você assumir imediatamente.`,
        createdDate: formatShortDate(state.currentDate),
        expiresRound: Math.min(38, state.currentRound + 5),
        status: 'PENDING',
      };
      updatedCareer = {
        ...updatedCareer,
        jobOffers: [urgentOffer, ...updatedCareer.jobOffers].slice(0, 12),
      };
      newInbox.unshift({
        id: `msg_vacant_offer_${club.id}_${Date.now()}`,
        title: `Convite Imediato: ${club.name} quer você no lugar de ${oldCoachName}!`,
        message: `Logo após a saída de ${oldCoachName}, a presidência do ${club.name} (${ctx.leagueLabel}) procurou seu empresário com proposta oficial de ${formatCurrency(
          offeredSalary
        )}/mês. Analise na aba Diretoria -> Propostas!`,
        date: formatShortDate(state.currentDate),
        round: state.currentRound,
        read: false,
        type: 'JOB_OFFER',
        jobOfferId: urgentOffer.id,
      });
    }
  }

  const updatedClubs = state.clubs.map((c) => {
    const rep = clubReplacements.get(c.id);
    if (!rep) return c;
    return {
      ...c,
      managerName: rep.newCoach.name,
      tactics: {
        ...c.tactics,
        formation: rep.newCoach.preferredFormation,
        mentality: rep.newCoach.mentality,
        passing: rep.newCoach.passing,
      },
      finances: {
        ...c.finances,
        balance: Math.max(0, c.finances.balance - rep.severance),
        totalExpensesSeason: c.finances.totalExpensesSeason + rep.severance,
      },
    };
  });

  return {
    ...state,
    clubs: updatedClubs,
    managerCareer: updatedCareer,
    inbox: [...newInbox, ...state.inbox],
    coachingCarousel: {
      clubCoachSecurity: updatedSecurity,
      freeAgentCoaches: freePool,
      movementHistory: [...newMovements, ...carousel.movementHistory].slice(0, 100),
    },
  };
}

/**
 * Permite ao usuário (como presidente/gestor do clube) demitir o treinador atual
 * do próprio clube e contratar imediatamente um treinador real livre no mercado.
 */
export function hireRealHeadCoachForUserClub(
  state: GameSave,
  coachId: string
): {
  success: boolean;
  feedbackText: string;
  updatedState: GameSave;
} {
  const carousel = ensureCoachingCarouselState(state);
  const userClub = state.clubs.find((c) => c.id === state.userClubId);
  const targetCoach = carousel.freeAgentCoaches.find((c) => c.id === coachId);

  if (!userClub || !targetCoach) {
    return {
      success: false,
      feedbackText: 'Treinador não encontrado no mercado.',
      updatedState: state,
    };
  }

  const outgoingName = state.managerName;
  const currentMonthlySalary = state.managerCareer?.monthlySalary || 180_000;
  const severanceFee = Math.round(currentMonthlySalary * 1.5);
  const totalDealCost = severanceFee + targetCoach.signingFee;

  if (userClub.finances.balance < totalDealCost) {
    return {
      success: false,
      feedbackText: `Saldo insuficiente em caixa. A rescisão (${formatCurrency(
        severanceFee
      )}) + luvas de ${targetCoach.name} (${formatCurrency(
        targetCoach.signingFee
      )}) exigem ${formatCurrency(totalDealCost)}.`,
      updatedState: state,
    };
  }

  // Return outgoing coach to free agent pool if they match a real profile
  const outgoingProfile = buildRealCoachProfileFromName(outgoingName, userClub);
  let nextFreePool = carousel.freeAgentCoaches.filter((c) => c.id !== targetCoach.id);
  if (
    normalizeCoachNameKey(outgoingName) !== normalizeCoachNameKey(targetCoach.name) &&
    !nextFreePool.some((c) => normalizeCoachNameKey(c.name) === normalizeCoachNameKey(outgoingName))
  ) {
    nextFreePool = [
      {
        ...outgoingProfile,
        roleLabel: outgoingProfile.roleLabel || 'Treinador',
        freeSince: formatShortDate(state.currentDate),
        lastTeam: userClub.name,
      },
      ...nextFreePool,
    ];
  }

  const updatedClubs = state.clubs.map((c) => {
    if (c.id !== userClub.id) return c;
    return {
      ...c,
      managerName: targetCoach.name,
      tactics: {
        ...c.tactics,
        formation: targetCoach.preferredFormation,
        mentality: targetCoach.mentality,
        passing: targetCoach.passing,
      },
      finances: recordFinanceLedgerMutation(c.finances, {
        date: state.currentDate,
        category: 'STAFF_SCOUTS',
        type: 'EXPENSE',
        amount: totalDealCost,
        description: `Troca de Técnico: contratação de ${targetCoach.name} e rescisão`,
        applyToBalance: true,
      }),
    };
  });

  const movement: CoachMovementRecord = {
    id: `cmov_user_hire_${Date.now()}`,
    date: state.currentDate,
    round: state.currentRound,
    seasonYear: state.currentSeasonYear,
    clubId: userClub.id,
    clubName: userClub.name,
    clubDivision: userClub.division,
    sackedCoachName: outgoingName,
    hiredCoachName: targetCoach.name,
    severancePaid: totalDealCost,
    reason: 'Troca de comando definida pela presidência do clube',
    eventType: 'USER_HIRED_COACH',
  };

  const prevCareer = state.managerCareer;
  const closedStints: ManagerCareerStint[] = prevCareer
    ? prevCareer.careerStints.map((stint, idx) =>
        idx === 0 && stint.statusLabel === 'Cargo Atual'
          ? {
              ...stint,
              endDate: state.currentDate,
              statusLabel: 'Substituído pela Diretoria',
            }
          : stint
      )
    : [];

  const newStint: ManagerCareerStint = {
    id: `stint_${userClub.id}_coach_${Date.now()}`,
    clubId: userClub.id,
    clubName: userClub.name,
    clubColors: userClub.colors,
    divisionAtStart: userClub.division,
    startYear: state.currentSeasonYear,
    startDate: state.currentDate,
    matches: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    trophiesWon: 0,
    statusLabel: 'Cargo Atual',
  };

  const inboxMsg: InboxMessage = {
    id: `msg_hire_coach_${Date.now()}`,
    title: `Novo Comandante: ${targetCoach.name} assume o ${userClub.name}!`,
    message: `A diretoria do ${userClub.name} oficializou a saída de ${outgoingName} e anunciou ${
      targetCoach.name
    } (${targetCoach.nationality}, ${targetCoach.styleLabel}). O esquema base foi ajustado para ${
      targetCoach.preferredFormation
    } e o investimento total entre rescisão e luvas foi de ${formatCurrency(totalDealCost)}.`,
    date: formatShortDate(state.currentDate),
    round: state.currentRound,
    read: false,
    type: 'BOARD',
  };

  const updatedState: GameSave = {
    ...state,
    managerName: targetCoach.name,
    saveName: `Patofoot - ${targetCoach.name}`,
    clubs: updatedClubs,
    inbox: [inboxMsg, ...state.inbox],
    managerCareer: prevCareer
      ? {
          ...prevCareer,
          boardConfidence: 78,
          fanConfidence: Math.min(95, Math.max(72, prevCareer.fanConfidence + 8)),
          managerReputation: Math.max(prevCareer.managerReputation, targetCoach.prestige),
          monthlySalary: targetCoach.monthlySalaryDemand,
          warningsIssued: 0,
          careerStints: [newStint, ...closedStints],
          lastEvaluationNote: `${targetCoach.name} apresentado oficialmente com amplo respaldo do conselho e da arquibancada.`,
        }
      : undefined,
    coachingCarousel: {
      clubCoachSecurity: {
        ...carousel.clubCoachSecurity,
        [userClub.id]: 78,
      },
      freeAgentCoaches: nextFreePool,
      movementHistory: [movement, ...carousel.movementHistory].slice(0, 80),
    },
  };

  return {
    success: true,
    feedbackText: `${targetCoach.name} assumiu o comando do ${userClub.name}! Esquema ${targetCoach.preferredFormation} (${targetCoach.styleLabel}) ativado.`,
    updatedState,
  };
}

/**
 * Permite ao treinador pedir demissão voluntariamente do clube atual
 * e receber convites imediatos do mercado para escolher o próximo destino.
 */
export function resignUserFromCurrentClub(state: GameSave): {
  updatedState: GameSave;
  offersCount: number;
} {
  const carousel = ensureCoachingCarouselState(state);
  const userClub = state.clubs.find((c) => c.id === state.userClubId);
  if (!userClub || !state.managerCareer) {
    return { updatedState: state, offersCount: 0 };
  }

  const userRep = state.managerCareer.managerReputation || 55;
  const candidateClubs = state.clubs
    .filter((c) => c.id !== userClub.id)
    .map((c) => {
      const clubTargetRep = c.reputation * 18;
      const diff = Math.abs(clubTargetRep - userRep);
      const sec = carousel.clubCoachSecurity[c.id] ?? 70;
      const sameCal = (c.division === 'EU') === (userClub.division === 'EU') ? -8 : 6;
      return { club: c, score: diff + sec * 0.35 + sameCal };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);

  const generatedOffers: ManagerJobOffer[] = candidateClubs.map(({ club }, idx) => {
    const avgOvr = getClubSquadAvgOverall(club);
    const salary = computeManagerSalary(club, userRep);
    return {
      id: `offer_resign_${club.id}_${Date.now()}_${idx}`,
      clubId: club.id,
      clubName: club.name,
      clubShortName: club.shortName,
      clubDivision: club.division,
      clubReputation: club.reputation,
      clubSquadAvgOvr: avgOvr,
      clubColors: club.colors,
      transferBudgetPreview: Math.max(0, club.finances.balance),
      offeredMonthlySalary: salary,
      contractYears: 2,
      reason: `Convite imediato após sua saída de comum acordo do ${userClub.shortName}`,
      createdDate: formatShortDate(state.currentDate),
      expiresRound: state.currentRound + 5,
      status: 'PENDING',
    };
  });

  const movement: CoachMovementRecord = {
    id: `cmov_resign_${Date.now()}`,
    entityType: 'CLUB',
    date: state.currentDate,
    round: state.currentRound,
    seasonYear: state.currentSeasonYear,
    clubId: userClub.id,
    clubName: userClub.name,
    clubDivision: userClub.division,
    sackedCoachName: state.managerName,
    reason: 'Pedido de demissão oficializado pelo treinador',
    eventType: 'USER_RESIGNED',
  };

  const inboxMsg: InboxMessage = {
    id: `msg_resign_${Date.now()}`,
    title: `Entrevista Coletiva: Você entregou o cargo no ${userClub.shortName}`,
    message: `Você comunicou oficialmente sua saída do ${userClub.name}. Seu empresário já reuniu ${generatedOffers.length} propostas oficiais na mesa para você definir o próximo clube da carreira!`,
    date: formatShortDate(state.currentDate),
    round: state.currentRound,
    read: false,
    type: 'JOB_OFFER',
  };

  const updatedStints = state.managerCareer.careerStints.map((stint, idx) =>
    idx === 0 && stint.statusLabel === 'Cargo Atual'
      ? {
          ...stint,
          endDate: state.currentDate,
          statusLabel: 'Pediu Demissão' as const,
        }
      : stint
  );

  const updatedState: GameSave = {
    ...state,
    inbox: [inboxMsg, ...state.inbox],
    managerCareer: {
      ...state.managerCareer,
      careerStints: updatedStints,
      jobOffers: [
        ...generatedOffers,
        ...state.managerCareer.jobOffers.map((o) =>
          o.status === 'PENDING' ? { ...o, status: 'EXPIRED' as const } : o
        ),
      ].slice(0, 12),
    },
    coachingCarousel: {
      ...carousel,
      movementHistory: [movement, ...carousel.movementHistory].slice(0, 100),
    },
  };

  return {
    updatedState,
    offersCount: generatedOffers.length,
  };
}

/**
 * Permite ao treinador se candidatar diretamente a um clube cujo técnico está pressionado/na corda bamba.
 */
export function applyForClubCoachingJob(
  state: GameSave,
  targetClubId: string
): {
  accepted: boolean;
  feedbackText: string;
  updatedState: GameSave;
} {
  const carousel = ensureCoachingCarouselState(state);
  const targetClub = state.clubs.find((c) => c.id === targetClubId);
  const career = state.managerCareer;

  if (!targetClub || !career) {
    return {
      accepted: false,
      feedbackText: 'Clube ou carreira indisponível no momento.',
      updatedState: state,
    };
  }

  if (targetClub.id === state.userClubId) {
    return {
      accepted: false,
      feedbackText: 'Você já comanda este clube atualmente.',
      updatedState: state,
    };
  }

  const existingPending = career.jobOffers.find(
    (o) => o.clubId === targetClub.id && o.status === 'PENDING'
  );
  if (existingPending) {
    return {
      accepted: true,
      feedbackText: `O ${targetClub.name} já enviou uma proposta oficial que aguarda sua assinatura na aba Propostas!`,
      updatedState: state,
    };
  }

  const security = carousel.clubCoachSecurity[targetClub.id] ?? 72;
  if (security > 55) {
    return {
      accepted: false,
      feedbackText: `A diretoria do ${targetClub.name} informou que respalda o trabalho atual de ${targetClub.managerName} (estabilidade ${security}%).`,
      updatedState: state,
    };
  }

  const requiredRep = Math.max(30, targetClub.reputation * 16 - (55 - security) * 0.4);
  if (career.managerReputation < requiredRep) {
    return {
      accepted: false,
      feedbackText: `O conselho do ${targetClub.name} avaliou seu currículo (prestígio ${career.managerReputation}/100), mas busca um perfil com reputação mínima de ${Math.round(
        requiredRep
      )}/100.`,
      updatedState: state,
    };
  }

  const avgOvr = getClubSquadAvgOverall(targetClub);
  const salary = computeManagerSalary(targetClub, career.managerReputation || 55);

  const newOffer: ManagerJobOffer = {
    id: `offer_apply_${targetClub.id}_${Date.now()}`,
    clubId: targetClub.id,
    clubName: targetClub.name,
    clubShortName: targetClub.shortName,
    clubDivision: targetClub.division,
    clubReputation: targetClub.reputation,
    clubSquadAvgOvr: avgOvr,
    clubColors: targetClub.colors,
    transferBudgetPreview: Math.max(0, targetClub.finances.balance),
    offeredMonthlySalary: salary,
    contractYears: 2,
    reason: `Candidatura aprovada pela diretoria para substituir ${targetClub.managerName} (estabilidade ${security}%)`,
    createdDate: formatShortDate(state.currentDate),
    expiresRound: state.currentRound + 4,
    status: 'PENDING',
  };

  const inboxMsg: InboxMessage = {
    id: `msg_apply_success_${targetClub.id}_${Date.now()}`,
    title: `Proposta Oficial Recebida: ${targetClub.name} aprova seu nome!`,
    message: `Após sua sondagem, o presidente do ${targetClub.name} decidiu abrir negociação para substituir ${targetClub.managerName} e formalizou proposta oficial com salário de ${formatCurrency(
      salary
    )}/mês!`,
    date: formatShortDate(state.currentDate),
    round: state.currentRound,
    read: false,
    type: 'JOB_OFFER',
    jobOfferId: newOffer.id,
  };

  const updatedState: GameSave = {
    ...state,
    inbox: [inboxMsg, ...state.inbox],
    managerCareer: {
      ...career,
      jobOffers: [newOffer, ...career.jobOffers].slice(0, 12),
    },
  };

  return {
    accepted: true,
    feedbackText: `Sondagem bem-sucedida! O ${targetClub.name} enviou proposta oficial de ${formatCurrency(
      salary
    )}/mês na aba Propostas.`,
    updatedState,
  };
}

/**
 * Sincroniza o registro da Dança das Cadeiras quando o usuário aceita proposta de outro clube,
 * colocando um treinador real livre no clube anterior.
 */
export function syncCarouselAfterUserClubSwitch(
  prevState: GameSave,
  nextState: GameSave,
  leftReason: string
): GameSave {
  const prevCarousel = ensureCoachingCarouselState(prevState);
  const oldClubId = prevState.userClubId;
  const newClubId = nextState.userClubId;
  if (oldClubId === newClubId) return nextState;

  const oldClub = nextState.clubs.find((c) => c.id === oldClubId);
  const newClubPrev = prevState.clubs.find((c) => c.id === newClubId);

  let freePool = [...prevCarousel.freeAgentCoaches];

  // Pick a real free agent coach for the old club left by the user
  let hiredForOldClub: RealCoachProfile | undefined;
  if (oldClub && freePool.length > 0) {
    const targetPrestige =
      oldClub.division === 'EU' || oldClub.division === 'WL'
        ? Math.min(92, 68 + oldClub.reputation * 4)
        : oldClub.division === 'A' || oldClub.division === 'SA'
        ? 83
        : oldClub.division === 'B'
        ? 75
        : 70;
    const sorted = [...freePool].sort(
      (a, b) => Math.abs(a.prestige - targetPrestige) - Math.abs(b.prestige - targetPrestige)
    );
    hiredForOldClub = sorted[0];
    freePool = freePool.filter((c) => c.id !== hiredForOldClub!.id);
  }

  // Put displaced coach from new club into free agent pool
  if (newClubPrev && newClubPrev.managerName) {
    const displacedProfile = buildRealCoachProfileFromName(newClubPrev.managerName, newClubPrev);
    if (!freePool.some((c) => c.name.toLowerCase() === displacedProfile.name.toLowerCase())) {
      freePool.push(displacedProfile);
    }
  }

  const updatedClubs = nextState.clubs.map((c) => {
    if (c.id === oldClubId && hiredForOldClub) {
      return {
        ...c,
        managerName: hiredForOldClub.name,
        tactics: {
          ...c.tactics,
          formation: hiredForOldClub.preferredFormation,
          mentality: hiredForOldClub.mentality,
          passing: hiredForOldClub.passing,
        },
      };
    }
    return c;
  });

  // Ensure new club goals stay crisp (passing all cup fixtures!)
  const targetClubUpdated = updatedClubs.find((c) => c.id === newClubId);
  const refreshedGoals =
    targetClubUpdated && nextState.managerCareer
      ? generateBoardSeasonGoals(
          targetClubUpdated,
          updatedClubs,
          nextState.currentSeasonYear,
          nextState.fixturesCopaBrasil,
          nextState.fixturesLibertadores,
          nextState.fixturesSulamericana,
          nextState.fixturesChampionsLeague,
          nextState.fixturesEuropaLeague,
          nextState.fixturesConferenceLeague,
          nextState.fixturesCopaInternacional,
          nextState.fixturesConcacafChampions,
          nextState.fixturesAfcChampions,
          nextState.fixturesCafChampions,
          nextState.fixturesCafConfederation
        )
      : nextState.managerCareer?.seasonGoals || [];

  const movements: CoachMovementRecord[] = [];
  if (newClubPrev) {
    movements.push({
      id: `cmov_user_app_${newClubId}_${Date.now()}`,
      entityType: 'CLUB',
      date: nextState.currentDate,
      round: nextState.currentRound,
      seasonYear: nextState.currentSeasonYear,
      clubId: newClubId,
      clubName: newClubPrev.name,
      clubDivision: newClubPrev.division,
      sackedCoachName: newClubPrev.managerName,
      hiredCoachName: nextState.managerName,
      reason: `Apresentação oficial (${leftReason})`,
      eventType: 'USER_APPOINTED',
    });
  }
  if (oldClub && hiredForOldClub) {
    movements.push({
      id: `cmov_old_fill_${oldClubId}_${Date.now() + 1}`,
      entityType: 'CLUB',
      date: nextState.currentDate,
      round: nextState.currentRound,
      seasonYear: nextState.currentSeasonYear,
      clubId: oldClubId,
      clubName: oldClub.name,
      clubDivision: oldClub.division,
      sackedCoachName: prevState.managerName,
      hiredCoachName: hiredForOldClub.name,
      reason:
        leftReason === 'Demitido pela Diretoria'
          ? `Demissão de ${prevState.managerName} · reposição imediata da diretoria`
          : `Reposição imediata após saída de ${prevState.managerName}`,
      eventType: leftReason === 'Demitido pela Diretoria' ? 'USER_SACKED' : 'SACKED_AND_HIRED',
    });
  }

  return {
    ...nextState,
    clubs: updatedClubs,
    managerCareer: nextState.managerCareer
      ? {
          ...nextState.managerCareer,
          seasonGoals: refreshedGoals,
        }
      : undefined,
    coachingCarousel: {
      clubCoachSecurity: {
        ...prevCarousel.clubCoachSecurity,
        [oldClubId]: 75,
        [newClubId]: 76,
      },
      freeAgentCoaches: freePool,
      movementHistory: [...movements, ...prevCarousel.movementHistory].slice(0, 100),
    },
  };
}

/**
 * Permite contratar diretamente um técnico livre do mercado para substituir o comandante
 * de qualquer clube (não-usuário) ou seleção nacional (não-usuário), devolvendo o
 * técnico demitido ao mercado de agentes livres com data e último trabalho atualizados.
 */
export function appointFreeCoachToExternalEntity(
  state: GameSave,
  coachId: string,
  target: {
    entityType: 'CLUB' | 'NATIONAL_TEAM';
    entityId: string;
    entityName: string;
    confederation?: CoachMovementRecord['confederation'];
    currentCoachName?: string;
  }
): {
  success: boolean;
  feedbackText: string;
  updatedState: GameSave;
} {
  const carousel = ensureCoachingCarouselState(state);
  const targetCoach = carousel.freeAgentCoaches.find((c) => c.id === coachId);
  if (!targetCoach) {
    return {
      success: false,
      feedbackText: 'Treinador não encontrado no mercado de livres.',
      updatedState: state,
    };
  }

  if (target.entityType === 'CLUB') {
    if (target.entityId === state.userClubId) {
      return hireRealHeadCoachForUserClub(state, coachId);
    }
    const targetClub = state.clubs.find((c) => c.id === target.entityId);
    if (!targetClub) {
      return {
        success: false,
        feedbackText: 'Clube não encontrado.',
        updatedState: state,
      };
    }

    const oldCoachName = targetClub.managerName;
    const oldCoachProfile = buildRealCoachProfileFromName(oldCoachName, targetClub);
    let nextFreePool = carousel.freeAgentCoaches.filter((c) => c.id !== targetCoach.id);
    if (
      oldCoachName &&
      normalizeCoachNameKey(oldCoachName) !== normalizeCoachNameKey(targetCoach.name) &&
      !nextFreePool.some((c) => normalizeCoachNameKey(c.name) === normalizeCoachNameKey(oldCoachName))
    ) {
      nextFreePool = [
        {
          ...oldCoachProfile,
          roleLabel: oldCoachProfile.roleLabel || 'Treinador',
          freeSince: formatShortDate(state.currentDate),
          lastTeam: targetClub.name,
        },
        ...nextFreePool,
      ];
    }

    const severance = Math.min(
      Math.max(150_000, Math.round(targetClub.finances.balance * 0.03)),
      oldCoachProfile.monthlySalaryDemand * 2
    );

    const updatedClubs = state.clubs.map((c) => {
      if (c.id !== targetClub.id) return c;
      return {
        ...c,
        managerName: targetCoach.name,
        tactics: {
          ...c.tactics,
          formation: targetCoach.preferredFormation,
          mentality: targetCoach.mentality,
          passing: targetCoach.passing,
        },
        finances: {
          ...c.finances,
          balance: Math.max(0, c.finances.balance - severance),
          totalExpensesSeason: c.finances.totalExpensesSeason + severance,
        },
      };
    });

    const movement: CoachMovementRecord = {
      id: `cmov_mkt_club_${targetClub.id}_${Date.now()}`,
      entityType: 'CLUB',
      date: state.currentDate,
      round: state.currentRound,
      seasonYear: state.currentSeasonYear,
      clubId: targetClub.id,
      clubName: targetClub.name,
      clubDivision: targetClub.division,
      sackedCoachName: oldCoachName,
      hiredCoachName: targetCoach.name,
      severancePaid: severance,
      reason: 'Contratação no Mercado de Técnicos Livres',
      eventType: 'SACKED_AND_HIRED',
    };

    const inboxMsg: InboxMessage = {
      id: `msg_mkt_club_${targetClub.id}_${Date.now()}`,
      title: `Mercado de Técnicos: ${targetClub.shortName} contrata ${targetCoach.name}`,
      message: `O ${targetClub.name} encerrou o ciclo de ${oldCoachName} (que agora está livre no mercado) e fechou com ${targetCoach.name} (${targetCoach.preferredFormation}, ${targetCoach.styleLabel}).`,
      date: formatShortDate(state.currentDate),
      round: state.currentRound,
      read: false,
      type: 'BOARD',
    };

    return {
      success: true,
      feedbackText: `${targetCoach.name} anunciado no ${targetClub.name}! ${oldCoachName} entrou no mercado de técnicos livres.`,
      updatedState: {
        ...state,
        clubs: updatedClubs,
        inbox: [inboxMsg, ...state.inbox],
        coachingCarousel: {
          clubCoachSecurity: {
            ...carousel.clubCoachSecurity,
            [targetClub.id]: 78,
          },
          freeAgentCoaches: nextFreePool,
          movementHistory: [movement, ...carousel.movementHistory].slice(0, 100),
        },
      },
    };
  }

  // NATIONAL_TEAM
  if (!state.nationalTeam) {
    return {
      success: false,
      feedbackText: 'Dados de seleções indisponíveis.',
      updatedState: state,
    };
  }
  const teamId = target.entityId;
  if (state.nationalTeam.isUserCoach && (state.nationalTeam.userTeamId || 'nt_bra') === teamId) {
    return {
      success: false,
      feedbackText: 'Você comanda esta seleção atualmente.',
      updatedState: state,
    };
  }

  const prevRecord = state.nationalTeam.teamCoaches?.[teamId];
  const oldCoachName = prevRecord?.coachName || target.currentCoachName || '';
  const nextTeamCoaches = {
    ...(state.nationalTeam.teamCoaches || {}),
    [teamId]: {
      coachName: targetCoach.name,
      nationality: targetCoach.nationality,
      prestige: targetCoach.prestige,
      security: 78,
      matches: 0,
      wins: 0,
      draws: 0,
      losses: 0,
    },
  };

  let nextFreePool = carousel.freeAgentCoaches.filter((c) => c.id !== targetCoach.id);
  if (
    oldCoachName &&
    normalizeCoachNameKey(oldCoachName) !== normalizeCoachNameKey(targetCoach.name) &&
    normalizeCoachNameKey(oldCoachName) !== normalizeCoachNameKey(state.managerName) &&
    !nextFreePool.some((c) => normalizeCoachNameKey(c.name) === normalizeCoachNameKey(oldCoachName))
  ) {
    const estPrestige = prevRecord?.prestige || 74;
    const estSalary = Math.round((estPrestige * 11_000) / 10_000) * 10_000;
    nextFreePool = [
      {
        id: `rc_nt_free_${normalizeCoachNameKey(oldCoachName).replace(/[^a-z0-9]+/g, '_')}`,
        name: oldCoachName,
        nationality: prevRecord?.nationality || target.entityName,
        age: 49,
        prestige: estPrestige,
        preferredFormation: '4-2-3-1',
        mentality: 'Equilibrado',
        passing: 'Misto',
        styleLabel: 'Experiência em Seleções',
        monthlySalaryDemand: estSalary,
        signingFee: estSalary * 2,
        roleLabel: 'Treinador',
        freeSince: formatShortDate(state.currentDate),
        lastTeam: target.entityName,
        trophies: 0,
      },
      ...nextFreePool,
    ];
  }

  const movement: CoachMovementRecord = {
    id: `cmov_mkt_nt_${teamId}_${Date.now()}`,
    entityType: 'NATIONAL_TEAM',
    date: state.currentDate,
    round: state.currentRound,
    seasonYear: state.currentSeasonYear,
    clubId: teamId,
    clubName: target.entityName,
    clubDivision: 'SELECAO',
    confederation: target.confederation,
    sackedCoachName: oldCoachName || undefined,
    hiredCoachName: targetCoach.name,
    reason: 'Contratação no Mercado de Técnicos Livres',
    eventType: 'SACKED_AND_HIRED',
  };

  const inboxMsg: InboxMessage = {
    id: `msg_mkt_nt_${teamId}_${Date.now()}`,
    title: `Mercado de Seleções: ${target.entityName} anuncia ${targetCoach.name}`,
    message: `A federação de ${target.entityName} fechou com ${targetCoach.name} (${targetCoach.nationality}, prestígio ${targetCoach.prestige})${
      oldCoachName ? ` para o lugar de ${oldCoachName}, agora livre no mercado` : ''
    }.`,
    date: formatShortDate(state.currentDate),
    round: state.currentRound,
    read: false,
    type: 'NATIONAL_TEAM',
  };

  return {
    success: true,
    feedbackText: `${targetCoach.name} assumiu a seleção de ${target.entityName}!${
      oldCoachName ? ` ${oldCoachName} entrou no mercado de livres.` : ''
    }`,
    updatedState: {
      ...state,
      nationalTeam: {
        ...state.nationalTeam,
        teamCoaches: nextTeamCoaches,
      },
      inbox: [inboxMsg, ...state.inbox],
      coachingCarousel: {
        ...carousel,
        freeAgentCoaches: nextFreePool,
        movementHistory: [movement, ...carousel.movementHistory].slice(0, 100),
      },
    },
  };
}

