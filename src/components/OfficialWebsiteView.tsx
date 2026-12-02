import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Play,
  Search,
  Share2,
  Smartphone,
} from 'lucide-react';
import heroArenaImg from '../assets/images/site_v2_hero_arena_1796247945015.jpg';
import tacticsDeskImg from '../assets/images/site_v2_tactics_matchday_1796247945754.jpg';
import continentalNightsImg from '../assets/images/site_v2_continental_nights_1796247947456.jpg';
import worldTrophyImg from '../assets/images/site_v2_world_trophy_1796247946923.jpg';
import brazilStadiumImg from '../assets/images/site_hero_matchnight_1795960684468.jpg';
import europeStadiumImg from '../assets/images/site_spotlight_europe_1796222386859.jpg';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { soundEngine } from '../services/soundEngine';
import {
  buildCustomCrestSvgDataUri,
  type CustomCrestPattern,
} from '../utils/createClubEngine';
import { PatoLogo } from './PatoLogo';

interface OfficialWebsiteViewProps {
  hasSavedCareer: boolean;
  savedClubName?: string;
  initialSection?: 'baixar-app' | 'compartilhar';
  onEnterWebGame: () => void;
  onStartNewCareerDirect: () => void;
  onStartCreateClubDirect?: () => void;
  onResumeCareerDirect?: () => void;
}

type RegionKey = 'brasil' | 'americasul' | 'europa' | 'mundo';
type InstallGuideTab = 'android' | 'ios' | 'desktop';
type LabTabKey = 'clima_var' | 'mapa_chutes' | 'bola_parada' | 'selecoes';
type DemoWeatherKey = 'NOITE_PERFEITA' | 'CHUVA_FORTE' | 'NEBLINA' | 'ALTITUDE';
type DemoSetPieceRoutine = 'SEGUNDO_PAU' | 'PRIMEIRO_PAU' | 'CURTO_ENSAIADO';

interface LeagueRow {
  name: string;
  detail: string;
  clubs: string;
}

interface RegionShowcase {
  id: RegionKey;
  tabLabel: string;
  shortLabel: string;
  clubsCount: string;
  leaguesCount: string;
  headline: string;
  summary: string;
  image: string;
  imageAlt: string;
  competitionsLabel: string;
  primaryLeagues: LeagueRow[];
  cupsAndTournaments: string[];
}

const CORE_STATS = [
  {
    value: '1.333',
    label: 'Clubes reais com escudos',
    detail: 'Do 1º ao 4º escalão + modo Criar Meu Clube',
  },
  {
    value: '72',
    label: 'Ligas oficiais',
    detail: '118 competições somando copas e continentais',
  },
  {
    value: '33.466',
    label: 'Jogadores cadastrados',
    detail: 'Elencos completos + 42 promessas Sub-20 por ano',
  },
  {
    value: '48',
    label: 'Seleções nacionais',
    detail: '56 países, Datas FIFA e Copa do Mundo',
  },
];

const REGION_SHOWCASES: Record<RegionKey, RegionShowcase> = {
  brasil: {
    id: 'brasil',
    tabLabel: 'Brasil',
    shortLabel: 'Brasil',
    clubsCount: '337 clubes',
    leaguesCount: '31 ligas · 4 copas nacionais e regionais',
    headline: 'Pirâmide nacional completa e todos os 27 Estaduais',
    summary:
      'Assuma um gigante da Série A, suba um clube tradicional da Série D ou funde o seu próprio clube no estado que escolher. Calendário 2027 sincronizado com Supercopa Rei, Copa do Brasil, Estaduais e copas regionais.',
    image: brazilStadiumImg,
    imageAlt: 'Estádio brasileiro iluminado em noite decisiva no PATOFOOT',
    competitionsLabel: '337 clubes reais · 27 estados · Temporada 2027',
    primaryLeagues: [
      {
        name: 'Brasileirão Série A',
        detail: 'Pontos corridos · 38 rodadas · G6 Libertadores e Z4',
        clubs: '20 clubes',
      },
      {
        name: 'Brasileirão Série B',
        detail: 'Corrida pelo acesso à elite · 38 rodadas',
        clubs: '20 clubes',
      },
      {
        name: 'Brasileirão Série C',
        detail: 'Primeira fase e quadrangular decisivo do acesso',
        clubs: '24 clubes',
      },
      {
        name: 'Brasileirão Série D',
        detail: 'Grupos regionalizados e mata-mata nacional',
        clubs: '96 clubes',
      },
      {
        name: '27 Campeonatos Estaduais',
        detail:
          'Paulistão, Carioca, Mineiro, Gaúcho, Baiano, Pernambucano, Cearense, Potiguar e todos os estados',
        clubs: '177 clubes estaduais',
      },
    ],
    cupsAndTournaments: [
      'Copa do Brasil em mata-mata nacional completo',
      'Supercopa Rei abrindo oficialmente a temporada',
      'Copa do Nordeste e Copa Verde integradas ao calendário',
      'Vagas reais para CONMEBOL Libertadores e Sul-Americana',
    ],
  },
  americasul: {
    id: 'americasul',
    tabLabel: 'América do Sul',
    shortLabel: 'América do Sul',
    clubsCount: '192 clubes',
    leaguesCount: '9 ligas nacionais · 3 torneios CONMEBOL',
    headline: 'Todos os países da CONMEBOL rumo à Glória Eterna',
    summary:
      'Encare estádios pulsantes e jogos na altitude dos Andes. Dispute ligas nacionais sul-americanas completas com classificação real para Libertadores, Sul-Americana e Recopa.',
    image: continentalNightsImg,
    imageAlt: 'Estádio sul-americano lotado ao entardecer sob refletores',
    competitionsLabel: '192 clubes reais · 9 ligas sul-americanas · CONMEBOL',
    primaryLeagues: [
      {
        name: 'Argentina · Liga Profesional & Copa',
        detail: 'River Plate, Boca Juniors, Racing, Independiente, San Lorenzo e rivais',
        clubs: '64 clubes',
      },
      {
        name: 'Colômbia · Categoría Primera A',
        detail: 'Atlético Nacional, Millonarios, América de Cali, Junior Barranquilla',
        clubs: '20 clubes',
      },
      {
        name: 'Peru · Liga 1',
        detail: 'Alianza Lima, Universitario, Sporting Cristal, Melgar',
        clubs: '18 clubes',
      },
      {
        name: 'Uruguai · Chile · Equador · Bolívia',
        detail: 'Peñarol, Nacional, Colo-Colo, LDU, Independiente del Valle, Bolívar',
        clubs: '16 clubes cada',
      },
      {
        name: 'Venezuela e Paraguai',
        detail: 'Olimpia, Cerro Porteño, Libertad, Caracas, Deportivo Táchira',
        clubs: '14 e 12 clubes',
      },
    ],
    cupsAndTournaments: [
      'CONMEBOL Libertadores · grupos, oitavas até a grande final',
      'CONMEBOL Copa Sul-Americana completa',
      'Recopa Sul-Americana entre campeões continentais',
      'Jogos na altitude com impacto real no cansaço e chutes de longe',
    ],
  },
  europa: {
    id: 'europa',
    tabLabel: 'Europa',
    shortLabel: 'Europa',
    clubsCount: '660 clubes',
    leaguesCount: '24 ligas · 14 copas · 4 torneios UEFA',
    headline: '4 divisões na Inglaterra, Big-5 completo e noites de Champions',
    summary:
      'O maior bloco continental do jogo: pirâmide inglesa de 4 divisões, 1ª e 2ª divisões na Espanha, Itália, Alemanha e França, mais 10 ligas tradicionais e todas as taças da UEFA.',
    image: europeStadiumImg,
    imageAlt: 'Arena europeia moderna iluminada em noite de Champions League',
    competitionsLabel: '660 clubes reais · 24 ligas · UEFA Champions, Europa & Conference',
    primaryLeagues: [
      {
        name: 'Inglaterra · 4 Divisões Completas',
        detail: 'Premier League (20), Championship (24), League One (24) e League Two (24)',
        clubs: '124 clubes',
      },
      {
        name: 'Espanha e Itália · 1ª e 2ª Divisões',
        detail: 'La Liga, La Liga 2, Serie A e Serie B com copas nacionais',
        clubs: '113 clubes',
      },
      {
        name: 'Alemanha e França · 1ª e 2ª Divisões',
        detail: 'Bundesliga, 2. Bundesliga, Ligue 1 e Ligue 2 com copas',
        clubs: '120 clubes',
      },
      {
        name: 'Portugal, Holanda, Bélgica e Turquia',
        detail: 'Primeira Liga, Eredivisie, Pro League e Süper Lig',
        clubs: '134 clubes',
      },
      {
        name: 'Escócia, Grécia, Suíça, Nórdicos & Especiais',
        detail: 'Premiership, Super League, Noruega, Suécia, Dinamarca, Áustria, Polônia',
        clubs: '169 clubes',
      },
    ],
    cupsAndTournaments: [
      'UEFA Champions League, Europa League, Conference League e Supercopa',
      'FA Cup, EFL Cup e EFL Trophy na Inglaterra',
      'Copa del Rey, Coppa Italia, DFB-Pokal e Coupe de France',
      '14 copas nacionais europeias com vagas continentais reais',
    ],
  },
  mundo: {
    id: 'mundo',
    tabLabel: 'Mundo & Seleções',
    shortLabel: 'Mundo & Seleções',
    clubsCount: '144 clubes · 48 seleções',
    leaguesCount: '8 ligas globais · Datas FIFA e Copa do Mundo',
    headline: 'Mercados internacionais e convite para treinar sua seleção',
    summary:
      'Explore MLS, Liga MX, Arábia Saudita, Japão e futebol africano. Conforme sua reputação de técnico cresce, federações enviam propostas oficiais para você comandar seleções em Datas FIFA e Copas.',
    image: worldTrophyImg,
    imageAlt: 'Troféu internacional sob holofote em estúdio escuro',
    competitionsLabel: '144 clubes internacionais · 48 seleções · Ciclos 2027–2038',
    primaryLeagues: [
      {
        name: 'Estados Unidos · Canadá · México',
        detail: 'MLS (30 clubes), Liga MX (18) e Canadian Premier League (8)',
        clubs: '56 clubes',
      },
      {
        name: 'Arábia Saudita e Japão',
        detail: 'Saudi Pro League (18 clubes) e J1 League (20 clubes)',
        clubs: '38 clubes',
      },
      {
        name: 'Egito e Marrocos',
        detail: 'Al Ahly, Zamalek, Wydad, Raja e elite africana',
        clubs: '34 clubes',
      },
      {
        name: 'Rússia · Premier Liga',
        detail: 'Zenit, Spartak, CSKA, Krasnodar e clubes tradicionais',
        clubs: '16 clubes',
      },
      {
        name: '48 Seleções Nacionais por Proposta',
        detail: 'Brasil, Argentina, França, Inglaterra, Espanha, Alemanha, Portugal e mais 41',
        clubs: '48 seleções',
      },
    ],
    cupsAndTournaments: [
      'Propostas reais de seleções baseadas no seu nível de treinador',
      'Notificação 1 semana antes de cada Data FIFA e Copa para convocar os 23',
      'Copa do Mundo (48 seleções), Copa América e Eurocopa sincronizadas',
      'Mundial de Clubes, CONCACAF Champions e AFC Champions League',
    ],
  },
};

const REGION_ORDER: RegionKey[] = ['brasil', 'americasul', 'europa', 'mundo'];

const DEMO_WEATHER_SPECS: Record<
  DemoWeatherKey,
  {
    label: string;
    temp: string;
    effect: string;
    fatigue: string;
    pitchTint: string;
  }
> = {
  NOITE_PERFEITA: {
    label: 'Noite Perfeita',
    temp: '20°C',
    effect: 'Gramado rápido e passe preciso no ritmo ideal de decisão.',
    fatigue: 'Desgaste padrão (1,00×)',
    pitchTint: '#0c3b28',
  },
  CHUVA_FORTE: {
    label: 'Chuva Forte',
    temp: '16°C',
    effect: 'Bola acelera no quique, mais faltas escorregadias e chutes traiçoeiros.',
    fatigue: 'Desgaste físico +14%',
    pitchTint: '#092e24',
  },
  NEBLINA: {
    label: 'Neblina',
    temp: '13°C',
    effect: 'Visibilidade reduzida em lançamentos longos; favorece jogo curto.',
    fatigue: 'Desgaste físico +6%',
    pitchTint: '#12362d',
  },
  ALTITUDE: {
    label: 'Altitude (3.600m)',
    temp: '11°C',
    effect: 'Finalizações de fora da área ganham velocidade; visitantes cansam rápido.',
    fatigue: 'Visitante +18% cansaço',
    pitchTint: '#0f3f2a',
  },
};

const DEMO_SHOTS = [
  { id: 1, x: 74, y: 44, xg: 0.48, minute: "18'", player: 'G. Barbosa', outcome: 'Gol' as const },
  { id: 2, x: 82, y: 58, xg: 0.34, minute: "31'", player: 'L. Henrique', outcome: 'Defesa' as const },
  { id: 3, x: 64, y: 31, xg: 0.12, minute: "44'", player: 'R. Veiga', outcome: 'Trave' as const },
  { id: 4, x: 86, y: 47, xg: 0.62, minute: "67'", player: 'P. Guilherme', outcome: 'Gol' as const },
  { id: 5, x: 71, y: 66, xg: 0.16, minute: "79'", player: 'A. Pereira', outcome: 'Fora' as const },
];

const DEMO_CREST_PATTERNS: Array<{ id: CustomCrestPattern; label: string }> = [
  { id: 'VERTICAL_STRIPES', label: 'Listras' },
  { id: 'DIAGONAL_SASH', label: 'Diagonal' },
  { id: 'CLASSIC_CROSS', label: 'Cruz' },
  { id: 'STAR_SHIELD', label: 'Estrela' },
  { id: 'HALVES', label: 'Meio a Meio' },
  { id: 'HORIZONTAL_BANDS', label: 'Faixas' },
];

const DEMO_COLOR_PALETTES = [
  { name: 'Esmeralda & Ouro', primary: '#047857', secondary: '#e5b84b', text: '#ffffff' },
  { name: 'Rubro-Negro', primary: '#b91c1c', secondary: '#111827', text: '#ffffff' },
  { name: 'Azul Celeste', primary: '#0369a1', secondary: '#f8fafc', text: '#ffffff' },
  { name: 'Alvinegro', primary: '#111827', secondary: '#f8fafc', text: '#ffffff' },
  { name: 'Grená Real', primary: '#881337', secondary: '#38bdf8', text: '#ffffff' },
  { name: 'Laranja Clássico', primary: '#ea580c', secondary: '#0f172a', text: '#ffffff' },
];

const FEATURE_PILLARS = [
  {
    number: '01',
    title: 'Motor 2D realista com clima, VAR e lances de bola parada',
    description:
      'Faltas com barreira, impedimentos, escanteios, laterais, revisão interativa de VAR em gols ajustados e 5 condições climáticas que mudam o ritmo e o cansaço em campo.',
    meta: 'Clima dinâmico · VAR em tela · Gritos da beira do campo',
    featured: true,
  },
  {
    number: '02',
    title: 'Pós-jogo visual com Mapa de Chutes 2D, xG e Notas 0–10',
    description:
      'Ao apito final, inspecione cada finalização no gramado com xG esperado, compare entrosamento tático e veja a nota individual de todos os atletas com o Craque da Partida.',
    meta: 'Mapa de chutes clicável · xG real · Ranking 0–10 e MOTM',
    featured: true,
  },
  {
    number: '03',
    title: 'Modo Criar Meu Clube — do zero ao topo',
    description:
      'Escolha nome, sigla, cores, estádio, desenho de escudo exclusivo e elenco inicial para começar na Série D, C, B, A ou League Two — preservando todos os escudos reais dos demais clubes.',
    meta: 'Escudo próprio · 5 divisões de entrada · Elenco balanceado',
    featured: false,
  },
  {
    number: '04',
    title: 'Seleções nacionais por proposta e convocação pré-Data FIFA',
    description:
      'Federações avaliam seu nível de técnico antes de enviar propostas. Aceite o cargo sem sair do seu clube e receba alertas 1 semana antes das Datas FIFA e Copas para convocar os 23.',
    meta: '48 seleções · Propostas por reputação · Alertas de convocação',
    featured: false,
  },
  {
    number: '05',
    title: 'Entrosamento de elenco, mentoria e bola parada personalizada',
    description:
      'Forme até 3 duplas de mentoria entre veteranos e jovens no CT para acelerar evolução e transferir características, e defina quem ataca a área, fica na sobra e protege o contra-ataque.',
    meta: 'Entrosamento 0–100 · Mentoria no CT · Funções na área',
    featured: false,
  },
  {
    number: '06',
    title: 'Carreiras infinitas, 100% gratuito e pronto para offline',
    description:
      'Todo ano 42 novas joias Sub-20 surgem no mercado enquanto veteranos 35+ se aposentam naturalmente. Roda direto no navegador ou instalado como app no Android, iPhone e PC.',
    meta: 'Gratuito · Save local e nuvem · App instalável (PWA)',
    featured: false,
  },
];

const INSTALL_GUIDES: Record<InstallGuideTab, { label: string; steps: string[] }> = {
  android: {
    label: 'Android',
    steps: [
      'Abra este site no Google Chrome e toque em "Instalar App" ou no menu (⋮).',
      'Escolha "Instalar aplicativo" ou "Adicionar à tela inicial".',
      'O ícone do PATOFOOT surge no celular para abrir em tela cheia sem barra do navegador.',
    ],
  },
  ios: {
    label: 'iPhone / iPad',
    steps: [
      'Abra este endereço no Safari e toque no ícone Compartilhar na barra inferior.',
      'Role as opções e selecione "Adicionar à Tela de Início".',
      'Confirme em "Adicionar" para jogar como aplicativo nativo.',
    ],
  },
  desktop: {
    label: 'Computador',
    steps: [
      'No Chrome ou Edge, clique em "Instalar App" ou no ícone de instalação na barra de endereço.',
      'Confirme para criar um atalho dedicado no Windows, Mac ou Linux.',
    ],
  },
};

function detectInstallTab(isIOS: boolean): InstallGuideTab {
  if (isIOS) return 'ios';
  if (typeof navigator !== 'undefined') {
    const ua = navigator.userAgent || '';
    if (/Android/i.test(ua)) return 'android';
    if (/Windows|Macintosh|Linux|CrOS/i.test(ua) && !/Mobile/i.test(ua)) return 'desktop';
  }
  return 'android';
}

export const OfficialWebsiteView: React.FC<OfficialWebsiteViewProps> = ({
  hasSavedCareer,
  savedClubName,
  initialSection,
  onEnterWebGame,
  onStartNewCareerDirect,
  onStartCreateClubDirect,
  onResumeCareerDirect,
}) => {
  const { isInstalled, isIOS, isInstallable, promptInstall } = usePWAInstall();
  const [activeRegion, setActiveRegion] = useState<RegionKey>('brasil');
  const [leagueSearch, setLeagueSearch] = useState<string>('');
  const [activeLabTab, setActiveLabTab] = useState<LabTabKey>('clima_var');
  const [demoWeather, setDemoWeather] = useState<DemoWeatherKey>('CHUVA_FORTE');
  const [demoVarOverturned, setDemoVarOverturned] = useState<boolean>(false);
  const [selectedShotId, setSelectedShotId] = useState<number>(4);
  const [demoRoutine, setDemoRoutine] = useState<DemoSetPieceRoutine>('SEGUNDO_PAU');
  const [demoNationalOfferIdx, setDemoNationalOfferIdx] = useState<number>(0);

  // Live Create-a-Club preview state
  const [previewClubName, setPreviewClubName] = useState<string>('Atlético Horizonte');
  const [previewInitials, setPreviewInitials] = useState<string>('AHZ');
  const [previewPattern, setPreviewPattern] = useState<CustomCrestPattern>('VERTICAL_STRIPES');
  const [previewPaletteIdx, setPreviewPaletteIdx] = useState<number>(0);

  // Install & share state
  const [installTab, setInstallTab] = useState<InstallGuideTab>(() => detectInstallTab(isIOS));
  const [showInstallGuide, setShowInstallGuide] = useState<boolean>(false);
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setInstallTab(detectInstallTab(isIOS));
  }, [isIOS]);

  useEffect(() => {
    if (!initialSection) return;
    const targetId = initialSection === 'compartilhar' ? 'compartilhar' : 'baixar-app';
    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [initialSection]);

  const currentRegion = REGION_SHOWCASES[activeRegion];
  const currentPalette = DEMO_COLOR_PALETTES[previewPaletteIdx] || DEMO_COLOR_PALETTES[0];

  const liveCustomCrestUri = useMemo(
    () =>
      buildCustomCrestSvgDataUri({
        initials: previewInitials.trim().toUpperCase().slice(0, 3) || 'PFC',
        primaryColor: currentPalette.primary,
        secondaryColor: currentPalette.secondary,
        textColor: currentPalette.text,
        pattern: previewPattern,
      }),
    [previewInitials, currentPalette, previewPattern]
  );

  const filteredLeagues = useMemo(() => {
    const q = leagueSearch.trim().toLowerCase();
    if (!q) return currentRegion.primaryLeagues;
    return currentRegion.primaryLeagues.filter(
      (row) =>
        row.name.toLowerCase().includes(q) ||
        row.detail.toLowerCase().includes(q) ||
        row.clubs.toLowerCase().includes(q)
    );
  }, [currentRegion, leagueSearch]);

  const filteredCups = useMemo(() => {
    const q = leagueSearch.trim().toLowerCase();
    if (!q) return currentRegion.cupsAndTournaments;
    return currentRegion.cupsAndTournaments.filter((cup) => cup.toLowerCase().includes(q));
  }, [currentRegion, leagueSearch]);

  const selectedShot = DEMO_SHOTS.find((s) => s.id === selectedShotId) || DEMO_SHOTS[0];
  const activeWeatherSpec = DEMO_WEATHER_SPECS[demoWeather];

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/site`
      : 'https://patofoot.app/site';

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `Jogue PATOFOOT 2027 grátis: 1.333 clubes reais, 72 ligas, motor 2D com clima e VAR, modo Criar Meu Clube e 48 seleções: ${shareUrl}`
  )}`;

  const handlePrimaryPlay = () => {
    soundEngine.playClick();
    if (hasSavedCareer && onResumeCareerDirect) {
      onResumeCareerDirect();
      return;
    }
    onEnterWebGame();
  };

  const handleStartNew = () => {
    soundEngine.playClick();
    onStartNewCareerDirect();
  };

  const handleOpenCreateClub = () => {
    soundEngine.playClick();
    if (onStartCreateClubDirect) {
      onStartCreateClubDirect();
      return;
    }
    onStartNewCareerDirect();
  };

  const handleSelectRegion = (region: RegionKey) => {
    soundEngine.playClick();
    setActiveRegion(region);
    setLeagueSearch('');
  };

  const handleInstallAction = async () => {
    soundEngine.playClick();
    if (isInstalled) {
      setInstallFeedback('O PATOFOOT já está instalado neste dispositivo.');
      return;
    }
    if (isInstallable) {
      const accepted = await promptInstall();
      if (accepted) {
        setInstallFeedback('Instalação iniciada. Em instantes o ícone aparece no seu aparelho.');
      } else {
        setShowInstallGuide(true);
        setInstallFeedback('Você também pode instalar seguindo o passo a passo abaixo.');
      }
      return;
    }
    setShowInstallGuide((prev) => !prev);
  };

  const handleCopyShareLink = async () => {
    soundEngine.playClick();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = shareUrl;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleNativeShare = async () => {
    soundEngine.playClick();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'PATOFOOT — Futebol Manager Mundial',
          text: '1.333 clubes reais, 72 ligas, motor 2D com clima e VAR, Criar Meu Clube e 48 seleções.',
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyShareLink();
  };

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const NATIONAL_OFFER_SAMPLES = [
    {
      nation: 'Brasil',
      req: 'Reputação 4,5+ ★',
      calendar: 'Eliminatórias + Copa do Mundo',
      alert: 'Alerta automático 7 dias antes da Data FIFA para convocar os 23 jogadores.',
    },
    {
      nation: 'Portugal',
      req: 'Reputação 4,0+ ★',
      calendar: 'Eurocopa + Eliminatórias UEFA',
      alert: 'Convocação integrada sem pausar o calendário do seu clube.',
    },
    {
      nation: 'Colômbia',
      req: 'Reputação 3,0+ ★',
      calendar: 'Copa América + Datas FIFA',
      alert: 'Avalia sua campanha recente em ligas nacionais e continentais.',
    },
  ];
  const currentNationalOffer = NATIONAL_OFFER_SAMPLES[demoNationalOfferIdx];

  return (
    <div
      className="min-h-screen bg-[#060A10] text-slate-100 selection:bg-emerald-500 selection:text-slate-950"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      {/* Top Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-[#060A10]/95 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#topo"
            className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-md"
            style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
          >
            <PatoLogo size={26} />
            <span className="tracking-wide">PATOFOOT</span>
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <a
              href="#ligas"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Ligas
            </a>
            <a
              href="#motor-2d"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Motor 2D
            </a>
            <a
              href="#novidades"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Novidades
            </a>
            <a
              href="#criar-clube"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Criar Clube
            </a>
            <a
              href="#baixar-app"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Baixar
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrimaryPlay}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060A10] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{hasSavedCareer ? 'Continuar' : 'Jogar Agora'}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="topo">
        {/* Hero — Broadcast Night Editorial Split */}
        <section className="relative border-b border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-14 lg:pt-16 lg:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Editorial Copy Column */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs sm:text-sm font-medium text-emerald-400 tracking-wide mb-4">
                  Temporada 2027 · Futebol Manager Mundial · 100% Gratuito
                </p>

                <h1
                  className="font-extrabold text-white tracking-tight leading-[0.98] mb-6"
                  style={{
                    fontFamily: "'Barlow Condensed', 'Outfit', sans-serif",
                    fontSize: 'clamp(2.75rem, 5.4vw, 4.75rem)',
                    textWrap: 'balance',
                  }}
                >
                  Comande 1.333 clubes reais ou funde o seu do zero ao topo.
                </h1>

                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
                  72 ligas oficiais do Brasil, América do Sul, Europa e Mundo com motor 2D ao vivo,
                  clima dinâmico, revisão de VAR, bola parada personalizada, mentoria no CT e
                  propostas reais para treinar 48 seleções.
                </p>

                <div className="flex flex-wrap items-center gap-4 mb-8">
                  <button
                    type="button"
                    onClick={handlePrimaryPlay}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060A10] cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>
                      {hasSavedCareer && savedClubName
                        ? `Continuar com ${savedClubName}`
                        : hasSavedCareer
                          ? 'Continuar Carreira'
                          : 'Jogar Agora Grátis'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenCreateClub}
                    className="inline-flex items-center gap-2 px-4 py-3.5 text-sm font-semibold text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Criar Meu Clube</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-400">
                  Sem cadastro obrigatório · Escudos reais preservados · Funciona no navegador,
                  Android e iPhone
                </p>
              </div>

              {/* Right Full-Height Night Stadium Editorial Visual */}
              <div className="lg:col-span-6 flex">
                <div className="relative w-full min-h-[300px] sm:min-h-[380px] lg:min-h-[450px] rounded-2xl overflow-hidden border border-white/10 bg-[#0C121B]">
                  {!failedImages.hero ? (
                    <img
                      src={heroArenaImg}
                      alt="Campo iluminado à noite visto da beira do gramado no PATOFOOT"
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed('hero')}
                      className="w-full h-full lg:h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0F1B2B] via-[#0A1320] to-emerald-950" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060A10] via-[#060A10]/35 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                    <p className="text-xs font-medium text-amber-300/95 mb-1.5">
                      Motor 2D Atualizado · Edição 2027
                    </p>
                    <p
                      className="text-xl sm:text-2xl font-bold text-white leading-snug mb-2"
                      style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                    >
                      Chuva forte, altitude, VAR no telão e mapa de chutes ao apito final.
                    </p>
                    <p className="text-xs sm:text-sm text-slate-300">
                      Faltas com barreira · Impedimentos · Escanteios ensaiados · Notas 0 a 10
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Quantitative Proof Strip Below Hero Split */}
            <div className="mt-12 pt-10 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-white/10">
              {CORE_STATS.map((stat, idx) => (
                <div key={stat.label} className={idx === 0 ? 'lg:pr-8' : 'lg:px-8'}>
                  <div
                    className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-white tabular-nums leading-none mb-2"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-sm font-semibold text-emerald-400 mb-1">{stat.label}</div>
                  <div className="text-xs sm:text-sm text-slate-400 leading-snug">
                    {stat.detail}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* World Leagues & Competitions Explorer */}
        <section id="ligas" className="py-20 sm:py-24 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-emerald-400 mb-2">
                  Ligas e competições oficiais
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.02]"
                  style={{
                    fontFamily: "'Barlow Condensed', 'Outfit', sans-serif",
                    textWrap: 'balance',
                  }}
                >
                  Do futebol brasileiro às maiores ligas da América do Sul, Europa e Mundo
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Interactive Search Filter */}
                <label className="relative flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="search"
                    value={leagueSearch}
                    onChange={(e) => setLeagueSearch(e.target.value)}
                    placeholder="Buscar liga ou copa..."
                    aria-label="Buscar liga ou copa"
                    className="w-full sm:w-52 bg-[#0C121B] border border-white/15 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                  />
                </label>

                {/* Clean Segmented Region Switcher */}
                <div
                  role="tablist"
                  aria-label="Selecionar continente"
                  className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#0C121B] border border-white/10 rounded-lg"
                >
                  {REGION_ORDER.map((key) => {
                    const item = REGION_SHOWCASES[key];
                    const isActive = activeRegion === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectRegion(key)}
                        className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                          isActive
                            ? 'bg-emerald-400 text-slate-950'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        {item.tabLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Region Showcase Surface */}
            <div className="bg-[#0C121B] border border-white/10 rounded-2xl overflow-hidden">
              <div className="relative aspect-[16/8] sm:aspect-[16/5.5] bg-[#080D14] overflow-hidden">
                {!failedImages[currentRegion.id] ? (
                  <img
                    src={currentRegion.image}
                    alt={currentRegion.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(currentRegion.id)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-[#0C121B] via-[#102030] to-emerald-950" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0C121B] via-[#0C121B]/55 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="text-xs sm:text-sm font-medium text-emerald-300 mb-1.5">
                      {currentRegion.competitionsLabel}
                    </p>
                    <h3
                      className="text-2xl sm:text-4xl font-extrabold text-white leading-tight"
                      style={{
                        fontFamily: "'Barlow Condensed', 'Outfit', sans-serif",
                        textWrap: 'balance',
                      }}
                    >
                      {currentRegion.headline}
                    </h3>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <div
                      className="text-2xl sm:text-3xl font-extrabold tabular-nums text-white leading-none"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {currentRegion.clubsCount}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-300 mt-1">
                      {currentRegion.leaguesCount}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-7">
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-6">
                    {currentRegion.summary}
                  </p>
                  {filteredLeagues.length > 0 ? (
                    <div className="divide-y divide-white/10 border-t border-white/10">
                      {filteredLeagues.map((league) => (
                        <div
                          key={league.name}
                          className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-6"
                        >
                          <div>
                            <div className="text-sm sm:text-base font-semibold text-white">
                              {league.name}
                            </div>
                            <div className="text-xs sm:text-sm text-slate-400 mt-0.5 leading-relaxed">
                              {league.detail}
                            </div>
                          </div>
                          <div
                            className="text-xs sm:text-sm font-semibold text-emerald-400 tabular-nums whitespace-nowrap shrink-0"
                            style={{ fontFamily: "'JetBrains Mono', monospace" }}
                          >
                            {league.clubs}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 border-t border-white/10 text-sm text-slate-400">
                      Nenhuma liga encontrada para &ldquo;{leagueSearch}&rdquo; em{' '}
                      {currentRegion.shortLabel}. Tente outra aba continental ou limpe a busca.
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 lg:border-l lg:border-white/10 lg:pl-10 flex flex-col justify-between gap-8">
                  <div>
                    <h4 className="text-sm font-semibold text-white mb-4">
                      Copas e torneios em destaque
                    </h4>
                    {filteredCups.length > 0 ? (
                      <ul className="space-y-3.5 text-sm text-slate-300 leading-relaxed">
                        {filteredCups.map((cup) => (
                          <li
                            key={cup}
                            className="pb-3.5 border-b border-white/10 last:border-b-0 last:pb-0"
                          >
                            {cup}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-400">
                        Nenhuma copa corresponde à busca atual nesta região.
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={handleStartNew}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                    >
                      <span>Escolher um clube em {currentRegion.shortLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Region Quick Selector Strip */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {REGION_ORDER.map((key) => {
                const region = REGION_SHOWCASES[key];
                const isSelected = activeRegion === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectRegion(key)}
                    className={`text-left p-5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      isSelected
                        ? 'bg-emerald-400 text-slate-950 border-emerald-400'
                        : 'bg-[#0C121B] text-white border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div
                      className={`text-xs font-semibold mb-1.5 ${
                        isSelected ? 'text-slate-900' : 'text-emerald-400'
                      }`}
                    >
                      {region.shortLabel}
                    </div>
                    <div
                      className="text-xl font-extrabold tabular-nums tracking-tight"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {region.clubsCount}
                    </div>
                    <div
                      className={`text-xs mt-1 ${
                        isSelected ? 'text-slate-800' : 'text-slate-400'
                      }`}
                    >
                      {region.leaguesCount}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interactive 2D Matchday & Tactical Lab */}
        <section id="motor-2d" className="py-20 sm:py-24 bg-[#0A0F18] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-amber-300 mb-2">
                  Experimente a mecânica do campo 2D
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.02]"
                  style={{
                    fontFamily: "'Barlow Condensed', 'Outfit', sans-serif",
                    textWrap: 'balance',
                  }}
                >
                  Partidas táticas onde cada detalhe decide o resultado
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Sistemas de partida"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#060A10] border border-white/10 rounded-lg self-start lg:self-auto"
              >
                {(
                  [
                    { id: 'clima_var', label: 'Clima & VAR' },
                    { id: 'mapa_chutes', label: 'Mapa de Chutes' },
                    { id: 'bola_parada', label: 'Bola Parada' },
                    { id: 'selecoes', label: 'Seleções & FIFA' },
                  ] as Array<{ id: LabTabKey; label: string }>
                ).map((tab) => {
                  const active = activeLabTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        soundEngine.playClick();
                        setActiveLabTab(tab.id);
                      }}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Lab Body */}
            <div className="bg-[#0C121B] border border-white/10 rounded-2xl p-6 sm:p-8 lg:p-10">
              {activeLabTab === 'clima_var' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5 space-y-6">
                    <div>
                      <h3
                        className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                        style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                      >
                        Clima dinâmico na física + checagem interativa de VAR
                      </h3>
                      <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                        Teste abaixo como cada clima altera o campo 2D, o cansaço do elenco e a
                        revisão de impedimento em gols ajustados.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {(Object.keys(DEMO_WEATHER_SPECS) as DemoWeatherKey[]).map((wKey) => {
                        const active = demoWeather === wKey;
                        return (
                          <button
                            key={wKey}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setDemoWeather(wKey);
                            }}
                            className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold text-left border transition-colors cursor-pointer ${
                              active
                                ? 'bg-emerald-400 text-slate-950 border-emerald-400'
                                : 'bg-[#060A10] text-slate-300 border-white/10 hover:border-white/25'
                            }`}
                          >
                            {DEMO_WEATHER_SPECS[wKey].label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-2 text-sm">
                      <div className="flex items-center justify-between text-slate-300">
                        <span>Condição ativa</span>
                        <span className="font-semibold text-white">
                          {activeWeatherSpec.label} · {activeWeatherSpec.temp}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-300">
                        <span>Impacto físico</span>
                        <span className="font-semibold text-amber-300">
                          {activeWeatherSpec.fatigue}
                        </span>
                      </div>
                      <p className="text-slate-400 pt-1 leading-relaxed">
                        {activeWeatherSpec.effect}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setDemoVarOverturned((prev) => !prev);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        Simular decisão VAR:{' '}
                        {demoVarOverturned ? 'Anulado por impedimento' : 'Gol validado'}
                      </span>
                    </button>
                  </div>

                  {/* Interactive 2D SVG Pitch Weather + VAR Diagram */}
                  <div className="lg:col-span-7">
                    <div className="rounded-xl overflow-hidden border border-white/10 bg-[#060A10] p-4">
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                        <span>Simulação 2D · {activeWeatherSpec.label}</span>
                        <span
                          className={`font-semibold ${
                            demoVarOverturned ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          VAR: {demoVarOverturned ? 'Impedimento confirmado' : 'Posição legal — Gol'}
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 600 320"
                        className="w-full h-auto rounded-lg"
                        role="img"
                        aria-label="Demonstração interativa do campo 2D com clima e revisão de VAR"
                      >
                        <rect width="600" height="320" fill={activeWeatherSpec.pitchTint} />
                        {/* Pitch stripes */}
                        {[0, 120, 240, 360, 480].map((x) => (
                          <rect
                            key={x}
                            x={x}
                            y="0"
                            width="60"
                            height="320"
                            fill="#ffffff"
                            fillOpacity="0.03"
                          />
                        ))}
                        {/* Chalk lines */}
                        <g stroke="rgba(255,255,255,0.4)" strokeWidth="2" fill="none">
                          <rect x="20" y="20" width="560" height="280" />
                          <line x1="300" y1="20" x2="300" y2="300" />
                          <circle cx="300" cy="160" r="44" />
                          <rect x="20" y="92" width="84" height="136" />
                          <rect x="496" y="92" width="84" height="136" />
                        </g>

                        {/* VAR Offside Calibration Lines */}
                        <line
                          x1="468"
                          y1="20"
                          x2="468"
                          y2="300"
                          stroke="#38bdf8"
                          strokeWidth="2"
                          strokeDasharray="6 4"
                        />
                        <line
                          x1={demoVarOverturned ? '482' : '462'}
                          y1="20"
                          x2={demoVarOverturned ? '482' : '462'}
                          y2="300"
                          stroke={demoVarOverturned ? '#fb7185' : '#34d399'}
                          strokeWidth="2.5"
                        />

                        {/* Defenders & Attacker */}
                        <circle cx="468" cy="142" r="9" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
                        <circle
                          cx={demoVarOverturned ? '482' : '462'}
                          cy="176"
                          r="10"
                          fill="#10b981"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        {/* Ball trajectory */}
                        <path
                          d="M 380 212 Q 430 190 472 174 L 568 156"
                          fill="none"
                          stroke="#fbbf24"
                          strokeWidth="2.5"
                          strokeDasharray="5 4"
                        />
                        <circle cx="568" cy="156" r="5.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />

                        {/* Weather atmosphere overlay */}
                        {demoWeather === 'CHUVA_FORTE' && (
                          <g stroke="rgba(186,230,253,0.35)" strokeWidth="1.2">
                            {Array.from({ length: 24 }).map((_, i) => (
                              <line
                                key={i}
                                x1={(i * 31) % 600}
                                y1={(i * 47) % 280}
                                x2={((i * 31) % 600) - 10}
                                y2={((i * 47) % 280) + 26}
                              />
                            ))}
                          </g>
                        )}
                        {demoWeather === 'NEBLINA' && (
                          <rect width="600" height="320" fill="#cbd5e1" fillOpacity="0.18" />
                        )}
                        {demoWeather === 'ALTITUDE' && (
                          <rect width="600" height="320" fill="#fde68a" fillOpacity="0.06" />
                        )}
                      </svg>
                    </div>
                  </div>
                </div>
              )}

              {activeLabTab === 'mapa_chutes' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5 space-y-5">
                    <div>
                      <h3
                        className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                        style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                      >
                        Mapa de chutes 2D, xG e notas individuais 0 a 10
                      </h3>
                      <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                        Clique em qualquer finalização no gramado ao lado para inspecionar minuto,
                        autor e probabilidade de gol (xG), igual ao relatório pós-jogo real.
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-3 text-sm">
                      <div className="flex items-baseline justify-between">
                        <span className="text-slate-400">Lance selecionado</span>
                        <span className="font-semibold text-white">
                          {selectedShot.minute} · {selectedShot.player}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-slate-400">Desfecho</span>
                        <span
                          className={`font-semibold ${
                            selectedShot.outcome === 'Gol'
                              ? 'text-emerald-400'
                              : selectedShot.outcome === 'Trave'
                                ? 'text-amber-300'
                                : 'text-slate-200'
                          }`}
                        >
                          {selectedShot.outcome}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-slate-400">Gols esperados (xG)</span>
                        <span
                          className="font-bold text-white tabular-nums"
                          style={{ fontFamily: "'JetBrains Mono', monospace" }}
                        >
                          {selectedShot.xg.toFixed(2)} xG
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-slate-400">Craque da Partida (MOTM)</span>
                      <span className="font-bold text-amber-300 tabular-nums">
                        P. Guilherme · Nota 8,9
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <div className="rounded-xl overflow-hidden border border-white/10 bg-[#060A10] p-4">
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                        <span>Finalizações no ataque · Clique nos pontos</span>
                        <span
                          className="text-emerald-400 font-semibold tabular-nums"
                          style={{ fontFamily: "'JetBrains Mono', monospace" }}
                        >
                          Total: 1.72 xG · 2 gols
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 600 320"
                        className="w-full h-auto rounded-lg"
                        role="img"
                        aria-label="Mapa de chutes interativo em campo 2D"
                      >
                        <rect width="600" height="320" fill="#0b3625" />
                        <g stroke="rgba(255,255,255,0.38)" strokeWidth="2" fill="none">
                          <rect x="20" y="20" width="560" height="280" />
                          <line x1="220" y1="20" x2="220" y2="300" />
                          <rect x="440" y="76" width="140" height="168" />
                          <rect x="525" y="116" width="55" height="88" />
                        </g>
                        {DEMO_SHOTS.map((shot) => {
                          const cx = (shot.x / 100) * 560 + 20;
                          const cy = (shot.y / 100) * 280 + 20;
                          const isSelected = shot.id === selectedShot.id;
                          const color =
                            shot.outcome === 'Gol'
                              ? '#10b981'
                              : shot.outcome === 'Trave'
                                ? '#fbbf24'
                                : shot.outcome === 'Defesa'
                                  ? '#38bdf8'
                                  : '#94a3b8';
                          return (
                            <g
                              key={shot.id}
                              onClick={() => {
                                soundEngine.playClick();
                                setSelectedShotId(shot.id);
                              }}
                              className="cursor-pointer"
                            >
                              <line
                                x1={cx}
                                y1={cy}
                                x2="578"
                                y2="160"
                                stroke={color}
                                strokeOpacity={isSelected ? 0.7 : 0.2}
                                strokeWidth={isSelected ? 2 : 1}
                                strokeDasharray="4 4"
                              />
                              <circle
                                cx={cx}
                                cy={cy}
                                r={isSelected ? 15 : 10}
                                fill={color}
                                fillOpacity={isSelected ? 0.95 : 0.72}
                                stroke="#ffffff"
                                strokeWidth={isSelected ? 2.5 : 1.5}
                              />
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>
                </div>
              )}

              {activeLabTab === 'bola_parada' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5 space-y-5">
                    <div>
                      <h3
                        className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                        style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                      >
                        Jogadas ensaiadas e funções na área
                      </h3>
                      <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                        Na aba de Táticas, distribua manualmente até 4 atacantes na área, 2 na
                        sobra e 2 defensores fixos na proteção. Os atletas se posicionam exatamente
                        assim no motor 2D.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: 'SEGUNDO_PAU', label: 'Escanteio 2º Pau' },
                          { id: 'PRIMEIRO_PAU', label: 'Escanteio 1º Pau' },
                          { id: 'CURTO_ENSAIADO', label: 'Curto Ensaiado' },
                        ] as Array<{ id: DemoSetPieceRoutine; label: string }>
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setDemoRoutine(r.id);
                          }}
                          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                            demoRoutine === r.id
                              ? 'bg-emerald-400 text-slate-950 border-emerald-400'
                              : 'bg-[#060A10] text-slate-300 border-white/10 hover:border-white/25'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-2 text-xs sm:text-sm text-slate-300">
                      <p>Verde: Atacantes na área (até 4 cabeceadores)</p>
                      <p>Âmbar: Jogadores na entrada da área para sobra (até 2)</p>
                      <p>Branco: Defensores fixos protegendo contra-ataque (até 2)</p>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <div className="rounded-xl overflow-hidden border border-white/10 bg-[#060A10] p-4">
                      <svg
                        viewBox="0 0 600 320"
                        className="w-full h-auto rounded-lg"
                        role="img"
                        aria-label="Diagrama tático de funções na área em bola parada"
                      >
                        <rect width="600" height="320" fill="#0b3625" />
                        <g stroke="rgba(255,255,255,0.38)" strokeWidth="2" fill="none">
                          <rect x="20" y="20" width="560" height="280" />
                          <rect x="420" y="64" width="160" height="192" />
                          <rect x="520" y="110" width="60" height="100" />
                        </g>

                        {/* Corner taker + trajectory */}
                        <circle cx="576" cy="24" r="7" fill="#38bdf8" />
                        <path
                          d={
                            demoRoutine === 'SEGUNDO_PAU'
                              ? 'M 576 24 Q 510 110 500 205'
                              : demoRoutine === 'PRIMEIRO_PAU'
                                ? 'M 576 24 Q 535 76 515 118'
                                : 'M 576 24 Q 520 55 462 72'
                          }
                          fill="none"
                          stroke="#fbbf24"
                          strokeWidth="2.5"
                          strokeDasharray="6 4"
                        />

                        {/* 4 Box Attackers (Emerald) */}
                        {[
                          { x: 505, y: 118 },
                          { x: 492, y: 158 },
                          { x: 504, y: 202 },
                          { x: 468, y: 182 },
                        ].map((pt, i) => (
                          <circle
                            key={i}
                            cx={pt.x}
                            cy={pt.y}
                            r="10"
                            fill="#10b981"
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                        ))}

                        {/* 2 Edge of Box Rebounders (Amber) */}
                        {[
                          { x: 396, y: 120 },
                          { x: 396, y: 202 },
                        ].map((pt, i) => (
                          <circle
                            key={i}
                            cx={pt.x}
                            cy={pt.y}
                            r="9"
                            fill="#f59e0b"
                            stroke="#ffffff"
                            strokeWidth="2"
                          />
                        ))}

                        {/* 2 Stay-back Defenders (White) */}
                        {[
                          { x: 255, y: 126 },
                          { x: 255, y: 196 },
                        ].map((pt, i) => (
                          <circle
                            key={i}
                            cx={pt.x}
                            cy={pt.y}
                            r="9"
                            fill="#f8fafc"
                            stroke="#0f172a"
                            strokeWidth="2"
                          />
                        ))}
                      </svg>
                    </div>
                  </div>
                </div>
              )}

              {activeLabTab === 'selecoes' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-6 space-y-5">
                    <div>
                      <h3
                        className="text-2xl sm:text-3xl font-extrabold text-white mb-2"
                        style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                      >
                        Propostas de seleções por mérito e convocações pré-Data FIFA
                      </h3>
                      <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                        Você não precisa abandonar seu clube. Ganhe títulos, eleve seu nível de
                        treinador e receba convites formais das federações — com notificação 1
                        semana antes de cada Data FIFA e Copa para montar a lista dos 23.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {NATIONAL_OFFER_SAMPLES.map((item, idx) => (
                        <button
                          key={item.nation}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setDemoNationalOfferIdx(idx);
                          }}
                          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                            demoNationalOfferIdx === idx
                              ? 'bg-emerald-400 text-slate-950 border-emerald-400'
                              : 'bg-[#060A10] text-slate-300 border-white/10 hover:border-white/25'
                          }`}
                        >
                          Seleção: {item.nation}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <div className="rounded-xl border border-white/10 bg-[#060A10] p-6 space-y-4">
                      <p className="text-xs font-semibold text-amber-300">
                        Proposta oficial de federação · Exemplo em jogo
                      </p>
                      <h4
                        className="text-2xl sm:text-3xl font-extrabold text-white"
                        style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                      >
                        Convite da Seleção: {currentNationalOffer.nation}
                      </h4>
                      <div className="divide-y divide-white/10 border-t border-white/10 text-sm">
                        <div className="py-3 flex items-center justify-between">
                          <span className="text-slate-400">Critério de avaliação</span>
                          <span className="font-semibold text-white">
                            {currentNationalOffer.req}
                          </span>
                        </div>
                        <div className="py-3 flex items-center justify-between">
                          <span className="text-slate-400">Ciclo de competições</span>
                          <span className="font-semibold text-emerald-400">
                            {currentNationalOffer.calendar}
                          </span>
                        </div>
                        <div className="py-3 text-slate-300 leading-relaxed">
                          {currentNationalOffer.alert}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Core Pillars — Asymmetric Editorial Bento Grid */}
        <section id="novidades" className="py-20 sm:py-24 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-14">
              <p className="text-sm font-semibold text-emerald-400 mb-2">
                Tudo o que há de novo no PATOFOOT
              </p>
              <h2
                className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.02] mb-4"
                style={{
                  fontFamily: "'Barlow Condensed', 'Outfit', sans-serif",
                  textWrap: 'balance',
                }}
              >
                Profundidade de manager clássico com ritmo rápido no celular ou PC
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                Cada sistema conversa entre si — do entrosamento e mentoria no centro de
                treinamento até as decisões na beira do campo.
              </p>
            </div>

            {/* Featured Top Row with Editorial Photography */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8 items-stretch">
              <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-white/10 bg-[#0C121B] min-h-[280px]">
                {!failedImages.tactics ? (
                  <img
                    src={tacticsDeskImg}
                    alt="Mesa tática de treinador com prancheta de futebol e cronômetro"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed('tactics')}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0F1B2B] to-[#060A10]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#060A10] via-[#060A10]/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <p
                    className="text-xs font-bold text-emerald-400 tabular-nums mb-1.5"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    01. · Motor 2D e Bola Parada
                  </p>
                  <h3
                    className="text-2xl sm:text-3xl font-extrabold text-white leading-tight mb-2"
                    style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                  >
                    {FEATURE_PILLARS[0].title}
                  </h3>
                  <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
                    {FEATURE_PILLARS[0].description}
                  </p>
                </div>
              </div>

              <article className="lg:col-span-5 bg-[#0C121B] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <span
                    className="text-sm font-bold text-amber-300 tabular-nums block mb-3"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    02.
                  </span>
                  <h3
                    className="text-2xl sm:text-3xl font-extrabold text-white leading-tight mb-3"
                    style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                  >
                    {FEATURE_PILLARS[1].title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    {FEATURE_PILLARS[1].description}
                  </p>
                </div>
                <p className="text-xs font-medium text-slate-400 pt-4 border-t border-white/10">
                  {FEATURE_PILLARS[1].meta}
                </p>
              </article>
            </div>

            {/* Secondary Editorial Numbered Grid (03 to 06) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
              {FEATURE_PILLARS.slice(2).map((item) => (
                <article
                  key={item.number}
                  className="pt-6 border-t border-white/10 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-baseline gap-3 mb-2.5">
                      <span
                        className="text-sm font-bold text-emerald-400 tabular-nums"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {item.number}.
                      </span>
                      <h3
                        className="text-xl sm:text-2xl font-extrabold text-white leading-snug"
                        style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                      >
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <p className="text-xs font-medium text-slate-400">{item.meta}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive "Crie Seu Clube" Live Crest Designer Preview */}
        <section id="criar-clube" className="py-20 sm:py-24 bg-[#0A0F18] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="bg-[#0C121B] border border-white/10 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <p className="text-sm font-semibold text-emerald-400 mb-2">
                    Modo Criar Meu Clube · Teste o escudo agora
                  </p>
                  <h2
                    className="text-3xl sm:text-5xl font-extrabold text-white leading-[1.02] mb-3"
                    style={{
                      fontFamily: "'Barlow Condensed', 'Outfit', sans-serif",
                      textWrap: 'balance',
                    }}
                  >
                    Funde seu próprio clube e suba da Série D até a Libertadores
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    Personalize nome, sigla, cores e escudo próprio exclusivamente para o seu clube
                    criado, mantendo intactos os escudos originais de todos os 1.333 clubes reais do
                    jogo.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <label className="sm:col-span-8 space-y-1.5">
                    <span className="text-xs font-semibold text-slate-300">Nome do clube</span>
                    <input
                      type="text"
                      maxLength={28}
                      value={previewClubName}
                      onChange={(e) => setPreviewClubName(e.target.value)}
                      className="w-full bg-[#060A10] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-400"
                    />
                  </label>

                  <label className="sm:col-span-4 space-y-1.5">
                    <span className="text-xs font-semibold text-slate-300">Sigla (3 letras)</span>
                    <input
                      type="text"
                      maxLength={3}
                      value={previewInitials}
                      onChange={(e) => setPreviewInitials(e.target.value.toUpperCase())}
                      className="w-full bg-[#060A10] border border-white/15 rounded-lg px-3.5 py-2.5 text-sm font-bold text-white uppercase focus:outline-none focus:border-emerald-400"
                    />
                  </label>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-400">Desenho do escudo</div>
                  <div className="flex flex-wrap gap-2">
                    {DEMO_CREST_PATTERNS.map((pat) => (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setPreviewPattern(pat.id);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          previewPattern === pat.id
                            ? 'bg-white text-slate-950 border-white'
                            : 'bg-[#060A10] text-slate-300 border-white/10 hover:border-white/25'
                        }`}
                      >
                        {pat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-semibold text-slate-400">Cores do uniforme</div>
                  <div className="flex flex-wrap gap-2">
                    {DEMO_COLOR_PALETTES.map((pal, idx) => (
                      <button
                        key={pal.name}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setPreviewPaletteIdx(idx);
                        }}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          previewPaletteIdx === idx
                            ? 'bg-emerald-400/15 text-emerald-300 border-emerald-400'
                            : 'bg-[#060A10] text-slate-300 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-sm border border-white/20 shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${pal.primary} 50%, ${pal.secondary} 50%)`,
                          }}
                        />
                        <span>{pal.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleOpenCreateClub}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Fundar este clube no jogo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Live Crest Showcase Card */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center p-8 rounded-2xl bg-[#060A10] border border-white/10 text-center">
                <img
                  src={liveCustomCrestUri}
                  alt={`Prévia do escudo ${previewClubName}`}
                  referrerPolicy="no-referrer"
                  className="w-36 h-36 sm:w-44 sm:h-44 object-contain mb-5"
                />
                <div
                  className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight"
                  style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                >
                  {previewClubName.trim() || 'Atlético Horizonte'}
                </div>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  {previewInitials.trim().toUpperCase().slice(0, 3) || 'AHZ'} · Série D, C, B, A ou
                  League Two
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Download, Play & Share Conversion Section */}
        <section id="baixar-app" className="py-20 sm:py-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-7">
                <p className="text-sm font-semibold text-emerald-400 mb-3">
                  Navegador · Android · iPhone · Computador
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.02] mb-5"
                  style={{
                    fontFamily: "'Barlow Condensed', 'Outfit', sans-serif",
                    textWrap: 'balance',
                  }}
                >
                  Entre em campo agora ou instale no seu aparelho
                </h2>
                <p className="text-base text-slate-300 leading-relaxed max-w-xl mb-8">
                  Jogue instantaneamente sem cadastro obrigatório, ou instale o aplicativo leve
                  direto do navegador para abrir em tela cheia e continuar suas carreiras mesmo
                  offline.
                </p>

                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handlePrimaryPlay}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{hasSavedCareer ? 'Retomar Carreira' : 'Jogar no Navegador'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleInstallAction}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm sm:text-base font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    {isInstalled ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>App Instalado</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Instalar App</span>
                      </>
                    )}
                  </button>
                </div>

                {installFeedback && (
                  <p className="mt-4 text-sm text-emerald-300">{installFeedback}</p>
                )}

                {showInstallGuide && !isInstalled && (
                  <div className="mt-8 pt-6 border-t border-white/10 max-w-xl">
                    <div className="flex items-center gap-1 p-1 bg-[#0C121B] border border-white/10 rounded-lg w-fit mb-4">
                      {(['android', 'ios', 'desktop'] as InstallGuideTab[]).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setInstallTab(tab);
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            installTab === tab
                              ? 'bg-white text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {INSTALL_GUIDES[tab].label}
                        </button>
                      ))}
                    </div>
                    <ol className="space-y-2.5 text-sm text-slate-300 leading-relaxed list-decimal list-inside">
                      {INSTALL_GUIDES[installTab].steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>

              {/* Share & Invite Column */}
              <div
                id="compartilhar"
                className="lg:col-span-5 lg:border-l lg:border-white/10 lg:pl-10 space-y-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Convide amigos para jogar</span>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Envie o link oficial do PATOFOOT no WhatsApp ou copie o endereço abaixo para
                  disputar quem conquista mais títulos no ranking global.
                </p>

                <div
                  className="px-3.5 py-2.5 rounded-lg bg-[#0C121B] border border-white/10 text-xs text-slate-300 truncate"
                  style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                  {shareUrl}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-white hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>Link copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copiar link</span>
                      </>
                    )}
                  </button>

                  <a
                    href={whatsappShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>WhatsApp</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Compartilhar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#04070B] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <PatoLogo size={22} />
            <span
              className="text-base font-extrabold tracking-wide text-white"
              style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
            >
              PATOFOOT
            </span>
            <span className="text-xs text-slate-600">·</span>
            <span className="text-xs text-slate-400">
              Temporada 2027 · 1.333 clubes reais · 72 ligas · 48 seleções
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-400">
            <a href="#ligas" className="hover:text-white transition-colors whitespace-nowrap">
              Ligas
            </a>
            <a href="#motor-2d" className="hover:text-white transition-colors whitespace-nowrap">
              Motor 2D
            </a>
            <a href="#criar-clube" className="hover:text-white transition-colors whitespace-nowrap">
              Criar Clube
            </a>
            <a href="#baixar-app" className="hover:text-white transition-colors whitespace-nowrap">
              Baixar App
            </a>
            <button
              type="button"
              onClick={handlePrimaryPlay}
              className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Entrar no jogo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
