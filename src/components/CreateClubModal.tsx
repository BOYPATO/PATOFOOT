import React, { useMemo, useState } from 'react';
import { Club, EuropeanLeagueId } from '../types/game';
import {
  buildCustomClubFromTemplate,
  buildCustomCrestSvgDataUri,
  CustomClubDraft,
  CustomCrestPattern,
  CustomSquadArchetype,
  getDivisionDefaults,
} from '../utils/createClubEngine';
import { BrazilianStateUF, ESTADUAIS_2026_CONFIG } from '../data/estaduais2026Config';
import { soundEngine } from '../services/soundEngine';
import { Check, Shield, Sparkles, Trophy, Users, X } from 'lucide-react';

interface CreateClubModalProps {
  clubs: Club[];
  defaultManagerName: string;
  onClose: () => void;
  onConfirmCustomClub: (customClub: Club, managerName: string) => void;
}

const CREST_PATTERNS: Array<{ id: CustomCrestPattern; label: string }> = [
  { id: 'VERTICAL_STRIPES', label: 'Listras Verticais' },
  { id: 'HORIZONTAL_BANDS', label: 'Faixas Horizontais' },
  { id: 'DIAGONAL_SASH', label: 'Faixa Diagonal' },
  { id: 'HALVES', label: 'Meio a Meio' },
  { id: 'CLASSIC_CROSS', label: 'Cruz Clássica' },
  { id: 'STAR_SHIELD', label: 'Estrela Central' },
];

const COLOR_PRESETS: Array<{ name: string; primary: string; secondary: string; text: string }> = [
  { name: 'Esmeralda & Ouro', primary: '#047857', secondary: '#fbbf24', text: '#ffffff' },
  { name: 'Rubro-Negro', primary: '#b91c1c', secondary: '#111827', text: '#ffffff' },
  { name: 'Azul Celeste', primary: '#0369a1', secondary: '#f8fafc', text: '#ffffff' },
  { name: 'Tricolor Real', primary: '#1d4ed8', secondary: '#dc2626', text: '#ffffff' },
  { name: 'Alvinegro', primary: '#0f172a', secondary: '#f8fafc', text: '#ffffff' },
  { name: 'Violeta Imperial', primary: '#6d28d9', secondary: '#facc15', text: '#ffffff' },
  { name: 'Laranja Mecânica', primary: '#ea580c', secondary: '#0f172a', text: '#ffffff' },
  { name: 'Grená Clássico', primary: '#881337', secondary: '#38bdf8', text: '#ffffff' },
];

const START_DIVISIONS: Array<{
  id: CustomClubDraft['division'];
  country: 'Brasil' | 'Inglaterra';
  europeanLeagueId?: EuropeanLeagueId;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'D',
    country: 'Brasil',
    label: 'Série D · Brasil',
    subtitle: 'Do zero ao topo (recomendado)',
  },
  {
    id: 'C',
    country: 'Brasil',
    label: 'Série C · Brasil',
    subtitle: 'Projeto em ascensão nacional',
  },
  {
    id: 'B',
    country: 'Brasil',
    label: 'Série B · Brasil',
    subtitle: 'Briga direta pelo acesso à elite',
  },
  {
    id: 'A',
    country: 'Brasil',
    label: 'Série A · Brasil',
    subtitle: 'Estreia imediata na 1ª Divisão',
  },
  {
    id: 'EU',
    country: 'Inglaterra',
    europeanLeagueId: 'eng_league_two',
    label: 'League Two · Inglaterra',
    subtitle: 'Escalada até a Premier League',
  },
];

const SQUAD_ARCHETYPES: Array<{
  id: CustomSquadArchetype;
  label: string;
  desc: string;
}> = [
  {
    id: 'JOVEM_PROMISSOR',
    label: 'Base Promissora',
    desc: 'Elenco jovem (19–24 anos), alto potencial de evolução e academia nível 2.',
  },
  {
    id: 'EQUILIBRADO',
    label: 'Elenco Equilibrado',
    desc: 'Mistura ideal entre jovens talentos e titulares prontos.',
  },
  {
    id: 'EXPERIENTE_CASCUDO',
    label: 'Cascudo & Experiente',
    desc: '+1 OVR imediato com veteranos prontos para acesso rápido.',
  },
];

export const CreateClubModal: React.FC<CreateClubModalProps> = ({
  clubs,
  defaultManagerName,
  onClose,
  onConfirmCustomClub,
}) => {
  const [name, setName] = useState('Atlético Novo Horizonte');
  const [shortName, setShortName] = useState('Novo Horizonte');
  const [initials, setInitials] = useState('CNH');
  const [stadiumName, setStadiumName] = useState('Arena Horizonte');
  const [managerName, setManagerName] = useState(defaultManagerName || 'Treinador');
  const [stateUf, setStateUf] = useState<BrazilianStateUF>('SP');
  const [divisionIdx, setDivisionIdx] = useState<number>(0);
  const [primaryColor, setPrimaryColor] = useState('#047857');
  const [secondaryColor, setSecondaryColor] = useState('#fbbf24');
  const [textColor, setTextColor] = useState('#ffffff');
  const [crestPattern, setCrestPattern] = useState<CustomCrestPattern>('VERTICAL_STRIPES');
  const [squadArchetype, setSquadArchetype] = useState<CustomSquadArchetype>('EQUILIBRADO');

  const selectedDivCfg = START_DIVISIONS[divisionIdx] || START_DIVISIONS[0];

  const replaceableClubs = useMemo(() => {
    if (selectedDivCfg.id === 'EU') {
      return clubs
        .filter((c) => c.europeanLeagueId === selectedDivCfg.europeanLeagueId)
        .sort((a, b) => a.reputation - b.reputation || a.name.localeCompare(b.name));
    }
    const inDiv = clubs.filter(
      (c) =>
        (c.country || 'Brasil') === 'Brasil' &&
        c.division === selectedDivCfg.id &&
        c.id !== 'fla' &&
        c.id !== 'pal'
    );
    const sameState = inDiv.filter((c) => c.state === stateUf);
    const sorted = (sameState.length > 0 ? sameState : inDiv).sort(
      (a, b) => a.reputation - b.reputation || a.name.localeCompare(b.name)
    );
    return sorted;
  }, [clubs, selectedDivCfg, stateUf]);

  const [manualReplaceId, setManualReplaceId] = useState<string>('');
  const effectiveReplaceClub = useMemo(() => {
    if (manualReplaceId) {
      const found = replaceableClubs.find((c) => c.id === manualReplaceId);
      if (found) return found;
    }
    return replaceableClubs[0] || clubs[0];
  }, [manualReplaceId, replaceableClubs, clubs]);

  const previewCrestUri = useMemo(
    () =>
      buildCustomCrestSvgDataUri({
        initials: initials || 'CNH',
        primaryColor,
        secondaryColor,
        textColor,
        pattern: crestPattern,
      }),
    [initials, primaryColor, secondaryColor, textColor, crestPattern]
  );

  const divDefaults = getDivisionDefaults(selectedDivCfg.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveReplaceClub) return;
    soundEngine.playClick();
    const draft: CustomClubDraft = {
      name: name.trim() || 'Atlético Novo Horizonte',
      shortName: shortName.trim() || name.trim().slice(0, 14) || 'Novo Horizonte',
      initials: initials.trim().toUpperCase().slice(0, 3) || 'CNH',
      state: stateUf,
      country: selectedDivCfg.country,
      division: selectedDivCfg.id,
      europeanLeagueId: selectedDivCfg.europeanLeagueId,
      primaryColor,
      secondaryColor,
      textColor,
      crestPattern,
      stadiumName: stadiumName.trim() || `Arena ${shortName.trim() || 'Central'}`,
      squadArchetype,
      replacesClubId: effectiveReplaceClub.id,
    };

    const built = buildCustomClubFromTemplate(draft, effectiveReplaceClub, managerName);
    onConfirmCustomClub(built, managerName.trim() || 'Treinador');
  };

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/90 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl my-auto flex flex-col max-h-[94dvh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-white truncate">
                Criar Meu Clube (Do Zero ao Topo)
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Personalize nome, cores, escudo próprio e comece sua história na liga escolhida
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white cursor-pointer transition-colors"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 py-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Live Preview Column */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col items-center text-center">
                <div className="w-28 h-28 flex items-center justify-center mb-3">
                  <img
                    src={previewCrestUri}
                    alt={name || 'Escudo do Clube'}
                    className="w-24 h-28 object-contain drop-shadow-xl"
                  />
                </div>
                <div className="text-lg font-black text-white leading-tight">
                  {name || 'Seu Clube'}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {selectedDivCfg.label} · {selectedDivCfg.country === 'Brasil' ? stateUf : 'ENG'}
                </div>
                <div className="mt-4 w-full pt-4 border-t border-slate-800 grid grid-cols-2 gap-2 text-left text-xs tabular-nums">
                  <div>
                    <div className="text-[11px] text-slate-400">Caixa Inicial</div>
                    <div className="font-mono font-bold text-emerald-400">
                      R$ {(divDefaults.balance / 1_000_000).toFixed(2)}M
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">OVR Base</div>
                    <div className="font-mono font-bold text-sky-300">
                      ~{divDefaults.baseOvr} OVR
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Estádio</div>
                    <div className="font-bold text-slate-200 truncate">
                      {divDefaults.capacity.toLocaleString('pt-BR')} lug.
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Elenco</div>
                    <div className="font-bold text-slate-200">24 atletas</div>
                  </div>
                </div>
              </div>

              {/* Color Presets */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                <div className="text-xs font-bold text-slate-200">Combinações Rápidas</div>
                <div className="grid grid-cols-4 gap-2">
                  {COLOR_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setPrimaryColor(preset.primary);
                        setSecondaryColor(preset.secondary);
                        setTextColor(preset.text);
                      }}
                      title={preset.name}
                      className="h-8 rounded-lg border border-white/15 overflow-hidden flex cursor-pointer hover:scale-105 transition-transform"
                    >
                      <span className="w-1/2 h-full" style={{ backgroundColor: preset.primary }} />
                      <span className="w-1/2 h-full" style={{ backgroundColor: preset.secondary }} />
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <label className="text-[11px] text-slate-400 flex flex-col gap-1">
                    <span>Primária</span>
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-full h-8 rounded bg-slate-950 border border-slate-700 cursor-pointer"
                    />
                  </label>
                  <label className="text-[11px] text-slate-400 flex flex-col gap-1">
                    <span>Secundária</span>
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-full h-8 rounded bg-slate-950 border border-slate-700 cursor-pointer"
                    />
                  </label>
                  <label className="text-[11px] text-slate-400 flex flex-col gap-1">
                    <span>Texto</span>
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="w-full h-8 rounded bg-slate-950 border border-slate-700 cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Right Configuration Column */}
            <div className="lg:col-span-8 space-y-4">
              {/* Identity Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <label className="sm:col-span-6 space-y-1">
                  <span className="text-xs font-semibold text-slate-300">Nome Completo do Clube</span>
                  <input
                    type="text"
                    required
                    maxLength={32}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Sport Club Horizonte"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </label>
                <label className="sm:col-span-4 space-y-1">
                  <span className="text-xs font-semibold text-slate-300">Nome Curto</span>
                  <input
                    type="text"
                    required
                    maxLength={16}
                    value={shortName}
                    onChange={(e) => setShortName(e.target.value)}
                    placeholder="Ex: Horizonte"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-semibold text-slate-300">Sigla</span>
                  <input
                    type="text"
                    required
                    maxLength={3}
                    value={initials}
                    onChange={(e) => setInitials(e.target.value.toUpperCase())}
                    placeholder="CNH"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono font-bold uppercase text-white focus:outline-none focus:border-emerald-400"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <label className="sm:col-span-5 space-y-1">
                  <span className="text-xs font-semibold text-slate-300">Nome do Estádio</span>
                  <input
                    type="text"
                    required
                    maxLength={32}
                    value={stadiumName}
                    onChange={(e) => setStadiumName(e.target.value)}
                    placeholder="Ex: Arena Horizonte"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </label>
                <label className="sm:col-span-4 space-y-1">
                  <span className="text-xs font-semibold text-slate-300">Seu Nome de Técnico</span>
                  <input
                    type="text"
                    required
                    maxLength={28}
                    value={managerName}
                    onChange={(e) => setManagerName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                  />
                </label>
                {selectedDivCfg.country === 'Brasil' && (
                  <label className="sm:col-span-3 space-y-1">
                    <span className="text-xs font-semibold text-slate-300">Estado (Estadual)</span>
                    <select
                      value={stateUf}
                      onChange={(e) => {
                        setStateUf(e.target.value as BrazilianStateUF);
                        setManualReplaceId('');
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-400"
                    >
                      {ESTADUAIS_2026_CONFIG.map((uf) => (
                        <option key={uf.uf} value={uf.uf}>
                          {uf.uf} · {uf.shortName}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {/* Crest Pattern */}
              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2">
                  Desenho do Escudo Próprio
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CREST_PATTERNS.map((pat) => {
                    const active = crestPattern === pat.id;
                    return (
                      <button
                        key={pat.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setCrestPattern(pat.id);
                        }}
                        className={`px-3 py-2 rounded-lg border text-xs font-bold text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-950/60 border-emerald-400 text-emerald-200'
                            : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {pat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Starting Division */}
              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>Divisão Inicial</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {START_DIVISIONS.map((div, idx) => {
                    const active = divisionIdx === idx;
                    return (
                      <button
                        key={div.label}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setDivisionIdx(idx);
                          setManualReplaceId('');
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-950/60 border-sky-400 text-white'
                            : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-xs font-bold">{div.label}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{div.subtitle}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Squad Profile */}
              <div>
                <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Perfil do Elenco Inicial</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {SQUAD_ARCHETYPES.map((arch) => {
                    const active = squadArchetype === arch.id;
                    return (
                      <button
                        key={arch.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSquadArchetype(arch.id);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-950/60 border-emerald-400 text-white'
                            : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-xs font-bold">{arch.label}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{arch.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Slot replacement */}
              {replaceableClubs.length > 0 && (
                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="text-xs text-slate-400">
                    Vaga na liga (substitui este clube no calendário mantendo os demais intactos):
                  </div>
                  <select
                    value={effectiveReplaceClub?.id || ''}
                    onChange={(e) => setManualReplaceId(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-400"
                  >
                    {replaceableClubs.slice(0, 24).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.state || c.country})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Todos os outros clubes do jogo continuam com seus escudos originais.</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={clubs.length === 0 || !effectiveReplaceClub}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Fundar Clube e Iniciar Carreira</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
