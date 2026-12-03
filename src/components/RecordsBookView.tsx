import React, { useMemo, useState } from 'react';
import { Club, ClubRecordEntry, ClubRecordsBookState } from '../types/game';
import { ensureClubRecordsBook } from '../utils/recordsBookEngine';
import {
  Award,
  BookOpen,
  Coins,
  Flame,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';

interface RecordsBookViewProps {
  userClub: Club;
  recordsBook?: ClubRecordsBookState;
  seasonYear: number;
}

type RecordCategoryFilter = 'ALL' | 'TIME' | 'INDIVIDUAL' | 'MERCADO';

const CATEGORY_TABS: Array<{ id: RecordCategoryFilter; label: string }> = [
  { id: 'ALL', label: 'Todos os Recordes' },
  { id: 'TIME', label: 'Clube & Sequências' },
  { id: 'INDIVIDUAL', label: 'Individuais' },
  { id: 'MERCADO', label: 'Mercado & Bilheteria' },
];

function getRecordIcon(record: ClubRecordEntry) {
  switch (record.id) {
    case 'BIGGEST_WIN':
      return <Trophy className="w-4 h-4 text-amber-400 shrink-0" />;
    case 'UNBEATEN_STREAK':
    case 'WIN_STREAK':
      return <Flame className="w-4 h-4 text-orange-400 shrink-0" />;
    case 'CLEAN_SHEET_STREAK':
      return <Shield className="w-4 h-4 text-cyan-400 shrink-0" />;
    case 'SEASON_TOP_SCORER':
    case 'ALL_TIME_SCORER':
      return <Target className="w-4 h-4 text-emerald-400 shrink-0" />;
    case 'SEASON_TOP_ASSISTER':
      return <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />;
    case 'RECORD_TRANSFER_SALE':
    case 'RECORD_TRANSFER_SIGNING':
    case 'BIGGEST_MATCHDAY_INCOME':
      return <Coins className="w-4 h-4 text-amber-300 shrink-0" />;
  }
}

function getCategoryLabel(category: ClubRecordEntry['category']): string {
  if (category === 'TIME') return 'Clube';
  if (category === 'INDIVIDUAL') return 'Individual';
  return 'Mercado & Finanças';
}

export const RecordsBookView: React.FC<RecordsBookViewProps> = ({
  userClub,
  recordsBook,
  seasonYear,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<RecordCategoryFilter>('ALL');

  const book = useMemo(
    () => ensureClubRecordsBook(recordsBook, userClub, seasonYear),
    [recordsBook, userClub, seasonYear]
  );

  const brokenCount = useMemo(
    () => book.records.filter((r) => r.brokenByUser).length,
    [book.records]
  );

  const filteredRecords = useMemo(() => {
    if (categoryFilter === 'ALL') return book.records;
    return book.records.filter((r) => r.category === categoryFilter);
  }, [book.records, categoryFilter]);

  const unbeatenTarget =
    book.records.find((r) => r.id === 'UNBEATEN_STREAK')?.value ?? 10;
  const winStreakTarget =
    book.records.find((r) => r.id === 'WIN_STREAK')?.value ?? 6;
  const cleanSheetTarget =
    book.records.find((r) => r.id === 'CLEAN_SHEET_STREAK')?.value ?? 4;

  const topEraScorers = useMemo(() => {
    return Object.entries(book.careerScorerTotals || {})
      .map(([playerId, data]) => ({
        playerId,
        playerName: data.playerName,
        goals: data.goals,
        matches: data.matches,
        inCurrentSquad: userClub.squad.some((p) => p.id === playerId),
      }))
      .filter((item) => item.goals > 0)
      .sort((a, b) => b.goals - a.goals || a.matches - b.matches)
      .slice(0, 5);
  }, [book.careerScorerTotals, userClub.squad]);

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Recordes Quebrados
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-black text-emerald-400 font-mono tabular-nums">
              {brokenCount}/{book.records.length}
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              {Math.round((brokenCount / Math.max(1, book.records.length)) * 100)}% superados
            </span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Invencibilidade Atual
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-black text-white font-mono tabular-nums">
              {book.currentUnbeatenStreak}
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              Recorde: {unbeatenTarget} jogos
            </span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Vitórias Seguidas
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-black text-sky-400 font-mono tabular-nums">
              {book.currentWinStreak}
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              Recorde: {winStreakTarget} vitórias
            </span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Jogos Sem Sofrer Gol
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-black text-cyan-400 font-mono tabular-nums">
              {book.currentCleanSheetStreak}
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              Recorde: {cleanSheetTarget} jogos
            </span>
          </div>
        </div>
      </div>

      {/* Main Breakable Records Catalog */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
              Livro de Recordes Quebráveis · {userClub.name}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Todas as marcas históricas abaixo são monitoradas automaticamente após cada jogo e negociação. Ao quebrar um recorde, você recebe destaque oficial na Caixa de Entrada.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {CATEGORY_TABS.map((tab) => {
              const isSelected = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800 text-white border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-950/60 border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRecords.map((rec) => (
            <div
              key={rec.id}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                rec.brokenByUser
                  ? 'bg-emerald-950/20 border-emerald-500/40'
                  : 'bg-slate-950/60 border-slate-800/90'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  {getRecordIcon(rec)}
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">{rec.title}</h4>
                    <p className="text-[11px] text-slate-400">
                      {getCategoryLabel(rec.category)} · Temporada{' '}
                      <span className="font-mono tabular-nums">{rec.seasonYear}</span>
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider shrink-0 ${
                    rec.brokenByUser ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  {rec.brokenByUser ? 'Novo Recorde' : 'Marca Histórica'}
                </span>
              </div>

              <div>
                <div
                  className={`text-xl font-black font-mono tabular-nums ${
                    rec.brokenByUser ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  {rec.displayValue}
                </div>
                <p className="text-xs text-slate-200 font-semibold mt-1">
                  Detentor: {rec.holderName}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {rec.context}
                  {rec.date ? ` · ${rec.date}` : ''}
                </p>
              </div>

              {rec.brokenByUser && rec.previousRecordText && (
                <div className="pt-2.5 border-t border-emerald-500/20 text-[11px] text-emerald-300/90 tabular-nums">
                  Recorde anterior superado: {rec.previousRecordText}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Era Top Scorers & Broken History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Era Top Scorers */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <h4 className="text-sm font-black text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400 shrink-0" />
              Artilharia Acumulada na Sua Era ({userClub.shortName})
            </h4>
            <span className="text-[11px] text-slate-400 font-mono tabular-nums">
              Meta: {book.records.find((r) => r.id === 'ALL_TIME_SCORER')?.value ?? 25} gols
            </span>
          </div>

          {topEraScorers.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">
              Dispute partidas oficiais para iniciar o ranking de artilheiros sob o seu comando.
            </p>
          ) : (
            <div className="divide-y divide-slate-800/70">
              {topEraScorers.map((scorer, idx) => (
                <div
                  key={scorer.playerId}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-5 font-mono font-black tabular-nums ${
                        idx === 0 ? 'text-amber-400' : 'text-slate-400'
                      }`}
                    >
                      {idx + 1}º
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">
                        {scorer.playerName}
                      </div>
                      <div className="text-[11px] text-slate-400 tabular-nums">
                        {scorer.matches} jogos ·{' '}
                        {scorer.inCurrentSquad ? 'No elenco atual' : 'Ex-atleta do clube'}
                      </div>
                    </div>
                  </div>
                  <div className="font-mono font-black text-emerald-400 tabular-nums shrink-0">
                    {scorer.goals} {scorer.goals === 1 ? 'gol' : 'gols'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Broken Records Timeline */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <h4 className="text-sm font-black text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400 shrink-0" />
              Linha do Tempo de Recordes Quebrados
            </h4>
            <span className="text-[11px] text-slate-400 font-mono tabular-nums">
              {book.brokenHistory.length} registro{book.brokenHistory.length === 1 ? '' : 's'}
            </span>
          </div>

          {book.brokenHistory.length === 0 ? (
            <div className="py-6 text-center space-y-1">
              <Award className="w-7 h-7 text-slate-600 mx-auto" />
              <p className="text-xs font-semibold text-slate-300">
                Nenhum recorde histórico quebrado ainda nesta gestão.
              </p>
              <p className="text-[11px] text-slate-500">
                Goleadas, sequências invictas, artilharias e grandes vendas aparecerão eternizadas aqui.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70 max-h-[280px] overflow-y-auto pr-1">
              {book.brokenHistory.map((ev) => (
                <div key={ev.id} className="py-2.5 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white truncate">{ev.title}</span>
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                      {ev.date}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                    <span className="text-emerald-400 font-mono font-bold">
                      {ev.newDisplayValue}
                    </span>
                    <span className="text-slate-500">
                      Antes: {ev.previousDisplayValue}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    {ev.holderName} · {ev.context}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
