import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  Dices,
  Download,
  Flame,
  Globe,
  Laptop,
  MessageCircle,
  Play,
  RefreshCw,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trophy,
  WifiOff,
  Zap,
} from 'lucide-react';
import heroMatchnightImg from '../assets/images/site_hero_matchnight_1795960684468.jpg';
import dugoutMatchImg from '../assets/images/site_match_dugout_1795960684887.jpg';
import transferWarroomImg from '../assets/images/site_transfer_warroom_1795960686146.jpg';
import trophyStageImg from '../assets/images/site_trophy_stage_1795960686503.jpg';
import tunnelPitchImg from '../assets/images/launch_tunnel_pitch_1795557646780.webp';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { soundEngine } from '../services/soundEngine';
import { PatoLogo } from './PatoLogo';

interface OfficialWebsiteViewProps {
  hasSavedCareer: boolean;
  savedClubName?: string;
  initialSection?: 'baixar-app' | 'compartilhar';
  onEnterWebGame: () => void;
  onStartNewCareerDirect: () => void;
  onResumeCareerDirect?: () => void;
}

type PlatformTab = 'android' | 'ios' | 'desktop' | 'web';
type HeroScenarioId = 'brasil' | 'europa' | 'mundial' | 'geracoes';
type ExperienceTabId = 'tatica' | 'mercado' | 'calendario' | 'conta';
type FormationDemoId = '4-3-3' | '4-2-3-1' | '3-5-2' | '4-4-2';
type MentalityDemoId = 'defensiva' | 'equilibrada' | 'ofensiva';
type RegionAtlasId = 'brasil' | 'americasul' | 'europa' | 'mundo';
type CalendarMilestoneId = 'jan' | 'mar' | 'abr' | 'fifa';
type ChallengeFilterId = 'todos' | 'brasil' | 'europa' | 'selecao';

function detectPreferredPlatform(isIOS: boolean): PlatformTab {
  if (isIOS) return 'ios';
  if (typeof navigator !== 'undefined') {
    const ua = navigator.userAgent || '';
    if (/Android/i.test(ua)) return 'android';
    if (/Windows|Macintosh|Linux|CrOS/i.test(ua) && !/Mobile/i.test(ua)) return 'desktop';
  }
  return 'android';
}

const HERO_SCENARIOS: Record<
  HeroScenarioId,
  {
    label: string;
    eyebrow: string;
    title: string;
    detail: string;
    metrics: string;
  }
> = {
  brasil: {
    label: 'Brasil 2027',
    eyebrow: 'Temporada 2027 · Calendário Oficial Atualizado',
    title: 'Dos 27 Estaduais à Supercopa e Libertadores',
    detail:
      'Supercopa Rei em 24 de janeiro (Flamengo x Palmeiras no Castelão), Estaduais 2027 com novos regulamentos, Copa do Nordeste, Copa Verde e Brasileirão Séries A, B, C e D.',
    metrics: '27 Estaduais · Copa do Nordeste & Verde (24/03–13/06) · Libertadores',
  },
  europa: {
    label: 'Europa & Copas',
    eyebrow: 'Temporada 2026/27 · Europa Completa',
    title: 'Pirâmide Inglesa, Top-5 e Copas Nacionais Reais',
    detail:
      'Premier League à League Two, La Liga, Serie A, Bundesliga, Ligue 1, FA Cup, EFL Trophy de 48 clubes e copas de 14 países rumo à UEFA Champions League.',
    metrics: '4 Divisões na Inglaterra · Champions, Europa e Conference League',
  },
  mundial: {
    label: 'Seleções & Copa',
    eyebrow: 'Ciclos 2027–2038 · 48 Seleções',
    title: 'Comando Duplo de Clube e Seleção Nacional',
    detail:
      'Convoque jogadores reais em Datas FIFA sincronizadas, dispute Eliminatórias, Copa América, Eurocopa e leve sua seleção ao título da Copa do Mundo.',
    metrics: '48 Seleções · Mundial de Clubes · 55 Países',
  },
  geracoes: {
    label: 'Carreiras Infinitas',
    eyebrow: 'Novo Sistema de Gerações · Longo Prazo',
    title: 'Novos Jovens Todo Ano e Aposentadoria Realista',
    detail:
      'A cada temporada, 42 novas promessas Sub-20 entram no mercado livre para qualquer clube contratar, enquanto veteranos 35+ se aposentam de forma natural e imprevisível.',
    metrics: '+42 Promessas Sub-20/ano · Aposentadoria 35–42+ · Carreiras sem fim',
  },
};

interface TacticalNode {
  role: string;
  x: number;
  y: number;
  sector: 'GK' | 'DEF' | 'MEI' | 'ATA';
}

const FORMATION_DEMOS: Record<
  FormationDemoId,
  {
    name: string;
    mentality: string;
    summary: string;
    def: number;
    mei: number;
    ata: number;
    nodes: TacticalNode[];
  }
> = {
  '4-3-3': {
    name: '4-3-3 Ofensivo',
    mentality: 'Amplitude pelos pontas e pressão na saída',
    summary: 'Ideal para dominar posse no campo adversário com infiltração dos meias.',
    def: 79,
    mei: 83,
    ata: 87,
    nodes: [
      { role: 'GOL', x: 50, y: 90, sector: 'GK' },
      { role: 'LE', x: 16, y: 72, sector: 'DEF' },
      { role: 'ZAG', x: 38, y: 76, sector: 'DEF' },
      { role: 'ZAG', x: 62, y: 76, sector: 'DEF' },
      { role: 'LD', x: 84, y: 72, sector: 'DEF' },
      { role: 'VOL', x: 50, y: 58, sector: 'MEI' },
      { role: 'MC', x: 31, y: 47, sector: 'MEI' },
      { role: 'MC', x: 69, y: 47, sector: 'MEI' },
      { role: 'PE', x: 18, y: 24, sector: 'ATA' },
      { role: 'CA', x: 50, y: 17, sector: 'ATA' },
      { role: 'PD', x: 82, y: 24, sector: 'ATA' },
    ],
  },
  '4-2-3-1': {
    name: '4-2-3-1 Controle',
    mentality: 'Bloco compacto com dois volantes e camisa 10',
    summary: 'Equilíbrio total entre proteção defensiva e criação centralizada.',
    def: 83,
    mei: 86,
    ata: 82,
    nodes: [
      { role: 'GOL', x: 50, y: 90, sector: 'GK' },
      { role: 'LE', x: 16, y: 74, sector: 'DEF' },
      { role: 'ZAG', x: 38, y: 77, sector: 'DEF' },
      { role: 'ZAG', x: 62, y: 77, sector: 'DEF' },
      { role: 'LD', x: 84, y: 74, sector: 'DEF' },
      { role: 'VOL', x: 37, y: 58, sector: 'MEI' },
      { role: 'VOL', x: 63, y: 58, sector: 'MEI' },
      { role: 'ME', x: 19, y: 37, sector: 'MEI' },
      { role: 'MEI', x: 50, y: 35, sector: 'MEI' },
      { role: 'MD', x: 81, y: 37, sector: 'MEI' },
      { role: 'CA', x: 50, y: 16, sector: 'ATA' },
    ],
  },
  '3-5-2': {
    name: '3-5-2 Pressão Alta',
    mentality: 'Três zagueiros sólidos, alas agressivos e dupla de ataque',
    summary: 'Superioridade numérica no meio-campo com transição rápida pelos lados.',
    def: 84,
    mei: 85,
    ata: 84,
    nodes: [
      { role: 'GOL', x: 50, y: 90, sector: 'GK' },
      { role: 'ZAG', x: 25, y: 75, sector: 'DEF' },
      { role: 'ZAG', x: 50, y: 78, sector: 'DEF' },
      { role: 'ZAG', x: 75, y: 75, sector: 'DEF' },
      { role: 'ALA', x: 14, y: 50, sector: 'MEI' },
      { role: 'VOL', x: 50, y: 59, sector: 'MEI' },
      { role: 'MC', x: 34, y: 45, sector: 'MEI' },
      { role: 'MC', x: 66, y: 45, sector: 'MEI' },
      { role: 'ALA', x: 86, y: 50, sector: 'MEI' },
      { role: 'CA', x: 38, y: 19, sector: 'ATA' },
      { role: 'CA', x: 62, y: 19, sector: 'ATA' },
    ],
  },
  '4-4-2': {
    name: '4-4-2 Clássico',
    mentality: 'Duas linhas compactas e contra-ataque vertical com dois centroavantes',
    summary: 'Forte para defender em bloco médio e castigar espaços nas costas da zaga.',
    def: 82,
    mei: 81,
    ata: 86,
    nodes: [
      { role: 'GOL', x: 50, y: 90, sector: 'GK' },
      { role: 'LE', x: 16, y: 74, sector: 'DEF' },
      { role: 'ZAG', x: 38, y: 77, sector: 'DEF' },
      { role: 'ZAG', x: 62, y: 77, sector: 'DEF' },
      { role: 'LD', x: 84, y: 74, sector: 'DEF' },
      { role: 'ME', x: 18, y: 48, sector: 'MEI' },
      { role: 'VOL', x: 40, y: 54, sector: 'MEI' },
      { role: 'MC', x: 60, y: 54, sector: 'MEI' },
      { role: 'MD', x: 82, y: 48, sector: 'MEI' },
      { role: 'CA', x: 38, y: 20, sector: 'ATA' },
      { role: 'CA', x: 62, y: 20, sector: 'ATA' },
    ],
  },
};

const MENTALITY_MODIFIERS: Record<
  MentalityDemoId,
  { label: string; yShift: number; defDelta: number; meiDelta: number; ataDelta: number }
> = {
  defensiva: { label: 'Retranca', yShift: 5, defDelta: 4, meiDelta: 1, ataDelta: -3 },
  equilibrada: { label: 'Equilibrada', yShift: 0, defDelta: 0, meiDelta: 0, ataDelta: 0 },
  ofensiva: { label: 'Pressão Total', yShift: -6, defDelta: -3, meiDelta: 1, ataDelta: 4 },
};

interface SampleProspect {
  name: string;
  role: string;
  age: number;
  country: string;
  ovr: number;
  pot: number;
  tier: string;
  fee: string;
}

const YOUTH_PROSPECT_CLASSES: Record<number, SampleProspect[]> = {
  2027: [
    { name: 'Cauã Nogueira', role: 'PE', age: 17, country: 'Brasil', ovr: 69, pot: 89, tier: 'Joia Rara', fee: 'Livre (Safra 2027)' },
    { name: 'Thiago Almada Jr.', role: 'MEI', age: 18, country: 'Argentina', ovr: 71, pot: 87, tier: 'Alta Projeção', fee: 'Livre (Safra 2027)' },
    { name: 'Matteo Bellini', role: 'ZAG', age: 19, country: 'Itália', ovr: 70, pot: 85, tier: 'Promessa', fee: 'Livre (Safra 2027)' },
    { name: 'Enzo Salles', role: 'GOL', age: 18, country: 'Brasil', ovr: 68, pot: 86, tier: 'Alta Projeção', fee: 'Livre (Safra 2027)' },
  ],
  2028: [
    { name: 'Luka Novak', role: 'MC', age: 17, country: 'Croácia', ovr: 70, pot: 90, tier: 'Joia Rara', fee: 'Livre (Safra 2028)' },
    { name: 'Gabriel Peixoto', role: 'CA', age: 18, country: 'Brasil', ovr: 72, pot: 88, tier: 'Joia Rara', fee: 'Livre (Safra 2028)' },
    { name: 'Iker Morales', role: 'LD', age: 19, country: 'Espanha', ovr: 69, pot: 84, tier: 'Promessa', fee: 'Livre (Safra 2028)' },
    { name: 'Youssouf Diallo', role: 'VOL', age: 18, country: 'França', ovr: 71, pot: 86, tier: 'Alta Projeção', fee: 'Livre (Safra 2028)' },
  ],
  2029: [
    { name: 'Rafael Bastos', role: 'PD', age: 16, country: 'Brasil', ovr: 67, pot: 91, tier: 'Prodígio Sub-17', fee: 'Livre (Safra 2029)' },
    { name: 'Santiago Rojas', role: 'CA', age: 18, country: 'Colômbia', ovr: 72, pot: 87, tier: 'Alta Projeção', fee: 'Livre (Safra 2029)' },
    { name: 'Noah van Dijk', role: 'ZAG', age: 19, country: 'Holanda', ovr: 71, pot: 86, tier: 'Alta Projeção', fee: 'Livre (Safra 2029)' },
    { name: 'Kenji Takahashi', role: 'MEI', age: 18, country: 'Japão', ovr: 70, pot: 85, tier: 'Promessa', fee: 'Livre (Safra 2029)' },
  ],
};

const CALENDAR_MILESTONES: Record<
  CalendarMilestoneId,
  {
    short: string;
    period: string;
    title: string;
    bullets: string[];
    badge: string;
  }
> = {
  jan: {
    short: 'Jan · Abertura',
    period: '09 Jan – 21 Mar 2027',
    title: 'Estaduais 2027 & Supercopa Rei no Castelão',
    bullets: [
      '09/01: Abertura dos 27 Estaduais (Alagoano, Sergipano, Baiano, Potiguar e todos os estados)',
      '24/01: Supercopa Rei — Flamengo x Palmeiras no Estádio Castelão',
      'Finais estaduais em março com formatos reais (jogo único ou ida e volta)',
    ],
    badge: 'Zero conflito de datas',
  },
  mar: {
    short: 'Mar · Regionais',
    period: '24 Mar – 13 Jun 2027',
    title: 'Copa do Nordeste, Copa Verde & Copa do Brasil',
    bullets: [
      '24/03 a 13/06: Copa do Nordeste (20 clubes) e Copa Verde em calendário oficial',
      'Fases eliminatórias da Copa do Brasil sem choques com datas continentais',
      'Regra real de 66 horas mínimas de descanso entre partidas oficiais',
    ],
    badge: 'Descanso mínimo 66h',
  },
  abr: {
    short: 'Abr–Dez · Ligas',
    period: 'Abr – Dez 2027',
    title: 'Brasileirão A/B/C/D, Libertadores & Champions',
    bullets: [
      '38 rodadas no Brasileirão, playoffs de acesso na Série B e mata-mata na C e D',
      'Fases de grupos e oitavas até a final da Libertadores, Sul-Americana e Champions',
      'Encerramento com Retrospectiva, Premiações, Aposentadorias 35+ e nova Safra Sub-20',
    ],
    badge: '118 Competições',
  },
  fifa: {
    short: 'Datas FIFA',
    period: 'Ciclos 2027–2038',
    title: 'Seleções Nacionais, Eliminatórias & Copa do Mundo',
    bullets: [
      'Pausas globais sincronizadas para convocação real nas 48 seleções',
      'Copa América, Eurocopa, Nations League, Eliminatórias e Copa do Mundo',
      'Comande seu clube e uma Seleção Nacional ao mesmo tempo na mesma carreira',
    ],
    badge: '48 Seleções',
  },
};

interface CareerChallengeShowcase {
  id: string;
  category: Exclude<ChallengeFilterId, 'todos'>;
  tag: string;
  difficulty: 'Padrão' | 'Difícil' | 'Extremo';
  title: string;
  goal: string;
  sampleClub: string;
  sampleLeague: string;
  clubColor: string;
  initials: string;
  ovr: number;
}

const CHALLENGE_SHOWCASES: CareerChallengeShowcase[] = [
  {
    id: 'serie-d',
    category: 'brasil',
    tag: 'Série D → América',
    difficulty: 'Extremo',
    title: 'Da Série D à Libertadores',
    goal: 'Suba degrau por degrau desde a 4ª divisão até conquistar uma vaga na Libertadores.',
    sampleClub: 'América-RN / Santa Cruz',
    sampleLeague: 'Brasileirão Série D',
    clubColor: '#dc2626',
    initials: 'SÉR',
    ovr: 65,
  },
  {
    id: 'salvacao',
    category: 'brasil',
    tag: 'Salvação Z-4',
    difficulty: 'Difícil',
    title: 'Operação Salvação',
    goal: 'Assuma com caixa enxuto e pressão máxima da diretoria para escapar do rebaixamento.',
    sampleClub: 'Clube em alerta no Z-4',
    sampleLeague: 'Brasileirão Série A / B',
    clubColor: '#f59e0b',
    initials: 'Z-4',
    ovr: 72,
  },
  {
    id: 'reconstrucao',
    category: 'brasil',
    tag: 'Orçamento Curto',
    difficulty: 'Difícil',
    title: 'Gigante em Reconstrução',
    goal: 'Com apenas 35% do caixa base, aposte na base, jovens Sub-20 e Lei Bosman para ser campeão.',
    sampleClub: 'Clube Tradicional',
    sampleLeague: 'Série A · América do Sul',
    clubColor: '#0284c7',
    initials: 'REC',
    ovr: 76,
  },
  {
    id: 'europa',
    category: 'europa',
    tag: 'Glória Europeia',
    difficulty: 'Difícil',
    title: 'Conquistar a Europa',
    goal: 'Pegue um clube emergente fora da elite tradicional e leve a taça da Champions ou Europa League.',
    sampleClub: 'Aston Villa / Benfica / Atalanta',
    sampleLeague: 'Ligas Europeias · UEFA',
    clubColor: '#6366f1',
    initials: 'EUR',
    ovr: 79,
  },
  {
    id: 'do-zero',
    category: 'europa',
    tag: 'Do Zero',
    difficulty: 'Extremo',
    title: 'Começar do Zero (Raiz)',
    goal: 'Inicie com reputação 25/100 em time pequeno até receber convites dos gigantes mundiais.',
    sampleClub: 'Clube Estadual / League Two',
    sampleLeague: 'Divisões de Acesso',
    clubColor: '#10b981',
    initials: 'RAIZ',
    ovr: 62,
  },
  {
    id: 'mundial',
    category: 'selecao',
    tag: 'Rumo à Copa',
    difficulty: 'Difícil',
    title: 'Rumo à Copa do Mundo',
    goal: 'Construa prestígio rápido, aceite o convite da Seleção e conquiste o título mundial de 48 países.',
    sampleClub: 'Gigante + Seleção Nacional',
    sampleLeague: 'Clube + Datas FIFA',
    clubColor: '#eab308',
    initials: 'COPA',
    ovr: 83,
  },
];

interface MysteryClub {
  name: string;
  country: string;
  league: string;
  ovr: number;
  budget: string;
  pitch: string;
  color: string;
  initials: string;
}

const MYSTERY_CLUBS: MysteryClub[] = [
  { name: 'Flamengo', country: 'Brasil', league: 'Série A · Libertadores', ovr: 82, budget: 'Alto', pitch: 'Favorito à Supercopa 2027, Brasileirão e América.', color: '#dc2626', initials: 'FLA' },
  { name: 'Palmeiras', country: 'Brasil', league: 'Série A · Libertadores', ovr: 82, budget: 'Alto', pitch: 'Elenco pronto para brigar por todas as taças em 2027.', color: '#15803d', initials: 'PAL' },
  { name: 'Bahia', country: 'Brasil', league: 'Série A · Baiano', ovr: 77, budget: 'Médio-Alto', pitch: 'Projeto ambicioso para dominar o Nordeste e surpreender na Série A.', color: '#2563eb', initials: 'BAH' },
  { name: 'ABC', country: 'Brasil', league: 'Série C · Potiguar', ovr: 67, budget: 'Enxuto', pitch: 'Reerga a maior torcida do RN de volta às elites nacionais.', color: '#334155', initials: 'ABC' },
  { name: 'CRB', country: 'Brasil', league: 'Série B · Alagoano', ovr: 70, budget: 'Moderado', pitch: 'Busque o título alagoano 2027 e o acesso inédito à Série A.', color: '#b91c1c', initials: 'CRB' },
  { name: 'Confiança', country: 'Brasil', league: 'Série C · Sergipano', ovr: 66, budget: 'Enxuto', pitch: 'Encare a nova fórmula do Sergipano 2027 e suba para a Série B.', color: '#1d4ed8', initials: 'CON' },
  { name: 'Boca Juniors', country: 'Argentina', league: 'Primera División', ovr: 78, budget: 'Médio-Alto', pitch: 'Lute pela Copa Argentina de 64 clubes e volte ao topo da Libertadores.', color: '#1e3a8a', initials: 'BOC' },
  { name: 'Arsenal', country: 'Inglaterra', league: 'Premier League', ovr: 85, budget: 'Muito Alto', pitch: 'Quebre o jejum na Premier League e conquiste a Champions.', color: '#dc2626', initials: 'ARS' },
  { name: 'Wrexham', country: 'Inglaterra', league: 'Championship / Pirâmide', ovr: 71, budget: 'Moderado', pitch: 'Leve o conto de fadas galês até a Premier League e Wembley.', color: '#e11d48', initials: 'WRX' },
  { name: 'Benfica', country: 'Portugal', league: 'Liga Portugal · UEFA', ovr: 80, budget: 'Médio-Alto', pitch: 'Revele craques Sub-20, lucre no mercado e surpreenda na Champions.', color: '#b91c1c', initials: 'SLB' },
  { name: 'Inter Miami', country: 'EUA', league: 'MLS · Concacaf', ovr: 76, budget: 'Alto', pitch: 'Domine a MLS e leve a Concacaf Champions até o Mundial de Clubes.', color: '#ec4899', initials: 'MIA' },
];

const EXPERIENCE_TABS: Array<{
  id: ExperienceTabId;
  index: string;
  shortLabel: string;
  title: string;
  description: string;
  highlights: string[];
  metaLine: string;
}> = [
  {
    id: 'tatica',
    index: '01.',
    shortLabel: 'Tática & Lance 2D',
    title: 'Prancheta livre, postura ao vivo e simulação 2D interativa',
    description:
      'Teste agora ao lado: mude o esquema, ajuste a mentalidade da equipe e simule um lance no gramado 2D. No jogo, você controla substituições, bolas paradas e ajustes em tempo real.',
    highlights: [
      'Formações personalizáveis com posicionamento livre em 27 zonas',
      'Mentalidade tática altera posicionamento em campo e força de cada setor',
      'Batedores de pênalti, falta e escanteio definidos pelo treinador',
      'Placar agregado, prorrogação e disputa de pênaltis em mata-matas',
    ],
    metaLine: 'Motor de partida 2D · Substituições ao vivo · Estatísticas detalhadas',
  },
  {
    id: 'mercado',
    index: '02.',
    shortLabel: 'Mercado & Jovens',
    title: 'Safras anuais de jovens Sub-20, aposentadorias e mercado vivo',
    description:
      'Além de 32.384 jogadores reais e 200+ agentes livres, todo início de temporada gera 42 novas promessas Sub-20 disponíveis para qualquer clube — enquanto veteranos 35+ encerram a carreira naturalmente.',
    highlights: [
      'Nova Safra Sub-20 todo ano (16–20 anos) com filtro exclusivo no Mercado',
      'Sistema orgânico de aposentadoria a partir dos 35 anos (35 a 42+ anos)',
      'Compras, trocas, empréstimos com opção de compra e pré-contratos Bosman',
      'Gestão completa de sócio-torcedor, patrocínios, Naming Rights e estádio',
    ],
    metaLine: 'Carreiras infinitas · Fair Play Financeiro · IA ativa no mercado',
  },
  {
    id: 'calendario',
    index: '03.',
    shortLabel: 'Calendário 2027',
    title: 'Datas reais de 2027, descanso de 66h e Copa do Mundo',
    description:
      'Calendário profissional sem choques entre estaduais, copas regionais e torneios continentais, respeitando descanso mínimo de 66 horas e Datas FIFA globais.',
    highlights: [
      'Supercopa Rei (24/01 · Flamengo x Palmeiras no Castelão) e 27 Estaduais 2027',
      'Copa do Nordeste e Copa Verde sincronizadas de 24 de março a 13 de junho',
      'Novos regulamentos 2027 de Alagoano, Sergipano, Baiano e Potiguar',
      'Copa do Mundo de 48 seleções com comando simultâneo de clube e país',
    ],
    metaLine: 'Zero conflitos de data · Data FIFA global · Ciclos 2027–2038',
  },
  {
    id: 'conta',
    index: '04.',
    shortLabel: 'Cards, Ranking & App',
    title: 'Compartilhe títulos em PNG, suba no Ranking e jogue offline',
    description:
      'Cada conquista gera um Card PNG pronto para WhatsApp e redes sociais. Crie sua conta gratuita com 5 espaços de carreira, Ranking Global de Treinadores e app leve com atualização automática.',
    highlights: [
      'Cards PNG compartilháveis de Títulos, Bola de Ouro, Retrospectiva e Galeria',
      'Ranking Global de Treinadores + Sala de Troféus e Almanaque completo',
      '5 espaços independentes de save, backup .json e sincronização em nuvem',
      'App instalável offline com aviso discreto sempre que sair nova versão',
    ],
    metaLine: '100% gratuito · Sem paywall · 6 idiomas disponíveis',
  },
];

const REGION_ATLAS: Record<
  RegionAtlasId,
  {
    label: string;
    headline: string;
    summaryLine: string;
    columns: Array<{
      heading: string;
      entries: string[];
    }>;
  }
> = {
  brasil: {
    label: 'Brasil',
    headline: 'A pirâmide brasileira mais completa e atualizada para 2027',
    summaryLine: '27 Estaduais 2027 · Séries A, B, C e D · 4 Copas e Supercopa',
    columns: [
      {
        heading: 'Campeonatos Nacionais & Estaduais 2027',
        entries: [
          'Brasileirão Séries A, B, C e D com acesso, rebaixamento e playoffs reais',
          '27 Estaduais atualizados (incluindo novos formatos 2027 de Alagoano, Sergipano, Baiano e Potiguar)',
          'Premiações oficiais por fase e posição final pagas direto no caixa',
        ],
      },
      {
        heading: 'Copas do Brasil e Regionais',
        entries: [
          'Supercopa Rei (24/01 · Flamengo x Palmeiras no Estádio Castelão)',
          'Copa do Nordeste e Copa Verde disputadas de 24 de março a 13 de junho',
          'Copa do Brasil em formato completo com chaveamento eliminatório',
        ],
      },
    ],
  },
  americasul: {
    label: 'América do Sul',
    headline: 'Nove ligas sul-americanas, 18 copas e noites de Libertadores',
    summaryLine: '9 Ligas Nacionais · Copa Argentina 64 clubes · Libertadores & Sul-Americana',
    columns: [
      {
        heading: 'Ligas & Copas Nacionais',
        entries: [
          'Argentina (30 clubes na Primera División) + Copa Argentina de 64 clubes em ida e volta',
          'Colômbia, Uruguai, Chile, Equador, Paraguai, Peru, Bolívia e Venezuela',
          '18 copas e supercopas nacionais com classificação continental integrada',
        ],
      },
      {
        heading: 'Torneios CONMEBOL',
        entries: [
          'Copa Libertadores da América com 32 clubes, grupos e mata-mata',
          'Copa Sul-Americana e Recopa Sul-Americana sem conflitos com estaduais',
          'Vagas distribuídas pelas ligas nacionais e campeões das copas domésticas',
        ],
      },
    ],
  },
  europa: {
    label: 'Europa',
    headline: 'Da 4ª divisão inglesa às noites de Champions League',
    summaryLine: '4 Divisões Inglesas · Top-5 + 9 Ligas · Copas Nacionais Reais',
    columns: [
      {
        heading: 'Ligas & Pirâmides Europeias',
        entries: [
          'Inglaterra com Premier League, Championship, League One e League Two',
          'Espanha, Itália, Alemanha e França com 1ª e 2ª divisões jogáveis',
          'Portugal, Holanda, Bélgica, Turquia, Grécia, Noruega, Dinamarca, Suíça, Suécia e Escócia',
        ],
      },
      {
        heading: 'Copas Nacionais & UEFA',
        entries: [
          'FA Cup, EFL Cup e EFL Trophy (48 clubes em 16 grupos + final em Wembley)',
          'Copas atualizadas da Bélgica, Turquia, Grécia, Noruega, Dinamarca, Suíça, Suécia e Escócia',
          'UEFA Champions League, Europa League, Conference League e Supercopa',
        ],
      },
    ],
  },
  mundo: {
    label: 'Mundo & Seleções',
    headline: 'Cinco confederações, Mundial de Clubes e Copa do Mundo',
    summaryLine: '55 Países · 48 Seleções · Ciclos 2027–2038',
    columns: [
      {
        heading: 'Ligas Internacionais & Intercontinentais',
        entries: [
          'MLS (Estados Unidos), Liga MX (México), Canadá, Arábia Saudita e Japão',
          'Rússia, Egito e Marrocos com clubes oficiais e disputas continentais',
          'Champions da Concacaf, AFC Champions League e Super Mundial de Clubes',
        ],
      },
      {
        heading: 'Seleções Nacionais',
        entries: [
          'Copa do Mundo de 48 seleções com fases de grupos e mata-mata completos',
          'Copa América, Eurocopa, Eliminatórias e amistosos em Data FIFA',
          'Convocação real dos atletas do universo do jogo (sem jogadores fictícios fora da seleção)',
        ],
      },
    ],
  },
};

const FAQ_ITEMS: Array<{ q: string; a: string }> = [
  {
    q: 'Se eu compartilhar o link do site com meus amigos, eles entram no meu save?',
    a: 'Não. O link oficial (/site) abre esta página pública de apresentação e download. Cada amigo cria o próprio login no próprio celular ou computador e começa sua carreira do zero, com 5 espaços de save independentes. O seu progresso permanece privado.',
  },
  {
    q: 'O que acontece quando passam muitos anos na mesma carreira?',
    a: 'O universo do PATOFOOT se renova sozinho: todo início de temporada surgem 42 novos jovens promessas Sub-20 livres no mercado para qualquer clube contratar, e jogadores a partir dos 35 anos podem se aposentar de forma natural ao fim da temporada (entre 35 e 42+ anos).',
  },
  {
    q: 'Como baixar e instalar o PATOFOOT no Android, iPhone ou PC?',
    a: 'No Android (Chrome ou Edge) e no PC/Mac (Chrome, Edge ou Brave), basta clicar em "Baixar / Instalar App" nesta página para instalar em tela cheia com ícone oficial e atualizações automáticas. No iPhone/iPad (Safari), toque em Compartilhar e escolha "Adicionar à Tela de Início".',
  },
  {
    q: 'O jogo é realmente gratuito e funciona sem internet?',
    a: 'Sim. Todos os 1.284 clubes, 32.384 jogadores, 118 competições, 6 desafios rápidos e a Copa do Mundo de 48 seleções são 100% gratuitos. Após o primeiro acesso ou instalação, o app funciona offline e sincroniza na nuvem quando reconectar.',
  },
  {
    q: 'Posso compartilhar meus títulos e campanhas com amigos?',
    a: 'Sim! Ao conquistar um troféu, encerrar a temporada ou abrir sua Sala de Troféus, você pode gerar com 1 clique um Card PNG pronto para enviar no WhatsApp, Instagram ou baixar no dispositivo.',
  },
];

export const OfficialWebsiteView: React.FC<OfficialWebsiteViewProps> = ({
  hasSavedCareer,
  savedClubName,
  initialSection,
  onEnterWebGame,
  onStartNewCareerDirect,
  onResumeCareerDirect,
}) => {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [activePlatform, setActivePlatform] = useState<PlatformTab>(() =>
    detectPreferredPlatform(isIOS)
  );
  const [heroScenario, setHeroScenario] = useState<HeroScenarioId>('brasil');
  const [experienceTab, setExperienceTab] = useState<ExperienceTabId>('tatica');
  const [formationDemo, setFormationDemo] = useState<FormationDemoId>('4-3-3');
  const [mentalityDemo, setMentalityDemo] = useState<MentalityDemoId>('equilibrada');
  const [simPlayStep, setSimPlayStep] = useState<number | null>(null);
  const [simPlayResult, setSimPlayResult] = useState<string | null>(null);
  const [prospectYear, setProspectYear] = useState<number>(2027);
  const [calendarMilestone, setCalendarMilestone] = useState<CalendarMilestoneId>('jan');
  const [challengeFilter, setChallengeFilter] = useState<ChallengeFilterId>('todos');
  const [mysteryClubIndex, setMysteryClubIndex] = useState<number>(0);
  const [isSpinningClub, setIsSpinningClub] = useState(false);
  const [regionAtlas, setRegionAtlas] = useState<RegionAtlasId>('brasil');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [warroomImgFailed, setWarroomImgFailed] = useState(false);
  const [dugoutImgFailed, setDugoutImgFailed] = useState(false);
  const [tunnelImgFailed, setTunnelImgFailed] = useState(false);
  const [trophyImgFailed, setTrophyImgFailed] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearScheduledTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearScheduledTimers();
  }, []);

  useEffect(() => {
    if (isIOS) {
      setActivePlatform('ios');
    }
  }, [isIOS]);

  useEffect(() => {
    if (!initialSection) return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(initialSection);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [initialSection]);

  const baseOrigin =
    typeof window !== 'undefined' && window.location.origin && window.location.origin !== 'null'
      ? window.location.origin.replace(/\/+$/, '')
      : 'https://patofoot.onrender.com';
  const publicSiteUrl = `${baseOrigin}/site`;
  const directDownloadUrl = `${baseOrigin}/baixar`;

  const inviteMessage = `Venha jogar PATOFOOT 2027! Futebol Manager grátis com 1.284 clubes, 118 competições (27 estaduais 2027, Supercopa, Libertadores, Champions e Copa do Mundo de 48 seleções), safras anuais de jovens Sub-20 e simulação 2D ao vivo. Baixe o app ou jogue no navegador: ${publicSiteUrl}`;
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(inviteMessage)}`;

  const activeScenario = HERO_SCENARIOS[heroScenario];
  const activeExperience =
    EXPERIENCE_TABS.find((t) => t.id === experienceTab) || EXPERIENCE_TABS[0];
  const activeFormation = FORMATION_DEMOS[formationDemo];
  const activeMentality = MENTALITY_MODIFIERS[mentalityDemo];
  const activeRegion = REGION_ATLAS[regionAtlas];
  const activeCalendar = CALENDAR_MILESTONES[calendarMilestone];
  const activeProspects = YOUTH_PROSPECT_CLASSES[prospectYear] || YOUTH_PROSPECT_CLASSES[2027];
  const mysteryClub = MYSTERY_CLUBS[mysteryClubIndex] || MYSTERY_CLUBS[0];

  const adjustedNodes = activeFormation.nodes.map((node) => ({
    ...node,
    y:
      node.sector === 'GK'
        ? node.y
        : Math.max(12, Math.min(82, node.y + activeMentality.yShift)),
  }));

  const liveDef = activeFormation.def + activeMentality.defDelta;
  const liveMei = activeFormation.mei + activeMentality.meiDelta;
  const liveAta = activeFormation.ata + activeMentality.ataDelta;

  const ballWaypoints = [
    { x: adjustedNodes[2]?.x ?? 38, y: adjustedNodes[2]?.y ?? 75 },
    { x: adjustedNodes[6]?.x ?? 35, y: adjustedNodes[6]?.y ?? 48 },
    { x: adjustedNodes[8]?.x ?? 20, y: adjustedNodes[8]?.y ?? 26 },
    { x: adjustedNodes[9]?.x ?? 50, y: adjustedNodes[9]?.y ?? 17 },
    { x: 50, y: 6.5 },
  ];

  const handleSimulatePitchPlay = () => {
    soundEngine.playClick();
    clearScheduledTimers();
    setSimPlayStep(0);
    setSimPlayResult('Construindo desde a defesa com passes curtos...');

    const outcomes = [
      "78' · GOLAÇO! Infiltração rápida e finalização colocada no ângulo!",
      "64' · GOOOL! Cruzamento preciso e cabeceio firme sem chances para o goleiro!",
      "89' · UUUH! Bomba de fora da área que explode no travessão!",
      "52' · GOLAÇO DE CONTRA-ATAQUE! Toque de primeira na saída do goleiro!",
    ];
    const finalMsg = outcomes[Math.floor(Math.random() * outcomes.length)];

    const stepMessages = [
      'Saída limpa pela zaga quebrando a primeira linha...',
      'Passe vertical pelo meio encontrando o meia livre...',
      'Aceleração pelos lados abrindo a defesa adversária...',
      'Finalização limpa dentro da área!',
      finalMsg,
    ];

    stepMessages.forEach((msg, index) => {
      const id = window.setTimeout(() => {
        setSimPlayStep(index);
        setSimPlayResult(msg);
        if (index === stepMessages.length - 1) {
          if (msg.includes('GOL')) {
            soundEngine.playGoalRoar();
          } else if (msg.includes('travessão')) {
            soundEngine.playWoodworkHit();
          }
        }
      }, index * 520);
      timersRef.current.push(id);
    });

    const resetId = window.setTimeout(() => {
      setSimPlayStep(null);
    }, 4800);
    timersRef.current.push(resetId);
  };

  const handleCycleProspectYear = () => {
    soundEngine.playClick();
    setProspectYear((prev) => (prev >= 2029 ? 2027 : prev + 1));
  };

  const handleSpinMysteryClub = () => {
    soundEngine.playClick();
    if (isSpinningClub) return;
    setIsSpinningClub(true);
    let ticks = 0;
    const step = () => {
      ticks += 1;
      setMysteryClubIndex((prev) => (prev + 1 + Math.floor(Math.random() * 2)) % MYSTERY_CLUBS.length);
      if (ticks < 7) {
        const id = window.setTimeout(step, 70 + ticks * 18);
        timersRef.current.push(id);
      } else {
        setIsSpinningClub(false);
      }
    };
    step();
  };

  const handleInstallAction = async () => {
    soundEngine.playClick();
    if (isInstalled) {
      setInstallFeedback('O PATOFOOT já está instalado como aplicativo neste dispositivo.');
      return;
    }
    if (isInstallable) {
      const accepted = await promptInstall();
      setInstallFeedback(
        accepted
          ? 'Download e instalação iniciados! O ícone do PATOFOOT aparecerá na sua tela inicial.'
          : 'Instalação cancelada. Você pode instalar o aplicativo quando quiser por este botão ou pelo menu do navegador.'
      );
      return;
    }
    if (isIOS) {
      setActivePlatform('ios');
      setInstallFeedback(
        'No Safari do iPhone/iPad: toque no botão Compartilhar (ícone com seta para cima) e selecione "Adicionar à Tela de Início".'
      );
      return;
    }
    if (activePlatform === 'desktop') {
      setInstallFeedback(
        'No Chrome, Edge ou Brave no PC/Mac: clique no ícone de instalação na barra de endereços (ou no menu ⋮ → Instalar PATOFOOT).'
      );
      return;
    }
    setActivePlatform('android');
    setInstallFeedback(
      'No Chrome ou Edge do Android: abra o menu do navegador (⋮) no canto superior direito e toque em "Instalar aplicativo" ou "Adicionar à tela inicial".'
    );
  };

  const handleCopyShareLink = async (urlToCopy: string = publicSiteUrl) => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(urlToCopy);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      setInstallFeedback(`Copie o link oficial: ${urlToCopy}`);
    }
  };

  const handleCopyInviteMessage = async () => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(inviteMessage);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2600);
    } catch {
      setInstallFeedback(`Copie o convite: ${inviteMessage}`);
    }
  };

  const handleNativeShare = async () => {
    soundEngine.playClick();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'PATOFOOT 2027 – Futebol Manager Mundial',
          text: 'Baixe o app ou jogue PATOFOOT grátis: 1.284 clubes, 118 ligas e copas 2027, jovens Sub-20 todo ano, simulação 2D e Copa do Mundo de 48 seleções.',
          url: publicSiteUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyShareLink(publicSiteUrl);
  };

  const scrollToSection = (sectionId: string) => {
    soundEngine.playClick();
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredChallenges =
    challengeFilter === 'todos'
      ? CHALLENGE_SHOWCASES
      : CHALLENGE_SHOWCASES.filter((c) => c.category === challengeFilter);

  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-[#030712] text-slate-100 selection:bg-emerald-400/30 selection:text-white">
      {/* Top Bar: Clean 3-Zone Navigation */}
      <header className="sticky top-0 z-40 bg-[#030712]/90 backdrop-blur-md border-b border-slate-800/80 pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('inicio');
            }}
            className="inline-flex items-center gap-2.5 font-display text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-md"
          >
            <PatoLogo size={32} className="border border-sky-400/35" />
            <span>
              PATO<span className="text-sky-400">FOOT</span>
            </span>
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <button
              type="button"
              onClick={() => scrollToSection('experiencia')}
              className="hover:text-white hover:underline underline-offset-8 decoration-emerald-400/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Experiência
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('desafios')}
              className="hover:text-white hover:underline underline-offset-8 decoration-emerald-400/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Desafios
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('competicoes')}
              className="hover:text-white hover:underline underline-offset-8 decoration-emerald-400/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Competições
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('baixar-app')}
              className="hover:text-white hover:underline underline-offset-8 decoration-emerald-400/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Baixar App
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onEnterWebGame();
              }}
              className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>Jogar Grátis</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 1. Hero Section — Edição 2027 + Interactive Matchnight Switcher */}
        <section
          id="inicio"
          className="relative overflow-hidden border-b border-slate-800/70 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.13),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(56,189,248,0.09),transparent_50%)]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-12 sm:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs sm:text-sm font-medium text-emerald-400 mb-4">
                  Edição 2027 Atualizada · Android, iPhone, PC e Web
                </p>

                <h1
                  className="font-display font-extrabold tracking-tight text-white leading-[1.04]"
                  style={{
                    fontSize: 'clamp(2.35rem, 4.3vw, 3.85rem)',
                    textWrap: 'balance',
                  }}
                >
                  Comande qualquer clube do planeta e construa sua dinastia.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  <strong className="text-white font-semibold">1.284 clubes</strong>,{' '}
                  <strong className="text-white font-semibold">32.384 jogadores</strong> e{' '}
                  <strong className="text-white font-semibold">118 competições oficiais</strong> com
                  calendário 2027, novas safras de jovens Sub-20 todo ano, aposentadorias naturais,
                  simulação 2D ao vivo e Copa do Mundo de 48 seleções — 100% gratuito.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onStartNewCareerDirect();
                    }}
                    className="px-6 py-3.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm sm:text-base transition-colors inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" />
                    <span>Jogar Grátis Agora</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('baixar-app')}
                    className="px-5 py-3.5 rounded-xl bg-[#0b1220] hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-white font-semibold text-sm sm:text-base transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{isInstalled ? 'App Instalado' : 'Baixar Aplicativo'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('compartilhar')}
                    className="px-4 py-3.5 rounded-xl text-sky-300 hover:text-sky-200 hover:bg-slate-900/70 font-semibold text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 shrink-0" />
                    <span>Convidar Amigos</span>
                  </button>
                </div>

                {hasSavedCareer && (
                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-400">
                    <span className="text-slate-300 font-medium">
                      Carreira salva neste aparelho
                      {savedClubName ? ` · ${savedClubName}` : ''}
                    </span>
                    {onResumeCareerDirect && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onResumeCareerDirect();
                        }}
                        className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-4 cursor-pointer transition-colors"
                      >
                        Retomar carreira
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onEnterWebGame();
                      }}
                      className="hover:text-white underline underline-offset-4 cursor-pointer transition-colors"
                    >
                      Abrir saves
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Cinematic Stadium Frame + Interactive 4-Pillar Switcher */}
              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[360px] sm:min-h-[450px] rounded-2xl overflow-hidden border border-slate-800 bg-[#0b1220] flex flex-col justify-end">
                  {!heroImgFailed ? (
                    <img
                      src={heroMatchnightImg}
                      alt="Estádio lotado à noite sob refletores para a temporada 2027 do PATOFOOT"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0b1220] to-emerald-950/60 flex items-center justify-center">
                      <PatoLogo size={96} className="border border-sky-400/40" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/70 to-[#030712]/15" />

                  <div className="relative z-10 p-5 sm:p-7 flex flex-col gap-4">
                    <div
                      role="tablist"
                      aria-label="Novidades e destaques da temporada 2027"
                      className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#030712]/85 backdrop-blur-sm border border-slate-700/70 self-start"
                    >
                      {(Object.keys(HERO_SCENARIOS) as HeroScenarioId[]).map((id) => (
                        <button
                          key={id}
                          type="button"
                          role="tab"
                          aria-selected={heroScenario === id}
                          onClick={() => {
                            soundEngine.playClick();
                            setHeroScenario(id);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            heroScenario === id
                              ? 'bg-emerald-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {HERO_SCENARIOS[id].label}
                        </button>
                      ))}
                    </div>

                    <div>
                      <p className="text-xs font-medium text-emerald-300">
                        {activeScenario.eyebrow}
                      </p>
                      <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                        {activeScenario.title}
                      </h2>
                      <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed max-w-lg">
                        {activeScenario.detail}
                      </p>
                      <p className="mt-3 pt-3 border-t border-slate-700/60 font-mono text-xs tabular-nums text-slate-300">
                        {activeScenario.metrics}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quantified Proof Strip */}
            <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border-y border-slate-800/90 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/90 tabular-nums">
              <div className="py-5 px-2 sm:px-6">
                <div className="font-mono text-2xl sm:text-4xl font-bold text-white">1.284</div>
                <div className="text-xs sm:text-sm text-slate-400 mt-1.5">
                  Clubes jogáveis em 55 países com elencos próprios
                </div>
              </div>
              <div className="py-5 px-2 sm:px-6">
                <div className="font-mono text-2xl sm:text-4xl font-bold text-white">32.384</div>
                <div className="text-xs sm:text-sm text-slate-400 mt-1.5">
                  Jogadores + 42 novas promessas Sub-20 toda temporada
                </div>
              </div>
              <div className="py-5 px-2 sm:px-6">
                <div className="font-mono text-2xl sm:text-4xl font-bold text-emerald-400">118</div>
                <div className="text-xs sm:text-sm text-slate-400 mt-1.5">
                  Competições oficiais: 27 estaduais, ligas e copas
                </div>
              </div>
              <div className="py-5 px-2 sm:px-6">
                <div className="font-mono text-2xl sm:text-4xl font-bold text-white">48</div>
                <div className="text-xs sm:text-sm text-slate-400 mt-1.5">
                  Seleções na Copa do Mundo em ciclos até 2038+
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive Experience Stage — Testar Tática, Lance 2D, Safras Sub-20 e Calendário 2027 */}
        <section id="experiencia" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-emerald-400 mb-2">
                Experimente antes de entrar em campo
              </p>
              <h2
                className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Teste a prancheta, o mercado de jovens e o calendário 2027
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Pilares do PATOFOOT"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0b1220] border border-slate-800 self-start"
            >
              {EXPERIENCE_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={experienceTab === tab.id}
                  onClick={() => {
                    soundEngine.playClick();
                    setExperienceTab(tab.id);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    experienceTab === tab.id
                      ? 'bg-emerald-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.index} {tab.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Editorial Breakdown */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0b1220] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="font-mono text-xs text-slate-400">
                  {activeExperience.index} {activeExperience.shortLabel}
                </p>
                <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                  {activeExperience.title}
                </h3>
                <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                  {activeExperience.description}
                </p>

                <ul className="mt-6 space-y-3 border-t border-slate-800/80 pt-6 text-sm text-slate-200">
                  {activeExperience.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">{activeExperience.metaLine}</span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onStartNewCareerDirect();
                  }}
                  className="text-xs sm:text-sm font-bold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                >
                  <span>Experimentar no jogo</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              </div>
            </div>

            {/* Interactive Visual Stage */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0b1220] overflow-hidden flex flex-col">
              {experienceTab === 'tatica' ? (
                <div className="flex-1 p-5 sm:p-7 flex flex-col justify-between gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        Prancheta interativa · Mude esquema, postura e simule um lance
                      </p>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                        {activeFormation.name} ·{' '}
                        <span className="text-emerald-400">{activeMentality.label}</span>
                      </h4>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Formações de demonstração"
                      className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800 self-start"
                    >
                      {(Object.keys(FORMATION_DEMOS) as FormationDemoId[]).map((fId) => (
                        <button
                          key={fId}
                          type="button"
                          role="tab"
                          aria-selected={formationDemo === fId}
                          onClick={() => {
                            soundEngine.playClick();
                            setFormationDemo(fId);
                          }}
                          className={`px-2.5 py-1.5 rounded-md font-mono text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                            formationDemo === fId
                              ? 'bg-emerald-400 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {fId}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mentality Bar + Simulate Play Trigger */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-950/90 border border-slate-800">
                      {(Object.keys(MENTALITY_MODIFIERS) as MentalityDemoId[]).map((mId) => (
                        <button
                          key={mId}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setMentalityDemo(mId);
                          }}
                          className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                            mentalityDemo === mId
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                              : 'text-slate-400 hover:text-white border border-transparent'
                          }`}
                        >
                          {MENTALITY_MODIFIERS[mId].label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleSimulatePitchPlay}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/40 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Zap className="w-3.5 h-3.5 shrink-0" />
                      <span>{simPlayStep !== null ? 'Simulando lance...' : 'Simular Lance 2D'}</span>
                    </button>
                  </div>

                  {/* Interactive 2D Pitch Board */}
                  <div className="relative w-full aspect-[16/10] min-h-[240px] rounded-xl overflow-hidden border border-emerald-900/70 bg-gradient-to-b from-[#0a3622] via-[#0d462b] to-[#082d1c]">
                    <svg
                      viewBox="0 0 160 100"
                      className="w-full h-full block"
                      role="img"
                      aria-label={`Prancheta tática na formação ${activeFormation.name}`}
                    >
                      <rect x="0" y="0" width="160" height="12.5" fill="rgba(255,255,255,0.035)" />
                      <rect x="0" y="25" width="160" height="12.5" fill="rgba(255,255,255,0.035)" />
                      <rect x="0" y="50" width="160" height="12.5" fill="rgba(255,255,255,0.035)" />
                      <rect x="0" y="75" width="160" height="12.5" fill="rgba(255,255,255,0.035)" />

                      <rect
                        x="6"
                        y="5"
                        width="148"
                        height="90"
                        fill="none"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="0.7"
                      />
                      <line
                        x1="6"
                        y1="50"
                        x2="154"
                        y2="50"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="0.7"
                      />
                      <circle
                        cx="80"
                        cy="50"
                        r="13"
                        fill="none"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="0.7"
                      />
                      <circle cx="80" cy="50" r="1.2" fill="rgba(255,255,255,0.5)" />
                      <rect
                        x="46"
                        y="5"
                        width="68"
                        height="16"
                        fill="none"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="0.7"
                      />
                      <rect
                        x="66"
                        y="2.5"
                        width="28"
                        height="2.5"
                        fill="rgba(255,255,255,0.18)"
                        stroke="rgba(255,255,255,0.5)"
                        strokeWidth="0.5"
                      />
                      <rect
                        x="46"
                        y="79"
                        width="68"
                        height="16"
                        fill="none"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="0.7"
                      />

                      {/* Pass trail during live mini-play */}
                      {simPlayStep !== null && simPlayStep > 0 && (
                        <polyline
                          points={ballWaypoints
                            .slice(0, simPlayStep + 1)
                            .map((pt) => `${(pt.x / 100) * 160},${(pt.y / 100) * 100}`)
                            .join(' ')}
                          fill="none"
                          stroke="#fde047"
                          strokeWidth="1.2"
                          strokeDasharray="2.5 2"
                          strokeLinecap="round"
                        />
                      )}

                      {adjustedNodes.map((node, idx) => {
                        const tx = (node.x / 100) * 160;
                        const ty = (node.y / 100) * 100;
                        const fill =
                          node.sector === 'GK'
                            ? '#fbbf24'
                            : node.sector === 'DEF'
                            ? '#38bdf8'
                            : node.sector === 'MEI'
                            ? '#34d399'
                            : '#ffffff';
                        const stroke =
                          node.sector === 'GK'
                            ? '#fef3c7'
                            : node.sector === 'DEF'
                            ? '#e0f2fe'
                            : node.sector === 'MEI'
                            ? '#d1fae5'
                            : '#cbd5e1';
                        return (
                          <g
                            key={`slot-${idx}`}
                            style={{
                              transform: `translate(${tx}px, ${ty}px)`,
                              transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
                            }}
                          >
                            <circle
                              cx="0"
                              cy="0"
                              r="6.2"
                              fill="rgba(3,7,18,0.45)"
                              transform="translate(0, 1.1)"
                            />
                            <circle cx="0" cy="0" r="5.9" fill={fill} stroke={stroke} strokeWidth="0.9" />
                            <text
                              x="0"
                              y="1.35"
                              textAnchor="middle"
                              fill="#020617"
                              fontSize="3.8"
                              fontWeight="800"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {node.role}
                            </text>
                          </g>
                        );
                      })}

                      {/* Animated 2D Ball during live mini-play */}
                      {simPlayStep !== null && (() => {
                        const wp = ballWaypoints[Math.min(simPlayStep, ballWaypoints.length - 1)];
                        const bx = (wp.x / 100) * 160;
                        const by = (wp.y / 100) * 100;
                        return (
                          <g
                            style={{
                              transform: `translate(${bx}px, ${by}px)`,
                              transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                            }}
                          >
                            <circle cx="0" cy="0" r="3.4" fill="rgba(250,204,21,0.35)" />
                            <circle cx="0" cy="0" r="2.1" fill="#ffffff" stroke="#0f172a" strokeWidth="0.7" />
                          </g>
                        );
                      })()}
                    </svg>

                    {simPlayResult && (
                      <div className="absolute inset-x-3 bottom-3 px-3.5 py-2 rounded-lg bg-[#030712]/90 backdrop-blur-sm border border-emerald-400/40 text-xs font-semibold text-white flex items-center justify-between gap-2">
                        <span className="truncate">{simPlayResult}</span>
                        <span className="text-[10px] font-mono text-emerald-400 shrink-0">AO VIVO 2D</span>
                      </div>
                    )}
                  </div>

                  {/* Formation Tactical Readout */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-1">
                    <div className="sm:col-span-7">
                      <p className="text-xs sm:text-sm font-semibold text-white">
                        {activeFormation.mentality}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{activeFormation.summary}</p>
                    </div>
                    <div className="sm:col-span-5 grid grid-cols-3 divide-x divide-slate-800 border border-slate-800 rounded-xl bg-slate-950/70 py-2 text-center font-mono tabular-nums">
                      <div>
                        <div className="text-[11px] text-slate-400">DEF</div>
                        <div className="text-base font-bold text-sky-400">{liveDef}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">MEI</div>
                        <div className="text-base font-bold text-emerald-400">{liveMei}</div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">ATA</div>
                        <div className="text-base font-bold text-white">{liveAta}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : experienceTab === 'mercado' ? (
                <div className="relative flex-1 min-h-[380px] flex flex-col justify-between p-5 sm:p-7">
                  {!warroomImgFailed ? (
                    <img
                      src={transferWarroomImg}
                      alt="Sala de diretoria e mercado da bola com vista para o estádio iluminado"
                      referrerPolicy="no-referrer"
                      onError={() => setWarroomImgFailed(true)}
                      className="absolute inset-0 w-full h-full object-cover opacity-30"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-emerald-950/40" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-b from-[#0b1220]/90 via-[#0b1220]/80 to-[#030712]/95" />

                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-emerald-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Prévia interativa · Renovação anual do mercado</span>
                      </p>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                        Safra de Jovens Promessas Sub-20 · {prospectYear}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={handleCycleProspectYear}
                      className="px-3.5 py-2 rounded-lg bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/40 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Simular Safra {prospectYear >= 2029 ? 2027 : prospectYear + 1}</span>
                    </button>
                  </div>

                  <div className="relative z-10 my-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeProspects.map((p) => (
                      <div
                        key={`${prospectYear}_${p.name}`}
                        className="p-3.5 rounded-xl bg-[#030712]/80 border border-slate-800 hover:border-emerald-500/40 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white truncate">{p.name}</span>
                          <span className="font-mono text-[11px] font-bold text-sky-300">
                            {p.role} · {p.age}a
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {p.country} · {p.tier}
                        </div>
                        <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono tabular-nums">
                          <span className="text-slate-300">
                            OVR <strong className="text-white">{p.ovr}</strong> → POT{' '}
                            <strong className="text-emerald-400">{p.pot}</strong>
                          </span>
                          <span className="text-[11px] font-sans text-emerald-300">{p.fee}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="relative z-10 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                    <span>
                      +42 jovens gerados por temporada · Aposentadoria orgânica a partir dos 35 anos
                    </span>
                    <span className="font-mono text-emerald-400">IA também disputa contratações</span>
                  </div>
                </div>
              ) : experienceTab === 'calendario' ? (
                <div className="relative flex-1 min-h-[380px] flex flex-col justify-between p-5 sm:p-7">
                  {!dugoutImgFailed ? (
                    <img
                      src={dugoutMatchImg}
                      alt="Treinador à beira do gramado comandando a equipe sob refletores"
                      referrerPolicy="no-referrer"
                      onError={() => setDugoutImgFailed(true)}
                      className="absolute inset-0 w-full h-full object-cover opacity-35"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-sky-950/40" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-b from-[#0b1220]/85 via-[#0b1220]/80 to-[#030712]/95" />

                  <div className="relative z-10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium text-sky-300 inline-flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5" />
                        <span>Linha do Tempo Interativa · Temporada 2027</span>
                      </span>
                      <span className="font-mono text-xs text-emerald-400">
                        {activeCalendar.badge}
                      </span>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Fases do calendário 2027"
                      className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#030712]/90 border border-slate-800"
                    >
                      {(Object.keys(CALENDAR_MILESTONES) as CalendarMilestoneId[]).map((mId) => (
                        <button
                          key={mId}
                          type="button"
                          role="tab"
                          aria-selected={calendarMilestone === mId}
                          onClick={() => {
                            soundEngine.playClick();
                            setCalendarMilestone(mId);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            calendarMilestone === mId
                              ? 'bg-emerald-400 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {CALENDAR_MILESTONES[mId].short}
                        </button>
                      ))}
                    </div>

                    <div className="p-5 rounded-xl bg-[#030712]/80 border border-slate-800 space-y-3">
                      <div className="font-mono text-xs text-emerald-400">
                        {activeCalendar.period}
                      </div>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-white">
                        {activeCalendar.title}
                      </h4>
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                        {activeCalendar.bullets.map((b) => (
                          <li key={b} className="flex items-start gap-2 leading-relaxed">
                            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="relative z-10 mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-3 gap-4 font-mono tabular-nums">
                    <div>
                      <div className="text-lg sm:text-xl font-bold text-white">66h</div>
                      <div className="font-sans text-xs text-slate-400">Descanso mínimo</div>
                    </div>
                    <div>
                      <div className="text-lg sm:text-xl font-bold text-emerald-400">48</div>
                      <div className="font-sans text-xs text-slate-400">Seleções na Copa</div>
                    </div>
                    <div>
                      <div className="text-lg sm:text-xl font-bold text-white">2027–38</div>
                      <div className="font-sans text-xs text-slate-400">Ciclos completos</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative flex-1 min-h-[380px] flex flex-col justify-end">
                  {!tunnelImgFailed ? (
                    <img
                      src={tunnelPitchImg}
                      alt="Túnel de acesso ao gramado pronto para iniciar nova carreira"
                      referrerPolicy="no-referrer"
                      onError={() => setTunnelImgFailed(true)}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-slate-800" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/60 to-transparent" />
                  <div className="relative z-10 p-6 sm:p-8 space-y-5">
                    <div className="max-w-md">
                      <p className="text-xs font-medium text-emerald-300">
                        Cards PNG · Ranking Global · App Offline
                      </p>
                      <h4 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">
                        Seu legado salvo e pronto para compartilhar
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                        Gere cartões PNG dos seus títulos e da galeria de conquistas para mandar no
                        WhatsApp, publique sua carreira no Ranking Global e jogue offline no celular.
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-700/60 font-mono tabular-nums">
                      <div>
                        <div className="text-xl sm:text-2xl font-bold text-white">5</div>
                        <div className="font-sans text-xs text-slate-300 mt-0.5">
                          Espaços de save
                        </div>
                      </div>
                      <div>
                        <div className="text-xl sm:text-2xl font-bold text-emerald-400">PNG</div>
                        <div className="font-sans text-xs text-slate-300 mt-0.5">
                          Cards de conquista
                        </div>
                      </div>
                      <div>
                        <div className="text-xl sm:text-2xl font-bold text-white">6</div>
                        <div className="font-sans text-xs text-slate-300 mt-0.5">
                          Idiomas no jogo
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. Interactive Career Challenges + Mystery Club Spinner */}
        <section
          id="desafios"
          className="border-t border-slate-800/80 bg-[#050b16] py-16 sm:py-24"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs sm:text-sm font-medium text-amber-400 mb-2">
                  Comece do seu jeito
                </p>
                <h2
                  className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white"
                  style={{ textWrap: 'balance' }}
                >
                  6 Desafios Prontos ou Sorteie seu Próximo Clube
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
                  Não sabe por qual clube começar? Filtre os desafios oficiais disponíveis em 1
                  clique na tela inicial ou gire a roleta abaixo para descobrir seu próximo destino.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Filtrar desafios de carreira"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0b1220] border border-slate-800 self-start"
              >
                {(
                  [
                    { id: 'todos', label: 'Todos (6)' },
                    { id: 'brasil', label: 'Brasil' },
                    { id: 'europa', label: 'Europa & Raiz' },
                    { id: 'selecao', label: 'Copa do Mundo' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={challengeFilter === item.id}
                    onClick={() => {
                      soundEngine.playClick();
                      setChallengeFilter(item.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      challengeFilter === item.id
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Challenges Bento Grid */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredChallenges.map((ch) => (
                  <div
                    key={ch.id}
                    className="rounded-2xl border border-slate-800 bg-[#0b1220] hover:border-slate-700 p-5 flex flex-col justify-between gap-4 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-amber-300">{ch.tag}</span>
                        <span
                          className={`font-mono text-[11px] font-bold ${
                            ch.difficulty === 'Extremo' ? 'text-rose-400' : 'text-sky-300'
                          }`}
                        >
                          {ch.difficulty}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-white mt-1.5">
                        {ch.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
                        {ch.goal}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-slate-800/80 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center font-mono text-[10px] font-black text-white shrink-0"
                          style={{ backgroundColor: ch.clubColor }}
                        >
                          {ch.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-200 truncate">
                            {ch.sampleClub}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {ch.sampleLeague}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onStartNewCareerDirect();
                        }}
                        className="text-xs font-bold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Jogar</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Interactive Mystery Club Spinner Card */}
              <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#0b1220] p-6 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-emerald-400 inline-flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5" />
                      <span>Roleta de Destino</span>
                    </span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      1.284 opções no jogo
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white mt-2">
                    Qual clube você deve treinar hoje?
                  </h3>

                  <div className="mt-5 p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-14 h-14 rounded-xl flex items-center justify-center font-mono text-base font-black text-white shadow-lg shrink-0 transition-transform ${
                          isSpinningClub ? 'scale-95 opacity-80' : 'scale-100'
                        }`}
                        style={{ backgroundColor: mysteryClub.color }}
                      >
                        {mysteryClub.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-lg font-extrabold text-white truncate">
                          {mysteryClub.name}
                        </div>
                        <div className="text-xs text-slate-400 truncate">
                          {mysteryClub.country} · {mysteryClub.league}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-slate-800 border border-slate-800/90 rounded-lg py-2 text-center font-mono tabular-nums">
                      <div>
                        <div className="text-[10px] text-slate-400">FORÇA OVR</div>
                        <div className="text-sm font-bold text-emerald-400">{mysteryClub.ovr}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">ORÇAMENTO</div>
                        <div className="text-sm font-bold text-white">{mysteryClub.budget}</div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed min-h-[2.5rem]">
                      {mysteryClub.pitch}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleSpinMysteryClub}
                    disabled={isSpinningClub}
                    className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Dices className={`w-4 h-4 text-amber-400 ${isSpinningClub ? 'animate-spin' : ''}`} />
                    <span>{isSpinningClub ? 'Sorteando clube...' : 'Sortear Outro Clube'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onStartNewCareerDirect();
                    }}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Trophy className="w-4 h-4 shrink-0" />
                    <span>Aceitar e Abrir no Jogo</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. World Competitions Atlas + Trophy Stage Proof */}
        <section
          id="competicoes"
          className="border-y border-slate-800/80 bg-[#060c18] py-16 sm:py-24"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs sm:text-sm font-medium text-emerald-400 mb-2">
                  Atlas mundial de torneios
                </p>
                <h2
                  className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white"
                  style={{ textWrap: 'balance' }}
                >
                  118 ligas e copas em cinco confederações
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
                  Comece em um clube estadual na Série D brasileira, dispute copas mata-mata com 64
                  times ou assuma uma gigante europeia em busca da tríplice coroa.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Regiões de competições"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#030712] border border-slate-800 self-start"
              >
                {(Object.keys(REGION_ATLAS) as RegionAtlasId[]).map((rId) => (
                  <button
                    key={rId}
                    type="button"
                    role="tab"
                    aria-selected={regionAtlas === rId}
                    onClick={() => {
                      soundEngine.playClick();
                      setRegionAtlas(rId);
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      regionAtlas === rId
                        ? 'bg-emerald-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {REGION_ATLAS[rId].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0b1220] p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-xs text-slate-400">{activeRegion.summaryLine}</p>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                    {activeRegion.headline}
                  </h3>

                  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    {activeRegion.columns.map((col) => (
                      <div key={col.heading}>
                        <h4 className="font-display text-base font-bold text-white pb-3 border-b border-slate-800">
                          {col.heading}
                        </h4>
                        <ul className="mt-4 space-y-3 text-sm text-slate-300">
                          {col.entries.map((entry) => (
                            <li key={entry} className="flex items-start gap-2.5 leading-relaxed">
                              <span className="text-emerald-400 font-bold select-none">·</span>
                              <span>{entry}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-slate-400">
                    Todos os campeonatos desbloqueados desde o primeiro minuto · Sem compras internas
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onStartNewCareerDirect();
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs sm:text-sm font-bold text-white inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <span>Escolher Meu Clube</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Trophy Stage Proof Column */}
              <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-slate-800 bg-[#0b1220] min-h-[340px] flex flex-col justify-end">
                {!trophyImgFailed ? (
                  <img
                    src={trophyStageImg}
                    alt="Troféu de campeão iluminado no túnel de acesso ao gramado"
                    referrerPolicy="no-referrer"
                    onError={() => setTrophyImgFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0b1220] to-amber-950/30" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/80 to-transparent" />

                <div className="relative z-10 p-6 sm:p-7">
                  <p className="text-xs font-medium text-amber-300">
                    Sala de Troféus · Cards PNG · Ranking Global
                  </p>
                  <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
                    Cada taça fica gravada no seu anuário
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Acompanhe artilheiros, Bola de Ouro FIFA, sala de troféus compartilhável em PNG
                    e suba no Ranking Global de Treinadores conforme sua reputação cresce.
                  </p>
                  <div className="mt-4 pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-300 font-mono tabular-nums">
                    <span>Série D ao Mundial</span>
                    <span>·</span>
                    <span>Cards PNG</span>
                    <span>·</span>
                    <span>Copa do Mundo</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Download Hub & Share With Friends */}
        <section id="baixar-app" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-emerald-400 mb-2">
                Jogue em qualquer tela
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                Baixe o PATOFOOT ou jogue na Web
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
                Escolha seu dispositivo abaixo para instalar o aplicativo oficial em tela cheia com
                modo offline e atualizações automáticas, ou jogue agora pelo navegador.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Plataformas suportadas para download"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0b1220] border border-slate-800 self-start"
            >
              {(
                [
                  { id: 'android', label: 'Android', icon: Smartphone },
                  { id: 'ios', label: 'iPhone / iPad', icon: Smartphone },
                  { id: 'desktop', label: 'PC / Mac', icon: Laptop },
                  { id: 'web', label: 'Web', icon: Globe },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={activePlatform === id}
                  onClick={() => {
                    soundEngine.playClick();
                    setActivePlatform(id);
                    setInstallFeedback(null);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activePlatform === id
                      ? 'bg-emerald-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Platform Download Card */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0b1220] p-6 sm:p-8 flex flex-col justify-between">
              {activePlatform === 'android' && (
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    Baixar Aplicativo para Android
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                    Instale o PATOFOOT direto na tela inicial do seu celular Android sem ocupar
                    espaço pesado de loja. Abre em tela cheia com ícone oficial, modo offline e
                    aviso automático de novas versões.
                  </p>
                  <ol className="mt-5 space-y-2.5 text-sm text-slate-300 list-decimal list-inside">
                    <li>Abra este site oficial no Google Chrome ou Microsoft Edge do celular.</li>
                    <li>
                      Toque no botão{' '}
                      <strong className="text-white">Baixar / Instalar App Android</strong> abaixo
                      (ou abra o menu <strong className="text-white">⋮</strong> →{' '}
                      <strong className="text-white">Instalar aplicativo</strong>).
                    </li>
                    <li>
                      Confirme a instalação para criar o ícone do PATOFOOT no celular e jogar mesmo
                      sem internet.
                    </li>
                  </ol>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void handleInstallAction()}
                      className="px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>
                        {isInstalled ? 'Aplicativo já instalado' : 'Baixar / Instalar App Android'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onStartNewCareerDirect();
                      }}
                      className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>Jogar pelo Navegador</span>
                    </button>
                  </div>
                </div>
              )}

              {activePlatform === 'ios' && (
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    Instalar no iPhone e iPad (iOS Safari)
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                    O PATOFOOT possui ícone Apple Touch em alta resolução e modo tela cheia para
                    iOS, funcionando como aplicativo direto na tela inicial do seu iPhone ou iPad.
                  </p>
                  <ol className="mt-5 space-y-2.5 text-sm text-slate-300 list-decimal list-inside">
                    <li>
                      Abra o link oficial no navegador <strong className="text-white">Safari</strong>{' '}
                      do seu iPhone ou iPad.
                    </li>
                    <li>
                      Toque no botão <strong className="text-white">Compartilhar</strong> (ícone do
                      quadrado com seta para cima na barra inferior).
                    </li>
                    <li>
                      Role as opções, toque em{' '}
                      <strong className="text-white">Adicionar à Tela de Início</strong> e depois em{' '}
                      <strong className="text-white">Adicionar</strong>.
                    </li>
                  </ol>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onStartNewCareerDirect();
                      }}
                      className="px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <Play className="w-4 h-4 fill-current shrink-0" />
                      <span>Abrir no Safari Agora</span>
                    </button>
                  </div>
                </div>
              )}

              {activePlatform === 'desktop' && (
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    Baixar para Computador (Windows, macOS e Linux)
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                    Instale o PATOFOOT como aplicativo de computador com janela dedicada, atalho na
                    barra de tarefas ou área de trabalho, tela widescreen completa e suporte
                    offline.
                  </p>
                  <ol className="mt-5 space-y-2.5 text-sm text-slate-300 list-decimal list-inside">
                    <li>Abra este site no Google Chrome, Microsoft Edge ou Brave.</li>
                    <li>
                      Clique em <strong className="text-white">Instalar no PC / Mac</strong> abaixo
                      (ou no ícone de instalação na barra de endereços do navegador).
                    </li>
                    <li>
                      Fixe o ícone do PATOFOOT na barra de tarefas ou Dock para abrir em 1 clique.
                    </li>
                  </ol>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => void handleInstallAction()}
                      className="px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      <span>
                        {isInstalled ? 'Aplicativo já instalado' : 'Instalar no PC / Mac'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onStartNewCareerDirect();
                      }}
                      className="px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>Jogar na Web</span>
                    </button>
                  </div>
                </div>
              )}

              {activePlatform === 'web' && (
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    Versão Web Instantânea (Sem Baixar Nada)
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
                    Prefere jogar direto no navegador? Abra e jogue imediatamente no Chrome, Edge,
                    Safari ou Firefox, no celular, tablet ou PC, com carregamento rápido e
                    salvamento seguro.
                  </p>
                  <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>Criação de conta individual com login, senha ou conta Google</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>5 espaços de carreira salvos automaticamente por jogador</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        Exportação e importação de backup .json para levar seu save onde quiser
                      </span>
                    </li>
                  </ul>
                  <div className="mt-7">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onStartNewCareerDirect();
                      }}
                      className="px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      <Play className="w-4 h-4 fill-current shrink-0" />
                      <span>Abrir Jogo na Web</span>
                    </button>
                  </div>
                </div>
              )}

              {installFeedback && (
                <p className="mt-4 text-xs text-sky-300 bg-sky-950/40 border border-sky-500/30 rounded-xl px-3.5 py-2.5 leading-relaxed">
                  {installFeedback}
                </p>
              )}

              <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>Link direto da página de download:</span>
                <button
                  type="button"
                  onClick={() => void handleCopyShareLink(directDownloadUrl)}
                  className="font-mono text-sky-300 hover:text-sky-200 underline underline-offset-4 cursor-pointer"
                >
                  {directDownloadUrl}
                </button>
              </div>
            </div>

            {/* Share With Friends Card */}
            <div
              id="compartilhar"
              className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0b1220] p-6 sm:p-8 flex flex-col justify-between gap-6 scroll-mt-24"
            >
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                  Compartilhar com Amigos
                </h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  Use sempre este <strong className="text-white">Link Oficial do Site</strong> para
                  convidar amigos. Ele abre esta página de informações e download — nunca o seu
                  save.
                </p>

                <div className="mt-4 p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300 break-all">
                  {publicSiteUrl}
                </div>

                <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={whatsappShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => soundEngine.playClick()}
                    className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Enviar Convite no WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void handleCopyShareLink(publicSiteUrl)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Link Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                        <span>Copiar Link /site</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleNativeShare()}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-sky-300 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Compartilhar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopyInviteMessage()}
                    className="sm:col-span-2 px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    {copiedInvite ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Mensagem de convite copiada!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                        <span>Copiar texto pronto de convite</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-5 border-t border-slate-800/80 space-y-2.5 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">Saves 100% separados:</strong> cada amigo cria
                    sua própria conta e carreira no próprio aparelho.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <WifiOff className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <span>
                    Modo offline ativo automaticamente após instalar ou abrir pela primeira vez
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Smartphone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>Experiência fluida em Android, iPhone, tablet e tela widescreen</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FAQ Accordion & Final Conversion Banner */}
        <section
          id="perguntas"
          className="border-t border-slate-800/80 bg-[#060c18] py-16 sm:py-24"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-8">
                Perguntas frequentes
              </h2>

              <div className="divide-y divide-slate-800 border-y border-slate-800">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={item.q}>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setOpenFaqIndex(isOpen ? null : idx);
                        }}
                        className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span className="text-sm sm:text-base font-semibold text-white group-hover:text-emerald-300 transition-colors">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-emerald-400' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="pb-5 text-sm text-slate-300 leading-relaxed">{item.a}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Final Launch Conversion Banner */}
            <div className="mt-16 relative rounded-2xl overflow-hidden border border-slate-800 bg-[#0b1220]">
              {!dugoutImgFailed && (
                <img
                  src={dugoutMatchImg}
                  alt="Área técnica à beira do gramado em noite de jogo decisivo"
                  referrerPolicy="no-referrer"
                  onError={() => setDugoutImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-[#030712]/95 via-[#030712]/80 to-[#030712]/55" />
              <div className="relative z-10 p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="max-w-xl">
                  <p className="text-xs sm:text-sm font-medium text-emerald-400">
                    Edição 2027 · 1.284 clubes · 118 competições · Acesso gratuito
                  </p>
                  <h3
                    className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-white"
                    style={{ textWrap: 'balance' }}
                  >
                    O apito inicial está esperando por você na beira do campo.
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-300">
                    Assuma seu time agora mesmo, baixe o aplicativo ou mande o link oficial para
                    seus amigos disputarem suas próprias carreiras.
                  </p>
                </div>
                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onStartNewCareerDirect();
                    }}
                    className="px-7 py-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <span>Entrar em Campo Agora</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-800/80 bg-[#030712]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="inline-flex items-center gap-2 font-display font-bold text-slate-300">
            <PatoLogo size={24} className="border border-sky-400/35" />
            <span>PATOFOOT · Futebol Manager Mundial · Edição 2027</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => scrollToSection('experiencia')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Experiência
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('desafios')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Desafios
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('competicoes')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Competições
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('baixar-app')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Baixar App
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onEnterWebGame();
              }}
              className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors cursor-pointer"
            >
              Entrar no Jogo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
