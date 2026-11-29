import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Globe,
  Laptop,
  MessageCircle,
  Play,
  Share2,
  ShieldCheck,
  Smartphone,
  WifiOff,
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
type HeroScenarioId = 'brasil' | 'europa' | 'mundial';
type ExperienceTabId = 'tatica' | 'mercado' | 'calendario' | 'conta';
type FormationDemoId = '4-3-3' | '4-2-3-1' | '3-5-2';
type RegionAtlasId = 'brasil' | 'americasul' | 'europa' | 'mundo';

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
    label: 'Brasil & América',
    eyebrow: 'Temporada 2027 · América do Sul',
    title: 'Dos 27 Estaduais à Glória da Libertadores',
    detail:
      'Séries A, B, C e D, Copa do Brasil, Copa do Nordeste, Copa Verde e a nova Copa Argentina com 64 clubes em mata-mata ida e volta.',
    metrics: '27 Estaduais · 9 Ligas Sul-Americanas · 18 Copas',
  },
  europa: {
    label: 'Europa & Copas',
    eyebrow: 'Temporada 2026/27 · Europa',
    title: 'Pirâmide Inglesa, Top-5 e Copas Nacionais Reais',
    detail:
      'Premier League à League Two, FA Cup, EFL Cup, EFL Trophy de 48 clubes e copas atualizadas de 14 países rumo à Champions League.',
    metrics: '4 Divisões na Inglaterra · Champions, Europa e Conference',
  },
  mundial: {
    label: 'Copa do Mundo',
    eyebrow: 'Ciclos 2027–2038 · Seleções',
    title: 'Comando de Clube e Seleção em 48 Países',
    detail:
      'Convoque atletas reais em Data FIFA sincronizada, dispute Eliminatórias, Copa América, Eurocopa e leve seu país ao título mundial.',
    metrics: '48 Seleções · Mundial de Clubes · 55 Países',
  },
};

interface TacticalNode {
  role: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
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
};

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
    shortLabel: 'Tática & Partida 2D',
    title: 'Prancheta livre, leitura ao vivo e ajustes no calor do jogo',
    description:
      'Monte seu esquema com liberdade total no gramado, aproveite atletas versáteis no mesmo setor sem perder rendimento e comande substituições, postura e bolas paradas durante a simulação 2D em tempo real.',
    highlights: [
      '7 formações base e 27 zonas táticas personalizáveis',
      'Versatilidade inteligente por setor (ZAG↔LAT, VOL↔MC, Ponta↔ME/MD/CA)',
      'Batedores de pênalti, falta e escanteio definidos por você',
      'Placar agregado, prorrogação e disputa por pênaltis em mata-matas',
    ],
    metaLine: 'Motor de partida 2D · Substituições ao vivo · Estatísticas detalhadas',
  },
  {
    id: 'mercado',
    index: '02.',
    shortLabel: 'Mercado & Finanças',
    title: 'Negociações reais, 200+ jogadores livres e gestão de estádio',
    description:
      'Explore mais de 32.300 jogadores em atividade e 200+ agentes livres reais. Negocie compras definitivas, trocas, empréstimos com opção de compra e pré-contratos pela Lei Bosman enquanto equilibra caixa, patrocínios e reformas.',
    highlights: [
      'Janelas internacionais sincronizadas e Lei Bosman para fim de contrato',
      'Sócio-torcedor, patrocínio máster, Naming Rights e bilheteria dinâmica',
      'Premiações oficiais pagas por fase e posição final direto no caixa',
      'Ampliação de estádio, centro de treinamento, DM e categorias de base',
    ],
    metaLine: 'Fair Play Financeiro · 32.384 jogadores · Categorias de base ativas',
  },
  {
    id: 'calendario',
    index: '03.',
    shortLabel: 'Calendário & Seleções',
    title: 'Temporadas realistas com descanso mínimo e Copa do Mundo',
    description:
      'Um calendário integrado que evita jogos em dias consecutivos, respeita o descanso mínimo de 66 horas, sincroniza as Datas FIFA entre América e Europa e permite comandar clube e seleção ao mesmo tempo.',
    highlights: [
      'Regra profissional de descanso mínimo de 66 horas entre partidas oficiais',
      'Suspensões por competição, cartões acumulados e departamento médico',
      'Copa do Mundo com 48 seleções em ciclos completos de 2027 a 2038',
      'Eliminatórias continentais, Copa América, Eurocopa e amistosos oficiais',
    ],
    metaLine: 'Sem conflitos de data · Data FIFA global · Comando duplo clube + seleção',
  },
  {
    id: 'conta',
    index: '04.',
    shortLabel: 'Conta & App Offline',
    title: 'Carreiras privadas, 5 espaços de save e aplicativo leve',
    description:
      'Cada jogador cria seu próprio login com recuperação de senha, gerencia até 5 carreiras independentes e joga no celular ou computador com rolagem suave, salvamento automático e modo offline.',
    highlights: [
      '5 espaços independentes de carreira por conta com autosave configurável',
      'Funciona offline após instalar como app no Android, iPhone, PC ou Mac',
      'Exportação e importação de backup .json para levar seu save onde quiser',
      'Disponível em 6 idiomas: Português, Inglês, Espanhol, Francês, Italiano e Alemão',
    ],
    metaLine: '100% gratuito · Sem paywall · Login próprio e backup portátil',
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
    headline: 'A pirâmide brasileira mais completa em um manager',
    summaryLine: '27 Estaduais · Séries A, B, C e D · 4 Copas e Supercopa',
    columns: [
      {
        heading: 'Campeonatos Nacionais & Estaduais',
        entries: [
          'Brasileirão Séries A, B, C e D com acesso, rebaixamento e playoffs reais',
          'Todos os 27 Campeonatos Estaduais com clubes e estádios de todo o país',
          'Premiações oficiais por posição final e cota de participação no caixa',
        ],
      },
      {
        heading: 'Copas do Brasil e Regionais',
        entries: [
          'Copa do Brasil em formato completo com chaveamento eliminatório',
          'Copa do Nordeste (20 clubes, fase de grupos + mata-mata) e Copa Verde',
          'Supercopa Rei abrindo o calendário nacional entre os campeões',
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
          'Argentina (30 clubes na Primera División) + nova Copa Argentina de 64 clubes em ida e volta',
          'Colômbia, Uruguai, Chile, Equador, Paraguai, Peru, Bolívia e Venezuela',
          '18 copas e supercopas nacionais com classificação continental integrada',
        ],
      },
      {
        heading: 'Torneios CONMEBOL',
        entries: [
          'Copa Libertadores da América com 32 clubes, grupos e mata-mata',
          'Copa Sul-Americana e Recopa Sul-Americana com premiação em dólar/real',
          'Vagas distribuídas pelas ligas nacionais e campeões das copas domésticas',
        ],
      },
    ],
  },
  europa: {
    label: 'Europa',
    headline: 'Da 4ª divisão inglesa às noites de Champions League',
    summaryLine: '4 Divisões Inglesas · Top-5 + 9 Ligas · Copas Nacionais Atualizadas',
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
          'FA Cup, EFL Cup e o novo EFL Trophy (48 clubes em 16 grupos + final em Wembley)',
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
          'Champions da Concacaf, AFC Champions League e Mundial de Clubes',
        ],
      },
      {
        heading: 'Seleções Nacionais',
        entries: [
          'Copa do Mundo de 48 seleções com fases de grupos e mata-mata completos',
          'Copa América, Eurocopa, Eliminatórias e amistosos em Data FIFA',
          'Convocação real dos atletas do universo do jogo e comando simultâneo',
        ],
      },
    ],
  },
};

const FAQ_ITEMS: Array<{ q: string; a: string }> = [
  {
    q: 'Se eu compartilhar o link do site com meus amigos, eles entram no meu save?',
    a: 'Não. O link oficial (/site) abre esta página pública de apresentação e download. Cada amigo cria o próprio login e senha no próprio celular ou computador e começa sua carreira do zero, com 5 espaços de save independentes. O seu progresso fica privado na sua conta e no seu dispositivo.',
  },
  {
    q: 'Como baixar e instalar o PATOFOOT no celular Android, iPhone ou PC?',
    a: 'No Android (Chrome ou Edge) e no PC/Mac (Chrome, Edge ou Brave), basta clicar em "Baixar / Instalar App" nesta página para instalar o jogo em tela cheia com ícone oficial. No iPhone ou iPad (Safari), toque em Compartilhar e selecione "Adicionar à Tela de Início".',
  },
  {
    q: 'O jogo é realmente gratuito e funciona sem internet depois de instalado?',
    a: 'Sim. Todos os 1.284 clubes, 32.384 jogadores, 118 ligas e copas oficiais, 200+ agentes livres reais e a Copa do Mundo de 48 seleções são 100% gratuitos. Após o primeiro acesso ou instalação, o app funciona offline e sincroniza na nuvem quando voltar a ter internet.',
  },
  {
    q: 'E se eu esquecer minha senha ou login depois de criar minha conta?',
    a: 'Na tela de entrada do jogo existe a opção "Esqueci minha senha ou login", permitindo recuperar seu nome de acesso pelo e-mail cadastrado ou redefinir sua senha com segurança.',
  },
  {
    q: 'Quantas carreiras posso manter ao mesmo tempo?',
    a: 'Cada jogador conta com 5 espaços independentes de carreira, salvamento automático configurável (a cada 10, 30 ou 60 minutos), backup em arquivo .json e suporte a 6 idiomas.',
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

  const inviteMessage = `Venha jogar PATOFOOT! Futebol Manager grátis com 1.284 clubes, 118 competições (27 estaduais, Libertadores, Champions, Copa Argentina 64 clubes, EFL Trophy), simulação 2D ao vivo e Copa do Mundo de 48 seleções. Baixe o app ou jogue no navegador: ${publicSiteUrl}`;
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(inviteMessage)}`;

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
          title: 'PATOFOOT – Futebol Manager Mundial',
          text: 'Baixe o app ou jogue PATOFOOT grátis: 1.284 clubes, 118 ligas e copas, simulação 2D ao vivo e Copa do Mundo de 48 seleções.',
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

  const activeScenario = HERO_SCENARIOS[heroScenario];
  const activeExperience =
    EXPERIENCE_TABS.find((t) => t.id === experienceTab) || EXPERIENCE_TABS[0];
  const activeFormation = FORMATION_DEMOS[formationDemo];
  const activeRegion = REGION_ATLAS[regionAtlas];

  return (
    <div className="min-h-[100dvh] overflow-x-clip bg-[#030712] text-slate-100 selection:bg-emerald-400/30 selection:text-white">
      {/* Top Bar: Strict 3-zone contract */}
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
            <button
              type="button"
              onClick={() => scrollToSection('compartilhar')}
              className="hover:text-white hover:underline underline-offset-8 decoration-emerald-400/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Convidar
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
        {/* 1. Hero Section — Stadium Atmosphere + Interactive Scenario Frame */}
        <section
          id="inicio"
          className="relative overflow-hidden border-b border-slate-800/70 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(56,189,248,0.08),transparent_50%)]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 pb-12 sm:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs sm:text-sm font-medium text-slate-400 mb-4">
                  Site Oficial PATOFOOT · Android, iPhone, PC e Web
                </p>

                <h1
                  className="font-display font-extrabold tracking-tight text-white leading-[1.04]"
                  style={{
                    fontSize: 'clamp(2.35rem, 4.3vw, 3.85rem)',
                    textWrap: 'balance',
                  }}
                >
                  Comande qualquer clube do planeta e faça história no gramado.
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  PATOFOOT reúne <strong className="text-white font-semibold">1.284 clubes</strong>,{' '}
                  <strong className="text-white font-semibold">32.384 jogadores</strong> e{' '}
                  <strong className="text-white font-semibold">118 competições oficiais</strong> —
                  dos 27 estaduais brasileiros às maiores ligas e copas da América, Europa e Copa do
                  Mundo, com simulação 2D ao vivo e acesso gratuito.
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

              {/* Right Column: Cinematic Stadium Frame + Interactive Matchnight Switcher */}
              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[340px] sm:min-h-[430px] rounded-2xl overflow-hidden border border-slate-800 bg-[#0b1220] flex flex-col justify-end">
                  {!heroImgFailed ? (
                    <img
                      src={heroMatchnightImg}
                      alt="Estádio lotado à noite sob refletores para a temporada mundial do PATOFOOT"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0b1220] to-emerald-950/60 flex items-center justify-center">
                      <PatoLogo size={96} className="border border-sky-400/40" />
                    </div>
                  )}

                  {/* Measured Contrast Scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/65 to-[#030712]/15" />

                  <div className="relative z-10 p-5 sm:p-7 flex flex-col gap-4">
                    {/* Interactive Scenario Tabs */}
                    <div
                      role="tablist"
                      aria-label="Destaques da temporada"
                      className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#030712]/80 backdrop-blur-sm border border-slate-700/70 self-start"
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

            {/* Full-width 4-Column Quantified Editorial Strip */}
            <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border-y border-slate-800/90 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/90 tabular-nums">
              <div className="py-5 px-2 sm:px-6">
                <div className="font-mono text-2xl sm:text-4xl font-bold text-white">1.284</div>
                <div className="text-xs sm:text-sm text-slate-400 mt-1.5">
                  Clubes jogáveis com elencos e estádios próprios
                </div>
              </div>
              <div className="py-5 px-2 sm:px-6">
                <div className="font-mono text-2xl sm:text-4xl font-bold text-white">32.384</div>
                <div className="text-xs sm:text-sm text-slate-400 mt-1.5">
                  Jogadores cadastrados + 200 agentes livres reais
                </div>
              </div>
              <div className="py-5 px-2 sm:px-6">
                <div className="font-mono text-2xl sm:text-4xl font-bold text-emerald-400">118</div>
                <div className="text-xs sm:text-sm text-slate-400 mt-1.5">
                  Ligas nacionais, estaduais, copas e continentais
                </div>
              </div>
              <div className="py-5 px-2 sm:px-6">
                <div className="font-mono text-2xl sm:text-4xl font-bold text-white">55</div>
                <div className="text-xs sm:text-sm text-slate-400 mt-1.5">
                  Países representados e Copa do Mundo de 48 seleções
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Interactive Experience Stage — "Por Dentro do Comando" */}
        <section id="experiencia" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-emerald-400 mb-2">
                Por dentro da gestão
              </p>
              <h2
                className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white"
                style={{ textWrap: 'balance' }}
              >
                Teste a prancheta e conheça cada pilar da carreira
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
                <div className="flex-1 p-5 sm:p-7 flex flex-col justify-between gap-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        Simulação interativa de esquema · Clique para reposicionar o time
                      </p>
                      <h4 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                        {activeFormation.name}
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
                          className={`px-3 py-1.5 rounded-md font-mono text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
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

                  {/* Interactive 2D Pitch Board */}
                  <div className="relative w-full aspect-[16/10] min-h-[240px] rounded-xl overflow-hidden border border-emerald-900/70 bg-gradient-to-b from-[#0a3622] via-[#0d462b] to-[#082d1c]">
                    <svg
                      viewBox="0 0 160 100"
                      className="w-full h-full block"
                      role="img"
                      aria-label={`Prancheta tática na formação ${activeFormation.name}`}
                    >
                      {/* Turf Stripes */}
                      <rect x="0" y="0" width="160" height="12.5" fill="rgba(255,255,255,0.035)" />
                      <rect x="0" y="25" width="160" height="12.5" fill="rgba(255,255,255,0.035)" />
                      <rect x="0" y="50" width="160" height="12.5" fill="rgba(255,255,255,0.035)" />
                      <rect x="0" y="75" width="160" height="12.5" fill="rgba(255,255,255,0.035)" />

                      {/* Pitch Markings */}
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
                        x="46"
                        y="79"
                        width="68"
                        height="16"
                        fill="none"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="0.7"
                      />

                      {/* 11 Compositor-Animated Tactical Nodes */}
                      {activeFormation.nodes.map((node, idx) => {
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
                              transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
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
                    </svg>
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
                        <div className="text-base font-bold text-sky-400">
                          {activeFormation.def}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">MEI</div>
                        <div className="text-base font-bold text-emerald-400">
                          {activeFormation.mei}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-slate-400">ATA</div>
                        <div className="text-base font-bold text-white">
                          {activeFormation.ata}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : experienceTab === 'mercado' ? (
                <div className="relative flex-1 min-h-[360px] flex flex-col justify-end">
                  {!warroomImgFailed ? (
                    <img
                      src={transferWarroomImg}
                      alt="Sala de diretoria e mercado da bola com vista para o estádio iluminado"
                      referrerPolicy="no-referrer"
                      onError={() => setWarroomImgFailed(true)}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-emerald-950/40" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/55 to-transparent" />
                  <div className="relative z-10 p-6 sm:p-8 grid grid-cols-3 gap-4 border-t border-slate-800/70 bg-[#030712]/60 backdrop-blur-sm font-mono tabular-nums">
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-white">200+</div>
                      <div className="font-sans text-xs text-slate-300 mt-0.5">
                        Agentes livres reais
                      </div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-emerald-400">Bosman</div>
                      <div className="font-sans text-xs text-slate-300 mt-0.5">
                        Pré-contrato e empréstimos
                      </div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-white">100%</div>
                      <div className="font-sans text-xs text-slate-300 mt-0.5">
                        Premiações no caixa
                      </div>
                    </div>
                  </div>
                </div>
              ) : experienceTab === 'calendario' ? (
                <div className="relative flex-1 min-h-[360px] flex flex-col justify-end">
                  {!dugoutImgFailed ? (
                    <img
                      src={dugoutMatchImg}
                      alt="Treinador à beira do gramado comandando a equipe sob refletores"
                      referrerPolicy="no-referrer"
                      onError={() => setDugoutImgFailed(true)}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-sky-950/40" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/55 to-transparent" />
                  <div className="relative z-10 p-6 sm:p-8 grid grid-cols-3 gap-4 border-t border-slate-800/70 bg-[#030712]/60 backdrop-blur-sm font-mono tabular-nums">
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-white">66h</div>
                      <div className="font-sans text-xs text-slate-300 mt-0.5">
                        Descanso mínimo real
                      </div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-emerald-400">48</div>
                      <div className="font-sans text-xs text-slate-300 mt-0.5">
                        Seleções na Copa
                      </div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-white">2027–38</div>
                      <div className="font-sans text-xs text-slate-300 mt-0.5">
                        Ciclos internacionais
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative flex-1 min-h-[360px] flex flex-col justify-end">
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
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/55 to-transparent" />
                  <div className="relative z-10 p-6 sm:p-8 grid grid-cols-3 gap-4 border-t border-slate-800/70 bg-[#030712]/60 backdrop-blur-sm font-mono tabular-nums">
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-white">5</div>
                      <div className="font-sans text-xs text-slate-300 mt-0.5">
                        Espaços de save
                      </div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-emerald-400">Offline</div>
                      <div className="font-sans text-xs text-slate-300 mt-0.5">
                        App instalável leve
                      </div>
                    </div>
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-white">6</div>
                      <div className="font-sans text-xs text-slate-300 mt-0.5">
                        Idiomas disponíveis
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 3. World Competitions Atlas + Trophy Stage Proof */}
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
              {/* Active Region Details */}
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
                    Galeria de conquistas & histórico por temporada
                  </p>
                  <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
                    Cada taça fica gravada no seu anuário
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Acompanhe artilheiros, campanhas, sala de troféus e convites de clubes maiores
                    conforme sua reputação como treinador cresce no mundo todo.
                  </p>
                  <div className="mt-4 pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-slate-300 font-mono tabular-nums">
                    <span>Série D ao Mundial</span>
                    <span>·</span>
                    <span>Tríplice Coroa</span>
                    <span>·</span>
                    <span>Copa do Mundo</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Download Hub & Share With Friends */}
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
                funcionamento offline, ou jogue instantaneamente pelo navegador.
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
                    memória pesada de loja. O jogo abre em modo app (tela cheia sem barra do
                    navegador), com ícone oficial e modo offline automático.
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
                      <span>Criação de conta individual com login, senha e recuperação</span>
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

        {/* 5. FAQ Accordion & Final Cinematic Conversion Stage */}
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
                    1.284 clubes · 118 competições · Acesso gratuito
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
            <span>PATOFOOT · Futebol Manager Mundial</span>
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
              onClick={() => scrollToSection('compartilhar')}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Convidar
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
