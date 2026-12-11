import React, { useEffect, useState } from 'react';
import { InboxMessage, Club, FanPulseState } from '../types/game';
import { FanPulseFeedPanel } from './FanPulseFeedPanel';
import {
  Flame,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Bell,
  DollarSign,
  Award,
  HeartPulse,
  Activity,
  Clock,
  Sparkles,
  ShieldAlert,
  FileText,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CheckCheck,
  Stethoscope,
  BadgeCheck,
  ArrowRight,
  Compass,
  Briefcase,
  Globe,
  Mic,
  MessageSquare,
  Zap,
  Lock,
} from 'lucide-react';
import { soundEngine } from '../services/soundEngine';
import { getMedicalFacilityBonus } from '../utils/medicalEngine';
import {
  getActiveIntensiveTreatmentsCount,
  getEffectiveFacilityLevel,
  getIntensiveTreatmentCost,
  getMedicalFacilitySpecs,
} from '../utils/clubFacilitiesEngine';

interface InboxNewsViewProps {
  messages: InboxMessage[];
  onMarkRead: (id: string) => void;
  userClub?: Club;
  fanPulse?: FanPulseState;
  currentRound?: number;
  initialSubTab?: 'inbox' | 'fan_feed';
  onInteractFanPost?: (postId: string, action: 'LIKE' | 'REPLY') => void;
  onApplyIntensiveTreatment?: (playerId: string) => {
    success: boolean;
    errorMessage?: string;
    daysSaved?: number;
    newRemainingDays?: number;
    cost?: number;
  };
  onNavigateToSquad?: () => void;
  onNavigateToScouting?: () => void;
  onNavigateToHonors?: () => void;
  onNavigateToBoard?: (subTab?: 'goals' | 'locker_room' | 'press') => void;
  onNavigateToSelecao?: () => void;
  onNavigateToMarket?: () => void;
  onMarkAllRead?: () => void;
}

export const InboxNewsView: React.FC<InboxNewsViewProps> = ({
  messages,
  onMarkRead,
  userClub,
  fanPulse,
  currentRound = 1,
  initialSubTab = 'inbox',
  onInteractFanPost,
  onApplyIntensiveTreatment,
  onNavigateToSquad,
  onNavigateToScouting,
  onNavigateToHonors,
  onNavigateToBoard,
  onNavigateToSelecao,
  onNavigateToMarket,
  onMarkAllRead,
}) => {
  const [sectionTab, setSectionTab] = useState<'inbox' | 'fan_feed'>(initialSubTab);
  const [filterType, setFilterType] = useState<string>('ALL');
  const [showMedicalDrawer, setShowMedicalDrawer] = useState<boolean>(false);
  const [expandedMsgIds, setExpandedMsgIds] = useState<Record<string, boolean>>({});
  const [medicalFeedback, setMedicalFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setSectionTab(initialSubTab);
  }, [initialSubTab]);

  const unreadCount = messages.filter((m) => !m.read).length;
  const medicalMessages = messages.filter((m) => m.type === 'INJURY');
  const suspensionMessages = messages.filter(
    (m) => m.type === 'SUSPENSION' || Boolean(m.suspensionDetails)
  );

  const injuredPlayersInSquad = userClub
    ? userClub.squad.filter((p) => p.injuryWeeks > 0 || p.injuryDetails)
    : [];

  const medicalFacilityLevel = userClub
    ? getEffectiveFacilityLevel(userClub, 'medical')
    : 2;
  const medicalSpecs = getMedicalFacilitySpecs(medicalFacilityLevel);
  const facilityBonus = getMedicalFacilityBonus(medicalFacilityLevel);
  const activeIntensiveCount = userClub ? getActiveIntensiveTreatmentsCount(userClub) : 0;

  const filteredMessages = messages.filter((msg) => {
    if (filterType === 'ALL') return true;
    if (filterType === 'INJURY') return msg.type === 'INJURY';
    if (filterType === 'SUSPENSION')
      return msg.type === 'SUSPENSION' || Boolean(msg.suspensionDetails);
    if (filterType === 'TRANSFER')
      return (
        msg.type === 'TRANSFER' ||
        msg.type === 'LOAN' ||
        msg.type === 'SCOUTING' ||
        msg.type === 'JOB_OFFER' ||
        msg.type === 'NATIONAL_TEAM'
      );
    if (filterType === 'FINANCE')
      return (
        msg.type === 'FINANCE' ||
        msg.type === 'BOARD' ||
        msg.type === 'AWARD' ||
        msg.type === 'JOB_OFFER' ||
        msg.type === 'NATIONAL_TEAM'
      );
    if (filterType === 'LOCKER_PRESS')
      return msg.type === 'PRESS' || msg.type === 'DRESSING_ROOM';
    return true;
  });

  const unreadMessages = filteredMessages.filter((m) => !m.read);
  const readMessages = filteredMessages.filter((m) => m.read);

  const toggleExpandMsg = (msg: InboxMessage) => {
    soundEngine.playClick();
    if (!msg.read) onMarkRead(msg.id);
    setExpandedMsgIds((prev) => ({ ...prev, [msg.id]: !prev[msg.id] }));
  };

  const getStatusMeta = (status?: string) => {
    switch (status) {
      case 'ALTA_MEDICA':
        return {
          label: 'Alta Médica',
          color: 'text-[#8fea6c]',
          icon: BadgeCheck,
        };
      case 'TREINO_LEVE':
        return {
          label: 'Treino com Bola',
          color: 'text-sky-300',
          icon: Activity,
        };
      case 'TRANSICAO':
        return {
          label: 'Transição Física',
          color: 'text-amber-300',
          icon: Clock,
        };
      default:
        return {
          label: 'Novo Laudo',
          color: 'text-rose-400',
          icon: ShieldAlert,
        };
    }
  };

  const getMessageMeta = (msg: InboxMessage) => {
    if (msg.type === 'INJURY' || msg.medicalReport) {
      return {
        dept: 'Departamento médico',
        Icon: HeartPulse,
        iconStyle: 'text-rose-400 bg-rose-500/12 border-rose-500/25',
      };
    }
    if (msg.type === 'SUSPENSION' || msg.suspensionDetails) {
      return {
        dept: 'Tribunal disciplinar',
        Icon: ShieldAlert,
        iconStyle: 'text-amber-300 bg-amber-500/12 border-amber-500/25',
      };
    }
    if (msg.type === 'FINANCE') {
      return {
        dept: 'Departamento comercial',
        Icon: DollarSign,
        iconStyle: 'text-[#8fea6c] bg-[#7ee259]/12 border-[#7ee259]/25',
      };
    }
    if (msg.type === 'TRANSFER' || msg.type === 'LOAN') {
      return {
        dept: 'Mercado da bola',
        Icon: Award,
        iconStyle: 'text-[#8fea6c] bg-[#7ee259]/12 border-[#7ee259]/25',
      };
    }
    if (msg.type === 'SCOUTING') {
      return {
        dept: 'Central de olheiros',
        Icon: Compass,
        iconStyle: 'text-sky-300 bg-sky-500/12 border-sky-500/25',
      };
    }
    if (msg.type === 'BOARD') {
      return {
        dept: 'Diretoria do clube',
        Icon: Briefcase,
        iconStyle: 'text-slate-200 bg-white/[0.06] border-white/[0.1]',
      };
    }
    if (msg.type === 'JOB_OFFER') {
      return {
        dept: 'Proposta de carreira',
        Icon: Briefcase,
        iconStyle: 'text-amber-300 bg-amber-500/12 border-amber-500/25',
      };
    }
    if (msg.type === 'NATIONAL_TEAM') {
      return {
        dept: 'Seleção nacional',
        Icon: Globe,
        iconStyle: 'text-amber-300 bg-[#7ee259]/12 border-amber-400/30',
      };
    }
    if (msg.type === 'PRESS') {
      return {
        dept: 'Sala de imprensa',
        Icon: Mic,
        iconStyle: 'text-sky-300 bg-sky-500/12 border-sky-500/25',
      };
    }
    if (msg.type === 'DRESSING_ROOM') {
      return {
        dept: 'Vestiário',
        Icon: MessageSquare,
        iconStyle: 'text-amber-300 bg-amber-500/12 border-amber-500/25',
      };
    }
    return {
      dept: 'Departamento de futebol',
      Icon: Bell,
      iconStyle: 'text-slate-300 bg-white/[0.05] border-white/[0.08]',
    };
  };

  const renderMessageRow = (msg: InboxMessage) => {
    const isMedical = msg.type === 'INJURY' || Boolean(msg.medicalReport);
    const report = msg.medicalReport;
    const isSuspension = msg.type === 'SUSPENSION' || Boolean(msg.suspensionDetails);
    const suspDetails = msg.suspensionDetails;
    const isExpanded = Boolean(expandedMsgIds[msg.id]);
    const hasRichDetails = Boolean((isMedical && report) || (isSuspension && suspDetails));
    const meta = getMessageMeta(msg);
    const Icon = meta.Icon;

    return (
      <div
        key={msg.id}
        className={`rounded-xl border transition-colors overflow-hidden ${
          msg.read
            ? 'bg-slate-900/75 border-slate-800 hover:bg-slate-900'
            : 'bg-slate-900 border-slate-700 hover:bg-slate-800/80'
        }`}
      >
        {/* Clean compact headline row */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => toggleExpandMsg(msg)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleExpandMsg(msg);
            }
          }}
          className="px-4 py-3.5 flex items-start gap-3.5 cursor-pointer"
        >
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border mt-0.5 ${meta.iconStyle}`}
          >
            <Icon className="w-4 h-4" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
              <span className="font-medium truncate">{meta.dept}</span>
              <div className="flex items-center gap-2 font-mono tabular-nums text-slate-500 shrink-0">
                <span>
                  R{msg.round} · {msg.date}
                </span>
                {!msg.read && (
                  <span
                    className="w-2 h-2 rounded-full bg-rose-500 shrink-0"
                    title="Não lida"
                  />
                )}
              </div>
            </div>

            <h4
              className={`text-sm leading-snug mt-0.5 ${
                msg.read ? 'font-semibold text-slate-300' : 'font-bold text-white'
              }`}
            >
              {msg.title}
            </h4>

            <p
              className={`text-xs text-slate-400 leading-relaxed mt-1 ${
                isExpanded ? 'whitespace-pre-line' : 'line-clamp-2'
              }`}
            >
              {msg.message}
            </p>

            {/* Quick metadata line for Medical/Suspension when collapsed */}
            {!isExpanded && isMedical && report && (
              <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400 font-mono tabular-nums">
                <span className="text-white font-semibold">{report.playerName}</span>
                <span>·</span>
                <span className={getStatusMeta(report.status).color}>
                  {report.remainingDays <= 0
                    ? 'Liberado'
                    : `${report.remainingDays}d restantes`}
                </span>
                <span>·</span>
                <span className="text-[#8fea6c] font-sans font-semibold">Ver laudo</span>
              </div>
            )}

            {!isExpanded && isSuspension && suspDetails && (
              <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400 font-mono tabular-nums">
                <span className="text-white font-semibold">{suspDetails.playerName}</span>
                <span>·</span>
                <span>{suspDetails.competitionName}</span>
                <span>·</span>
                <span className={suspDetails.cleared ? 'text-[#8fea6c]' : 'text-rose-400'}>
                  {suspDetails.cleared ? 'Liberado' : '1 jogo de suspensão'}
                </span>
              </div>
            )}
          </div>

          {hasRichDetails && (
            <div className="text-slate-500 shrink-0 mt-1">
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          )}
        </div>

        {/* Expanded Medical Report */}
        {isExpanded && isMedical && report && (() => {
          const statusMeta = getStatusMeta(report.status);
          const isCleared = report.status === 'ALTA_MEDICA' || report.remainingDays <= 0;
          return (
            <div className="px-4 pb-4 pt-3 border-t border-white/[0.06] bg-black/25 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono font-bold text-white">
                    #{report.squadNumber} {report.playerName}
                  </span>
                  <span className="text-slate-400">
                    {report.playerRole} · OVR {report.overall} · {report.injuryName} ({report.severity})
                  </span>
                </div>
                <span className={`font-mono font-bold tabular-nums ${statusMeta.color}`}>
                  {isCleared ? 'LIBERADO' : `${report.remainingDays}d · ${report.progressPercentage}%`}
                </span>
              </div>

              <div className="w-full h-1.5 bg-white/[0.08] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    isCleared ? 'bg-[#7ee259]' : 'bg-rose-400'
                  }`}
                  style={{ width: `${Math.max(5, report.progressPercentage)}%` }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
                  <div className="flex items-center gap-1.5 text-[#8fea6c] font-bold text-[11px] mb-1">
                    <Stethoscope className="w-3.5 h-3.5" />
                    <span>Protocolo de Tratamento</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed">{report.treatmentPlan}</p>
                </div>
                <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
                  <div className="flex items-center gap-1.5 text-amber-300 font-bold text-[11px] mb-1">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Parecer do Chefe do DM</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed italic">
                    &ldquo;{report.doctorAdvice}&rdquo;
                  </p>
                </div>
              </div>

              {report.facilityReductionDays && report.facilityReductionDays > 0 && (
                <div className="flex items-center gap-1.5 text-[11px] text-[#8fea6c]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    Estrutura do DM economizou <strong>{report.facilityReductionDays} dias</strong> de recuperação.
                  </span>
                </div>
              )}
            </div>
          );
        })()}

        {/* Expanded Suspension Report */}
        {isExpanded && isSuspension && suspDetails && (() => {
          const isCleared = Boolean(suspDetails.cleared) || suspDetails.matchesSuspended === 0;
          const isRed = suspDetails.reason === 'RED_CARD';
          return (
            <div className="px-4 pb-4 pt-3 border-t border-white/[0.06] bg-black/25 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-slate-200 font-semibold">
                  #{suspDetails.squadNumber || '10'} {suspDetails.playerName} ({suspDetails.playerRole} · OVR {suspDetails.overall})
                </span>
                {onNavigateToSquad && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEngine.playClick();
                      onNavigateToSquad();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7ee259]/15 hover:bg-[#7ee259]/25 text-[#8fea6c] border border-[#7ee259]/30 font-bold cursor-pointer"
                  >
                    <span>Ajustar Escalação</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <p className="text-slate-300 leading-relaxed">
                {isCleared
                  ? `Suspensão cumprida no ${suspDetails.competitionName}. O atleta está liberado para atuar.`
                  : isRed
                  ? `Expulsão por cartão vermelho no ${suspDetails.competitionName} — 1 jogo de suspensão automática nesta competição.`
                  : `Acúmulo de 3 cartões amarelos no ${suspDetails.competitionName} — 1 jogo de suspensão automática nesta competição.`}
              </p>
            </div>
          );
        })()}

        {/* Contextual Quick Action Bar (only when relevant) */}
        {(isExpanded || !hasRichDetails) && (
          <div className="px-4 pb-3 empty:hidden flex flex-wrap gap-2">
            {msg.type === 'SCOUTING' && onNavigateToScouting && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playClick();
                  if (!msg.read) onMarkRead(msg.id);
                  onNavigateToScouting();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[#8fea6c] border border-white/[0.08] text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Abrir Olheiros</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {(msg.type === 'TRANSFER' || msg.type === 'LOAN') && onNavigateToMarket && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playClick();
                  if (!msg.read) onMarkRead(msg.id);
                  onNavigateToMarket();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7ee259]/12 hover:bg-[#7ee259]/20 text-[#8fea6c] border border-[#7ee259]/30 text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>{msg.offerId ? 'Responder Proposta' : 'Abrir Mercado'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {msg.type === 'AWARD' && onNavigateToHonors && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playClick();
                  if (!msg.read) onMarkRead(msg.id);
                  onNavigateToHonors();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/12 hover:bg-amber-500/20 text-amber-300 border border-amber-500/25 text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Ver Honrarias</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}

            {(msg.type === 'JOB_OFFER' ||
              msg.type === 'BOARD' ||
              msg.type === 'PRESS' ||
              msg.type === 'DRESSING_ROOM') &&
              onNavigateToBoard && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.playClick();
                    if (!msg.read) onMarkRead(msg.id);
                    if (msg.type === 'PRESS') onNavigateToBoard('press');
                    else if (msg.type === 'DRESSING_ROOM') onNavigateToBoard('locker_room');
                    else onNavigateToBoard('goals');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/[0.08] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>
                    {msg.type === 'JOB_OFFER'
                      ? 'Analisar Proposta'
                      : msg.type === 'PRESS'
                      ? 'Ir para Imprensa'
                      : msg.type === 'DRESSING_ROOM'
                      ? 'Ir ao Vestiário'
                      : 'Abrir Diretoria'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

            {msg.type === 'NATIONAL_TEAM' && onNavigateToSelecao && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playClick();
                  if (!msg.read) onMarkRead(msg.id);
                  onNavigateToSelecao();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/12 hover:bg-amber-400/20 text-amber-300 border border-amber-400/25 text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Central da Seleção</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Clean Obsidian Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#7ee259]/12 border border-[#7ee259]/30 flex items-center justify-center text-[#7ee259] shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight uppercase truncate">
              Caixa de Entrada
            </h2>
            <p className="text-xs text-slate-400 truncate">
              Comunicados do clube, mercado, vestiário e boletins clínicos.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {fanPulse && userClub && (
            <div className="flex items-center gap-1 bg-black/35 border border-white/[0.07] rounded-xl p-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSectionTab('inbox');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  sectionTab === 'inbox'
                    ? 'bg-[#7ee259] text-[#081206]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Mensagens</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSectionTab('fan_feed');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  sectionTab === 'fan_feed'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Torcida ({fanPulse.hypeScore})</span>
              </button>
            </div>
          )}

          {sectionTab === 'inbox' && onMarkAllRead && unreadCount > 0 && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onMarkAllRead();
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap tabular-nums"
            >
              <CheckCheck className="w-4 h-4 text-[#7ee259]" />
              <span>{unreadCount} não {unreadCount === 1 ? 'lida' : 'lidas'}</span>
            </button>
          )}
        </div>
      </div>

      {sectionTab === 'fan_feed' && fanPulse && userClub && onInteractFanPost ? (
        <FanPulseFeedPanel
          club={userClub}
          fanPulse={fanPulse}
          currentRound={currentRound}
          onInteractPost={onInteractFanPost}
        />
      ) : (
        <>
          {/* Single Clean Filter Row + Compact Collapsible Medical Department Pill */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <select
              aria-label="Filtrar mensagens por categoria"
              value={filterType}
              onChange={(e) => {
                soundEngine.playClick();
                setFilterType(e.target.value);
              }}
              className="flex-1 bg-[#11141b] border border-white/[0.09] hover:border-white/[0.16] text-white text-xs sm:text-sm font-semibold rounded-xl px-3.5 py-2.5 outline-none focus:border-[#7ee259]/50 cursor-pointer"
            >
              <option value="ALL">Todos ({messages.length})</option>
              <option value="INJURY">Boletins Médicos ({medicalMessages.length})</option>
              <option value="SUSPENSION">Disciplinar & Suspensões ({suspensionMessages.length})</option>
              <option value="TRANSFER">Mercado & Olheiros</option>
              <option value="FINANCE">Finanças & Diretoria</option>
              <option value="LOCKER_PRESS">Vestiário & Imprensa</option>
            </select>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowMedicalDrawer((prev) => !prev);
              }}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between sm:justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                injuredPlayersInSquad.length > 0
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/15'
                  : 'bg-[#11141b] border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <HeartPulse
                  className={`w-3.5 h-3.5 ${
                    injuredPlayersInSquad.length > 0 ? 'text-rose-400' : 'text-[#7ee259]'
                  }`}
                />
                <span>
                  DM: {injuredPlayersInSquad.length}{' '}
                  {injuredPlayersInSquad.length === 1 ? 'lesionado' : 'lesionados'}
                </span>
              </span>
              {showMedicalDrawer ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Expandable Medical Department Panel (Collapsed by default to keep inbox airy) */}
          {showMedicalDrawer && (
            <div className="obsidian-panel rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-slate-300 font-mono tabular-nums">
                  <strong className="text-white font-sans">Departamento Médico</strong> · Nv.{' '}
                  {medicalFacilityLevel}/5 · {facilityBonus.label}
                </div>
                {onNavigateToSquad && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onNavigateToSquad();
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#8fea6c] hover:underline cursor-pointer"
                  >
                    <span>Ver Elenco</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {medicalFeedback && (
                <div
                  className={`px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                    medicalFeedback.type === 'success'
                      ? 'bg-[#7ee259]/10 border-[#7ee259]/30 text-[#8fea6c]'
                      : 'bg-rose-950/40 border-rose-500/35 text-rose-200'
                  }`}
                >
                  <span>{medicalFeedback.text}</span>
                  <button
                    type="button"
                    onClick={() => setMedicalFeedback(null)}
                    className="text-slate-400 hover:text-white font-semibold cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              )}

              {injuredPlayersInSquad.length === 0 ? (
                <p className="text-xs text-[#8fea6c]">
                  DM zerado — elenco 100% apto para jogos.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {injuredPlayersInSquad.map((p) => {
                    const daysLeft = p.injuryDetails
                      ? p.injuryDetails.remainingDays
                      : p.injuryWeeks * 7;
                    const totalDays = p.injuryDetails
                      ? p.injuryDetails.initialDays
                      : Math.max(daysLeft, 7);
                    const pct = Math.min(
                      100,
                      Math.max(0, Math.round(((totalDays - daysLeft) / totalDays) * 100))
                    );
                    const alreadyTreated = Boolean(p.injuryDetails?.intensiveTreated);
                    const canTreat =
                      Boolean(onApplyIntensiveTreatment) &&
                      medicalSpecs.intensiveTreatmentSlots > 0 &&
                      !alreadyTreated &&
                      activeIntensiveCount < medicalSpecs.intensiveTreatmentSlots &&
                      daysLeft > 2;

                    return (
                      <div
                        key={p.id}
                        className="bg-black/35 border border-white/[0.07] rounded-xl p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {p.name}{' '}
                              <span className="text-[10px] text-slate-400 font-mono">
                                {p.detailedRole}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {p.injuryDetails?.injuryType || 'Lesão Muscular'}
                            </div>
                          </div>
                          <div className="text-right shrink-0 font-mono tabular-nums">
                            <span className="text-[11px] font-bold text-rose-400 block">
                              {daysLeft}d
                            </span>
                            <span className="text-[10px] text-slate-500">{pct}%</span>
                          </div>
                        </div>

                        {onApplyIntensiveTreatment && (
                          <div className="pt-2 border-t border-white/[0.06]">
                            {alreadyTreated ? (
                              <span className="text-[11px] font-semibold text-[#8fea6c] tabular-nums">
                                ✓ Tratamento intensivo (-{p.injuryDetails?.intensiveTreatmentDaysSaved || 0}d)
                              </span>
                            ) : medicalSpecs.intensiveTreatmentSlots <= 0 ? (
                              <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                                <Lock className="w-3 h-3 text-amber-400" />
                                Intensivo exige DM Nv.3+
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={!canTreat}
                                onClick={() => {
                                  soundEngine.playClick();
                                  const res = onApplyIntensiveTreatment(p.id);
                                  if (res.success) {
                                    soundEngine.playFanfare();
                                    setMedicalFeedback({
                                      type: 'success',
                                      text: `Tratamento intensivo aplicado em ${p.name}! Prazo reduzido em ${res.daysSaved} dias.`,
                                    });
                                  } else {
                                    soundEngine.playWhistle(false);
                                    setMedicalFeedback({
                                      type: 'error',
                                      text: res.errorMessage || 'Não foi possível aplicar.',
                                    });
                                  }
                                }}
                                className={`w-full px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap tabular-nums ${
                                  canTreat
                                    ? 'bg-[#7ee259]/15 hover:bg-[#7ee259]/25 border border-[#7ee259]/35 text-[#8fea6c] cursor-pointer'
                                    : 'bg-white/[0.03] border border-white/[0.06] text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <Zap className="w-3 h-3 shrink-0" />
                                <span>
                                  {activeIntensiveCount >= medicalSpecs.intensiveTreatmentSlots
                                    ? `Vagas lotadas (${activeIntensiveCount}/${medicalSpecs.intensiveTreatmentSlots})`
                                    : `Intensivo (-${Math.round(medicalSpecs.intensiveTreatmentCutPct * 100)}% · R$ ${(
                                        (userClub ? getIntensiveTreatmentCost(userClub, p) : 0) / 1000
                                      ).toFixed(0)}k)`}
                                </span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Clean Unread / Read Sections */}
          {filteredMessages.length === 0 ? (
            <div className="obsidian-panel rounded-2xl p-8 text-center text-slate-400">
              <Mail className="w-8 h-8 mx-auto text-slate-600 mb-2 opacity-60" />
              <p className="text-sm font-semibold">Nenhuma mensagem nesta categoria.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {unreadMessages.length > 0 && (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                      Não lidas ({unreadMessages.length})
                    </h3>
                  </div>
                  <div className="space-y-2">{unreadMessages.map(renderMessageRow)}</div>
                </section>
              )}

              {readMessages.length > 0 && (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      Lidas ({readMessages.length})
                    </h3>
                  </div>
                  <div className="space-y-2">{readMessages.map(renderMessageRow)}</div>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
