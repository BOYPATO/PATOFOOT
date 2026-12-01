import React, { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import {
  applyPwaUpdate,
  isPwaUpdateAvailable,
  subscribePwaUpdate,
} from '../services/pwaUpdateService';
import { soundEngine } from '../services/soundEngine';

interface PWAUpdatePromptProps {
  /** Suppresses the prompt during live matches or key modal moments */
  suppressed?: boolean;
}

export const PWAUpdatePrompt: React.FC<PWAUpdatePromptProps> = ({
  suppressed = false,
}) => {
  const [available, setAvailable] = useState<boolean>(() => isPwaUpdateAvailable());
  const [dismissed, setDismissed] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    return subscribePwaUpdate((isReady) => {
      setAvailable(isReady);
      if (isReady) {
        setDismissed(false);
      }
    });
  }, []);

  if (!available || dismissed || suppressed) {
    return null;
  }

  const handleUpdateNow = async () => {
    soundEngine.playClick();
    setUpdating(true);
    await applyPwaUpdate();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-5 right-3 sm:right-5 z-[65] max-w-sm w-[calc(100vw-1.5rem)] sm:w-auto rounded-xl bg-[#0d1526]/95 backdrop-blur-md border border-sky-500/40 shadow-2xl p-3.5 text-white"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/35 flex items-center justify-center shrink-0 mt-0.5">
          <RefreshCw
            className={`w-4 h-4 text-sky-400 ${updating ? 'animate-spin' : ''}`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-white leading-snug">
            Nova versão do PATOFOOT disponível
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
            Atualize agora para aplicar melhorias e correções recentes.
          </p>
          <div className="flex items-center gap-2 mt-2.5">
            <button
              type="button"
              disabled={updating}
              onClick={() => void handleUpdateNow()}
              className="px-3 py-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-slate-950 font-bold text-[11px] transition-colors whitespace-nowrap cursor-pointer"
            >
              {updating ? 'Atualizando...' : 'Atualizar agora'}
            </button>
            <button
              type="button"
              disabled={updating}
              onClick={() => {
                soundEngine.playClick();
                setDismissed(true);
              }}
              className="px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 font-medium text-[11px] transition-colors whitespace-nowrap cursor-pointer"
            >
              Depois
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setDismissed(true);
          }}
          aria-label="Fechar aviso de atualização"
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
