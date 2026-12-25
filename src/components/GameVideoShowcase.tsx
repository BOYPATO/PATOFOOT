import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from '../services/soundEngine';

export interface VideoChapter {
  id: string;
  number: string;
  title: string;
  summary: string;
  startSec: number;
  endSec: number;
}

export const INTRO_VIDEO_SRC = '/assets/patofoot-como-jogar.mp4';
export const INTRO_VIDEO_POSTER = '/assets/patofoot-como-jogar-poster.jpg';

export const INTRO_VIDEO_CHAPTERS: VideoChapter[] = [
  {
    id: 'visao-geral',
    number: '01',
    title: 'Visão Geral do Jogo',
    summary: '2.587 clubes, 95 ligas, 241 competições, 62.332 jogadores e 195 seleções.',
    startSec: 0,
    endSec: 7,
  },
  {
    id: 'escolher-clube',
    number: '02',
    title: 'Escolher ou Criar Clube',
    summary: 'Pastas por continente e modo Criar Meu Clube com escudo próprio.',
    startSec: 7,
    endSec: 15,
  },
  {
    id: 'tatica-mercado',
    number: '03',
    title: 'Tática, CT e Mercado',
    summary: 'Formação, bola parada, mentoria Sub-20, olheiros e finanças.',
    startSec: 15,
    endSec: 23,
  },
  {
    id: 'motor-2d',
    number: '04',
    title: 'Motor 2D, Clima e VAR',
    summary: 'Partidas ao vivo com chuva, altitude, revisão de VAR e mapa de chutes.',
    startSec: 23,
    endSec: 33,
  },
  {
    id: 'copas-selecoes',
    number: '05',
    title: 'Copas & 48 Seleções',
    summary: 'Libertadores (47), Sul-Americana (56), Champions (36) e Copa do Mundo.',
    startSec: 33,
    endSec: 41,
  },
  {
    id: 'comecar',
    number: '06',
    title: 'Comece Gratuitamente',
    summary: 'Sem cadastro obrigatório no navegador, Android ou iPhone.',
    startSec: 41,
    endSec: 48,
  },
];

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface GameVideoShowcaseProps {
  autoPlay?: boolean;
  compact?: boolean;
  onStartCareer?: () => void;
}

export const GameVideoShowcase: React.FC<GameVideoShowcaseProps> = ({
  autoPlay = false,
  compact = false,
  onStartCareer,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(48);
  const [hasEnded, setHasEnded] = useState<boolean>(false);

  const activeChapterIndex = Math.max(
    0,
    INTRO_VIDEO_CHAPTERS.findIndex(
      (ch, idx) =>
        currentTime >= ch.startSec &&
        (currentTime < ch.endSec || idx === INTRO_VIDEO_CHAPTERS.length - 1)
    )
  );
  const activeChapter = INTRO_VIDEO_CHAPTERS[activeChapterIndex] || INTRO_VIDEO_CHAPTERS[0];

  useEffect(() => {
    if (!autoPlay || !videoRef.current) return;
    const vid = videoRef.current;
    vid.muted = false;
    vid.play().catch(() => {
      // Autoplay with sound may be blocked by browser policy; keep poster play button ready
    });
  }, [autoPlay]);

  const handleTogglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    soundEngine.playClick();
    if (vid.paused || vid.ended) {
      if (vid.ended) {
        vid.currentTime = 0;
        setHasEnded(false);
      }
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  };

  const handleToggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    soundEngine.playClick();
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  const handleSeek = (nextSec: number, shouldPlay = true) => {
    const vid = videoRef.current;
    if (!vid) return;
    soundEngine.playClick();
    vid.currentTime = Math.max(0, Math.min(duration || 48, nextSec));
    setCurrentTime(vid.currentTime);
    setHasEnded(false);
    if (shouldPlay) {
      vid.play().catch(() => {});
    }
  };

  const handleFullscreen = () => {
    const el = videoRef.current || containerRef.current;
    if (!el) return;
    soundEngine.playClick();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      className={`grid grid-cols-1 ${
        compact ? 'lg:grid-cols-12 gap-5' : 'lg:grid-cols-12 gap-6 lg:gap-8'
      } items-stretch`}
    >
      {/* Left 8 cols: 16:9 HD Video Player Surface */}
      <div className="lg:col-span-8 flex flex-col bg-[#0C121B] border border-white/10 rounded-2xl overflow-hidden">
        <div className="relative aspect-video bg-[#04070B] group">
          <video
            ref={videoRef}
            src={INTRO_VIDEO_SRC}
            poster={INTRO_VIDEO_POSTER}
            playsInline
            preload="metadata"
            onClick={handleTogglePlay}
            onPlay={() => {
              setIsPlaying(true);
              setHasEnded(false);
            }}
            onPause={() => setIsPlaying(false)}
            onEnded={() => {
              setIsPlaying(false);
              setHasEnded(true);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => {
              if (e.currentTarget.duration && Number.isFinite(e.currentTarget.duration)) {
                setDuration(e.currentTarget.duration);
              }
            }}
            className="w-full h-full object-cover cursor-pointer"
          />

          {/* Initial / Paused Center Play Overlay */}
          {!isPlaying && (
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={hasEnded ? 'Assistir novamente' : 'Reproduzir vídeo de apresentação'}
              className="absolute inset-0 flex flex-col items-center justify-center bg-[#060A10]/45 hover:bg-[#060A10]/35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-400 hover:bg-emerald-300 text-slate-950 flex items-center justify-center shadow-2xl transition-transform group-hover:scale-105">
                {hasEnded ? (
                  <RotateCcw className="w-7 h-7 sm:w-8 sm:h-8" />
                ) : (
                  <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
                )}
              </span>
              <span className="mt-3 text-xs sm:text-sm font-semibold text-white tracking-wide">
                {hasEnded
                  ? 'Assistir apresentação novamente'
                  : 'Assistir apresentação · 48 segundos'}
              </span>
            </button>
          )}
        </div>

        {/* Clean Broadcast Control Bar */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#080D14] border-t border-white/10 space-y-2.5">
          {/* Interactive Progress Scrubber */}
          <div className="relative flex items-center">
            <input
              type="range"
              min={0}
              max={duration || 48}
              step={0.1}
              value={currentTime}
              onChange={(e) => handleSeek(parseFloat(e.target.value), isPlaying)}
              aria-label="Linha do tempo do vídeo"
              className="w-full h-1.5 accent-emerald-400 bg-white/15 rounded-lg cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{hasEnded ? 'Rever' : 'Reproduzir'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Ativar som' : 'Silenciar som'}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <span
                className="text-xs text-slate-300 tabular-nums whitespace-nowrap"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {formatClock(currentTime)} / {formatClock(duration)}
              </span>

              <span className="hidden sm:inline text-xs text-slate-500" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline text-xs text-emerald-300 font-medium truncate max-w-[220px]">
                {activeChapter.number}. {activeChapter.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={INTRO_VIDEO_SRC}
                download="patofoot-como-jogar.mp4"
                onClick={() => soundEngine.playClick()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Baixar MP4</span>
              </a>

              <button
                type="button"
                onClick={handleFullscreen}
                aria-label="Tela cheia"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="sr-only" aria-live="polite">
            Progresso do vídeo: {Math.round(progressPct)}%
          </div>
        </div>
      </div>

      {/* Right 4 cols: Interactive Chapter Index */}
      <div className="lg:col-span-4 bg-[#0C121B] border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10 text-xs text-slate-400">
            <span className="font-semibold text-slate-200">Capítulos do guia rápido</span>
            <span
              className="tabular-nums text-emerald-400 font-semibold"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              00:48
            </span>
          </div>

          <div className="space-y-1.5">
            {INTRO_VIDEO_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeChapterIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => handleSeek(chapter.startSec, true)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    isActive
                      ? 'bg-emerald-400/12 border-emerald-400/40 text-white'
                      : 'bg-transparent border-transparent hover:bg-white/5 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      <span
                        className={`mr-2 tabular-nums ${
                          isActive ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {chapter.number}.
                      </span>
                      {chapter.title}
                    </span>
                    <span
                      className={`text-[11px] tabular-nums shrink-0 ${
                        isActive ? 'text-emerald-300 font-bold' : 'text-slate-500'
                      }`}
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                    >
                      {formatClock(chapter.startSec)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-snug pl-6">{chapter.summary}</p>
                </button>
              );
            })}
          </div>
        </div>

        {onStartCareer && (
          <div className="pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onStartCareer();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Começar Nova Carreira</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface GameVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartCareer?: () => void;
}

export const GameVideoModal: React.FC<GameVideoModalProps> = ({
  isOpen,
  onClose,
  onStartCareer,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Vídeo de apresentação do PATOFOOT"
    >
      <div className="w-full max-w-6xl bg-[#060A10] border border-white/15 rounded-2xl overflow-hidden shadow-2xl my-auto">
        <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-400">
              Apresentação Oficial · 48 segundos
            </p>
            <h2
              className="text-xl sm:text-2xl font-extrabold text-white tracking-tight"
              style={{ fontFamily: "'Barlow Condensed', 'Outfit', sans-serif" }}
            >
              Como Jogar o PATOFOOT
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Fechar vídeo"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <GameVideoShowcase
            autoPlay
            compact
            onStartCareer={
              onStartCareer
                ? () => {
                    onClose();
                    onStartCareer();
                  }
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
};
