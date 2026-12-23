import React, { useMemo, useState } from 'react';
import {
  Club,
  YouthAcademyBoy,
  YouthCategoryDivision,
  YouthTrainingFocus,
} from '../types/game';
import {
  MIN_YOUTH_PROMOTION_AGE,
  YOUTH_TRAINING_FOCUSES,
  canPromoteYouthBoy,
  computeYouthBirthDate,
  getYouthBoyTrainingRate,
  getYouthCategoryDivisionLabel,
  resolveYouthCategory,
} from '../utils/youthAcademyEngine';
import { resolvePlayerAttributes } from '../utils/playerAttributesEngine';
import { formatPlayerNationalityFull } from '../utils/nationalityUtils';
import { ClubCrest } from './ClubCrest';
import { soundEngine } from '../services/soundEngine';
import { X, Lock, UserPlus, Trash2, ArrowRightLeft, Star } from 'lucide-react';

interface YouthPlayerProfileModalProps {
  boy: YouthAcademyBoy | null;
  userClub: Club;
  seasonYear: number;
  onClose: () => void;
  onMoveCategory: (boyId: string, target: YouthCategoryDivision) => void;
  onToggleEvaluation: (boyId: string) => void;
  onPromoteBoy: (boy: YouthAcademyBoy) => void;
  onReleaseBoy: (boyId: string) => void;
  onSetBoyFocus?: (boyId: string, focus: YouthTrainingFocus | 'PADRAO') => void;
}

const ROLE_FULL_LABEL: Record<string, string> = {
  GOL: 'Goleiro',
  ZAG: 'Zagueiro',
  LAT: 'Lateral',
  VOL: 'Volante',
  MEI: 'Meia',
  ATA: 'Atacante',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function toScale20(val: number): number {
  const clamped = Math.max(20, Math.min(99, val));
  return Math.max(1, Math.min(20, Math.round((clamped / 99) * 20)));
}

export const YouthPlayerProfileModal: React.FC<YouthPlayerProfileModalProps> = ({
  boy,
  userClub,
  seasonYear,
  onClose,
  onMoveCategory,
  onToggleEvaluation,
  onPromoteBoy,
  onReleaseBoy,
  onSetBoyFocus,
}) => {
  const [confirmRelease, setConfirmRelease] = useState(false);

  const attrs = useMemo(() => {
    if (!boy) return null;
    const raw = resolvePlayerAttributes(boy.player);
    const isGk = boy.player.detailedRole === 'GOL';
    if (isGk) {
      return [
        { label: 'Reflexo', value: toScale20(raw.defending + 2) },
        { label: 'Posicionamento', value: toScale20(raw.physical) },
        { label: 'Passe', value: toScale20(raw.passing) },
        { label: 'Segurança', value: toScale20(raw.defending) },
        { label: 'Saída do gol', value: toScale20(raw.pace + 4) },
      ];
    }
    return [
      { label: 'Técnica', value: toScale20((raw.passing + raw.shooting) / 2 + 2) },
      { label: 'Passe', value: toScale20(raw.passing) },
      { label: 'Finalização', value: toScale20(raw.shooting) },
      { label: 'Defesa', value: toScale20(raw.defending) },
      { label: 'Velocidade', value: toScale20(raw.pace) },
    ];
  }, [boy]);

  if (!boy || !attrs) return null;

  const p = boy.player;
  const pot = p.potential || p.overall + 8;
  const margin = Math.max(0, pot - p.overall);
  const category = resolveYouthCategory(boy);
  const categoryLabel = getYouthCategoryDivisionLabel(category);
  const targetCategory: YouthCategoryDivision = category === 'U17' ? 'U20' : 'U17';
  const targetLabel = getYouthCategoryDivisionLabel(targetCategory);
  const eligibility = canPromoteYouthBoy(boy);
  const progress = Math.min(100, Math.floor(p.trainingProgress || 0));
  const matches = boy.youthMatches ?? 0;
  const minutes = boy.youthMinutes ?? 0;
  const minPerMatch = matches > 0 ? `${Math.round(minutes / matches)}'` : '—';
  const ratingAvg = matches > 0 && boy.youthRatingAvg ? boy.youthRatingAvg.toFixed(1) : '—';
  const condition = boy.youthCondition ?? 100;
  const morale = boy.youthMorale ?? 68;
  const birthDate = computeYouthBirthDate(boy, seasonYear);
  const contractEndYear = seasonYear + (p.contractYears || 2);
  const trainRate = getYouthBoyTrainingRate(userClub, boy);
  const activeCollectiveFocus = userClub.youthAcademy?.trainingFocus || 'EQUILIBRADO';
  const activeFocusMeta =
    YOUTH_TRAINING_FOCUSES.find((f) => f.id === activeCollectiveFocus) || YOUTH_TRAINING_FOCUSES[0];

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Perfil da base: ${p.name}`}
        className="w-full max-w-4xl bg-[#14171b] border border-white/[0.1] border-t-[3px] border-t-[#d4f35c] rounded-2xl shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hero */}
        <div className="p-5 sm:p-6 bg-gradient-to-b from-[#1a1f24] to-[#14171b] border-b border-white/[0.07]">
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {/* Portrait / Initials Card */}
            <div className="w-28 h-36 sm:w-32 sm:h-40 rounded-xl bg-gradient-to-b from-[#252b31] to-[#14171b] border border-white/[0.1] flex flex-col items-center justify-center shrink-0 relative overflow-hidden">
              <div className="w-14 h-14 rounded-full bg-white/[0.07] border border-white/[0.1] flex items-center justify-center mb-1.5">
                <span className="text-xl font-extrabold tracking-tight text-slate-200 font-display">
                  {getInitials(p.name)}
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">{categoryLabel}</span>
              <span className="text-[10px] text-[#d4f35c] font-semibold mt-0.5 truncate max-w-[90%]">
                {boy.potentialTier}
              </span>
            </div>

            {/* Identity & Big Metrics */}
            <div className="flex-1 min-w-0 w-full">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <ClubCrest club={userClub} size="xs" />
                    <span className="font-semibold tracking-wide text-[#d4f35c] uppercase text-[10px]">
                      Centro de Formação · Perfil
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{userClub.name}</div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-display truncate">
                    {p.name}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>{ROLE_FULL_LABEL[p.detailedRole] || p.detailedRole}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{p.age} anos</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatPlayerNationalityFull(p, userClub.country)}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/[0.1] text-xs font-bold text-slate-200 whitespace-nowrap">
                    {categoryLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onClose();
                    }}
                    aria-label="Fechar perfil"
                    className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 mt-3">
                <span className="px-2.5 py-0.5 rounded bg-[#d4f35c] text-[#0b0d0f] font-mono text-xs font-black tracking-wide">
                  {p.detailedRole}
                </span>
                <span className="text-xs text-slate-400">Posição principal</span>
                {boy.inEvaluation && (
                  <span className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1 ml-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    Em avaliação
                  </span>
                )}
              </div>

              {/* 3 Big Metrics */}
              <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-white/[0.07] tabular-nums">
                <div>
                  <div className="text-[11px] text-slate-400">Overall</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono leading-tight mt-0.5">
                    {p.overall}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Potencial</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#d4f35c] font-mono leading-tight mt-0.5">
                    {pot}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Margem de evolução</div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#d4f35c] font-mono leading-tight mt-0.5">
                    +{margin}
                  </div>
                  <div className="text-[11px] text-slate-500">pontos de overall</div>
                </div>
              </div>
            </div>
          </div>

          {/* Info Metadata Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mt-5 pt-4 border-t border-white/[0.07] text-xs tabular-nums">
            <div>
              <div className="text-slate-500">Nascimento</div>
              <div className="text-slate-100 font-semibold mt-0.5 font-mono">{birthDate}</div>
            </div>
            <div>
              <div className="text-slate-500">Nacionalidade</div>
              <div className="text-slate-100 font-semibold mt-0.5 truncate">
                {formatPlayerNationalityFull(p, userClub.country)}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Contrato</div>
              <div className="text-slate-100 font-semibold mt-0.5 font-mono">{contractEndYear}</div>
            </div>
            <div>
              <div className="text-slate-500">Valor de mercado</div>
              <div className="text-slate-100 font-semibold mt-0.5 font-mono">
                {formatCurrency(p.marketValue)}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Salário atual</div>
              <div className="text-slate-100 font-semibold mt-0.5 font-mono">
                {formatCurrency(p.wage)}
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Body */}
        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#111418]">
          {/* Left: Attributes */}
          <div className="rounded-xl border border-white/[0.07] bg-[#161a1f] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Atributos do jogador</h3>
              <span className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">
                Escala 1 – 20
              </span>
            </div>

            <div className="space-y-3">
              {attrs.map((a) => (
                <div key={a.label} className="grid grid-cols-[110px_1fr_28px] items-center gap-3 text-xs">
                  <span className="text-slate-300 truncate">{a.label}</span>
                  <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#d4f35c] transition-all duration-200"
                      style={{ width: `${Math.max(8, (a.value / 20) * 100)}%` }}
                    />
                  </div>
                  <span className="text-right font-mono font-bold text-white tabular-nums">
                    {a.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-white/[0.07] space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-400">Características</div>
              <div className="text-xs text-slate-200">
                {p.specialSkill || 'Nenhuma característica especial registrada'}
                <span className="mx-1.5 text-slate-600">·</span>
                <span className="text-slate-400">Pé {p.preferredFoot}</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                {boy.evaluatorNote}
              </p>
            </div>
          </div>

          {/* Right: Season stats & development progress */}
          <div className="rounded-xl border border-white/[0.07] bg-[#161a1f] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Temporada {seasonYear}</h3>
                <span className="text-[11px] font-mono text-slate-400">Base · carreira</span>
              </div>

              <div className="grid grid-cols-4 gap-3 tabular-nums">
                <div>
                  <div className="text-[11px] text-slate-500">Jogos</div>
                  <div className="text-xl font-extrabold text-white font-mono mt-0.5">{matches}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Minutos</div>
                  <div className="text-xl font-extrabold text-white font-mono mt-0.5">{minutes}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Min./jogo</div>
                  <div className="text-xl font-extrabold text-white font-mono mt-0.5">{minPerMatch}</div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Nota média</div>
                  <div className="text-xl font-extrabold text-white font-mono mt-0.5">{ratingAvg}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/[0.07] tabular-nums text-xs">
                <div>
                  <div className="text-slate-500">Condição física</div>
                  <div className="font-mono font-bold text-white mt-0.5">{condition}%</div>
                </div>
                <div>
                  <div className="text-slate-500">Moral</div>
                  <div className="font-mono font-bold text-white mt-0.5">{morale}%</div>
                </div>
              </div>

              {/* Development progress bar */}
              <div className="space-y-1.5 pt-2 tabular-nums">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-semibold">
                    Próximo avanço no desenvolvimento
                  </span>
                  <span className="font-mono font-bold text-[#d4f35c]">
                    {p.overall >= pot ? 'Teto' : `${progress}%`}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#d4f35c] transition-all duration-200"
                    style={{ width: `${p.overall >= pot ? 100 : Math.max(0, progress)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Progresso de treinos e minutos na base.</span>
                  <span className="font-mono text-slate-300">+{trainRate.dailyXp.toFixed(1)}%/dia</span>
                </div>
              </div>
            </div>

            {/* Individual Focus Selector */}
            {onSetBoyFocus && (
              <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between gap-3">
                <label htmlFor="modal-youth-focus" className="text-xs text-slate-400 whitespace-nowrap">
                  Foco individual
                </label>
                <select
                  id="modal-youth-focus"
                  value={boy.individualFocus || 'PADRAO'}
                  onChange={(e) => {
                    soundEngine.playClick();
                    onSetBoyFocus(boy.id, e.target.value as YouthTrainingFocus | 'PADRAO');
                  }}
                  className="bg-[#111418] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#d4f35c] cursor-pointer"
                >
                  <option value="PADRAO">Padrão ({activeFocusMeta.shortLabel})</option>
                  {YOUTH_TRAINING_FOCUSES.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.shortLabel}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="px-5 sm:px-6 py-4 bg-[#14171b] border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
          {confirmRelease ? (
            <div className="flex flex-wrap items-center justify-between gap-3 w-full">
              <span className="text-xs text-rose-300 font-medium">
                Confirmar dispensa de <strong>{p.name}</strong> das categorias de base?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmRelease(false)}
                  className="px-3.5 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onReleaseBoy(boy.id);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-lg bg-rose-500 hover:bg-rose-400 text-[#0b0d0f] text-xs font-bold cursor-pointer"
                >
                  Confirmar dispensa
                </button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <div className="text-sm font-bold text-white">Movimentar atleta</div>
                <div className="text-xs text-slate-400">
                  Defina a categoria ou promova ao elenco profissional.
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmRelease(true)}
                  className="px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-rose-500/15 border border-white/[0.08] hover:border-rose-500/35 text-xs font-semibold text-slate-400 hover:text-rose-300 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Dispensar</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onToggleEvaluation(boy.id);
                  }}
                  className={`px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    boy.inEvaluation
                      ? 'bg-amber-500/15 border-amber-400/40 text-amber-200 hover:bg-amber-500/25'
                      : 'bg-white/[0.04] border-white/[0.1] text-slate-200 hover:bg-white/[0.08]'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${boy.inEvaluation ? 'fill-amber-400 text-amber-400' : ''}`} />
                  <span>{boy.inEvaluation ? 'Concluir avaliação' : 'Colocar em avaliação'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onMoveCategory(boy.id, targetCategory);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-semibold text-white transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-slate-300" />
                  <span>Mover para {targetLabel}</span>
                </button>

                {eligibility.allowed ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onPromoteBoy(boy);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#d4f35c] hover:bg-[#e1fb75] text-[#0b0d0f] font-extrabold text-xs transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Promover ao profissional</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    title={eligibility.reason}
                    className="px-4 py-2 rounded-lg bg-white/[0.05] border border-white/[0.1] text-slate-400 font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap cursor-not-allowed"
                  >
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Elegível aos {MIN_YOUTH_PROMOTION_AGE} anos</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
