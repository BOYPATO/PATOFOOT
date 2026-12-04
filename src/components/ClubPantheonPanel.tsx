import React, { useMemo, useState } from 'react';
import {
  Club,
  ClubPantheonState,
  LegendStaffRole,
  Player,
} from '../types/game';
import {
  computePantheonStaffBonuses,
  evaluateClubPantheonPlayers,
  LEGEND_STAFF_ROLE_META,
} from '../utils/clubPantheonEngine';
import { Award, Crown, Shield, Sparkles, Shirt, Trash2, UserCheck } from 'lucide-react';

interface ClubPantheonPanelProps {
  club: Club;
  pantheon: ClubPantheonState;
  userTrophiesCount: number;
  onRetireJersey: (player: Player) => void;
  onAppointLegendStaff: (player: Player, role: LegendStaffRole) => void;
  onRemoveLegendStaff: (staffId: string) => void;
  onInspectPlayer?: (player: Player) => void;
}

const TIER_STYLES: Record<string, string> = {
  LENDA: 'text-amber-300 font-bold',
  IDOLO: 'text-emerald-300 font-bold',
  REFERENCIA: 'text-sky-300 font-semibold',
  TITULAR: 'text-slate-300',
  PROMESSA: 'text-slate-500',
};

const ALL_STAFF_ROLES: LegendStaffRole[] = [
  'AUXILIAR_TECNICO',
  'OLHEIRO_CHEFE',
  'EMBAIXADOR_CLUBE',
];

export const ClubPantheonPanel: React.FC<ClubPantheonPanelProps> = ({
  club,
  pantheon,
  userTrophiesCount,
  onRetireJersey,
  onAppointLegendStaff,
  onRemoveLegendStaff,
  onInspectPlayer,
}) => {
  const [appointingPlayer, setAppointingPlayer] = useState<Player | null>(null);

  const evaluated = useMemo(
    () => evaluateClubPantheonPlayers(club, pantheon, userTrophiesCount),
    [club, pantheon, userTrophiesCount]
  );

  const staffBonuses = useMemo(() => computePantheonStaffBonuses(pantheon), [pantheon]);

  const occupiedRoles = new Set(pantheon.legendStaff.map((s) => s.role));

  return (
    <div className="space-y-6 tabular-nums">
      {/* Top Overview + Active Staff Bonuses */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider">
              <Crown className="w-4 h-4" />
              <span>Panteão Oficial · {club.name}</span>
            </div>
            <h2 className="text-xl font-black text-white mt-1">
              Ídolos do Clube, Camisas Aposentadas & Comissão Histórica
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Jogadores que marcam época sobem de status até se tornarem Ídolos e Lendas. Aposente camisas eternas ou convide grandes nomes para a comissão permanente do clube.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 bg-slate-950/80 border border-slate-800 rounded-lg px-4 py-3 text-center">
            <div>
              <div className="text-[11px] text-slate-400">Camisas Eternas</div>
              <div className="text-lg font-black text-amber-300 mt-0.5">
                {pantheon.retiredNumbers.length}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Comissão Ídolos</div>
              <div className="text-lg font-black text-sky-300 mt-0.5">
                {pantheon.legendStaff.length} / 3
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Ídolos / Lendas</div>
              <div className="text-lg font-black text-emerald-300 mt-0.5">
                {evaluated.filter((e) => e.tier === 'IDOLO' || e.tier === 'LENDA').length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Retired Jerseys Wall & Legend Staff Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Retired Jerseys Wall */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shirt className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Mural de Camisas Aposentadas</h3>
            </div>
            <span className="text-xs text-slate-500">Números bloqueados no elenco</span>
          </div>

          {pantheon.retiredNumbers.length === 0 ? (
            <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-5 text-xs text-slate-400 text-center">
              Nenhuma camisa foi aposentada ainda. Jogadores com status de <strong className="text-emerald-300">Ídolo</strong> ou <strong className="text-amber-300">Lenda</strong> abaixo podem ter seu número eternizado no teto do estádio.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pantheon.retiredNumbers.map((rec) => (
                <div
                  key={`${rec.number}_${rec.playerId}`}
                  className="bg-slate-950/80 border border-amber-500/30 rounded-xl p-3.5 flex items-center gap-3"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl shrink-0 border border-white/15"
                    style={{
                      backgroundColor: club.colors.primary,
                      color: club.colors.text,
                    }}
                  >
                    #{rec.number}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">{rec.playerName}</div>
                    <div className="text-[11px] text-amber-300">
                      {rec.detailedRole} · Eternizada em {rec.retiredYear}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                      {rec.clubMatches} J · {rec.clubGoals} G · {rec.clubAssists} A
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Legend Staff Panel */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-bold text-white">Comissão & Embaixadores Históricos</h3>
            </div>
            <span className="text-xs text-slate-400">
              {staffBonuses.chemistryBonusPct > 0 ||
              staffBonuses.scoutPrecisionBonusPct > 0 ||
              staffBonuses.fanHypePassiveBonus > 0
                ? `Bônus ativos`
                : 'Até 3 cargos'}
            </span>
          </div>

          <div className="space-y-2.5">
            {ALL_STAFF_ROLES.map((role) => {
              const meta = LEGEND_STAFF_ROLE_META[role];
              const assigned = pantheon.legendStaff.find((s) => s.role === role);
              return (
                <div
                  key={role}
                  className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <span>{meta.label}</span>
                      <span className="text-emerald-400 font-semibold">· {meta.bonusLabel}</span>
                    </div>
                    {assigned ? (
                      <div className="text-xs text-sky-300 mt-0.5">
                        Ocupado por <strong>{assigned.playerName}</strong> (desde {assigned.appointedYear})
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-500 mt-0.5">{meta.description}</div>
                    )}
                  </div>

                  {assigned && (
                    <button
                      type="button"
                      onClick={() => onRemoveLegendStaff(assigned.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-900 transition-colors cursor-pointer shrink-0"
                      title="Liberar cargo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Role Picker Bar when appointing a legend */}
      {appointingPlayer && (
        <div className="bg-slate-900 border border-sky-500/40 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-bold text-white">
              Convidar {appointingPlayer.name} para a Comissão Permanente
            </div>
            <button
              type="button"
              onClick={() => setAppointingPlayer(null)}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Cancelar
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {ALL_STAFF_ROLES.map((role) => {
              const meta = LEGEND_STAFF_ROLE_META[role];
              const isTaken = occupiedRoles.has(role);
              return (
                <button
                  key={role}
                  type="button"
                  disabled={isTaken}
                  onClick={() => {
                    onAppointLegendStaff(appointingPlayer, role);
                    setAppointingPlayer(null);
                  }}
                  className={`text-left p-3 rounded-lg border transition-colors ${
                    isTaken
                      ? 'bg-slate-950/50 border-slate-800 text-slate-600 cursor-not-allowed'
                      : 'bg-slate-950 hover:bg-slate-800 border-slate-700 hover:border-sky-400 text-white cursor-pointer'
                  }`}
                >
                  <div className="text-xs font-bold">{meta.label}</div>
                  <div className="text-[11px] text-emerald-400 mt-0.5">{meta.bonusLabel}</div>
                  {isTaken && <div className="text-[10px] text-rose-400 mt-1">Cargo ocupado</div>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Squad Legend Status Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Hierarquia de Idolatria do Elenco</h3>
          </div>
          <span className="text-xs text-slate-400">
            Calculada por jogos, gols, assistências, prêmios, capitania e OVR
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 text-left">Atleta</th>
                <th className="py-2 text-left">Status no Clube</th>
                <th className="py-2 text-center">OVR</th>
                <th className="py-2 text-center">Jogos</th>
                <th className="py-2 text-center">G / A</th>
                <th className="py-2 text-center">Índice</th>
                <th className="py-2 text-right">Homenagens</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {evaluated.slice(0, 22).map((item) => (
                <tr key={item.player.id} className="hover:bg-slate-800/40">
                  <td className="py-2.5 pr-3">
                    <button
                      type="button"
                      onClick={() => onInspectPlayer?.(item.player)}
                      className="text-left group cursor-pointer"
                    >
                      <div className="font-bold text-white group-hover:text-sky-300 transition-colors">
                        #{item.player.squadNumber} {item.player.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.player.detailedRole} · {item.player.age} anos
                      </div>
                    </button>
                  </td>
                  <td className={`py-2.5 ${TIER_STYLES[item.tier] || 'text-slate-300'}`}>
                    {item.tierLabel}
                  </td>
                  <td className="py-2.5 text-center font-bold text-white">{item.player.overall}</td>
                  <td className="py-2.5 text-center text-slate-300">{item.clubMatches}</td>
                  <td className="py-2.5 text-center text-slate-300">
                    {item.clubGoals} / {item.clubAssists}
                  </td>
                  <td className="py-2.5 text-center font-mono text-amber-300">{item.legendScore}</td>
                  <td className="py-2.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {item.isJerseyRetired ? (
                        <span className="text-[11px] font-semibold text-amber-400">
                          Camisa #{item.player.squadNumber} Eternizada
                        </span>
                      ) : item.canRetireJersey ? (
                        <button
                          type="button"
                          onClick={() => onRetireJersey(item.player)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-semibold transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Aposentar #{item.player.squadNumber}</span>
                        </button>
                      ) : null}

                      {item.isAlreadyStaff ? (
                        <span className="text-[11px] font-semibold text-sky-400">Na Comissão</span>
                      ) : item.canJoinStaff ? (
                        <button
                          type="button"
                          onClick={() => setAppointingPlayer(item.player)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 font-semibold transition-colors cursor-pointer"
                        >
                          <Shield className="w-3 h-3" />
                          <span>Convidar Staff</span>
                        </button>
                      ) : null}

                      {!item.canRetireJersey && !item.canJoinStaff && !item.isJerseyRetired && !item.isAlreadyStaff && (
                        <span className="text-[11px] text-slate-600">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
