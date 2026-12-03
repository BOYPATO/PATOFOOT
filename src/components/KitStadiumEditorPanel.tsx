import React, { useEffect, useState } from 'react';
import { Club, ClubKitConfig, ClubKitDesign, KitPatternType } from '../types/game';
import {
  getContrastingKitTextColor,
  KIT_COLOR_PALETTE,
  KIT_PATTERN_OPTIONS,
  resolveClubKitConfig,
} from '../utils/clubKitEngine';
import { ClubKitSvg } from './ClubKitSvg';
import { soundEngine } from '../services/soundEngine';
import {
  Building2,
  Check,
  Palette,
  RotateCcw,
  Save,
  Shirt,
  Sparkles,
} from 'lucide-react';

interface KitStadiumEditorPanelProps {
  club: Club;
  onSaveClubCustomization: (updatedClub: Club) => void;
}

export const KitStadiumEditorPanel: React.FC<KitStadiumEditorPanelProps> = ({
  club,
  onSaveClubCustomization,
}) => {
  const [activeKitSlot, setActiveKitSlot] = useState<'home' | 'away'>('home');
  const [kitConfig, setKitConfig] = useState<ClubKitConfig>(() => resolveClubKitConfig(club));
  const [clubName, setClubName] = useState<string>(club.name);
  const [shortName, setShortName] = useState<string>(club.shortName);
  const [initials, setInitials] = useState<string>(club.initials);
  const [stadiumName, setStadiumName] = useState<string>(club.stadium.name);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  useEffect(() => {
    setKitConfig(resolveClubKitConfig(club));
    setClubName(club.name);
    setShortName(club.shortName);
    setInitials(club.initials);
    setStadiumName(club.stadium.name);
  }, [club.id]);

  const activeKit: ClubKitDesign = kitConfig[activeKitSlot];

  const updateActiveKit = (patch: Partial<ClubKitDesign>) => {
    setKitConfig((prev) => {
      const current = prev[activeKitSlot];
      const nextDesign: ClubKitDesign = { ...current, ...patch };
      if (patch.primary && !patch.accent) {
        nextDesign.accent = getContrastingKitTextColor(patch.primary);
      }
      return {
        ...prev,
        [activeKitSlot]: nextDesign,
      };
    });
  };

  const handleResetDefaults = () => {
    soundEngine.playClick();
    const fallback = resolveClubKitConfig({ ...club, kitConfig: undefined });
    setKitConfig(fallback);
    setClubName(club.name);
    setShortName(club.shortName);
    setInitials(club.initials);
    setStadiumName(club.stadium.name);
    setSavedFeedback('Prévia restaurada para a configuração atual do clube.');
    window.setTimeout(() => setSavedFeedback(null), 3200);
  };

  const handleSaveChanges = () => {
    const cleanName = clubName.trim() || club.name;
    const cleanShort = shortName.trim() || club.shortName;
    const cleanInitials =
      initials
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 3) || club.initials;
    const cleanStadium = stadiumName.trim() || club.stadium.name;

    const updatedClub: Club = {
      ...club,
      name: cleanName,
      shortName: cleanShort,
      initials: cleanInitials,
      colors: {
        primary: kitConfig.home.primary,
        secondary: kitConfig.home.secondary,
        text: getContrastingKitTextColor(kitConfig.home.primary),
      },
      kitConfig,
      stadium: {
        ...club.stadium,
        name: cleanStadium,
      },
    };

    soundEngine.playFanfare();
    onSaveClubCustomization(updatedClub);
    setSavedFeedback(
      `Identidade, uniformes e estádio "${cleanStadium}" salvos e aplicados em todo o jogo!`
    );
    window.setTimeout(() => setSavedFeedback(null), 4200);
  };

  const renderColorRow = (
    label: string,
    currentValue: string,
    onChange: (hex: string) => void
  ) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-300">{label}</span>
        <label className="flex items-center gap-2 text-[11px] font-mono text-slate-400 cursor-pointer">
          <span>{currentValue.toUpperCase()}</span>
          <input
            type="color"
            value={currentValue}
            onChange={(e) => onChange(e.target.value)}
            className="w-6 h-6 rounded border border-slate-700 bg-transparent cursor-pointer"
            aria-label={`Selecionar cor personalizada para ${label}`}
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {KIT_COLOR_PALETTE.map((hex) => {
          const isSelected = currentValue.toUpperCase() === hex.toUpperCase();
          return (
            <button
              key={hex}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onChange(hex);
              }}
              className={`w-6 h-6 rounded-md border transition-transform cursor-pointer flex items-center justify-center ${
                isSelected
                  ? 'border-sky-400 scale-110 ring-1 ring-sky-400'
                  : 'border-slate-700 hover:scale-105'
              }`}
              style={{ backgroundColor: hex }}
              title={hex}
            >
              {isSelected && (
                <Check
                  className="w-3.5 h-3.5"
                  style={{ color: getContrastingKitTextColor(hex) }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {savedFeedback && (
        <div className="rounded-xl p-3.5 text-xs font-bold flex items-center gap-2.5 border bg-emerald-500/15 border-emerald-500/40 text-emerald-200">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{savedFeedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Live Home & Away Kit Showcase */}
        <div className="xl:col-span-5 bg-[#0c1424] border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
              <div>
                <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Shirt className="w-5 h-5 text-sky-400 shrink-0" />
                  Vitrine Oficial de Uniformes
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  As cores do Uniforme 1 atualizam o escudo, placar e jogadores no campo 2D.
                </p>
              </div>
            </div>

            {/* Club Header Preview */}
            <div className="mt-5 p-4 rounded-xl bg-[#070c16] border border-slate-800/90 flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl border-2 flex items-center justify-center font-mono font-black text-sm shrink-0"
                style={{
                  backgroundColor: kitConfig.home.primary,
                  borderColor: kitConfig.home.secondary,
                  color: getContrastingKitTextColor(kitConfig.home.primary),
                }}
              >
                {(initials || club.initials).slice(0, 3).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-black text-white truncate">
                  {clubName || club.name}
                </h3>
                <p className="text-xs text-slate-400 truncate tabular-nums">
                  {stadiumName || club.stadium.name} ·{' '}
                  {club.stadium.capacity.toLocaleString('pt-BR')} lugares · Nível{' '}
                  {club.stadium.level}/5
                </p>
              </div>
            </div>

            {/* Side-by-Side Home & Away SVG Previews */}
            <div className="grid grid-cols-2 gap-4 mt-5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveKitSlot('home');
                }}
                className={`p-4 rounded-xl border flex flex-col items-center gap-3 transition-colors cursor-pointer ${
                  activeKitSlot === 'home'
                    ? 'bg-sky-500/10 border-sky-400/60'
                    : 'bg-[#070c16] border-slate-800/90 hover:border-slate-700'
                }`}
              >
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    activeKitSlot === 'home' ? 'text-sky-300' : 'text-slate-400'
                  }`}
                >
                  Uniforme 1 · Titular
                </span>
                <ClubKitSvg
                  kit={kitConfig.home}
                  initials={initials || club.initials}
                  squadNumber="10"
                  size="md"
                  showShorts
                />
                <span className="text-[11px] text-slate-400">
                  {KIT_PATTERN_OPTIONS.find((p) => p.id === kitConfig.home.pattern)?.shortLabel}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveKitSlot('away');
                }}
                className={`p-4 rounded-xl border flex flex-col items-center gap-3 transition-colors cursor-pointer ${
                  activeKitSlot === 'away'
                    ? 'bg-sky-500/10 border-sky-400/60'
                    : 'bg-[#070c16] border-slate-800/90 hover:border-slate-700'
                }`}
              >
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    activeKitSlot === 'away' ? 'text-sky-300' : 'text-slate-400'
                  }`}
                >
                  Uniforme 2 · Reserva
                </span>
                <ClubKitSvg
                  kit={kitConfig.away}
                  initials={initials || club.initials}
                  squadNumber="9"
                  size="md"
                  showShorts
                />
                <span className="text-[11px] text-slate-400">
                  {KIT_PATTERN_OPTIONS.find((p) => p.id === kitConfig.away.pattern)?.shortLabel}
                </span>
              </button>
            </div>
          </div>

          {/* Save / Reset Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-800/80">
            <button
              type="button"
              onClick={handleSaveChanges}
              className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4 shrink-0" />
              <span>Salvar Uniformes e Estádio</span>
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Restaurar</span>
            </button>
          </div>
        </div>

        {/* Right: Kit Design Controls & Club/Stadium Identity */}
        <div className="xl:col-span-7 space-y-6">
          {/* Kit Customizer Card */}
          <div className="bg-[#0c1424] border border-slate-800/80 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Palette className="w-5 h-5 text-amber-400 shrink-0" />
                  Personalizar {activeKitSlot === 'home' ? 'Uniforme 1 (Titular)' : 'Uniforme 2 (Reserva)'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Escolha o modelo da camisa, combinação de cores, numeração e calção.
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-[#070c16] p-1 rounded-xl border border-slate-800 self-start">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveKitSlot('home');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activeKitSlot === 'home'
                      ? 'bg-sky-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Titular (1)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveKitSlot('away');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    activeKitSlot === 'away'
                      ? 'bg-sky-400 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Reserva (2)
                </button>
              </div>
            </div>

            {/* Pattern Selector */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-300 block">
                Estampa / Padrão da Camisa
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {KIT_PATTERN_OPTIONS.map((opt) => {
                  const isSelected = activeKit.pattern === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        updateActiveKit({ pattern: opt.id as KitPatternType });
                      }}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-sky-500/15 border-sky-400/60 text-sky-200'
                          : 'bg-[#070c16] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Pickers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {renderColorRow('Cor Principal da Camisa', activeKit.primary, (hex) =>
                updateActiveKit({ primary: hex })
              )}
              {renderColorRow('Cor Secundária (Listras / Detalhes)', activeKit.secondary, (hex) =>
                updateActiveKit({ secondary: hex })
              )}
              {renderColorRow('Cor da Numeração & Escudo', activeKit.accent, (hex) =>
                updateActiveKit({ accent: hex })
              )}
              {renderColorRow('Cor do Calção', activeKit.shortsColor, (hex) =>
                updateActiveKit({ shortsColor: hex })
              )}
            </div>
          </div>

          {/* Stadium & Club Identity Editor Card */}
          <div className="bg-[#0c1424] border border-slate-800/80 rounded-2xl p-6 space-y-4">
            <div className="pb-3 border-b border-slate-800/80">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-400 shrink-0" />
                Identidade do Clube & Nome do Estádio
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Renomeie sua arena (ideal para Naming Rights ou nova casa) e personalize os dados oficiais do clube.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nome Oficial do Estádio
                </label>
                <input
                  type="text"
                  maxLength={48}
                  value={stadiumName}
                  onChange={(e) => setStadiumName(e.target.value)}
                  placeholder="Ex: Arena do Clube"
                  className="w-full bg-[#070c16] border border-slate-800 focus:border-sky-400 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Nome Completo do Clube
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  className="w-full bg-[#070c16] border border-slate-800 focus:border-sky-400 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Nome Curto
                  </label>
                  <input
                    type="text"
                    maxLength={22}
                    value={shortName}
                    onChange={(e) => setShortName(e.target.value)}
                    className="w-full bg-[#070c16] border border-slate-800 focus:border-sky-400 rounded-xl px-3 py-2.5 text-sm font-semibold text-white outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Sigla
                  </label>
                  <input
                    type="text"
                    maxLength={3}
                    value={initials}
                    onChange={(e) =>
                      setInitials(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3))
                    }
                    className="w-full bg-[#070c16] border border-slate-800 focus:border-sky-400 rounded-xl px-3 py-2.5 text-sm font-mono font-black text-center text-white uppercase outline-none transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
