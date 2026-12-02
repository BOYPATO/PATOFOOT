import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Play,
  Share2,
  Smartphone,
} from 'lucide-react';
import heroStadiumImg from '../assets/images/site_editorial_hero_1796222384359.jpg';
import brazilStadiumImg from '../assets/images/site_hero_matchnight_1795960684468.jpg';
import southAmericaStadiumImg from '../assets/images/site_spotlight_southamerica_1796222384766.jpg';
import europeStadiumImg from '../assets/images/site_spotlight_europe_1796222386859.jpg';
import worldTrophyImg from '../assets/images/site_trophy_stage_1795960686503.jpg';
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

type RegionKey = 'brasil' | 'americasul' | 'europa' | 'mundo';
type InstallGuideTab = 'android' | 'ios' | 'desktop';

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
    label: 'Clubes reais',
    detail: 'Jogáveis do 1º ao 4º escalão',
  },
  {
    value: '72',
    label: 'Ligas oficiais',
    detail: '118 competições somando as copas',
  },
  {
    value: '33.466',
    label: 'Jogadores cadastrados',
    detail: 'Elencos atualizados + novas safras',
  },
  {
    value: '56 países',
    label: '48 seleções nacionais',
    detail: 'Clubes, Datas FIFA e Copa do Mundo',
  },
];

const REGION_SHOWCASES: Record<RegionKey, RegionShowcase> = {
  brasil: {
    id: 'brasil',
    tabLabel: 'Brasil',
    shortLabel: 'Brasil',
    clubsCount: '337 clubes',
    leaguesCount: '31 ligas · 4 grandes copas',
    headline: 'Pirâmide nacional completa e todos os 27 Estaduais',
    summary:
      'Assuma um gigante da Série A ou comece do zero em um clube estadual rumo à elite. Calendário 2027 atualizado com Supercopa Rei no Castelão, Estaduais com novos formatos e Copas Regionais.',
    image: brazilStadiumImg,
    imageAlt: 'Estádio brasileiro iluminado em noite de decisão no PATOFOOT',
    competitionsLabel: '337 clubes reais · 27 estados · Temporada 2027',
    primaryLeagues: [
      {
        name: 'Brasileirão Série A',
        detail: 'Pontos corridos · 38 rodadas · G6 Libertadores',
        clubs: '20 clubes',
      },
      {
        name: 'Brasileirão Série B',
        detail: 'Acesso à elite · 38 rodadas',
        clubs: '20 clubes',
      },
      {
        name: 'Brasileirão Série C',
        detail: 'Fase classificatória e quadrangular do acesso',
        clubs: '24 clubes',
      },
      {
        name: 'Brasileirão Série D',
        detail: 'Grupos regionais e mata-mata nacional',
        clubs: '96 clubes',
      },
      {
        name: '27 Campeonatos Estaduais',
        detail: 'Paulistão, Carioca, Mineiro, Gaúcho, Baiano, Potiguar, Pernambucano, Cearense e todos os demais estados',
        clubs: '177 clubes estaduais + elite',
      },
    ],
    cupsAndTournaments: [
      'Copa do Brasil em mata-mata nacional completo',
      'Supercopa Rei · 24 de janeiro (Flamengo x Palmeiras no Castelão)',
      'Copa do Nordeste e Copa Verde · 24 de março a 13 de junho',
      'Vagas reais para Libertadores e Copa Sul-Americana',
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
      'Dispute as principais ligas sul-americanas com elencos reais e encare noites decisivas de Libertadores, Sul-Americana e Recopa em estádios lotados por todo o continente.',
    image: southAmericaStadiumImg,
    imageAlt: 'Noite de futebol sul-americano em estádio lotado',
    competitionsLabel: '192 clubes reais · 9 ligas sul-americanas · CONMEBOL',
    primaryLeagues: [
      {
        name: 'Argentina · Liga Profesional & Copa',
        detail: 'River, Boca, Racing, Independiente, San Lorenzo e mais',
        clubs: '64 clubes',
      },
      {
        name: 'Colômbia · Categoría Primera A',
        detail: 'Atlético Nacional, Millonarios, América de Cali, Junior',
        clubs: '20 clubes',
      },
      {
        name: 'Peru · Liga 1',
        detail: 'Alianza Lima, Universitario, Sporting Cristal e rivais',
        clubs: '18 clubes',
      },
      {
        name: 'Uruguai · Chile · Equador · Bolívia',
        detail: 'Peñarol, Nacional, Colo-Colo, LDU, Independiente del Valle, Bolívar',
        clubs: '16 clubes cada',
      },
      {
        name: 'Venezuela e Paraguai',
        detail: 'Olimpia, Cerro Porteño, Libertad, Caracas e Deportivo Táchira',
        clubs: '14 e 12 clubes',
      },
    ],
    cupsAndTournaments: [
      'CONMEBOL Libertadores · fase de grupos e mata-mata',
      'CONMEBOL Copa Sul-Americana completa',
      'Recopa Sul-Americana entre os campeões continentais',
      'Classificação direta para o Mundial de Clubes e Intercontinental',
    ],
  },
  europa: {
    id: 'europa',
    tabLabel: 'Europa',
    shortLabel: 'Europa',
    clubsCount: '660 clubes',
    leaguesCount: '24 ligas · 14 copas · 4 competições UEFA',
    headline: 'Pirâmide inglesa de 4 divisões, Big-5 e noites de Champions',
    summary:
      'O maior bloco continental do jogo: 4 divisões completas na Inglaterra, 1ª e 2ª divisões nos cinco principais centros europeus, mais 10 ligas tradicionais e todas as competições da UEFA.',
    image: europeStadiumImg,
    imageAlt: 'Arena europeia moderna iluminada em noite de Champions League',
    competitionsLabel: '660 clubes reais · 24 ligas · UEFA Champions, Europa & Conference',
    primaryLeagues: [
      {
        name: 'Inglaterra · 4 Divisões Completas',
        detail: 'Premier League (20), Championship (24), League One (24) e League Two (24) + clubes de copa',
        clubs: '124 clubes',
      },
      {
        name: 'Espanha e Itália · 1ª e 2ª Divisões',
        detail: 'La Liga (20), La Liga 2 (22), Serie A (20) e Serie B (20) + copas nacionais',
        clubs: '113 clubes',
      },
      {
        name: 'Alemanha e França · 1ª e 2ª Divisões',
        detail: 'Bundesliga (18), 2. Bundesliga (18), Ligue 1 (18) e Ligue 2 (18) + copas',
        clubs: '120 clubes',
      },
      {
        name: 'Portugal, Holanda, Bélgica e Turquia',
        detail: 'Primeira Liga, Eredivisie, Pro League e Süper Lig com copas nacionais',
        clubs: '134 clubes',
      },
      {
        name: 'Escócia, Grécia, Suíça, Nórdicos & Especiais',
        detail: 'Premiership, Super League, Noruega, Suécia, Dinamarca, Áustria, Rep. Tcheca, Polônia e mais',
        clubs: '169 clubes',
      },
    ],
    cupsAndTournaments: [
      'UEFA Champions League, Europa League, Conference League e Supercopa',
      'FA Cup, EFL Cup e EFL Trophy de 48 clubes na Inglaterra',
      'Copa del Rey, Coppa Italia, DFB-Pokal e Coupe de France',
      '14 copas nacionais europeias com vagas continentais reais',
    ],
  },
  mundo: {
    id: 'mundo',
    tabLabel: 'Mundo & Seleções',
    shortLabel: 'Mundo & Seleções',
    clubsCount: '144 clubes · 48 seleções',
    leaguesCount: '8 ligas internacionais · Copa do Mundo',
    headline: 'América do Norte, Ásia, África e o sonho da Copa do Mundo',
    summary:
      'Explore mercados globais em alta — da MLS e Arábia Saudita ao Japão e futebol africano — e assuma qualquer uma das 48 seleções em ciclos completos até a taça mundial.',
    image: worldTrophyImg,
    imageAlt: 'Palco de premiação e troféu internacional no PATOFOOT',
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
        detail: 'Al Ahly, Zamalek, Wydad, Raja e elite do futebol africano',
        clubs: '34 clubes',
      },
      {
        name: 'Rússia · Premier Liga',
        detail: 'Zenit, Spartak, CSKA, Krasnodar e clubes tradicionais',
        clubs: '16 clubes',
      },
      {
        name: '48 Seleções Nacionais Jogáveis',
        detail: 'Brasil, Argentina, França, Inglaterra, Espanha, Alemanha, Portugal e mais 41 seleções',
        clubs: '48 seleções',
      },
    ],
    cupsAndTournaments: [
      'Copa do Mundo de 48 seleções com Eliminatórias em Datas FIFA',
      'Copa América e Eurocopa sincronizadas ao calendário',
      'CONCACAF Champions Cup e AFC Champions League',
      'Mundial de Clubes da FIFA e Copa Intercontinental',
    ],
  },
};

const REGION_ORDER: RegionKey[] = ['brasil', 'americasul', 'europa', 'mundo'];

const GAME_HIGHLIGHTS = [
  {
    number: '01',
    title: 'Partidas 2D ao vivo com decisão na beira do campo',
    description:
      'Acompanhe cada jogada no campo 2D com som de estádio, ajuste formação e mentalidade em tempo real, faça substituições decisivas e mude o rumo do placar.',
    meta: 'Campo 2D interativo · Tática em tempo real · Áudio de estádio',
    featured: true,
  },
  {
    number: '02',
    title: 'Carreiras infinitas com jovens todo ano e aposentadorias reais',
    description:
      'A cada nova temporada, 42 jovens promessas Sub-20 entram no mercado livre para qualquer clube contratar, enquanto jogadores a partir dos 35 anos encerram a carreira naturalmente.',
    meta: '+42 promessas Sub-20/ano · Aposentadorias orgânicas 35+',
    featured: true,
  },
  {
    number: '03',
    title: 'Comando duplo de clube e seleção nacional',
    description:
      'Construa sua história em um clube e aceite convites para treinar uma das 48 seleções em Datas FIFA sincronizadas — sem interromper sua carreira de clube.',
    meta: '48 seleções · Convocações reais · Copa do Mundo',
    featured: false,
  },
  {
    number: '04',
    title: 'Mercado da bola, categorias de base e finanças',
    description:
      'Negocie contratações, empréstimos, salários e multas, promova joias da base, gerencie patrocínios e expanda a capacidade do seu estádio.',
    meta: 'Transferências · Base · Finanças e estádio',
    featured: false,
  },
  {
    number: '05',
    title: '6 desafios rápidos e galeria de troféus compartilhável',
    description:
      'Comece em segundos em cenários prontos — da Série D à Champions ou Copa do Mundo — e gere cartões oficiais das suas conquistas para compartilhar.',
    meta: '6 desafios prontos · Ranking global · Cartões de conquistas',
    featured: false,
  },
  {
    number: '06',
    title: '100% gratuito, leve e pronto para jogar offline',
    description:
      'Roda instantaneamente no navegador e pode ser instalado como aplicativo no Android, iPhone ou PC, com salvamento automático no aparelho e na nuvem.',
    meta: 'Gratuito · App instalável (PWA) · Save local e nuvem',
    featured: false,
  },
];

const INSTALL_GUIDES: Record<InstallGuideTab, { label: string; steps: string[] }> = {
  android: {
    label: 'Android',
    steps: [
      'Abra este site no Google Chrome e toque em "Instalar App" ou no menu (⋮).',
      'Selecione "Instalar aplicativo" ou "Adicionar à tela inicial".',
      'O ícone do PATOFOOT aparece na sua tela para jogar em tela cheia.',
    ],
  },
  ios: {
    label: 'iPhone / iPad',
    steps: [
      'Abra no Safari e toque no ícone Compartilhar na barra inferior.',
      'Role o menu e escolha "Adicionar à Tela de Início".',
      'Toque em "Adicionar" para abrir o jogo como aplicativo.',
    ],
  },
  desktop: {
    label: 'Computador',
    steps: [
      'No Chrome ou Edge, clique no botão "Instalar App" ou no ícone de instalação na barra de endereços.',
      'Confirme a instalação para criar um atalho dedicado no Windows, Mac ou Linux.',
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
  onResumeCareerDirect,
}) => {
  const { isInstalled, isIOS, isInstallable, promptInstall } = usePWAInstall();
  const [activeRegion, setActiveRegion] = useState<RegionKey>('brasil');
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
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?view=site`
      : 'https://patofoot.app/?view=site';
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(
    `Conheça o PATOFOOT 2027: 1.333 clubes reais, 72 ligas oficiais (Brasil, América do Sul, Europa e Mundo) e 48 seleções para jogar grátis: ${shareUrl}`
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

  const handleSelectRegion = (region: RegionKey) => {
    soundEngine.playClick();
    setActiveRegion(region);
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
          text: '1.333 clubes reais, 72 ligas (Brasil, América do Sul, Europa e Mundo) e 48 seleções.',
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

  return (
    <div
      className="min-h-screen bg-[#F7F8F5] text-slate-900 selection:bg-emerald-600 selection:text-white"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      {/* Top Bar — Strictly 3 Zones */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#topo"
            className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-md"
            style={{ fontFamily: "'Outfit', system-ui, sans-serif" }}
          >
            <PatoLogo size={26} />
            <span>PATOFOOT</span>
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#numeros"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Números
            </a>
            <a
              href="#ligas"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Ligas
            </a>
            <a
              href="#destaques"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Destaques
            </a>
            <a
              href="#baixar-app"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Baixar
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrimaryPlay}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{hasSavedCareer ? 'Continuar' : 'Jogar Agora'}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="topo">
        {/* Hero — Full-Bleed Stadium Visual + Clear Value Proposition */}
        <section className="relative overflow-hidden bg-[#080D16] text-white">
          <div className="absolute inset-0">
            {!failedImages.hero ? (
              <img
                src={heroStadiumImg}
                alt="Estádio lotado sob refletores ao entardecer no PATOFOOT"
                referrerPolicy="no-referrer"
                onError={() => markImageFailed('hero')}
                className="w-full h-full object-cover object-center opacity-70"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#0B1726] to-emerald-950" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#080D16]/95 via-[#080D16]/78 to-[#080D16]/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080D16] via-transparent to-[#080D16]/45" />
          </div>

          <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28 lg:py-32">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-emerald-300/95 tracking-wide mb-5">
                Edição 2027 · Futebol Manager Mundial · Gratuito
              </p>

              <h1
                className="font-extrabold tracking-tight text-white leading-[1.06] mb-6"
                style={{
                  fontFamily: "'Outfit', system-ui, sans-serif",
                  fontSize: 'clamp(2.35rem, 5vw, 4.15rem)',
                  textWrap: 'balance',
                }}
              >
                Todo o futebol do planeta no comando do seu clube.
              </h1>

              <p className="text-base sm:text-lg text-slate-200/90 leading-relaxed max-w-xl mb-9">
                Escolha qualquer um dos 1.333 clubes reais em 72 ligas oficiais e 56 países — dos
                27 Estaduais do Brasil e da Libertadores à Premier League, Champions League e Copa
                do Mundo.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handlePrimaryPlay}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080D16] cursor-pointer"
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

                {hasSavedCareer ? (
                  <button
                    type="button"
                    onClick={handleStartNew}
                    className="inline-flex items-center gap-2 px-4 py-3.5 text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Nova carreira</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <a
                    href="#ligas"
                    className="inline-flex items-center gap-2 px-4 py-3.5 text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Ver ligas e clubes</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Numbers Band — Monumental Scale Proof */}
        <section id="numeros" className="bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-slate-200">
              {CORE_STATS.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={idx === 0 ? 'lg:pr-8' : 'lg:px-8'}
                >
                  <div
                    className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-slate-950 tabular-nums leading-none mb-2"
                    style={{ fontFamily: "'Outfit', system-ui, sans-serif" }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mb-1">
                    {stat.label}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-500 leading-snug">
                    {stat.detail}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* World Leagues Showcase — Brazil, South America, Europe, Rest of World */}
        <section id="ligas" className="py-20 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold text-emerald-700 mb-2">
                  Ligas e competições oficiais
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight"
                  style={{
                    fontFamily: "'Outfit', system-ui, sans-serif",
                    textWrap: 'balance',
                  }}
                >
                  Do futebol brasileiro às grandes ligas da América do Sul e da Europa
                </h2>
              </div>

              {/* Clean Segmented Control for Regions */}
              <div
                role="tablist"
                aria-label="Selecionar continente"
                className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/75 rounded-lg self-start lg:self-auto"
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
                      className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                        isActive
                          ? 'bg-white text-slate-950 shadow-sm'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {item.tabLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Featured Region Panel — Single Elevation Surface */}
            <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden">
              {/* Visual Header Banner */}
              <div className="relative aspect-[16/8] sm:aspect-[16/6] bg-slate-950 overflow-hidden">
                {!failedImages[currentRegion.id] ? (
                  <img
                    src={currentRegion.image}
                    alt={currentRegion.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(currentRegion.id)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#080D16]/90 via-[#080D16]/40 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
                  <div className="max-w-2xl">
                    <p className="text-xs sm:text-sm font-medium text-emerald-300 mb-1.5">
                      {currentRegion.competitionsLabel}
                    </p>
                    <h3
                      className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight"
                      style={{
                        fontFamily: "'Outfit', system-ui, sans-serif",
                        textWrap: 'balance',
                      }}
                    >
                      {currentRegion.headline}
                    </h3>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <div
                      className="text-2xl sm:text-3xl font-extrabold tabular-nums text-white leading-none"
                      style={{ fontFamily: "'Outfit', system-ui, sans-serif" }}
                    >
                      {currentRegion.clubsCount}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-300 mt-1">
                      {currentRegion.leaguesCount}
                    </div>
                  </div>
                </div>
              </div>

              {/* Structured Two-Column League Directory */}
              <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-7">
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                    {currentRegion.summary}
                  </p>
                  <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
                    {currentRegion.primaryLeagues.map((league) => (
                      <div
                        key={league.name}
                        className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-6"
                      >
                        <div>
                          <div className="text-sm sm:text-base font-semibold text-slate-950">
                            {league.name}
                          </div>
                          <div className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
                            {league.detail}
                          </div>
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-emerald-700 tabular-nums whitespace-nowrap shrink-0">
                          {league.clubs}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:pl-10 flex flex-col justify-between gap-8">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-950 mb-4">
                      Copas e torneios em destaque
                    </h4>
                    <ul className="space-y-3.5 text-sm text-slate-600 leading-relaxed">
                      {currentRegion.cupsAndTournaments.map((cup) => (
                        <li key={cup} className="pb-3.5 border-b border-slate-100 last:border-b-0 last:pb-0">
                          {cup}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80">
                    <button
                      type="button"
                      onClick={handleStartNew}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition-colors cursor-pointer"
                    >
                      <span>Escolher um clube em {currentRegion.shortLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Global Footprint Summary Strip — All 4 Regions Visible Together */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {REGION_ORDER.map((key) => {
                const region = REGION_SHOWCASES[key];
                const isSelected = activeRegion === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectRegion(key)}
                    className={`text-left p-5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                      isSelected
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'bg-white text-slate-900 border-slate-200/90 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`text-xs font-medium mb-1.5 ${
                        isSelected ? 'text-emerald-300' : 'text-slate-500'
                      }`}
                    >
                      {region.shortLabel}
                    </div>
                    <div
                      className="text-xl font-extrabold tabular-nums tracking-tight"
                      style={{ fontFamily: "'Outfit', system-ui, sans-serif" }}
                    >
                      {region.clubsCount}
                    </div>
                    <div
                      className={`text-xs mt-1 ${
                        isSelected ? 'text-slate-300' : 'text-slate-500'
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

        {/* Core Game Highlights — Editorial Numbered Asymmetric Grid */}
        <section id="destaques" className="bg-white border-t border-slate-200 py-20 sm:py-24">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-14">
              <p className="text-sm font-semibold text-emerald-700 mb-2">
                O que diferencia o jogo
              </p>
              <h2
                className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight mb-4"
                style={{
                  fontFamily: "'Outfit', system-ui, sans-serif",
                  textWrap: 'balance',
                }}
              >
                Profundidade de manager clássico, rapidez para jogar em qualquer hora
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Cada sistema foi feito para entregar carreiras longas, realistas e emocionantes —
                sem menus lentos e sem pagar nada para jogar.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
              {GAME_HIGHLIGHTS.filter((item) => item.featured).map((item) => (
                <article
                  key={item.number}
                  className="bg-[#F7F8F5] border border-slate-200/90 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
                >
                  <div>
                    <div className="flex items-baseline gap-3 mb-3">
                      <span
                        className="text-sm font-bold text-emerald-700 tabular-nums"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {item.number}.
                      </span>
                      <h3
                        className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 leading-snug"
                        style={{ fontFamily: "'Outfit', system-ui, sans-serif" }}
                      >
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <p className="text-xs font-medium text-slate-500">{item.meta}</p>
                </article>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
              {GAME_HIGHLIGHTS.filter((item) => !item.featured).map((item) => (
                <article
                  key={item.number}
                  className="pt-6 border-t border-slate-200 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-baseline gap-3 mb-2.5">
                      <span
                        className="text-sm font-bold text-emerald-700 tabular-nums"
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {item.number}.
                      </span>
                      <h3
                        className="text-lg sm:text-xl font-bold tracking-tight text-slate-950 leading-snug"
                        style={{ fontFamily: "'Outfit', system-ui, sans-serif" }}
                      >
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <p className="text-xs font-medium text-slate-500">{item.meta}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Download, Play & Share Conversion Block */}
        <section
          id="baixar-app"
          className="bg-[#0A0F1A] text-white py-20 sm:py-24"
        >
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-7">
                <p className="text-sm font-medium text-emerald-400 mb-3">
                  Navegador · Android · iPhone · Computador
                </p>
                <h2
                  className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight mb-5"
                  style={{
                    fontFamily: "'Outfit', system-ui, sans-serif",
                    textWrap: 'balance',
                  }}
                >
                  Entre em campo agora ou instale no seu aparelho
                </h2>
                <p className="text-base text-slate-300 leading-relaxed max-w-xl mb-8">
                  Jogue instantaneamente sem cadastro obrigatório, ou instale o aplicativo leve
                  direto do navegador para abrir em tela cheia e continuar suas temporadas mesmo
                  offline.
                </p>

                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handlePrimaryPlay}
                    className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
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
                    <div className="flex items-center gap-1 p-1 bg-white/10 rounded-lg w-fit mb-4">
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

              {/* Share Panel */}
              <div
                id="compartilhar"
                className="lg:col-span-5 lg:border-l lg:border-white/10 lg:pl-10"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-white mb-2">
                  <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Convide amigos para jogar</span>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">
                  Compartilhe o link oficial do PATOFOOT no WhatsApp ou copie o endereço para
                  disputar quem conquista mais títulos e sobe no ranking global.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <PatoLogo size={22} />
            <span
              className="text-sm font-extrabold tracking-tight text-slate-950"
              style={{ fontFamily: "'Outfit', system-ui, sans-serif" }}
            >
              PATOFOOT
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-500">
              Edição 2027 · 1.333 clubes · 72 ligas · 48 seleções
            </span>
          </div>

          <div className="flex items-center gap-6 text-xs font-medium text-slate-500">
            <a href="#numeros" className="hover:text-slate-900 transition-colors">
              Números
            </a>
            <a href="#ligas" className="hover:text-slate-900 transition-colors">
              Ligas
            </a>
            <a href="#destaques" className="hover:text-slate-900 transition-colors">
              Destaques
            </a>
            <button
              type="button"
              onClick={handlePrimaryPlay}
              className="text-emerald-700 hover:text-emerald-800 font-semibold transition-colors cursor-pointer"
            >
              Abrir jogo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
