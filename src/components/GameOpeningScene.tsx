import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  ChevronRight,
  Globe2,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Trophy,
  Tv,
  Building2,
  SkipForward,
} from 'lucide-react';
import stadiumOpeningBg from '../assets/images/patofoot_stadium_opening_1796935458199.jpg';
import { VERIFIED_CLUB_CRESTS } from '../data/clubCrestsCatalog';
import { soundEngine } from '../services/soundEngine';
import { Club, GameSave } from '../types/game';
import { ClubCrest } from './ClubCrest';
import { PATOFOOT_LOGO_URL } from './PatoLogo';

interface GameOpeningSceneProps {
  savedCareer: GameSave | null;
  savedClub: Club | null;
  isHydratingSave: boolean;
  onEnterSavedCareer: () => void;
  onEnterTitleMenu: () => void;
}

interface OpeningChapter {
  id: string;
  indexLabel: string;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
  accentText: string;
  accentBar: string;
  icon: React.FC<{ className?: string }>;
}

const OPENING_CHAPTERS: OpeningChapter[] = [
  {
    id: 'world',
    indexLabel: '01',
    tag: 'UNIVERSO GLOBAL',
    title: '1.370 Clubes e 72 Ligas Reais',
    description:
      'Do Brasileirão Séries A, B, C e D e todos os 27 Estaduais às ligas da Europa, Américas, Ásia e África com escudos oficiais.',
    highlights: ['27 Estaduais Completos', '72 Ligas Jogáveis', '1.370 Escudos Oficiais'],
    accentText: 'text-emerald-300',
    accentBar: 'bg-emerald-400',
    icon: Globe2,
  },
  {
    id: 'matchday',
    indexLabel: '02',
    tag: 'DIA DE JOGO 2D',
    title: 'Motor Tático ao Vivo, Clima e VAR',
    description:
      'Veja sua equipe em campo com radar 2D minuto a minuto, ajustes de postura, bolas paradas, condições climáticas e revisão do VAR.',
    highlights: ['Radar Tático 2D', 'Clima & Altitude', 'Revisão do VAR'],
    accentText: 'text-sky-300',
    accentBar: 'bg-sky-400',
    icon: Tv,
  },
  {
    id: 'club',
    indexLabel: '03',
    tag: 'GESTÃO COMPLETA',
    title: 'Mercado, Base Sub-20 e Estádio',
    description:
      'Feche contratações e empréstimos, envie olheiros pelo mundo, promova joias da base com mentoria e expanda sua arena.',
    highlights: ['Janela & Lei Bosman', 'Academia Sub-20', 'Finanças & Arena'],
    accentText: 'text-amber-300',
    accentBar: 'bg-amber-400',
    icon: Building2,
  },
  {
    id: 'glory',
    indexLabel: '04',
    tag: 'GLÓRIA E SELEÇÕES',
    title: 'Copas Continentais e Copa do Mundo',
    description:
      'Conquiste Libertadores, Champions League, Mundial de Clubes e assuma uma das 48 seleções rumo ao título mundial.',
    highlights: ['118 Competições', 'Mundial de Clubes', '48 Seleções na Copa'],
    accentText: 'text-yellow-300',
    accentBar: 'bg-yellow-400',
    icon: Trophy,
  },
];

interface MarqueeClubBadge {
  id: string;
  label: string;
}

const MARQUEE_ROW_TOP: MarqueeClubBadge[] = [
  { id: 'fla', label: 'Flamengo' },
  { id: 'pal', label: 'Palmeiras' },
  { id: 'eu_rma', label: 'Real Madrid' },
  { id: 'eu_mci', label: 'Man City' },
  { id: 'bot', label: 'Botafogo' },
  { id: 'eu_bay', label: 'Bayern' },
  { id: 'boc', label: 'Boca Juniors' },
  { id: 'sao', label: 'São Paulo' },
  { id: 'eu_bar', label: 'Barcelona' },
  { id: 'eu_ars', label: 'Arsenal' },
  { id: 'int', label: 'Internacional' },
  { id: 'wl_sau_hil', label: 'Al-Hilal' },
];

const MARQUEE_ROW_BOTTOM: MarqueeClubBadge[] = [
  { id: 'cor', label: 'Corinthians' },
  { id: 'eu_liv', label: 'Liverpool' },
  { id: 'gre', label: 'Grêmio' },
  { id: 'eu_psg', label: 'PSG' },
  { id: 'cru', label: 'Cruzeiro' },
  { id: 'eu_int', label: 'Inter de Milão' },
  { id: 'riv', label: 'River Plate' },
  { id: 'cam', label: 'Atlético-MG' },
  { id: 'eu_che', label: 'Chelsea' },
  { id: 'bah', label: 'Bahia' },
  { id: 'wl_usa_mia', label: 'Inter Miami' },
  { id: 'wl_egy_ahl', label: 'Al Ahly' },
];

const CHAPTER_DURATION_MS = 3800;

const MarqueeCrestTile: React.FC<{ item: MarqueeClubBadge }> = ({ item }) => {
  const [failed, setFailed] = useState(false);
  const url = VERIFIED_CLUB_CRESTS[item.id];

  if (!url || failed) return null;

  return (
    <div
      className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/95 border border-white/25 p-1.5 flex items-center justify-center shrink-0 shadow-md"
      title={item.label}
    >
      <img
        src={url}
        alt={item.label}
        loading="eager"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain select-none pointer-events-none"
      />
    </div>
  );
};

export const GameOpeningScene: React.FC<GameOpeningSceneProps> = ({
  savedCareer,
  savedClub,
  isHydratingSave,
  onEnterSavedCareer,
  onEnterTitleMenu,
}) => {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const activeChapter = OPENING_CHAPTERS[activeChapterIdx] || OPENING_CHAPTERS[0];

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveChapterIdx((prev) => (prev + 1) % OPENING_CHAPTERS.length);
    }, CHAPTER_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying]);

  const handleSelectChapter = useCallback((idx: number) => {
    soundEngine.playClick();
    setActiveChapterIdx(idx);
    setIsAutoPlaying(false);
  }, []);

  const triggerExit = useCallback((target: 'career' | 'title') => {
    if (isExiting) return;
    setIsExiting(true);
    soundEngine.playOpeningFanfare();
    window.setTimeout(() => {
      if (target === 'career') {
        onEnterSavedCareer();
      } else {
        onEnterTitleMenu();
      }
    }, 180);
  }, [isExiting, onEnterSavedCareer, onEnterTitleMenu]);

  const hasSavedCareer = Boolean(savedCareer && savedClub);

  const handlePrimaryAction = useCallback(() => {
    triggerExit(hasSavedCareer ? 'career' : 'title');
  }, [hasSavedCareer, triggerExit]);

  const handleSkipAction = useCallback(() => {
    triggerExit(hasSavedCareer ? 'career' : 'title');
  }, [hasSavedCareer, triggerExit]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handlePrimaryAction();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleSkipAction();
      } else if (e.key === 'ArrowRight') {
        setIsAutoPlaying(false);
        setActiveChapterIdx((prev) => (prev + 1) % OPENING_CHAPTERS.length);
      } else if (e.key === 'ArrowLeft') {
        setIsAutoPlaying(false);
        setActiveChapterIdx((prev) => (prev - 1 + OPENING_CHAPTERS.length) % OPENING_CHAPTERS.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePrimaryAction, handleSkipAction]);

  const rowTopDoubled = useMemo(() => [...MARQUEE_ROW_TOP, ...MARQUEE_ROW_TOP], []);
  const rowBottomDoubled = useMemo(() => [...MARQUEE_ROW_BOTTOM, ...MARQUEE_ROW_BOTTOM], []);

  const ChapterIcon = activeChapter.icon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Abertura oficial do PATOFOOT 2026"
      className={`fixed inset-0 z-50 bg-[#050811] text-slate-100 flex flex-col justify-between overflow-x-hidden overflow-y-auto select-none transition-opacity duration-200 ${
        isExiting ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Stadium Background Layer */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {!bgFailed && (
          <img
            src={stadiumOpeningBg}
            alt=""
            aria-hidden="true"
            onError={() => setBgFailed(true)}
            className="w-full h-full object-cover object-top opacity-45 scale-[1.03]"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050811] via-[#050811]/88 to-[#050811]/55" />
        <div className="absolute inset-0 opacity-75 patofoot-opening-ambient" />
      </div>

      {/* Top Broadcast Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-[max(0.85rem,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 text-[11px] font-bold tracking-[0.2em] uppercase text-slate-300/90">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate">PATOFOOT 2026 · TEMPORADA OFICIAL</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setIsAutoPlaying((prev) => !prev);
            }}
            aria-label={isAutoPlaying ? 'Pausar apresentação' : 'Retomar apresentação'}
            className="min-h-[44px] px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            {isAutoPlaying ? (
              <Pause className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            )}
            <span className="hidden sm:inline">{isAutoPlaying ? 'Pausar' : 'Reproduzir'}</span>
          </button>

          <button
            type="button"
            onClick={handleSkipAction}
            className="min-h-[44px] px-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <span>Pular Abertura</span>
            <SkipForward className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        </div>
      </header>

      {/* Centerpiece Showcase */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-5 flex-1 flex flex-col justify-center gap-5 sm:gap-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Brand Crest + Name + Core Figures */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left patofoot-intro-rise">
            <div className="relative mb-4 sm:mb-5">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-3xl opacity-75 blur-xl patofoot-opening-crest-glow"
              />
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-2xl bg-black border-2 border-emerald-400/50 shadow-2xl p-2 flex items-center justify-center overflow-hidden">
                {!logoFailed ? (
                  <img
                    src={PATOFOOT_LOGO_URL}
                    alt="Escudo oficial PATOFOOT 2026"
                    draggable={false}
                    onError={() => setLogoFailed(true)}
                    className="w-full h-full object-contain select-none"
                  />
                ) : (
                  <Trophy className="w-12 h-12 text-amber-400" />
                )}
              </div>
            </div>

            <div className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.26em] text-emerald-400 mb-1.5 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>SIMULADOR BRASILEIRO DE FUTEBOL MANAGER</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[0.98] text-balance">
              PATOFOOT{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300">
                2026
              </span>
            </h1>

            <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Assuma a prancheta, comande vestiários reais e leve seu clube ou seleção do Estadual ao topo do mundo.
            </p>

            {/* Unboxed Stats Row */}
            <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1.5 text-xs sm:text-sm font-semibold text-slate-200 tabular-nums">
              <span>
                <strong className="text-emerald-300 font-extrabold">1.370</strong> Clubes Oficiais
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span>
                <strong className="text-sky-300 font-extrabold">72</strong> Ligas
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span>
                <strong className="text-amber-300 font-extrabold">118</strong> Competições
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span>
                <strong className="text-yellow-300 font-extrabold">48</strong> Seleções
              </span>
            </div>
          </div>

          {/* Interactive 4-Chapter Game Highlights Deck */}
          <div className="lg:col-span-6 patofoot-intro-rise-delayed">
            <div className="rounded-2xl bg-slate-950/92 border border-slate-800/90 shadow-2xl overflow-hidden">
              {/* Chapter Tabs */}
              <div
                role="tablist"
                aria-label="Destaques do PATOFOOT 2026"
                className="grid grid-cols-4 border-b border-slate-800/90 bg-slate-900/70"
              >
                {OPENING_CHAPTERS.map((chapter, idx) => {
                  const isActive = idx === activeChapterIdx;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectChapter(idx)}
                      className={`min-h-[44px] px-2 py-2.5 flex flex-col items-center justify-center gap-0.5 text-center transition-colors cursor-pointer relative ${
                        isActive
                          ? 'bg-slate-950/90 text-white'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                      }`}
                    >
                      <span
                        className={`text-[11px] font-mono font-bold tabular-nums ${
                          isActive ? chapter.accentText : 'text-slate-500'
                        }`}
                      >
                        {chapter.indexLabel}
                      </span>
                      <span className="text-[11px] font-bold truncate max-w-full">
                        {chapter.id === 'world'
                          ? 'Clubes'
                          : chapter.id === 'matchday'
                          ? 'Jogo 2D'
                          : chapter.id === 'club'
                          ? 'Gestão'
                          : 'Troféus'}
                      </span>
                      {isActive && (
                        <span
                          className={`absolute bottom-0 inset-x-2 h-0.5 rounded-full ${chapter.accentBar}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Active Chapter Content */}
              <div role="tabpanel" className="p-4 sm:p-6">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div
                      className={`text-[11px] font-extrabold uppercase tracking-[0.2em] ${activeChapter.accentText}`}
                    >
                      {activeChapter.tag}
                    </div>
                    <h2 className="mt-1 font-display text-xl sm:text-2xl font-black text-white leading-snug">
                      {activeChapter.title}
                    </h2>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                    <ChapterIcon className={`w-5 h-5 ${activeChapter.accentText}`} />
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {activeChapter.description}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold text-slate-200">
                  {activeChapter.highlights.map((item, idx) => (
                    <React.Fragment key={item}>
                      {idx > 0 && (
                        <span className="text-slate-600" aria-hidden="true">
                          ·
                        </span>
                      )}
                      <span>{item}</span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Global Club Crests Ribbon */}
        <section aria-label="Escudos oficiais presentes no jogo" className="w-full overflow-hidden space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
            <span>Escudos Oficiais de Clubes do Mundo Inteiro</span>
            <span className="hidden sm:inline text-slate-500 tabular-nums">
              Brasil · Europa · Américas · Ásia · África
            </span>
          </div>

          <div className="relative overflow-hidden py-1">
            <div className="patofoot-marquee-left flex items-center gap-2.5 w-max">
              {rowTopDoubled.map((item, idx) => (
                <MarqueeCrestTile key={`top-${item.id}-${idx}`} item={item} />
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden py-1">
            <div className="patofoot-marquee-right flex items-center gap-2.5 w-max">
              {rowBottomDoubled.map((item, idx) => (
                <MarqueeCrestTile key={`bot-${item.id}-${idx}`} item={item} />
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Action Bar (Thumb-friendly on Mobile, Fast on PC) */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
        <div className="rounded-2xl bg-slate-950/92 border border-slate-800/90 p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {hasSavedCareer && savedClub ? (
              <>
                <ClubCrest club={savedClub} size="md" />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Carreira Pronta para Jogar
                  </div>
                  <div className="text-sm font-bold text-white truncate">
                    {savedClub.name} · Temporada {savedCareer?.currentSeasonYear}
                  </div>
                </div>
              </>
            ) : (
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-white">
                  {isHydratingSave
                    ? 'Preparando seus dados locais...'
                    : 'Tudo pronto para entrar em campo'}
                </div>
                <div className="text-[11px] text-slate-400">
                  Jogue no celular ou no PC · Pressione Enter para iniciar
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            {hasSavedCareer && (
              <button
                type="button"
                onClick={() => triggerExit('title')}
                className="min-h-[48px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs sm:text-sm font-bold text-slate-200 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <span>Menu Principal</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrimaryAction}
              className="min-h-[48px] px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 text-sm sm:text-base font-black shadow-lg shadow-emerald-500/25 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-all active:scale-[0.98]"
            >
              {hasSavedCareer && savedClub ? (
                <>
                  <span>Continuar · {savedClub.shortName}</span>
                  <ChevronRight className="w-5 h-5 shrink-0" />
                </>
              ) : (
                <>
                  <span>Entrar em Campo</span>
                  <ChevronRight className="w-5 h-5 shrink-0" />
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
