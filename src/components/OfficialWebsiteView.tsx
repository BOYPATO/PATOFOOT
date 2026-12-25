import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Folder,
  FolderOpen,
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
import {
  ORDERED_CONTINENT_FOLDERS,
  ORDERED_LEAGUE_FOLDERS,
  getContinentFolderById,
  getLeagueFolderById,
  type CompetitionFolderEntry,
  type ContinentFolderId,
} from '../data/leagueFoldersConfig';
import { PatoLogo } from './PatoLogo';
import { GameVideoShowcase } from './GameVideoShowcase';

interface OfficialWebsiteViewProps {
  hasSavedCareer: boolean;
  savedClubName?: string;
  initialSection?: 'baixar-app' | 'compartilhar';
  onEnterWebGame: () => void;
  onStartNewCareerDirect: () => void;
  onStartCreateClubDirect?: () => void;
  onResumeCareerDirect?: () => void;
}

type InstallGuideTab = 'android' | 'ios' | 'desktop';
type LabTabKey = 'clima_var' | 'mapa_chutes' | 'bola_parada' | 'selecoes';
type DemoWeatherKey = 'NOITE_PERFEITA' | 'CHUVA_FORTE' | 'NEBLINA' | 'ALTITUDE';
type DemoSetPieceRoutine = 'SEGUNDO_PAU' | 'PRIMEIRO_PAU' | 'CURTO_ENSAIADO';

const CORE_STATS = [
  {
    value: '2.587',
    label: 'Clubes em 98 países',
    detail: '338 Brasil · 322 América do Sul · 836 Europa · 1.091 Mundo',
  },
  {
    value: '95',
    label: 'Ligas e divisões',
    detail: '241 competições com 27 estaduais, 119 copas e 17 continentais',
  },
  {
    value: '62.332',
    label: 'Jogadores cadastrados',
    detail: '62.132 em elencos · 200 livres · 42 promessas Sub-20/ano',
  },
  {
    value: '195',
    label: 'Seleções nacionais',
    detail: '6 confederações, Datas FIFA e Copa do Mundo de 48',
  },
];

const WORLD_NUMBERS_BREAKDOWN = [
  { region: 'Brasil', detail: 'Séries A, B, C, D + 27 Estaduais + 4 copas', count: '338 clubes' },
  { region: 'América do Sul', detail: '9 países · 1ª e 2ª divisões + copas', count: '322 clubes' },
  { region: 'Europa', detail: '32 ligas e divisões + taças nacionais', count: '836 clubes' },
  { region: 'América do Norte, Ásia, África e Oceania', detail: '41 ligas mundiais + copas', count: '1.091 clubes' },
  { region: 'Seleções Nacionais', detail: 'CAF 56 · UEFA 54 · AFC 48 · CONCACAF 16 · OFC 11 · CONMEBOL 10', count: '195 seleções' },
  { region: 'Mercado de Técnicos', detail: '66 livres no início · catálogo de 104 treinadores reais', count: '66 livres' },
];

const PLAYABLE_ACTIONS = [
  {
    title: 'Disputar ligas, estaduais e mundiais',
    detail: 'Libertadores, Champions, Sul-Americana, Europa, Conference, AFC, CAF, CONCACAF, OFC e Super Mundial de Clubes.',
  },
  {
    title: 'Comandar partidas no Motor 2D',
    detail: 'Mude tática ao vivo, reaja a chuva, neblina e altitude, veja revisão de VAR, gritos da beira do campo e bola parada.',
  },
  {
    title: 'Negociar jogadores e técnicos',
    detail: 'Compre, venda, empreste, use Lei Bosman, envie olheiros pelo mundo e contrate treinadores no mercado interativo.',
  },
  {
    title: 'Desenvolver base, elenco e CT',
    detail: 'Monte duplas de mentoria Sub-20, treine atributos, acompanhe entrosamento 0–100 e revele novas joias todo ano.',
  },
  {
    title: 'Administrar clube e finanças',
    detail: 'Expanda o estádio, feche patrocínios, equilibre folha salarial, cumpra metas da diretoria e suba no ranking global.',
  },
  {
    title: 'Construir história em 195 seleções',
    detail: 'Receba propostas de federações por mérito, convoque os 23 nas Datas FIFA e dispute Eliminatórias até a Copa do Mundo.',
  },
];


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
      'Faltas com barreira, impedimentos, escanteios, laterais, revisão interativa de VAR em gols ajustados e condições climáticas que mudam o ritmo e o cansaço em campo.',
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
      'Escolha nome, sigla, cores, estádio, desenho de escudo exclusivo e elenco inicial para começar na Série D, C, B, A ou League Two — preservando todos os escudos reais dos 2.587 clubes.',
    meta: 'Escudo próprio · 5 divisões de entrada · Elenco balanceado',
    featured: false,
  },
  {
    number: '04',
    title: '195 seleções nacionais, Datas FIFA e Copa do Mundo de 48',
    description:
      'Federações das 6 confederações avaliam seu nível antes de enviar propostas. Aceite o cargo sem sair do clube e receba alertas 1 semana antes das Datas FIFA para convocar os 23.',
    meta: '195 seleções · Eliminatórias globais · Copa do Mundo (48)',
    featured: false,
  },
  {
    number: '05',
    title: 'Mercado interativo de técnicos (66 livres no início)',
    description:
      'Clubes e seleções demitem e contratam treinadores de verdade ao longo das temporadas. Acompanhe a dança das cadeiras, negocie trocas e escolha entre 66 técnicos livres no início (catálogo de 104 treinadores reais).',
    meta: '66 técnicos livres · Dança das cadeiras · Clubes e seleções',
    featured: false,
  },
  {
    number: '06',
    title: 'Transferências, empréstimos, Lei Bosman e olheiros',
    description:
      'Explore 62.332 jogadores com filtros de posição, idade, contrato e valor de mercado. Envie olheiros, feche pré-contratos gratuitos e acompanhe janelas de transferências.',
    meta: '62.332 jogadores · 200 agentes livres · Olheiros mundiais',
    featured: false,
  },
  {
    number: '07',
    title: 'Entrosamento, mentoria no CT, estádio e finanças',
    description:
      'Forme duplas de mentoria entre veteranos e jovens no CT, personalize funções na área em bola parada, amplie o estádio, feche patrocínios e cumpra os objetivos da diretoria.',
    meta: 'Entrosamento 0–100 · Mentoria Sub-20 · Patrocínios e estádio',
    featured: false,
  },
  {
    number: '08',
    title: '5 espaços de carreira, desafios rápidos e app offline',
    description:
      'Gerencie até 5 carreiras paralelas com backup em nuvem ou arquivo .json, inicie desafios em 1 clique, dispute o ranking global e jogue instalado no Android, iPhone ou PC.',
    meta: '100% gratuito · 5 saves e nuvem · App instalável (PWA)',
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
  const [activeContinentId, setActiveContinentId] = useState<ContinentFolderId>('CONTINENTAIS');
  const [activeFolderId, setActiveFolderId] = useState<string>('CONTINENTAIS');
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

  const currentFolder: CompetitionFolderEntry = useMemo(
    () => getLeagueFolderById(activeFolderId),
    [activeFolderId]
  );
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

  const activeContinentGroup = useMemo(
    () => getContinentFolderById(activeContinentId),
    [activeContinentId]
  );

  const visibleFolders = useMemo(() => {
    const q = leagueSearch.trim().toLowerCase();
    if (!q) return activeContinentGroup.countries;
    return ORDERED_LEAGUE_FOLDERS.filter((folder) => {
      const continentGroup = getContinentFolderById(folder.continentId);
      return (
        folder.name.toLowerCase().includes(q) ||
        folder.description.toLowerCase().includes(q) ||
        continentGroup.name.toLowerCase().includes(q) ||
        continentGroup.subtitle.toLowerCase().includes(q) ||
        folder.leaguesDetail.some(
          (row) =>
            row.name.toLowerCase().includes(q) || row.detail.toLowerCase().includes(q)
        ) ||
        folder.cupsHighlights.some((cup) => cup.toLowerCase().includes(q))
      );
    });
  }, [leagueSearch, activeContinentGroup]);

  const currentFolderBannerImg =
    currentFolder.regionTag === 'BRASIL'
      ? brazilStadiumImg
      : currentFolder.regionTag === 'EUROPA'
        ? europeStadiumImg
        : currentFolder.regionTag === 'MUNDO'
          ? worldTrophyImg
          : continentalNightsImg;

  const selectedShot = DEMO_SHOTS.find((s) => s.id === selectedShotId) || DEMO_SHOTS[0];
  const activeWeatherSpec = DEMO_WEATHER_SPECS[demoWeather];

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/site`
      : 'https://patofoot.app/site';

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `Jogue PATOFOOT grátis: 2.587 clubes em 98 países, 95 ligas, 241 competições, 62.332 jogadores, 195 seleções, mercado de técnicos e motor 2D com clima e VAR: ${shareUrl}`
  )}`;

  const handlePrimaryPlay = () => {
    soundEngine.playClick();
    onStartNewCareerDirect();
  };

  const handleEnterGameMenu = () => {
    soundEngine.playClick();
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

  const handleSelectContinent = (continentId: ContinentFolderId) => {
    soundEngine.playClick();
    setLeagueSearch('');
    setActiveContinentId(continentId);
    const group = getContinentFolderById(continentId);
    const firstCountry = group.countries[0];
    if (firstCountry) {
      setActiveFolderId(firstCountry.id);
    }
  };

  const handleSelectFolder = (folderId: string) => {
    soundEngine.playClick();
    const entry = getLeagueFolderById(folderId);
    setActiveContinentId(entry.continentId);
    setActiveFolderId(folderId);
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
          text: '2.587 clubes, 95 ligas, 241 competições, 62.332 jogadores, 195 seleções, mercado de técnicos e motor 2D com clima e VAR.',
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
              href="#video"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Como Jogar
            </a>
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
              <span>Jogar Agora</span>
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
                  Comande 2.587 clubes reais ou funde o seu do zero ao topo.
                </h1>

                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl mb-8">
                  95 ligas e divisões, 27 estaduais e 241 competições somando copas e mundiais.
                  São 62.332 jogadores, 195 seleções, mercado interativo com 66 técnicos livres,
                  motor 2D com clima e VAR, bola parada, mentoria e estádio.
                </p>

                <div className="flex flex-wrap items-center gap-4 mb-8">
                  <button
                    type="button"
                    onClick={handlePrimaryPlay}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060A10] cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Começar Nova Carreira</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenCreateClub}
                    className="inline-flex items-center gap-2 px-4 py-3.5 text-sm font-semibold text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Criar Meu Clube</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <a
                    href="#video"
                    onClick={() => soundEngine.playClick()}
                    className="inline-flex items-center gap-2 px-3 py-3.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Ver vídeo (48s)</span>
                  </a>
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

        {/* Official 48-Second Explainer Video Showcase */}
        <section id="video" className="py-20 sm:py-24 bg-[#0A0F18] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-emerald-400 mb-2">
                  Apresentação oficial · 48 segundos · 6 capítulos rápidos
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.02]"
                  style={{
                    fontFamily: "'Barlow Condensed', 'Outfit', sans-serif",
                    textWrap: 'balance',
                  }}
                >
                  Veja como jogar e tudo o que existe no PATOFOOT
                </h2>
              </div>

              <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                Da escolha do clube ao motor 2D com chuva, VAR, copas continentais, mercado de
                técnicos e 195 seleções — assista direto aqui ou baixe o vídeo em MP4 para compartilhar.
              </p>
            </div>

            <GameVideoShowcase onStartCareer={handlePrimaryPlay} />
          </div>
        </section>

        {/* World Leagues & Competitions Explorer — Pastas por Continente -> Países A–Z com Continentais Primeiro */}
        <section id="ligas" className="py-20 sm:py-24 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-emerald-400 mb-2">
                  Pastas por continente · Ligas continentais primeiro · Países de A a Z
                </p>
                <h2
                  className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.02]"
                  style={{
                    fontFamily: "'Barlow Condensed', 'Outfit', sans-serif",
                    textWrap: 'balance',
                  }}
                >
                  Todas as ligas organizadas por continente, país e torneios continentais
                </h2>
              </div>

              <label className="relative flex items-center w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={leagueSearch}
                  onChange={(e) => setLeagueSearch(e.target.value)}
                  placeholder="Buscar continente, país ou liga..."
                  aria-label="Buscar continente, país ou liga"
                  className="w-full bg-[#0C121B] border border-white/15 rounded-lg pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                />
              </label>
            </div>

            {/* Level 1: Continent Folders Strip (Ligas Continentais FIRST, then Continents A–Z) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-4">
              {ORDERED_CONTINENT_FOLDERS.map((continent) => {
                const isSelected = !leagueSearch.trim() && activeContinentId === continent.id;
                const isCont = Boolean(continent.isContinental);
                return (
                  <button
                    key={continent.id}
                    type="button"
                    onClick={() => handleSelectContinent(continent.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                      isSelected
                        ? isCont
                          ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                          : 'bg-emerald-400 text-slate-950 border-emerald-300 font-bold'
                        : isCont
                          ? 'bg-amber-400/10 text-amber-200 hover:bg-amber-400/15 border-amber-400/30'
                          : 'bg-[#0C121B] text-slate-200 hover:bg-white/5 border-white/10'
                    }`}
                  >
                    {isSelected ? (
                      <FolderOpen className="w-4 h-4 shrink-0" />
                    ) : (
                      <Folder
                        className={`w-4 h-4 shrink-0 ${
                          isCont ? 'text-amber-300' : 'text-slate-400'
                        }`}
                      />
                    )}
                    <span>{continent.flag}</span>
                    <span>{continent.name}</span>
                    <span
                      className={`text-xs tabular-nums px-1.5 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-slate-950/15 text-slate-950 font-bold'
                          : 'bg-white/5 text-slate-400'
                      }`}
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {isCont ? continent.competitions.length : `${continent.countries.length}p`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Folder Directory (Left) + Active Folder Content (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Alphabetical Country Folders inside Selected Continent */}
              <div className="lg:col-span-4 bg-[#0C121B] border border-white/10 rounded-2xl p-3">
                <div className="flex items-center justify-between px-2.5 pb-2.5 mb-2 border-b border-white/10 text-xs text-slate-400">
                  <span className="font-semibold text-slate-200">
                    {leagueSearch.trim()
                      ? `Busca (${visibleFolders.length})`
                      : `${activeContinentGroup.flag} ${activeContinentGroup.name} (${visibleFolders.length})`}
                  </span>
                  <span>
                    {activeContinentGroup.isContinental && !leagueSearch.trim()
                      ? 'Torneios'
                      : 'Países A–Z'}
                  </span>
                </div>

                {visibleFolders.length > 0 ? (
                  <div className="max-h-[460px] overflow-y-auto space-y-1 pr-1">
                    {visibleFolders.map((folder) => {
                      const isSelected = currentFolder.id === folder.id;
                      const isCont = Boolean(folder.isContinental);
                      return (
                        <button
                          key={folder.id}
                          type="button"
                          onClick={() => handleSelectFolder(folder.id)}
                          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-left text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                            isSelected
                              ? isCont
                                ? 'bg-amber-400 text-slate-950 font-bold'
                                : 'bg-emerald-400 text-slate-950 font-bold'
                              : isCont
                                ? 'bg-amber-400/10 text-amber-200 hover:bg-amber-400/15 font-semibold'
                                : 'text-slate-200 hover:bg-white/5 font-medium'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            {isSelected ? (
                              <FolderOpen className="w-4 h-4 shrink-0" />
                            ) : (
                              <Folder
                                className={`w-4 h-4 shrink-0 ${
                                  isCont ? 'text-amber-300' : 'text-slate-500'
                                }`}
                              />
                            )}
                            <span className="shrink-0">{folder.flag}</span>
                            <span className="truncate">{folder.name}</span>
                          </span>
                          <span
                            className={`text-xs tabular-nums shrink-0 ${
                              isSelected ? 'text-slate-900 font-bold' : 'text-slate-400'
                            }`}
                            style={{ fontFamily: "'JetBrains Mono', monospace" }}
                          >
                            {folder.competitions.length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 text-sm text-slate-400 space-y-2">
                    <p>Nenhuma pasta encontrada para &ldquo;{leagueSearch}&rdquo;.</p>
                    <button
                      type="button"
                      onClick={() => setLeagueSearch('')}
                      className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold cursor-pointer"
                    >
                      Limpar busca
                    </button>
                  </div>
                )}
              </div>

              {/* Active Folder Showcase Surface */}
              <div className="lg:col-span-8 bg-[#0C121B] border border-white/10 rounded-2xl overflow-hidden">
                <div className="relative aspect-[16/8] sm:aspect-[16/6] bg-[#080D14] overflow-hidden">
                  {!failedImages[currentFolder.id] ? (
                    <img
                      src={currentFolderBannerImg}
                      alt={`Pasta ${currentFolder.name} no PATOFOOT`}
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(currentFolder.id)}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-r from-[#0C121B] via-[#102030] to-emerald-950" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C121B] via-[#0C121B]/55 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="max-w-xl">
                      <p className="text-xs sm:text-sm font-medium text-emerald-300 mb-1.5">
                        {currentFolder.flag} Pasta {currentFolder.name} ·{' '}
                        {currentFolder.clubsSummary}
                      </p>
                      <h3
                        className="text-2xl sm:text-4xl font-extrabold text-white leading-tight"
                        style={{
                          fontFamily: "'Barlow Condensed', 'Outfit', sans-serif",
                          textWrap: 'balance',
                        }}
                      >
                        {currentFolder.headline}
                      </h3>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <div
                        className="text-2xl sm:text-3xl font-extrabold tabular-nums text-white leading-none"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {currentFolder.competitions.length}
                      </div>
                      <div className="text-xs text-slate-300 mt-1">
                        {currentFolder.competitions.length === 1 ? 'competição' : 'competições'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-8 space-y-8">
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    {currentFolder.description}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    <div className="md:col-span-7">
                      <h4 className="text-xs font-semibold text-slate-400 mb-3">
                        Ligas e divisões na pasta {currentFolder.name}
                      </h4>
                      <div className="divide-y divide-white/10 border-t border-white/10">
                        {currentFolder.leaguesDetail.map((league) => (
                          <div
                            key={league.name}
                            className="py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-4"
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
                              className="text-xs font-semibold text-emerald-400 tabular-nums whitespace-nowrap shrink-0"
                              style={{ fontFamily: "'JetBrains Mono', monospace" }}
                            >
                              {league.clubs}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-5 md:border-l md:border-white/10 md:pl-8 flex flex-col justify-between gap-6">
                      <div>
                        <h4 className="text-xs font-semibold text-slate-400 mb-3">
                          Copas e destaques
                        </h4>
                        <ul className="space-y-3 text-sm text-slate-300 leading-relaxed">
                          {currentFolder.cupsHighlights.map((cup) => (
                            <li
                              key={cup}
                              className="pb-3 border-b border-white/10 last:border-b-0 last:pb-0"
                            >
                              {cup}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-4 border-t border-white/10">
                        <button
                          type="button"
                          onClick={handleStartNew}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                        >
                          <span>
                            {currentFolder.isContinental
                              ? 'Escolher um clube para disputar'
                              : `Escolher um clube em ${currentFolder.name}`}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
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
                        treinador e receba convites das 195 seleções das 6 confederações — com
                        notificação 1 semana antes de cada Data FIFA, Eliminatórias e Copa do Mundo
                        de 48 seleções para montar a lista dos 23.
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

            {/* Secondary Editorial Numbered Grid (03 to 08) */}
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

            {/* Verified World Scale & What You Can Do Summary */}
            <div className="mt-16 pt-12 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5">
                <p className="text-sm font-semibold text-amber-300 mb-2">
                  Base de dados atualizada · Números reais
                </p>
                <h3
                  className="text-2xl sm:text-3xl font-extrabold text-white mb-5 leading-tight"
                  style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                >
                  Raio-X do que já está dentro do jogo
                </h3>
                <div className="divide-y divide-white/10 border-t border-b border-white/10">
                  {WORLD_NUMBERS_BREAKDOWN.map((row) => (
                    <div
                      key={row.region}
                      className="py-3.5 flex items-baseline justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white">{row.region}</div>
                        <div className="text-xs text-slate-400 mt-0.5 leading-snug">
                          {row.detail}
                        </div>
                      </div>
                      <span
                        className="text-sm font-bold text-emerald-400 tabular-nums whitespace-nowrap shrink-0"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {row.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7">
                <p className="text-sm font-semibold text-emerald-400 mb-2">
                  O que dá para fazer e jogar
                </p>
                <h3
                  className="text-2xl sm:text-3xl font-extrabold text-white mb-5 leading-tight"
                  style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
                >
                  Da prancheta do CT ao título mundial
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                  {PLAYABLE_ACTIONS.map((action, idx) => (
                    <div key={action.title} className="pt-4 border-t border-white/10">
                      <div className="flex items-baseline gap-2 mb-1.5">
                        <span
                          className="text-xs font-bold text-amber-300 tabular-nums"
                          style={{ fontFamily: "'JetBrains Mono', monospace" }}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-white leading-snug">
                          {action.title}
                        </h4>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                        {action.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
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
                    criado, mantendo intactos os escudos originais de todos os 2.587 clubes reais do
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
                    <span>Jogar no Navegador</span>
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
              PATOFOOT · 2.587 clubes · 95 ligas · 241 competições · 195 seleções · 66 técnicos livres
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-400">
            <a href="#video" className="hover:text-white transition-colors whitespace-nowrap">
              Como Jogar (Vídeo)
            </a>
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
              onClick={handleEnterGameMenu}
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
