import React, { useMemo, useState } from 'react';
import { Club, MentorshipPair } from '../types/game';
import {
  advanceClubMentorships,
  computeMentorshipCompatibility,
  evaluateClubChemistry,
  getEligibleMentors,
  getEligibleProteges,
  MAX_ACTIVE_MENTORSHIPS,
} from '../utils/chemistryMentorshipEngine';
import { PlayerAvatar } from './PlayerAvatar';
import { soundEngine } from '../services/soundEngine';
import { Award, GraduationCap, HeartHandshake, Link2, Plus, Sparkles, Trash2, Users } from 'lucide-react';

interface ChemistryMentorshipPanelProps {
  club: Club;
  currentDate?: string;
  onUpdateClub: (updatedClub: Club) => void;
}

export const ChemistryMentorshipPanel: React.FC<ChemistryMentorshipPanelProps> = ({
  club,
  currentDate,
  onUpdateClub,
}) => {
  const chemistry = useMemo(() => evaluateClubChemistry(club), [club]);
  const mentors = useMemo(() => getEligibleMentors(club), [club]);
  const proteges = useMemo(() => getEligibleProteges(club), [club]);

  const activePairs = club.mentorshipPairs || [];
  const usedMentorIds = new Set(activePairs.map((p) => p.mentorId));
  const usedProtegeIds = new Set(activePairs.map((p) => p.protegeId));

  const availableMentors = mentors.filter((m) => !usedMentorIds.has(m.id));
  const availableProteges = proteges.filter((p) => !usedProtegeIds.has(p.id));

  const [selectedMentorId, setSelectedMentorId] = useState<string>(availableMentors[0]?.id || '');
  const [selectedProtegeId, setSelectedProtegeId] = useState<string>(availableProteges[0]?.id || '');
  const [notice, setNotice] = useState<string | null>(null);

  const effectiveMentorId = availableMentors.some((m) => m.id === selectedMentorId)
    ? selectedMentorId
    : availableMentors[0]?.id || '';
  const effectiveProtegeId = availableProteges.some((p) => p.id === selectedProtegeId)
    ? selectedProtegeId
    : availableProteges[0]?.id || '';

  const previewMentor = availableMentors.find((m) => m.id === effectiveMentorId);
  const previewProtege = availableProteges.find((p) => p.id === effectiveProtegeId);
  const previewCompat =
    previewMentor && previewProtege
      ? computeMentorshipCompatibility(previewMentor, previewProtege)
      : null;

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  const handleAddPair = () => {
    if (!previewMentor || !previewProtege || activePairs.length >= MAX_ACTIVE_MENTORSHIPS) return;
    soundEngine.playClick();
    const newPair: MentorshipPair = {
      id: `ment_${previewMentor.id}_${previewProtege.id}_${Date.now()}`,
      mentorId: previewMentor.id,
      protegeId: previewProtege.id,
      progress: 0,
      sessionsCompleted: 0,
      startedAtDate: currentDate,
    };
    onUpdateClub({
      ...club,
      mentorshipPairs: [...activePairs, newPair],
    });
    showToast(
      `Dupla de mentoria iniciada: ${previewMentor.name} agora orienta ${previewProtege.name}.`
    );
  };

  const handleRemovePair = (pairId: string) => {
    soundEngine.playClick();
    onUpdateClub({
      ...club,
      mentorshipPairs: activePairs.filter((p) => p.id !== pairId),
    });
  };

  const handleRunMentorshipSession = () => {
    if (activePairs.length === 0) return;
    soundEngine.playClick();
    const { updatedClub, notices } = advanceClubMentorships(club, 16);
    onUpdateClub(updatedClub);
    showToast(
      notices.length > 0
        ? notices[0]
        : `Sessão de mentoria aplicada! ${activePairs.length} jovem(ns) ganharam XP acelerado.`
    );
  };

  const squadById = useMemo(
    () => new Map(club.squad.map((p) => [p.id, p])),
    [club.squad]
  );

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-emerald-400" />
            <span>Entrosamento Tático & Mentoria de Elenco</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Duplas que atuam juntas evoluem o entrosamento em campo; veteranos aceleram o crescimento dos jovens.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs tabular-nums">
          <div className="text-right">
            <div className="text-[11px] text-slate-400">Entrosamento Geral</div>
            <div className="text-lg font-mono font-black text-emerald-400 leading-tight">
              {chemistry.overallChemistry}% · {chemistry.statusLabel}
            </div>
          </div>
        </div>
      </div>

      {notice && (
        <div className="px-3.5 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 font-semibold">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Squad Chemistry & Active Links */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-sky-400" />
                <span>Coesão por Setor (Titulares)</span>
              </span>
              <span className="font-mono text-emerald-300 font-bold tabular-nums">
                {chemistry.matchOvrBonus >= 0 ? `+${chemistry.matchOvrBonus}` : chemistry.matchOvrBonus} OVR em campo
              </span>
            </div>

            <div className="space-y-2.5 tabular-nums">
              {[
                { label: 'Defesa (GOL/DEF)', val: chemistry.defenseChemistry, color: 'bg-sky-400' },
                { label: 'Meio-Campo (VOL/MEI)', val: chemistry.midfieldChemistry, color: 'bg-amber-400' },
                { label: 'Ataque (ATA)', val: chemistry.attackChemistry, color: 'bg-emerald-400' },
              ].map((sec) => (
                <div key={sec.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300">{sec.label}</span>
                    <span className="font-mono font-bold text-white">{sec.val}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${sec.color} transition-all`}
                      style={{ width: `${sec.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Precisão de passe extra</span>
              <strong className="font-mono text-sky-300">+{chemistry.passAccuracyBonusPct}%</strong>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2.5">
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Link2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Duplas Entrosadas em Campo</span>
            </div>
            {chemistry.strongLinks.length === 0 ? (
              <p className="text-xs text-slate-400 leading-relaxed">
                Mantenha sua base titular por 4+ jogos para formar conexões entrosadas e telepáticas entre setores.
              </p>
            ) : (
              <div className="space-y-1.5">
                {chemistry.strongLinks.slice(0, 5).map((link) => (
                  <div
                    key={`${link.playerAId}_${link.playerBId}`}
                    className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-slate-800/60 last:border-b-0"
                  >
                    <div className="min-w-0 truncate text-slate-200 font-medium">
                      {link.playerAName} <span className="text-slate-500">↔</span> {link.playerBName}
                    </div>
                    <div className="shrink-0 font-mono text-[11px] tabular-nums text-emerald-300">
                      {link.matchesTogether} jogos ·{' '}
                      {link.tier === 'TELEPATICA'
                        ? 'Telepática'
                        : link.tier === 'ENTROSADA'
                        ? 'Forte'
                        : 'Ativa'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Veteran -> Youth Mentorship */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-amber-400" />
                <span>
                  Duplas de Mentoria ({activePairs.length}/{MAX_ACTIVE_MENTORSHIPS})
                </span>
              </div>
              {activePairs.length > 0 && (
                <button
                  type="button"
                  onClick={handleRunMentorshipSession}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Aplicar Sessão de Mentoria</span>
                </button>
              )}
            </div>

            {/* Active Pairs List */}
            {activePairs.length > 0 ? (
              <div className="space-y-2.5">
                {activePairs.map((pair) => {
                  const mentor = squadById.get(pair.mentorId);
                  const protege = squadById.get(pair.protegeId);
                  if (!mentor || !protege) return null;
                  const compat = computeMentorshipCompatibility(mentor, protege);
                  return (
                    <div
                      key={pair.id}
                      className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <PlayerAvatar player={mentor} club={club} size="sm" />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">
                              {mentor.name}{' '}
                              <span className="text-slate-400 font-normal">
                                ({mentor.age}a · OVR {mentor.overall})
                              </span>
                            </div>
                            <div className="text-[11px] text-amber-300 truncate">
                              Mentorando {protege.name} ({protege.age}a · OVR {protege.overall}) · +{compat.xpBoostPct}% XP
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemovePair(pair.id)}
                          className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 cursor-pointer transition-colors"
                          title="Encerrar mentoria"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] tabular-nums">
                          <span className="text-slate-400">
                            {pair.completedTrait ? (
                              <span className="text-emerald-300 font-semibold flex items-center gap-1">
                                <Award className="w-3 h-3" />
                                Característica herdada: {pair.completedTrait}
                              </span>
                            ) : (
                              `Transferência de estilo: "${mentor.specialSkill}"`
                            )}
                          </span>
                          <span className="font-mono font-bold text-white">{pair.progress}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              pair.progress >= 100 ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                            style={{ width: `${pair.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Nenhuma mentoria ativa. Conecte um veterano (27+ anos) a uma promessa (≤22 anos) abaixo.
              </p>
            )}

            {/* Add New Mentorship Pair */}
            {activePairs.length < MAX_ACTIVE_MENTORSHIPS && (
              <div className="pt-3 border-t border-slate-800 space-y-2.5">
                {availableMentors.length === 0 || availableProteges.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Para criar uma dupla, seu elenco precisa de ao menos um veterano (27+ anos) e um jovem (≤22 anos) disponíveis.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <label className="space-y-1">
                        <span className="text-[11px] font-semibold text-slate-400">
                          Mentor Veterano (27+ anos)
                        </span>
                        <select
                          value={effectiveMentorId}
                          onChange={(e) => setSelectedMentorId(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                        >
                          {availableMentors.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name} ({m.detailedRole} · {m.age}a · OVR {m.overall})
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-[11px] font-semibold text-slate-400">
                          Jovem Aprendiz (≤22 anos)
                        </span>
                        <select
                          value={effectiveProtegeId}
                          onChange={(e) => setSelectedProtegeId(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                        >
                          {availableProteges.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.detailedRole} · {p.age}a · OVR {p.overall})
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {previewCompat && (
                        <div className="text-[11px] text-slate-300 tabular-nums">
                          Sintonia: <strong className="text-emerald-300">{previewCompat.label} ({previewCompat.score}%)</strong> · Bônus <strong className="text-amber-300">+{previewCompat.xpBoostPct}% XP</strong>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={handleAddPair}
                        className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Iniciar Mentoria</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
