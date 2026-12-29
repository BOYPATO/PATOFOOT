import React, { useState, useMemo } from 'react';
import { Club, GameSave, PendingTransferDeal, Player, TransferHistoryRecord } from '../types/game';
import { soundEngine } from '../services/soundEngine';
import {
  getClubSeasonLoanCounts,
  MAX_SEASON_LOANS_OUT,
  previewLoanEndDateInfo,
  resolveLoanScheduleInfo,
} from '../utils/loanEngine';
import {
  findPendingTransferForPlayer,
  getTransferWindowStatus,
} from '../utils/transferWindowEngine';
import {
  formatPlayerNationalityFull,
  resolvePlayerNationality,
} from '../utils/nationalityUtils';
import {
  ClausePackageInput,
  computeDefaultMilestoneBonusAmount,
  computeSaleAdjustedUpfrontOffer,
} from '../utils/transferClausesEngine';
import {
  evaluateDirectSaleCounterOffer,
  evaluateLoanOutCounterOffer,
  findInstantBuyersForPlayer,
  generateIncomingLoanOffersForPlayer,
  IncomingLoanBuyClauseType,
  IncomingLoanOffer,
  InstantBuyerQuote,
} from '../utils/aiTransferEngine';
import {
  CANONICAL_SECTOR_FILTER_OPTIONS,
  comparePlayersByPosition,
  matchesCanonicalPositionFilter,
} from '../utils/playerOrdering';
import { PlayerAvatar } from './PlayerAvatar';
import { usePlayerInspection } from '../context/PlayerInspectionContext';
import confetti from 'canvas-confetti';
import {
  Search,
  Tag,
  Handshake,
  DollarSign,
  X,
  ArrowRightLeft,
  Sparkles,
  Percent,
  Clock,
  SlidersHorizontal,
} from 'lucide-react';

interface SquadManagementViewProps {
  gameState?: GameSave;
  userClub: Club;
  allClubs: Club[];
  currentDate?: string;
  pendingTransfers?: PendingTransferDeal[];
  transferHistory?: TransferHistoryRecord[];
  currentSeasonYear?: number;
  saSeasonYear?: number;
  europeSeasonYear?: number;
  onUpdateSquad: (squad: Player[]) => void;
  onSellPlayerToClub: (
    playerId: string,
    buyerClubId: string,
    salePrice: number,
    clausePkg?: ClausePackageInput
  ) => boolean;
  onLoanOutPlayer: (
    playerId: string,
    toClubId: string,
    durationRounds: number,
    wageSharePct: number,
    buyOptionFee?: number,
    loanFeeReceived?: number,
    buyObligation?: boolean
  ) => boolean;
  onListPlayerForSale: (playerId: string, askingPrice: number) => void;
  onDelistPlayerForSale: (playerId: string) => void;
  onTogglePlayerForLoan: (playerId: string, list: boolean) => void;
}

export const SquadManagementView: React.FC<SquadManagementViewProps> = ({
  gameState,
  userClub,
  allClubs,
  currentDate,
  pendingTransfers = [],
  transferHistory = [],
  currentSeasonYear,
  saSeasonYear,
  europeSeasonYear,
  onSellPlayerToClub,
  onLoanOutPlayer,
  onListPlayerForSale,
  onDelistPlayerForSale,
  onTogglePlayerForLoan,
}) => {
  const windowStatus = useMemo(
    () => getTransferWindowStatus(currentDate, userClub),
    [currentDate, userClub]
  );
  const seasonLoanCounts = useMemo(
    () =>
      getClubSeasonLoanCounts({
        club: userClub,
        transferHistory,
        currentSeasonYear:
          currentSeasonYear || Number((currentDate || '2027-01-01').slice(0, 4)) || 2027,
        saSeasonYear,
        europeSeasonYear,
      }),
    [userClub, transferHistory, currentSeasonYear, currentDate, saSeasonYear, europeSeasonYear]
  );
  const inspection = usePlayerInspection();
  const [filterRole, setFilterRole] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'FOR_SALE' | 'FOR_LOAN' | 'STARTERS' | 'RESERVES'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const effectiveGameState: GameSave = useMemo(
    () =>
      gameState ||
      ({
        clubs: allClubs,
        userClubId: userClub.id,
        currentDate: currentDate || '2027-01-10',
        pendingTransfers,
      } as GameSave),
    [gameState, allClubs, userClub.id, currentDate, pendingTransfers]
  );

  // Modals
  const [saleModalPlayer, setSaleModalPlayer] = useState<Player | null>(null);
  const [loanModalPlayer, setLoanModalPlayer] = useState<Player | null>(null);

  // Sale Modal state (unified AI instant buyers + counter-offer)
  const [customAskingPrice, setCustomAskingPrice] = useState<number>(0);
  const [saleSellOnPct, setSaleSellOnPct] = useState<number>(0);
  const [saleGoalBonus, setSaleGoalBonus] = useState<boolean>(false);
  const [saleAppsBonus, setSaleAppsBonus] = useState<boolean>(false);
  const [instantBuyers, setInstantBuyers] = useState<InstantBuyerQuote[]>([]);
  const [sellValuationSummary, setSellValuationSummary] = useState<string>('');
  const [sellBlockReason, setSellBlockReason] = useState<string | null>(null);
  const [counteredBuyers, setCounteredBuyers] = useState<Record<string, boolean>>({});
  const [activeCounterBuyerId, setActiveCounterBuyerId] = useState<string | null>(null);
  const [customCounterFee, setCustomCounterFee] = useState<number>(0);
  const [saleFeedback, setSaleFeedback] = useState<{
    type: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);

  // Incoming Loan Offers Modal state (clubs approach immediately when player is offered for loan)
  const [incomingLoanOffers, setIncomingLoanOffers] = useState<IncomingLoanOffer[]>([]);
  const [loanBlockReason, setLoanBlockReason] = useState<string | null>(null);
  const [loanOfferCountered, setLoanOfferCountered] = useState<Record<string, boolean>>({});
  const [activeLoanCounterId, setActiveLoanCounterId] = useState<string | null>(null);
  const [counterLoanWageShare, setCounterLoanWageShare] = useState<number>(80);
  const [counterLoanUpfrontFee, setCounterLoanUpfrontFee] = useState<number>(0);
  const [counterLoanBuyClause, setCounterLoanBuyClause] =
    useState<IncomingLoanBuyClauseType>('NONE');
  const [counterLoanBuyFee, setCounterLoanBuyFee] = useState<number>(0);
  const [loanFeedback, setLoanFeedback] = useState<{
    type: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Squad metrics
  const totalPayroll = userClub.squad.reduce((sum, p) => sum + p.wage, 0);
  const totalSquadValue = userClub.squad.reduce((sum, p) => sum + p.marketValue, 0);
  const forSaleCount = userClub.squad.filter((p) => p.isListedForSale).length;
  const forLoanCount = userClub.squad.filter((p) => p.isListedForLoan).length;

  // Filtered squad list (ordered GOL -> LAT -> ZAG -> VOL -> MEI -> ATA)
  const filteredSquad = useMemo(() => {
    return userClub.squad
      .filter((p) => {
        if (!matchesCanonicalPositionFilter(p, filterRole)) return false;

        if (filterStatus === 'FOR_SALE' && !p.isListedForSale) return false;
        if (filterStatus === 'FOR_LOAN' && !p.isListedForLoan) return false;
        if (filterStatus === 'STARTERS' && !p.isStarter) return false;
        if (filterStatus === 'RESERVES' && p.isStarter) return false;

        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchesName = p.name.toLowerCase().includes(query);
          const matchesRole = p.detailedRole.toLowerCase().includes(query);
          const matchesNat = resolvePlayerNationality(p, userClub.country || 'Brasil')
            .toLowerCase()
            .includes(query);
          if (!matchesName && !matchesRole && !matchesNat) return false;
        }

        return true;
      })
      .sort((a, b) => comparePlayersByPosition(a, b));
  }, [userClub.squad, userClub.country, filterRole, filterStatus, searchQuery]);

  // Open Sale Modal with realistic, distinct AI buyer offers
  const handleOpenSaleModal = (player: Player) => {
    soundEngine.playClick();
    const scan = findInstantBuyersForPlayer(effectiveGameState, player.id);
    setSaleModalPlayer(player);
    setCustomAskingPrice(player.askingPrice || player.marketValue);
    setSaleSellOnPct(player.age <= 24 ? 10 : 0);
    setSaleGoalBonus(false);
    setSaleAppsBonus(false);
    setInstantBuyers(scan.buyers);
    setSellValuationSummary(scan.valuationSummary || '');
    setSellBlockReason(scan.eligible ? null : scan.blockReason || 'Venda indisponível no momento.');
    setCounteredBuyers({});
    setActiveCounterBuyerId(null);
    setCustomCounterFee(0);
    setSaleFeedback(null);
  };

  // Open Loan Modal with immediate incoming offers from genuinely interested clubs
  const handleOpenLoanModal = (player: Player) => {
    soundEngine.playClick();
    const result = generateIncomingLoanOffersForPlayer(effectiveGameState, player.id);
    setLoanModalPlayer(player);
    setIncomingLoanOffers(result.offers);
    setLoanBlockReason(
      result.eligible ? null : result.blockReason || 'Empréstimo indisponível no momento.'
    );
    setLoanOfferCountered({});
    setActiveLoanCounterId(null);
    setLoanFeedback(null);
  };

  const activeSaleClausePkg: ClausePackageInput = useMemo(
    () => ({
      sellOnPercentage: saleSellOnPct,
      enableGoalBonus: saleGoalBonus,
      enableAppearancesBonus: saleAppsBonus,
    }),
    [saleSellOnPct, saleGoalBonus, saleAppsBonus]
  );

  // Open inline counter-offer on a direct sale buyer
  const handleStartSaleCounter = (buyer: InstantBuyerQuote) => {
    soundEngine.playClick();
    const step = buyer.offeredFee < 250_000 ? 10_000 : 50_000;
    const defaultCounter = Math.max(
      buyer.offeredFee + step,
      Math.round((buyer.offeredFee * 1.1) / step) * step
    );
    setActiveCounterBuyerId(buyer.club.id);
    setCustomCounterFee(defaultCounter);
    setSaleFeedback(null);
  };

  // Submit custom counter-offer to an interested buyer
  const handleSubmitSaleCounter = (buyer: InstantBuyerQuote) => {
    if (!saleModalPlayer) return;
    const outcome = evaluateDirectSaleCounterOffer(buyer, customCounterFee);
    setCounteredBuyers((prev) => ({ ...prev, [buyer.club.id]: true }));
    setActiveCounterBuyerId(null);

    if (outcome.status === 'ACCEPTED' || outcome.status === 'COUNTERED') {
      soundEngine.playClick();
      const marketVal = Math.max(1, saleModalPlayer.marketValue);
      const updatedDelta = Math.round(((outcome.finalFee - marketVal) / marketVal) * 100);
      setInstantBuyers((prev) =>
        prev.map((item) =>
          item.club.id === buyer.club.id
            ? { ...item, offeredFee: outcome.finalFee, deltaVsMarketPct: updatedDelta }
            : item
        )
      );
      setSaleFeedback({
        type: outcome.status === 'ACCEPTED' ? 'success' : 'info',
        text: outcome.message,
      });
    } else {
      soundEngine.playWhistle(false);
      setInstantBuyers((prev) => prev.filter((item) => item.club.id !== buyer.club.id));
      setSaleFeedback({ type: 'error', text: outcome.message });
    }
  };

  // Execute Sale to Buyer Club
  const handleAcceptOffer = (buyerClub: Club, baseOfferPrice: number) => {
    if (!saleModalPlayer) return;
    soundEngine.playFanfare();
    confetti({ particleCount: 120, spread: 80 });

    const finalUpfrontPrice = computeSaleAdjustedUpfrontOffer(
      baseOfferPrice,
      activeSaleClausePkg
    );
    const hasClauses =
      activeSaleClausePkg.sellOnPercentage > 0 ||
      activeSaleClausePkg.enableGoalBonus ||
      activeSaleClausePkg.enableAppearancesBonus;

    const success = onSellPlayerToClub(
      saleModalPlayer.id,
      buyerClub.id,
      finalUpfrontPrice,
      hasClauses ? activeSaleClausePkg : undefined
    );
    if (success) {
      const clauseLabel =
        activeSaleClausePkg.sellOnPercentage > 0
          ? ` (+${activeSaleClausePkg.sellOnPercentage}% de venda futura)`
          : '';
      setSaleFeedback({
        type: 'success',
        text: windowStatus.isOpen
          ? `Sucesso! ${saleModalPlayer.name} foi vendido ao ${buyerClub.name} por ${formatCurrency(finalUpfrontPrice)}${clauseLabel}!`
          : `Venda fechada! Caixa creditado em ${formatCurrency(finalUpfrontPrice)}${clauseLabel}. ${saleModalPlayer.name} seguirá no elenco até se apresentar ao ${buyerClub.name} em ${windowStatus.nextOpenDisplay}!`,
      });
      setTimeout(() => {
        setSaleModalPlayer(null);
        setSaleFeedback(null);
      }, 2100);
    }
  };

  // Save Asking Price & List For Sale
  const handleConfirmListForSale = () => {
    if (!saleModalPlayer) return;
    soundEngine.playClick();
    onListPlayerForSale(saleModalPlayer.id, customAskingPrice);
    setSaleFeedback({
      type: 'info',
      text: `Jogador listado para venda por ${formatCurrency(customAskingPrice)}! Clubes interessados farão novas propostas.`,
    });
    setTimeout(() => {
      setSaleModalPlayer(null);
      setSaleFeedback(null);
    }, 1800);
  };

  // Remove from Sale
  const handleRemoveFromSale = (playerId: string) => {
    soundEngine.playClick();
    onDelistPlayerForSale(playerId);
  };

  // Accept an incoming loan offer from an interested club
  const handleAcceptIncomingLoan = (offer: IncomingLoanOffer) => {
    if (!loanModalPlayer) return;

    if (seasonLoanCounts.loansOutCount >= MAX_SEASON_LOANS_OUT) {
      soundEngine.playWhistle(false);
      setLoanFeedback({
        type: 'error',
        text: `Limite de ${MAX_SEASON_LOANS_OUT} jogadores cedidos por empréstimo na temporada atingido (${seasonLoanCounts.loansOutCount}/${MAX_SEASON_LOANS_OUT}).`,
      });
      return;
    }

    const effectiveBuyout =
      offer.buyClauseType !== 'NONE' && offer.buyOptionFee ? offer.buyOptionFee : undefined;
    const isObligation = offer.buyClauseType === 'OBLIGATION';
    const durationText =
      offer.durationRounds >= 38 ? '1 ano (38 rodadas)' : '6 meses (19 rodadas)';

    const success = onLoanOutPlayer(
      loanModalPlayer.id,
      offer.club.id,
      offer.durationRounds,
      offer.wageSharePct,
      effectiveBuyout,
      offer.upfrontLoanFee,
      isObligation
    );

    if (success) {
      soundEngine.playFanfare();
      confetti({ particleCount: 80, spread: 70 });
      const clauseNote =
        effectiveBuyout && isObligation
          ? ` · Obrigação de compra: ${formatCurrency(effectiveBuyout)}`
          : effectiveBuyout
          ? ` · Opção de compra: ${formatCurrency(effectiveBuyout)}`
          : '';
      setLoanFeedback({
        type: 'success',
        text: windowStatus.isOpen
          ? `Empréstimo firmado com o ${offer.club.name} por ${durationText} (${offer.wageSharePct}% salarial)${clauseNote}!`
          : `Empréstimo de ${durationText} agendado com o ${offer.club.name}! O atleta seguirá no seu elenco até a reabertura em ${windowStatus.nextOpenDisplay}.`,
      });
      setTimeout(() => {
        setLoanModalPlayer(null);
        setLoanFeedback(null);
      }, 2100);
    } else {
      soundEngine.playWhistle(false);
      setLoanFeedback({
        type: 'error',
        text: `Não foi possível concluir a cessão de ${loanModalPlayer.name} (cota de ${MAX_SEASON_LOANS_OUT} empréstimos ou movimentação pendente).`,
      });
    }
  };

  // Start inline counter-offer for an incoming loan offer
  const handleStartLoanCounter = (offer: IncomingLoanOffer) => {
    soundEngine.playClick();
    setActiveLoanCounterId(offer.id);
    setCounterLoanWageShare(Math.min(100, offer.wageSharePct + 10));
    setCounterLoanUpfrontFee(offer.upfrontLoanFee);
    setCounterLoanBuyClause(offer.buyClauseType);
    setCounterLoanBuyFee(
      offer.buyOptionFee ||
        Math.max(10_000, Math.round(((loanModalPlayer?.marketValue || 200_000) * 1.1) / 50_000) * 50_000)
    );
    setLoanFeedback(null);
  };

  // Submit counter-offer to an interested loan club
  const handleSubmitLoanCounter = (offer: IncomingLoanOffer) => {
    const result = evaluateLoanOutCounterOffer(
      offer,
      counterLoanWageShare,
      counterLoanUpfrontFee,
      counterLoanBuyClause,
      counterLoanBuyClause === 'NONE' ? undefined : counterLoanBuyFee
    );
    setLoanOfferCountered((prev) => ({ ...prev, [offer.id]: true }));
    setActiveLoanCounterId(null);

    if (result.status === 'ACCEPTED' || result.status === 'COUNTERED') {
      soundEngine.playClick();
      setIncomingLoanOffers((prev) =>
        prev.map((item) => (item.id === offer.id ? result.updatedOffer : item))
      );
      setLoanFeedback({
        type: result.status === 'ACCEPTED' ? 'success' : 'info',
        text: result.message,
      });
    } else {
      soundEngine.playWhistle(false);
      setIncomingLoanOffers((prev) => prev.filter((item) => item.id !== offer.id));
      setLoanFeedback({ type: 'error', text: result.message });
    }
  };

  // Reject an incoming loan offer
  const handleRejectIncomingLoan = (offer: IncomingLoanOffer) => {
    soundEngine.playClick();
    setIncomingLoanOffers((prev) => prev.filter((item) => item.id !== offer.id));
    if (activeLoanCounterId === offer.id) {
      setActiveLoanCounterId(null);
    }
    setLoanFeedback({
      type: 'info',
      text: `Proposta de empréstimo do ${offer.club.shortName} recusada.`,
    });
  };

  // Quick List / Unlist For Loan
  const handleQuickToggleLoan = (player: Player) => {
    soundEngine.playClick();
    const nextListed = !player.isListedForLoan;
    onTogglePlayerForLoan(player.id, nextListed);
    if (loanModalPlayer?.id === player.id) {
      setLoanModalPlayer({ ...player, isListedForLoan: nextListed });
      setLoanFeedback({
        type: 'info',
        text: nextListed
          ? `${player.name} foi disponibilizado na lista de empréstimos. Novos clubes podem enviar propostas nas próximas rodadas.`
          : `${player.name} foi removido da lista de empréstimos.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card with Squad Overview */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400 shadow-inner">
              <ArrowRightLeft className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                Gestão do Elenco: Vendas & Empréstimos
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">
                  {userClub.name}
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Gerencie contratos, defina preços de venda, negocie transferências e ceda atletas para ganhar rodagem.{' '}
                <span className={windowStatus.isOpen ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                  {windowStatus.isOpen
                    ? `(${windowStatus.shortBadge} · fecha em ${windowStatus.closesOnDisplay})`
                    : `(${windowStatus.shortBadge} · negócios fechados agora transferem o atleta na reabertura)`}
                </span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 w-full md:w-auto">
            <div className="bg-slate-950/80 px-2.5 py-2 sm:px-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Total Elenco</span>
              <span className="text-sm font-black text-white font-mono">{userClub.squad.length} atletas</span>
            </div>

            <div className="bg-slate-950/80 px-2.5 py-2 sm:px-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[10px] text-emerald-400 uppercase font-semibold block">À Venda</span>
              <span className="text-sm font-black text-emerald-300 font-mono">{forSaleCount}</span>
            </div>

            <div className="hidden sm:block bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 text-center">
              <span className="text-[10px] text-amber-400 uppercase font-semibold block">P/ Empréstimo</span>
              <span className="text-sm font-black text-amber-300 font-mono">{forLoanCount}</span>
            </div>

            <div className="hidden sm:block bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 text-center tabular-nums">
              <span className="text-[10px] text-sky-400 uppercase font-semibold block">Cedidos (Temp.)</span>
              <span
                className={`text-sm font-black font-mono ${
                  seasonLoanCounts.loansOutCount >= MAX_SEASON_LOANS_OUT
                    ? 'text-rose-400'
                    : 'text-sky-300'
                }`}
              >
                {seasonLoanCounts.loansOutCount}/{MAX_SEASON_LOANS_OUT}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 bg-slate-950/80 px-2.5 py-2 sm:px-3 rounded-xl border border-slate-800 text-center">
              <span className="text-[10px] text-slate-500 uppercase font-semibold block">Folha Mensal</span>
              <span className="text-sm font-black text-rose-400 font-mono">{formatCurrency(totalPayroll)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-3">
        {/* Mobile Search + Filtros Toggle Row */}
        <div className="flex items-center gap-2 w-full sm:w-auto sm:order-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por jogador..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 sm:bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 sm:py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowMobileFilters((prev) => !prev);
            }}
            className={`sm:hidden shrink-0 px-3 py-2 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              showMobileFilters || filterRole !== 'ALL' || filterStatus !== 'ALL'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-950 border-slate-800 text-slate-300'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filtros</span>
          </button>
        </div>

        {/* Role Filters */}
        <div
          className={`${
            showMobileFilters ? 'flex' : 'hidden'
          } sm:flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 sm:order-1`}
        >
          {CANONICAL_SECTOR_FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => {
                soundEngine.playClick();
                setFilterRole(opt.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                filterRole === opt.id
                  ? 'bg-emerald-400 text-slate-950 font-black'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Status Filters */}
        <div
          className={`${
            showMobileFilters ? 'flex' : 'hidden'
          } sm:flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 sm:order-2`}
        >
          <button
            onClick={() => {
              soundEngine.playClick();
              setFilterStatus('ALL');
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filterStatus === 'ALL'
                ? 'bg-slate-800 text-white border border-slate-700'
                : 'text-slate-400 hover:text-white bg-slate-900'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => {
              soundEngine.playClick();
              setFilterStatus('FOR_SALE');
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filterStatus === 'FOR_SALE'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                : 'text-slate-400 hover:text-emerald-300 bg-slate-900'
            }`}
          >
            <Tag className="w-3 h-3 text-emerald-400" />
            <span>À Venda ({forSaleCount})</span>
          </button>
          <button
            onClick={() => {
              soundEngine.playClick();
              setFilterStatus('FOR_LOAN');
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filterStatus === 'FOR_LOAN'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                : 'text-slate-400 hover:text-amber-300 bg-slate-900'
            }`}
          >
            <Handshake className="w-3 h-3 text-amber-400" />
            <span>Para Empréstimo ({forLoanCount})</span>
          </button>
          <button
            onClick={() => {
              soundEngine.playClick();
              setFilterStatus('RESERVES');
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filterStatus === 'RESERVES'
                ? 'bg-slate-800 text-white border border-slate-700'
                : 'text-slate-400 hover:text-white bg-slate-900'
            }`}
          >
            Reservas
          </button>
        </div>
      </div>

      {/* Squad Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredSquad.map((player) => {
          const isInjured = player.injuryWeeks > 0 || Boolean(player.injuryDetails);
          const isListedSale = Boolean(player.isListedForSale);
          const isListedLoan = Boolean(player.isListedForLoan);
          const pendingDeal = findPendingTransferForPlayer(pendingTransfers, player.id);

          return (
            <div
              key={player.id}
              className={`rounded-xl p-4 flex flex-col justify-between transition-colors border ${
                pendingDeal
                  ? 'bg-slate-900 border-sky-500/40'
                  : isListedSale
                  ? 'bg-slate-900 border-emerald-500/40'
                  : isListedLoan
                  ? 'bg-slate-900 border-amber-500/40'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                {/* Header: Avatar, Name, Number, Role, OVR */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <PlayerAvatar
                      player={player}
                      club={userClub}
                      clubPrimaryColor={userClub.colors.primary}
                      clubTextColor={userClub.colors.text}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-mono text-xs font-bold text-slate-400 shrink-0">#{player.squadNumber}</span>
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            inspection?.inspectPlayer(player, userClub);
                          }}
                          className="font-bold text-white hover:text-sky-300 transition-colors text-sm truncate text-left cursor-pointer"
                        >
                          {player.name}
                        </button>
                      </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5 tabular-nums">
                      <span className="text-sky-400 font-bold">{player.detailedRole}</span>
                      <span>·</span>
                      <span>{player.age} anos</span>
                      <span>·</span>
                      <span className="text-slate-300">
                        {formatPlayerNationalityFull(player, userClub.country)}
                      </span>
                      <span>·</span>
                      <span>{player.isStarter ? '⭐ Titular' : 'Reserva'}</span>
                      {player.isLoan && (() => {
                        const sched = resolveLoanScheduleInfo(player, currentDate);
                        return (
                          <>
                            <span>·</span>
                            <span className="text-amber-400 font-semibold font-mono tabular-nums">
                              Emprestado até {sched.endDateBR} ({sched.daysLabel})
                            </span>
                          </>
                        );
                      })()}
                    </p>
                    </div>
                  </div>

                  <span className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 text-sky-400 font-black text-xs flex items-center justify-center shrink-0 shadow-inner">
                    {player.overall}
                  </span>
                </div>

                {/* Market Status Badges */}
                <div className="flex flex-wrap items-center gap-1.5 mb-3">
                  {pendingDeal && (
                    <span className="text-[11px] font-bold text-sky-300 flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 text-sky-400 shrink-0" />
                      <span>
                        Saída agendada p/ {pendingDeal.toClubName} em {pendingDeal.arrivalDisplayDate}
                      </span>
                    </span>
                  )}
                  {!pendingDeal && isListedSale && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                      <Tag className="w-3 h-3 text-emerald-400" />
                      <span>À VENDA: {formatCurrency(player.askingPrice || player.marketValue)}</span>
                    </span>
                  )}
                  {!pendingDeal && isListedLoan && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                      <Handshake className="w-3 h-3 text-amber-400" />
                      <span>PARA EMPRÉSTIMO</span>
                    </span>
                  )}
                  {isInjured && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      🏥 DM
                    </span>
                  )}
                </div>

                {/* Financials: Market Value & Wage */}
                <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                  <div className="bg-slate-900/70 p-2.5 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Valor de Mercado</span>
                    <strong className="text-emerald-400 font-mono text-[11px] font-bold">
                      {formatCurrency(player.marketValue)}
                    </strong>
                  </div>
                  <div className="bg-slate-900/70 p-2.5 rounded-xl border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Salário Mensal</span>
                    <strong className="text-slate-300 font-mono text-[11px] font-bold">
                      {formatCurrency(player.wage)}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Vender & Emprestar */}
              <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                {pendingDeal ? (
                  <div className="py-2 px-3 rounded-xl bg-slate-900/80 border border-sky-500/30 text-center text-xs font-semibold text-sky-300 tabular-nums">
                    Acordo fechado · Transfere em {pendingDeal.arrivalDisplayDate}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      {/* Sell Button */}
                      <button
                        onClick={() => handleOpenSaleModal(player)}
                        className={`py-2 px-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md ${
                          isListedSale
                            ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-emerald-500/20'
                            : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        }`}
                      >
                        <Tag className="w-3.5 h-3.5" />
                        <span>{isListedSale ? 'Gerenciar Venda' : 'Vender'}</span>
                      </button>

                      {/* Loan Button */}
                      {!player.isLoan ? (
                        <button
                          onClick={() => handleOpenLoanModal(player)}
                          className={`py-2 px-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md ${
                            isListedLoan
                              ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-amber-500/20'
                              : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          }`}
                        >
                          <Handshake className="w-3.5 h-3.5" />
                          <span>{isListedLoan ? 'Gerenciar Empréstimo' : 'Emprestar'}</span>
                        </button>
                      ) : (
                        <div className="py-2 px-2 text-center text-[10px] text-slate-500 italic bg-slate-900/50 rounded-xl">
                          Jogador Emprestado
                        </div>
                      )}
                    </div>

                    {/* Quick Toggle / Delist shortcuts */}
                    {(isListedSale || isListedLoan) && (
                      <div className="flex items-center justify-between text-[10px] text-slate-400 px-1 pt-1">
                        {isListedSale && (
                          <button
                            onClick={() => handleRemoveFromSale(player.id)}
                            className="text-rose-400 hover:text-rose-300 hover:underline cursor-pointer"
                          >
                            ✕ Retirar da Venda
                          </button>
                        )}
                        {isListedLoan && (
                          <button
                            onClick={() => handleQuickToggleLoan(player)}
                            className="text-slate-400 hover:text-slate-200 hover:underline cursor-pointer ml-auto"
                          >
                            ✕ Tirar de Empréstimo
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL 1: COLOCAR À VENDA & NEGOCIAR PROPOSTAS */}
      {saleModalPlayer && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-xl max-w-2xl w-full p-6 my-auto relative space-y-5 animate-in fade-in duration-200">
            {/* Close Button */}
            <button
              onClick={() => setSaleModalPlayer(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Title */}
            <div>
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  <Tag className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-black text-white">
                    Propostas de Compra Recebidas: {saleModalPlayer.name}
                  </h3>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {saleModalPlayer.detailedRole} · OVR {saleModalPlayer.overall} · {saleModalPlayer.age} anos · Contrato {saleModalPlayer.contractYears ?? 2}a · Mercado {formatCurrency(saleModalPlayer.marketValue)}
                  </p>
                  {sellValuationSummary && (
                    <p className="text-[11px] text-slate-400 mt-0.5">{sellValuationSummary}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Closed Window Notice */}
            {!windowStatus.isOpen && (
              <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/40 text-xs text-amber-200">
                <strong className="text-amber-300">Janela Fechada:</strong> o valor da venda entra imediatamente no caixa, mas o atleta permanece disponível no seu elenco até a abertura oficial em{' '}
                <strong className="text-white font-mono">{windowStatus.nextOpenDisplay}</strong>.
              </div>
            )}

            {/* Feedback message */}
            {saleFeedback && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${
                  saleFeedback.type === 'success'
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : saleFeedback.type === 'error'
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    : 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{saleFeedback.text}</span>
              </div>
            )}

            {/* Clauses Retainer Box (Sell-on % & Milestones) */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 space-y-2.5 text-xs tabular-nums">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5 text-amber-400" />
                  <span>Cláusulas de Mais-Valia (% Venda Futura) e Bônus por Metas</span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {saleSellOnPct > 0 ? `${saleSellOnPct}% retido` : '100% à vista'}
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[0, 10, 20, 30].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSaleSellOnPct(pct);
                    }}
                    className={`py-1.5 rounded-lg border font-mono font-bold text-xs cursor-pointer transition-colors ${
                      saleSellOnPct === pct
                        ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {pct === 0 ? 'Sem %' : `${pct}% Futura`}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSaleGoalBonus((p) => !p);
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-left font-semibold transition-colors cursor-pointer ${
                    saleGoalBonus
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Meta de Gols (+{formatCurrency(computeDefaultMilestoneBonusAmount(saleModalPlayer.marketValue))})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSaleAppsBonus((p) => !p);
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-left font-semibold transition-colors cursor-pointer ${
                    saleAppsBonus
                      ? 'bg-sky-500/15 border-sky-500/50 text-sky-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Meta 15 Jogos (+{formatCurrency(computeDefaultMilestoneBonusAmount(saleModalPlayer.marketValue))})
                </button>
              </div>
            </div>

            {/* Section A: Realistic Distinct Offers from Interested Clubs */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4" />
                  <span>
                    Propostas na Mesa ({instantBuyers.length})
                  </span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                  Mercado: {formatCurrency(saleModalPlayer.marketValue)}
                </span>
              </div>

              {sellBlockReason ? (
                <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-xs text-rose-200">
                  {sellBlockReason}
                </div>
              ) : instantBuyers.length === 0 ? (
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 text-center">
                  Nenhum clube apresentou oferta imediata neste momento. Coloque o jogador na lista de transferências abaixo para atrair interessados.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {instantBuyers.map((buyer) => {
                    const adjustedUpfront = computeSaleAdjustedUpfrontOffer(
                      buyer.offeredFee,
                      activeSaleClausePkg
                    );
                    const deltaLabel =
                      buyer.deltaVsMarketPct > 0
                        ? `+${buyer.deltaVsMarketPct}% vs mercado`
                        : buyer.deltaVsMarketPct < 0
                        ? `${buyer.deltaVsMarketPct}% vs mercado`
                        : 'Valor de mercado';
                    const deltaColor =
                      buyer.deltaVsMarketPct > 0
                        ? 'text-emerald-400'
                        : buyer.deltaVsMarketPct < 0
                        ? 'text-amber-400'
                        : 'text-slate-300';
                    const isCounterOpen = activeCounterBuyerId === buyer.club.id;
                    const alreadyCountered = Boolean(counteredBuyers[buyer.club.id]);
                    const feeStep = buyer.offeredFee < 250_000 ? 10_000 : 50_000;

                    return (
                      <div
                        key={buyer.club.id}
                        className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/90 space-y-2.5 hover:border-emerald-500/40 transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shadow shrink-0"
                              style={{
                                backgroundColor: buyer.club.colors.primary,
                                color: buyer.club.colors.text,
                              }}
                            >
                              {buyer.club.initials}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-white truncate">
                                {buyer.club.name}
                              </h4>
                              <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                                Série {buyer.club.division} · {buyer.offerProfileLabel} ·{' '}
                                <span className={`font-bold ${deltaColor}`}>{deltaLabel}</span>
                                {saleSellOnPct > 0 ? ` · +${saleSellOnPct}% mais-valia` : ''}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {buyer.fitReason}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                            <div className="text-right">
                              <span className="text-sm font-black text-emerald-400 font-mono tabular-nums block">
                                {formatCurrency(adjustedUpfront)}
                              </span>
                              <span className="text-[10px] text-slate-500">à vista</span>
                            </div>
                            {!alreadyCountered && (
                              <button
                                type="button"
                                onClick={() =>
                                  isCounterOpen
                                    ? setActiveCounterBuyerId(null)
                                    : handleStartSaleCounter(buyer)
                                }
                                className="py-1.5 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-sky-300 border border-slate-700 font-bold text-xs transition-colors cursor-pointer"
                              >
                                {isCounterOpen ? 'Cancelar' : 'Contrapropor'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleAcceptOffer(buyer.club, buyer.offeredFee)}
                              className="py-1.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-colors cursor-pointer"
                            >
                              Aceitar Venda
                            </button>
                          </div>
                        </div>

                        {isCounterOpen && (
                          <div className="pt-2.5 border-t border-slate-800/80 space-y-2 tabular-nums">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                              <span className="font-semibold">
                                Pedir novo valor ao {buyer.club.shortName}:
                              </span>
                              <div className="flex items-center gap-1.5">
                                {[
                                  { label: '+6%', mult: 1.06 },
                                  { label: '+12%', mult: 1.12 },
                                  { label: '+18%', mult: 1.18 },
                                ].map((preset) => {
                                  const val = Math.max(
                                    buyer.offeredFee + feeStep,
                                    Math.round((buyer.offeredFee * preset.mult) / feeStep) * feeStep
                                  );
                                  return (
                                    <button
                                      key={preset.label}
                                      type="button"
                                      onClick={() => {
                                        soundEngine.playClick();
                                        setCustomCounterFee(val);
                                      }}
                                      className={`px-2 py-0.5 rounded border font-mono text-[11px] font-bold cursor-pointer ${
                                        customCounterFee === val
                                          ? 'bg-sky-400 text-slate-950 border-sky-300'
                                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                                      }`}
                                    >
                                      {preset.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min={buyer.offeredFee + feeStep}
                                step={feeStep}
                                value={customCounterFee}
                                onChange={(e) =>
                                  setCustomCounterFee(Math.max(10_000, Number(e.target.value)))
                                }
                                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
                              />
                              <button
                                type="button"
                                onClick={() => handleSubmitSaleCounter(buyer)}
                                className="py-1.5 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs cursor-pointer"
                              >
                                Enviar Contraproposta
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section B: Set Custom Asking Price & Keep in Window */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3 tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300">
                  Ou Definir Preço Pedido na Lista de Transferência
                </span>
                <span className="text-sm font-black text-sky-400 font-mono">
                  {formatCurrency(customAskingPrice)}
                </span>
              </div>

              <input
                type="range"
                min={Math.round(saleModalPlayer.marketValue * 0.5)}
                max={Math.round(saleModalPlayer.marketValue * 2.0)}
                step={saleModalPlayer.marketValue < 250_000 ? 10_000 : 250_000}
                value={customAskingPrice}
                onChange={(e) => setCustomAskingPrice(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Mínimo: {formatCurrency(saleModalPlayer.marketValue * 0.5)}</span>
                <span>Mercado: {formatCurrency(saleModalPlayer.marketValue)}</span>
                <span>Máximo: {formatCurrency(saleModalPlayer.marketValue * 2.0)}</span>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleConfirmListForSale}
                  className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs transition-colors cursor-pointer"
                >
                  Confirmar Jogador à Venda por {formatCurrency(customAskingPrice)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PROPOSTAS DE EMPRÉSTIMO RECEBIDAS DE CLUBES INTERESSADOS */}
      {loanModalPlayer && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-start justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-amber-500/40 rounded-xl max-w-2xl w-full p-6 my-auto relative space-y-5 animate-in fade-in duration-200">
            {/* Close Button */}
            <button
              onClick={() => setLoanModalPlayer(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Title */}
            <div>
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                  <Handshake className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-black text-white">
                    Propostas de Empréstimo Recebidas: {loanModalPlayer.name}
                  </h3>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {loanModalPlayer.detailedRole} · OVR {loanModalPlayer.overall} · {loanModalPlayer.age} anos · Salário {formatCurrency(loanModalPlayer.wage)}/mês · Mercado {formatCurrency(loanModalPlayer.marketValue)}
                  </p>
                </div>
              </div>
            </div>

            {/* Closed Window Notice */}
            {!windowStatus.isOpen && (
              <div className="p-3 rounded-xl bg-amber-950/35 border border-amber-500/40 text-xs text-amber-200">
                <strong className="text-amber-300">Janela Fechada:</strong> o empréstimo é assinado agora, e o jogador se apresenta ao clube interessado na reabertura da janela em{' '}
                <strong className="text-white font-mono">{windowStatus.nextOpenDisplay}</strong>.
              </div>
            )}

            {/* Feedback message */}
            {loanFeedback && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${
                  loanFeedback.type === 'success'
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : loanFeedback.type === 'error'
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    : 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{loanFeedback.text}</span>
              </div>
            )}

            {/* Incoming Loan Offers from Interested Clubs */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2 tabular-nums">
                <span className="font-bold uppercase tracking-wider text-amber-400">
                  Clubes Interessados no Momento ({incomingLoanOffers.length})
                </span>
                <span className="text-[11px] text-slate-400">
                  Cota anual de saídas:{' '}
                  <strong
                    className={
                      seasonLoanCounts.loansOutCount >= MAX_SEASON_LOANS_OUT
                        ? 'text-rose-400 font-mono'
                        : 'text-sky-300 font-mono'
                    }
                  >
                    {seasonLoanCounts.loansOutCount}/{MAX_SEASON_LOANS_OUT}
                  </strong>
                </span>
              </div>

              {loanBlockReason ? (
                <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/30 text-xs text-rose-200">
                  {loanBlockReason}
                </div>
              ) : incomingLoanOffers.length === 0 ? (
                <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 text-center space-y-2">
                  <p className="text-xs font-semibold text-slate-200">
                    Nenhum clube enviou proposta de empréstimo por {loanModalPlayer.name} agora.
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Você pode deixá-lo na lista de empréstimos abaixo para receber sondagens nas próximas rodadas.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {incomingLoanOffers.map((offer) => {
                    const monthlySaved = Math.round(
                      (loanModalPlayer.wage * offer.wageSharePct) / 100
                    );
                    const durationLabel =
                      offer.durationRounds >= 38 ? '1 ano (38 rod.)' : '6 meses (19 rod.)';
                    const buyClauseLabel =
                      offer.buyClauseType === 'OBLIGATION' && offer.buyOptionFee
                        ? `Obrigação: ${formatCurrency(offer.buyOptionFee)}`
                        : offer.buyClauseType === 'OPTION' && offer.buyOptionFee
                        ? `Opção: ${formatCurrency(offer.buyOptionFee)}`
                        : 'Retorno limpo (sem compra)';
                    const isCounterOpen = activeLoanCounterId === offer.id;
                    const alreadyCountered = Boolean(loanOfferCountered[offer.id]);
                    const step = loanModalPlayer.marketValue < 250_000 ? 10_000 : 50_000;

                    return (
                      <div
                        key={offer.id}
                        className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3 tabular-nums"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shadow shrink-0"
                              style={{
                                backgroundColor: offer.club.colors.primary,
                                color: offer.club.colors.text,
                              }}
                            >
                              {offer.club.initials}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-white truncate">
                                {offer.club.name}
                              </h4>
                              <p className="text-[11px] text-slate-400">
                                Série {offer.club.division} ·{' '}
                                <span className="text-amber-300 font-semibold">
                                  {offer.minutesChance}
                                </span>{' '}
                                · {offer.offerStyleLabel}
                              </p>
                              <p className="text-[11px] text-slate-500 mt-0.5">{offer.fitReason}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleRejectIncomingLoan(offer)}
                              className="py-1.5 px-2.5 rounded-lg bg-slate-950 hover:bg-rose-950/50 text-slate-400 hover:text-rose-300 border border-slate-800 font-bold text-xs transition-colors cursor-pointer"
                            >
                              Recusar
                            </button>
                            {!alreadyCountered && (
                              <button
                                type="button"
                                onClick={() =>
                                  isCounterOpen
                                    ? setActiveLoanCounterId(null)
                                    : handleStartLoanCounter(offer)
                                }
                                className="py-1.5 px-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-sky-300 border border-slate-700 font-bold text-xs transition-colors cursor-pointer"
                              >
                                {isCounterOpen ? 'Cancelar' : 'Contrapropor'}
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={seasonLoanCounts.loansOutCount >= MAX_SEASON_LOANS_OUT}
                              onClick={() => handleAcceptIncomingLoan(offer)}
                              className="py-1.5 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-black text-xs transition-colors cursor-pointer"
                            >
                              Aceitar Empréstimo
                            </button>
                          </div>
                        </div>

                        {/* Offer Terms Summary */}
                        {(() => {
                          const startRef = windowStatus.isOpen
                            ? currentDate || gameState?.currentDate || '2027-01-10'
                            : windowStatus.nextOpenDate;
                          const offerPreview = previewLoanEndDateInfo(startRef, offer.durationRounds);
                          return (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] bg-slate-950/80 border border-slate-800/80 rounded-lg p-2.5">
                          <div>
                            <span className="text-slate-500 block">Duração & Término</span>
                            <strong className="text-slate-200 font-mono block">{durationLabel}</strong>
                            <span className="text-[10px] text-amber-300 font-mono font-bold block">
                              Fim: {offerPreview.endDateBR} ({offerPreview.totalDays}d)
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Salário Pago</span>
                            <strong className="text-emerald-400 font-mono">
                              {offer.wageSharePct}% ({formatCurrency(monthlySaved)}/m)
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Taxa à Vista</span>
                            <strong className="text-amber-300 font-mono">
                              {offer.upfrontLoanFee > 0
                                ? formatCurrency(offer.upfrontLoanFee)
                                : 'Sem taxa'}
                            </strong>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Cláusula Final</span>
                            <strong
                              className={
                                offer.buyClauseType === 'OBLIGATION'
                                  ? 'text-emerald-300 font-mono'
                                  : offer.buyClauseType === 'OPTION'
                                  ? 'text-sky-300 font-mono'
                                  : 'text-slate-400 font-mono'
                              }
                            >
                              {buyClauseLabel}
                            </strong>
                          </div>
                        </div>
                          );
                        })()}

                        {/* Inline Counter-Offer Panel */}
                        {isCounterOpen && (
                          <div className="pt-2.5 border-t border-slate-800 space-y-2.5 text-xs">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <div>
                                <label className="text-[11px] text-slate-400 block mb-1">
                                  Salário pago ({counterLoanWageShare}%)
                                </label>
                                <select
                                  value={counterLoanWageShare}
                                  onChange={(e) => setCounterLoanWageShare(Number(e.target.value))}
                                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                                >
                                  {[50, 60, 70, 80, 90, 100].map((pct) => (
                                    <option key={pct} value={pct}>
                                      {pct}% ({formatCurrency((loanModalPlayer.wage * pct) / 100)}/mês)
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="text-[11px] text-slate-400 block mb-1">
                                  Taxa à vista (R$)
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  step={step}
                                  value={counterLoanUpfrontFee}
                                  onChange={(e) =>
                                    setCounterLoanUpfrontFee(Math.max(0, Number(e.target.value)))
                                  }
                                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-sky-400"
                                />
                              </div>

                              <div>
                                <label className="text-[11px] text-slate-400 block mb-1">
                                  Cláusula de compra
                                </label>
                                <select
                                  value={counterLoanBuyClause}
                                  onChange={(e) =>
                                    setCounterLoanBuyClause(
                                      e.target.value as IncomingLoanBuyClauseType
                                    )
                                  }
                                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-400"
                                >
                                  <option value="NONE">Sem opção (retorno limpo)</option>
                                  <option value="OPTION">Opção de compra</option>
                                  <option value="OBLIGATION">Obrigação de compra</option>
                                </select>
                              </div>
                            </div>

                            {counterLoanBuyClause !== 'NONE' && (
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] text-slate-400 shrink-0">
                                  Valor da cláusula:
                                </span>
                                <input
                                  type="number"
                                  min={10_000}
                                  step={step}
                                  value={counterLoanBuyFee}
                                  onChange={(e) =>
                                    setCounterLoanBuyFee(Math.max(10_000, Number(e.target.value)))
                                  }
                                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-sky-300 focus:outline-none focus:border-sky-400"
                                />
                              </div>
                            )}

                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => handleSubmitLoanCounter(offer)}
                                className="py-1.5 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs cursor-pointer"
                              >
                                Enviar Contraproposta ao {offer.club.shortName}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer: Leave on Loan List */}
            <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2">
              <p className="text-[11px] text-slate-400">
                Prefere aguardar outras ofertas? Deixe o atleta disponível na lista de empréstimos.
              </p>
              <button
                type="button"
                onClick={() => handleQuickToggleLoan(loanModalPlayer)}
                className={`py-2 px-4 rounded-xl border font-bold text-xs cursor-pointer shrink-0 transition-colors ${
                  loanModalPlayer.isListedForLoan
                    ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                    : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/40'
                }`}
              >
                {loanModalPlayer.isListedForLoan
                  ? 'Remover da Lista de Empréstimos'
                  : 'Deixar na Lista de Empréstimos'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
