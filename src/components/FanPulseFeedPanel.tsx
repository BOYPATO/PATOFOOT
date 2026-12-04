import React, { useMemo, useState } from 'react';
import { Club, FanPostCategory, FanPulseState } from '../types/game';
import { computeFanHypeEffects } from '../utils/fanPulseAndDilemmasEngine';
import { formatShortDate } from '../utils/calendarUtils';
import { Flame, Heart, MessageCircle, Repeat2, Sparkles, TrendingUp, Users } from 'lucide-react';

interface FanPulseFeedPanelProps {
  club: Club;
  fanPulse: FanPulseState;
  currentRound: number;
  onInteractPost: (postId: string, action: 'LIKE' | 'REPLY') => void;
}

const ROLE_LABELS: Record<string, string> = {
  TORCEDOR: 'Arquibancada',
  JORNALISTA: 'Imprensa',
  TATICISTA: 'Analista Tático',
  PERFIL_OFICIAL: 'Oficial',
};

const CATEGORY_LABELS: Record<FanPostCategory, string> = {
  MATCH_REACTION: 'Pós-Jogo',
  TRANSFER: 'Mercado',
  AWARD: 'Premiações',
  DILEMMA: 'Bastidores',
  PRESEASON: 'Pré-Temporada',
  IDOL: 'Ídolos',
};

export const FanPulseFeedPanel: React.FC<FanPulseFeedPanelProps> = ({
  club,
  fanPulse,
  currentRound,
  onInteractPost,
}) => {
  const [filterMode, setFilterMode] = useState<'ALL' | 'POSITIVE' | 'CRITICAL' | 'JOURNALISTS'>('ALL');
  const effects = useMemo(() => computeFanHypeEffects(fanPulse.hypeScore), [fanPulse.hypeScore]);

  const filteredPosts = useMemo(() => {
    return fanPulse.posts.filter((p) => {
      if (filterMode === 'POSITIVE') return p.sentiment === 'POSITIVE';
      if (filterMode === 'CRITICAL') return p.sentiment === 'CRITICAL';
      if (filterMode === 'JOURNALISTS') return p.authorRole === 'JORNALISTA' || p.authorRole === 'TATICISTA';
      return true;
    });
  }, [fanPulse.posts, filterMode]);

  const hypeBarColor =
    fanPulse.hypeScore >= 80
      ? 'bg-emerald-400'
      : fanPulse.hypeScore >= 60
      ? 'bg-sky-400'
      : fanPulse.hypeScore >= 40
      ? 'bg-amber-400'
      : 'bg-rose-500';

  const canEarnReplyBonus = fanPulse.lastReplyRound !== currentRound;

  return (
    <div className="space-y-5 tabular-nums">
      {/* Top KPI Strip: Termômetro da Arquibancada */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <Flame className="w-4 h-4" />
              <span>Termômetro da Arquibancada · {club.name}</span>
            </div>
            <div className="flex items-baseline gap-3 mt-1.5">
              <span className="text-3xl font-black text-white">{fanPulse.hypeScore}</span>
              <span className="text-sm font-semibold text-slate-300">/ 100 · {effects.tierLabel}</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">{effects.homeAtmosphereNote}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-3">
            <div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-sky-400" />
                <span>Público na Arena</span>
              </div>
              <div
                className={`text-base font-bold mt-0.5 ${
                  effects.attendanceBonusPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {effects.attendanceBonusPct >= 0 ? '+' : ''}
                {effects.attendanceBonusPct}%
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                <span>Loja & Camisas</span>
              </div>
              <div
                className={`text-base font-bold mt-0.5 ${
                  effects.merchBonusPct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {effects.merchBonusPct >= 0 ? '+' : ''}
                {effects.merchBonusPct}%
              </div>
            </div>
          </div>
        </div>

        {/* Hype Progress Bar */}
        <div className="mt-4">
          <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div
              className={`h-full transition-all duration-500 ${hypeBarColor}`}
              style={{ width: `${Math.max(4, Math.min(100, fanPulse.hypeScore))}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5">
            <span>0 · Pressão</span>
            <span>50 · Estável</span>
            <span>100 · Caldeirão</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['ALL', `Tudo (${fanPulse.posts.length})`],
              ['POSITIVE', 'Empolgados'],
              ['CRITICAL', 'Cobranças'],
              ['JOURNALISTS', 'Imprensa & Análise'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilterMode(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                filterMode === id
                  ? 'bg-sky-500/15 border-sky-500/50 text-sky-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-400">
          {canEarnReplyBonus
            ? 'Responder a um torcedor nesta rodada concede +2 a +3 no Termômetro'
            : 'Resposta oficial da rodada já registrada'}
        </div>
      </div>

      {/* Timeline Feed */}
      <div className="space-y-3">
        {filteredPosts.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-sm text-slate-400">
            Nenhuma publicação encontrada neste filtro. Jogue novas partidas ou tome decisões para movimentar a torcida.
          </div>
        ) : (
          filteredPosts.map((post) => {
            const sentimentColor =
              post.sentiment === 'POSITIVE'
                ? 'text-emerald-400'
                : post.sentiment === 'CRITICAL'
                ? 'text-rose-400'
                : 'text-slate-400';

            const sentimentLabel =
              post.sentiment === 'POSITIVE'
                ? 'Clima Positivo'
                : post.sentiment === 'CRITICAL'
                ? 'Cobrança'
                : 'Neutro';

            return (
              <article
                key={post.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                      <span className="font-bold text-white">{post.authorName}</span>
                      <span className="text-xs text-slate-500">{post.authorHandle}</span>
                      <span className="text-xs text-slate-600">·</span>
                      <span className="text-xs text-slate-400">{ROLE_LABELS[post.authorRole] || post.authorRole}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <span>{CATEGORY_LABELS[post.category] || 'Clube'}</span>
                      <span>·</span>
                      <span className={sentimentColor}>{sentimentLabel}</span>
                      <span>·</span>
                      <span>{formatShortDate(post.date)}</span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-200 leading-relaxed mt-3">{post.content}</p>

                {post.replyText && (
                  <div className="mt-3 bg-slate-950/80 border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs text-sky-200">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-400 mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Resposta Oficial da Comissão Técnica</span>
                    </div>
                    {post.replyText}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-800/80">
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <button
                      type="button"
                      onClick={() => onInteractPost(post.id, 'LIKE')}
                      className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                        post.userLiked ? 'text-rose-400 font-semibold' : 'hover:text-rose-300'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${post.userLiked ? 'fill-rose-400' : ''}`} />
                      <span>{post.likes.toLocaleString('pt-BR')}</span>
                    </button>
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <Repeat2 className="w-4 h-4" />
                      <span>{post.reposts.toLocaleString('pt-BR')}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={post.userReplied}
                    onClick={() => onInteractPost(post.id, 'REPLY')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      post.userReplied
                        ? 'bg-slate-950 border-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-slate-950 hover:bg-slate-800 border-slate-700 text-sky-300 cursor-pointer'
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{post.userReplied ? 'Respondido' : 'Responder à Torcida'}</span>
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
