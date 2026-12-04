import {
  Club,
  DilemmasState,
  DynamicDilemmaChoice,
  DynamicDilemmaEvent,
  FanPostCategory,
  FanPulseState,
  FanSocialPost,
  GameSave,
  Morale,
  Player,
  ResolvedDilemmaRecord,
} from '../types/game';
import { recordFinanceLedgerMutation } from './financialFairPlayEngine';

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const MORALE_ORDER: Morale[] = ['Péssima', 'Baixa', 'Regular', 'Boa', 'Excelente'];

function shiftMorale(current: Morale, delta: number): Morale {
  const idx = MORALE_ORDER.indexOf(current);
  const safeIdx = idx === -1 ? 2 : idx;
  return MORALE_ORDER[clamp(safeIdx + delta, 0, MORALE_ORDER.length - 1)];
}

export function createInitialFanPulseState(club?: Club, date = '2026-01-10'): FanPulseState {
  const clubName = club?.name || 'Clube';
  const short = (club?.shortName || 'CLB').toLowerCase();
  const initialPosts: FanSocialPost[] = [
    {
      id: `fp_init_1_${short}`,
      authorName: `Arquibancada ${club?.shortName || 'Fiel'}`,
      authorHandle: `@arquibancada_${short}`,
      authorRole: 'TORCEDOR',
      sentiment: 'POSITIVE',
      category: 'MATCH_REACTION',
      content: `Começa mais uma temporada de ${clubName}! Expectativa lá em cima para ver o time jogar com raça e brigar por taças.`,
      date,
      round: 0,
      likes: 1240,
      reposts: 290,
    },
    {
      id: `fp_init_2_${short}`,
      authorName: 'Gabriel Andrade',
      authorHandle: '@gandrade_fut',
      authorRole: 'JORNALISTA',
      sentiment: 'NEUTRAL',
      category: 'MATCH_REACTION',
      content: `O trabalho da comissão técnica no ${clubName} entra no radar da imprensa nacional. A gestão do elenco e dos bastidores será decisiva no ano.`,
      date,
      round: 0,
      likes: 615,
      reposts: 94,
    },
  ];
  return {
    hypeScore: 62,
    posts: initialPosts,
  };
}

export function ensureFanPulseState(save: GameSave, userClub?: Club): FanPulseState {
  if (save.fanPulse && Array.isArray(save.fanPulse.posts)) {
    return {
      hypeScore: clamp(Math.round(save.fanPulse.hypeScore ?? 62), 0, 100),
      posts: save.fanPulse.posts,
      lastReplyRound: save.fanPulse.lastReplyRound,
    };
  }
  return createInitialFanPulseState(userClub, save.currentDate);
}

export function ensureDilemmasState(save: GameSave): DilemmasState {
  if (save.dilemmasState && Array.isArray(save.dilemmasState.history)) {
    return save.dilemmasState;
  }
  return {
    activeDilemma: null,
    history: [],
    lastTriggeredRound: 0,
  };
}

export interface FanHypeEffectSummary {
  tierLabel: string;
  attendanceBonusPct: number;
  merchBonusPct: number;
  homeAtmosphereNote: string;
}

export function computeFanHypeEffects(hypeScore: number): FanHypeEffectSummary {
  const s = clamp(Math.round(hypeScore), 0, 100);
  if (s >= 82) {
    return {
      tierLabel: 'Caldeirão em Êxtase',
      attendanceBonusPct: 16,
      merchBonusPct: 18,
      homeAtmosphereNote: 'Ingressos esgotados e loja oficial batendo recordes.',
    };
  }
  if (s >= 65) {
    return {
      tierLabel: 'Torcida Empolgada',
      attendanceBonusPct: 8,
      merchBonusPct: 10,
      homeAtmosphereNote: 'Apoio forte na arquibancada e alta procura por camisas.',
    };
  }
  if (s >= 42) {
    return {
      tierLabel: 'Clima Estável',
      attendanceBonusPct: 0,
      merchBonusPct: 0,
      homeAtmosphereNote: 'Público acompanha o time de perto aguardando sequência.',
    };
  }
  return {
    tierLabel: 'Pressão nas Arquibancadas',
    attendanceBonusPct: -10,
    merchBonusPct: -8,
    homeAtmosphereNote: 'Protestos e cobranças por resultados mais convincentes.',
  };
}

export function appendFanPulsePost(
  current: FanPulseState,
  post: Omit<FanSocialPost, 'id'>,
  hypeDelta = 0
): FanPulseState {
  const newPost: FanSocialPost = {
    ...post,
    id: `fp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  };
  return {
    ...current,
    hypeScore: clamp(Math.round(current.hypeScore + hypeDelta), 0, 100),
    posts: [newPost, ...current.posts].slice(0, 60),
  };
}

export function generatePostMatchFanFeedUpdate(params: {
  current: FanPulseState;
  userClub: Club;
  opponentClub: Club;
  userGoals: number;
  opponentGoals: number;
  isHome: boolean;
  competitionLabel: string;
  date: string;
  round: number;
  motmName?: string;
  motmRating?: number;
  isDerby?: boolean;
}): FanPulseState {
  const {
    current,
    userClub,
    opponentClub,
    userGoals,
    opponentGoals,
    isHome,
    competitionLabel,
    date,
    round,
    motmName,
    motmRating,
    isDerby,
  } = params;

  const short = userClub.shortName.toLowerCase();
  const diff = userGoals - opponentGoals;
  const scoreStr = isHome
    ? `${userClub.shortName} ${userGoals}x${opponentGoals} ${opponentClub.shortName}`
    : `${opponentClub.shortName} ${opponentGoals}x${userGoals} ${userClub.shortName}`;

  const posts: FanSocialPost[] = [];
  let hypeDelta = 0;

  if (diff > 0) {
    const bigWin = diff >= 3;
    hypeDelta = bigWin ? 8 : isDerby ? 9 : 5;
    posts.push({
      id: `fp_m1_${round}_${Date.now()}`,
      authorName: `Nação ${userClub.shortName}`,
      authorHandle: `@nacao_${short}`,
      authorRole: 'TORCEDOR',
      sentiment: 'POSITIVE',
      category: 'MATCH_REACTION',
      content: bigWin
        ? `ATROPELO! ${scoreStr} em ${competitionLabel}! Que atuação dominante do ${userClub.name}${motmName ? ` — ${motmName} jogou um absurdo (${(motmRating || 8.2).toFixed(1)})!` : '!'}`
        : isDerby
        ? `CLÁSSICO É NOSSO! ${scoreStr}! A torcida já está cantando sem parar depois dessa vitória gigante contra o ${opponentClub.name}!`
        : `Vitória importantíssima! ${scoreStr} (${competitionLabel}). ${motmName ? `${motmName} decidiu em campo.` : 'Time mostrou personalidade!'}`,
      date,
      round,
      likes: 1100 + Math.floor(Math.random() * 2400) + (bigWin ? 1500 : 0),
      reposts: 210 + Math.floor(Math.random() * 580),
    });

    posts.push({
      id: `fp_m2_${round}_${Date.now() + 1}`,
      authorName: 'Prancheta Tática BR',
      authorHandle: '@pranchetabr',
      authorRole: 'TATICISTA',
      sentiment: 'POSITIVE',
      category: 'MATCH_REACTION',
      content: `Leitura pós-jogo (${scoreStr}): O ${userClub.name} controlou bem os espaços e foi eficiente nas bolas paradas e transições.${motmName ? ` Destaque técnico para ${motmName}.` : ''}`,
      date,
      round,
      likes: 520 + Math.floor(Math.random() * 780),
      reposts: 95 + Math.floor(Math.random() * 190),
    });
  } else if (diff === 0) {
    hypeDelta = isHome ? -1 : 1;
    posts.push({
      id: `fp_m1_${round}_${Date.now()}`,
      authorName: `Setor Sul ${userClub.shortName}`,
      authorHandle: `@setorsul_${short}`,
      authorRole: 'TORCEDOR',
      sentiment: 'NEUTRAL',
      category: 'MATCH_REACTION',
      content: isHome
        ? `Empate em casa (${scoreStr}) deixa um gosto amargo. Faltou capricho no último passe para sair com os 3 pontos.`
        : `Ponto importante fora de casa! ${scoreStr} contra o ${opponentClub.name} em ${competitionLabel}. Seguimos na briga.`,
      date,
      round,
      likes: 640 + Math.floor(Math.random() * 900),
      reposts: 88 + Math.floor(Math.random() * 170),
    });
  } else {
    const heavyLoss = diff <= -3;
    hypeDelta = heavyLoss ? -9 : isDerby ? -8 : -5;
    posts.push({
      id: `fp_m1_${round}_${Date.now()}`,
      authorName: `Corneta ${userClub.shortName}`,
      authorHandle: `@corneta_${short}`,
      authorRole: 'TORCEDOR',
      sentiment: 'CRITICAL',
      category: 'MATCH_REACTION',
      content: heavyLoss
        ? `Inaceitável tomar ${scoreStr}! O técnico precisa dar uma resposta imediata no vestiário antes do próximo jogo.`
        : isDerby
        ? `Perder clássico (${scoreStr}) machuca demais a torcida. Precisamos de mais intensidade nos jogos grandes!`
        : `Derrota dura em ${competitionLabel} (${scoreStr}). Time precisa ajustar a marcação e voltar a vencer rápido.`,
      date,
      round,
      likes: 980 + Math.floor(Math.random() * 1700),
      reposts: 240 + Math.floor(Math.random() * 440),
    });

    posts.push({
      id: `fp_m2_${round}_${Date.now() + 1}`,
      authorName: 'Camila Rocha • Setorista',
      authorHandle: '@camilarocha_esporte',
      authorRole: 'JORNALISTA',
      sentiment: 'NEUTRAL',
      category: 'MATCH_REACTION',
      content: `Clima de cobrança após ${scoreStr}. A comissão técnica do ${userClub.name} terá semana cheia para recalibrar a confiança do elenco.`,
      date,
      round,
      likes: 480 + Math.floor(Math.random() * 610),
      reposts: 76 + Math.floor(Math.random() * 140),
    });
  }

  return {
    ...current,
    hypeScore: clamp(Math.round(current.hypeScore + hypeDelta), 0, 100),
    posts: [...posts, ...current.posts].slice(0, 60),
  };
}

export function interactWithFanPost(
  current: FanPulseState,
  postId: string,
  action: 'LIKE' | 'REPLY',
  round: number,
  managerName: string
): { nextState: FanPulseState; hypeBonus: number; message: string } {
  let hypeBonus = 0;
  let message = '';

  const nextPosts = current.posts.map((post) => {
    if (post.id !== postId) return post;
    if (action === 'LIKE') {
      const togglingOn = !post.userLiked;
      if (togglingOn) {
        hypeBonus = 1;
        message = 'Você curtiu a publicação da torcida (+1 Termômetro).';
      } else {
        message = 'Curtida removida.';
      }
      return {
        ...post,
        userLiked: togglingOn,
        likes: Math.max(0, post.likes + (togglingOn ? 1 : -1)),
      };
    }

    if (post.userReplied) {
      message = 'Você já respondeu a esta publicação.';
      return post;
    }

    const canEarnReplyBonus = current.lastReplyRound !== round;
    hypeBonus = canEarnReplyBonus ? (post.sentiment === 'CRITICAL' ? 3 : 2) : 0;
    const replyText =
      post.sentiment === 'CRITICAL'
        ? `${managerName}: "Ouvimos a arquibancada. Vamos trabalhar dobrado nesta semana para entregar a resposta em campo."`
        : `${managerName}: "Obrigado pelo apoio incondicional! Seguimos juntos por esta camisa."`;

    message =
      hypeBonus > 0
        ? `Resposta oficial publicada! Termômetro da Torcida +${hypeBonus}.`
        : 'Resposta oficial publicada na timeline.';

    return {
      ...post,
      userReplied: true,
      replyText,
      likes: post.likes + 185,
      reposts: post.reposts + 42,
    };
  });

  return {
    nextState: {
      ...current,
      hypeScore: clamp(current.hypeScore + hypeBonus, 0, 100),
      lastReplyRound: action === 'REPLY' ? round : current.lastReplyRound,
      posts: nextPosts,
    },
    hypeBonus,
    message,
  };
}

// =========================================================================
// #5 — DILEMAS & EVENTOS DINÂMICOS DA TEMPORADA
// =========================================================================

function pickKeyPlayers(club: Club) {
  const sorted = [...club.squad].sort((a, b) => b.overall - a.overall);
  const star = sorted[0];
  const youth =
    [...club.squad]
      .filter((p) => p.age <= 22)
      .sort((a, b) => (b.potential ?? b.overall) - (a.potential ?? a.overall) || b.overall - a.overall)[0] ||
    sorted[sorted.length - 1];
  const veteran =
    [...club.squad]
      .filter((p) => p.age >= 29)
      .sort((a, b) => b.overall - a.overall)[0] || sorted[1] || star;
  return { star, youth, veteran };
}

export function generateDynamicDilemma(params: {
  club: Club;
  year: number;
  round: number;
  date: string;
  historyIds: string[];
}): DynamicDilemmaEvent {
  const { club, year, round, date, historyIds } = params;
  const { star, youth, veteran } = pickKeyPlayers(club);
  const scale = club.reputation >= 80 ? 1.5 : club.reputation >= 65 ? 1.0 : 0.45;
  const m = (base: number) => Math.round((base * scale) / 50_000) * 50_000;

  const templates: Array<() => DynamicDilemmaEvent> = [
    () => ({
      id: `dil_wage_${year}_${round}_${Date.now()}`,
      year,
      round,
      date,
      category: 'VESTIARIO',
      title: `${star?.name || 'Craque do elenco'} pede valorização salarial`,
      description: `O empresário de ${star?.name || 'seu principal jogador'} (OVR ${star?.overall || 80}) procurou a diretoria alegando sondagens do exterior e pediu reajuste imediato de 15% no salário.`,
      relatedPlayerId: star?.id,
      relatedPlayerName: star?.name,
      choices: [
        {
          id: 'accept_raise',
          label: 'Conceder aumento (+15% salário)',
          description: 'Fecha o acordo na hora e blinda o vestiário.',
          impactSummary: `Moral de ${star?.name || 'craque'} → Excelente · Folha salarial +15% no atleta · Torcida +4`,
          fanHypeDelta: 4,
          targetPlayerId: star?.id,
          targetPlayerWageBoostPct: 15,
          targetPlayerMorale: 'Excelente',
        },
        {
          id: 'promise_bonus',
          label: 'Oferecer bônus à vista sem subir salário',
          description: 'Paga luva pontual mantendo a estrutura salarial sob controle.',
          impactSummary: `Caixa -R$ ${(m(650_000) / 1_000_000).toFixed(2)}M · Moral Boa · Diretoria +3`,
          financeDelta: -m(650_000),
          boardConfidenceDelta: 3,
          targetPlayerId: star?.id,
          targetPlayerMorale: 'Boa',
        },
        {
          id: 'decline_firm',
          label: 'Recusar e cobrar foco no contrato atual',
          description: 'Mostra firmeza financeira, mas gera atrito com o atleta.',
          impactSummary: `Diretoria +5 · Moral de ${star?.name || 'craque'} → Baixa`,
          boardConfidenceDelta: 5,
          targetPlayerId: star?.id,
          targetPlayerMorale: 'Baixa',
        },
      ],
    }),

    () => ({
      id: `dil_friendly_offer_${year}_${round}_${Date.now()}`,
      year,
      round,
      date,
      category: 'FINANCAS',
      title: 'Convite para amistoso comercial no exterior',
      description: `Um fundo esportivo ofereceu uma cota milionária para o ${club.name} disputar um jogo exibição internacional no meio da semana. A viagem longa pode cobrar preço físico do elenco.`,
      choices: [
        {
          id: 'accept_full_squad',
          label: 'Aceitar com força máxima',
          description: 'Garante a cota integral nos cofres do clube.',
          impactSummary: `Caixa +R$ ${(m(2_400_000) / 1_000_000).toFixed(2)}M · Energia do elenco -8% · Diretoria +4`,
          financeDelta: m(2_400_000),
          staminaDelta: -8,
          boardConfidenceDelta: 4,
          fanHypeDelta: 2,
        },
        {
          id: 'send_reserves',
          label: 'Enviar equipe alternativa e garotos',
          description: 'Recebe cota reduzida preservando os titulares.',
          impactSummary: `Caixa +R$ ${(m(1_050_000) / 1_000_000).toFixed(2)}M · Energia -2% · Moral coletivo ↑`,
          financeDelta: m(1_050_000),
          staminaDelta: -2,
          teamMoraleBoost: 'UP',
        },
        {
          id: 'reject_focus',
          label: 'Recusar e priorizar preparação no CT',
          description: 'Elenco descansa e agradece o foco esportivo.',
          impactSummary: 'Energia do elenco +7% · Moral coletivo ↑ · Torcida +2',
          staminaDelta: 7,
          teamMoraleBoost: 'UP',
          fanHypeDelta: 2,
        },
      ],
    }),

    () => ({
      id: `dil_ticket_promo_${year}_${round}_${Date.now()}`,
      year,
      round,
      date,
      category: 'TORCIDA',
      title: 'Campanha por ingressos populares no próximo jogo',
      description: `Torcidas organizadas e sócios iniciaram movimento pedindo redução emergencial nos ingressos populares para transformar o ${club.stadium.name} em um caldeirão.`,
      choices: [
        {
          id: 'subsidize_tickets',
          label: 'Apoiar campanha e subsidiar setor popular',
          description: 'Custo operacional extra, mas explosão de engajamento.',
          impactSummary: `Caixa -R$ ${(m(400_000) / 1_000_000).toFixed(2)}M · Torcida +11 · Moral coletivo ↑`,
          financeDelta: -m(400_000),
          fanHypeDelta: 11,
          teamMoraleBoost: 'UP',
        },
        {
          id: 'socio_discount',
          label: 'Liberar promoção exclusiva para Sócios',
          description: 'Equilíbrio entre receita e reconhecimento ao torcedor.',
          impactSummary: `Caixa +R$ ${(m(350_000) / 1_000_000).toFixed(2)}M · Torcida +5 · Diretoria +2`,
          financeDelta: m(350_000),
          fanHypeDelta: 5,
          boardConfidenceDelta: 2,
        },
        {
          id: 'keep_prices',
          label: 'Manter tabela atual de preços',
          description: 'Preserva receita máxima de bilheteria.',
          impactSummary: 'Diretoria +3 · Torcida -6',
          boardConfidenceDelta: 3,
          fanHypeDelta: -6,
        },
      ],
    }),

    () => ({
      id: `dil_youth_minutes_${year}_${round}_${Date.now()}`,
      year,
      round,
      date,
      category: 'BASE',
      title: `${youth?.name || 'Joia da Base'} impressiona nos treinos`,
      description: `A comissão técnica da base relata que ${youth?.name || 'o jovem talento'} (${youth?.age || 19} anos, OVR ${youth?.overall || 70}) voou nos coletivos e pede espaço imediato no grupo principal.`,
      relatedPlayerId: youth?.id,
      relatedPlayerName: youth?.name,
      choices: [
        {
          id: 'fast_track_youth',
          label: 'Dar treino especial individualizado + espaço',
          description: 'Investe em acompanhamento físico e técnico para acelerar a joia.',
          impactSummary: `Caixa -R$ ${(m(300_000) / 1_000_000).toFixed(2)}M · ${youth?.name || 'Joia'} OVR +1 & Moral Excelente · Torcida +5`,
          financeDelta: -m(300_000),
          fanHypeDelta: 5,
          targetPlayerId: youth?.id,
          targetPlayerOvrDelta: 1,
          targetPlayerMorale: 'Excelente',
        },
        {
          id: 'gradual_plan',
          label: 'Manter integração gradual sem pressa',
          description: 'Protege o atleta da pressão da arquibancada.',
          impactSummary: `Moral de ${youth?.name || 'joia'} → Boa · Diretoria +2`,
          boardConfidenceDelta: 2,
          targetPlayerId: youth?.id,
          targetPlayerMorale: 'Boa',
        },
      ],
    }),

    () => ({
      id: `dil_doc_series_${year}_${round}_${Date.now()}`,
      year,
      round,
      date,
      category: 'IMPRENSA',
      title: 'Streaming oferece série documental dos bastidores',
      description: `Uma plataforma global de streaming propôs gravar os bastidores do ${club.name} com câmeras no CT e no vestiário ao longo do mês.`,
      choices: [
        {
          id: 'open_doors',
          label: 'Abrir os bastidores e fechar contrato',
          description: 'Injeção imediata de caixa e enorme exposição da marca.',
          impactSummary: `Caixa +R$ ${(m(1_800_000) / 1_000_000).toFixed(2)}M · Torcida +7 · Diretoria +4`,
          financeDelta: m(1_800_000),
          fanHypeDelta: 7,
          boardConfidenceDelta: 4,
        },
        {
          id: 'limited_access',
          label: 'Permitir apenas treinos abertos e entrevistas',
          description: 'Cota moderada preservando a privacidade do vestiário.',
          impactSummary: `Caixa +R$ ${(m(800_000) / 1_000_000).toFixed(2)}M · Torcida +3 · Moral coletivo ↑`,
          financeDelta: m(800_000),
          fanHypeDelta: 3,
          teamMoraleBoost: 'UP',
        },
        {
          id: 'protect_locker',
          label: 'Recusar para blindar 100% o vestiário',
          description: 'Elenco elogia o foco esportivo.',
          impactSummary: 'Moral coletivo ↑ · Energia +3%',
          teamMoraleBoost: 'UP',
          staminaDelta: 3,
        },
      ],
    }),

    () => ({
      id: `dil_sponsor_activation_${year}_${round}_${Date.now()}`,
      year,
      round,
      date,
      category: 'FINANCAS',
      title: 'Ação relâmpago do patrocinador máster',
      description: `O patrocinador principal quer lançar uma camisa edição limitada com assinatura do elenco e evento de autógrafos com torcedores.`,
      choices: [
        {
          id: 'big_launch',
          label: 'Realizar evento aberto na Arena com o elenco',
          description: 'Grande receita comercial e festa da torcida.',
          impactSummary: `Caixa +R$ ${(m(1_450_000) / 1_000_000).toFixed(2)}M · Torcida +8 · Energia -3%`,
          financeDelta: m(1_450_000),
          fanHypeDelta: 8,
          staminaDelta: -3,
        },
        {
          id: 'digital_only',
          label: 'Fazer lançamento 100% digital',
          description: 'Receita sólida sem cansar o grupo.',
          impactSummary: `Caixa +R$ ${(m(750_000) / 1_000_000).toFixed(2)}M · Torcida +3`,
          financeDelta: m(750_000),
          fanHypeDelta: 3,
        },
      ],
    }),

    () => ({
      id: `dil_veteran_clinic_${year}_${round}_${Date.now()}`,
      year,
      round,
      date,
      category: 'VESTIARIO',
      title: `${veteran?.name || 'Líder experiente'} propõe jantar de união do grupo`,
      description: `Para fechar o grupo antes da sequência decisiva, ${veteran?.name || 'um dos líderes do vestiário'} sugeriu uma confraternização fechada entre atletas, comissão e staff.`,
      relatedPlayerId: veteran?.id,
      relatedPlayerName: veteran?.name,
      choices: [
        {
          id: 'club_hosts',
          label: 'Clube custeia o encontro e reforça união',
          description: 'Clima interno sobe de patamar e eleva a confiança.',
          impactSummary: `Caixa -R$ ${(m(180_000) / 1_000_000).toFixed(2)}M · Moral coletivo ↑ · Energia +4% · Torcida +3`,
          financeDelta: -m(180_000),
          teamMoraleBoost: 'UP',
          staminaDelta: 4,
          fanHypeDelta: 3,
        },
        {
          id: 'ct_barbecue',
          label: 'Fazer almoço simples no próprio CT',
          description: 'Custo zero com ganho sólido de ambiente.',
          impactSummary: 'Moral coletivo ↑ · Diretoria +2',
          teamMoraleBoost: 'UP',
          boardConfidenceDelta: 2,
        },
      ],
    }),

    () => ({
      id: `dil_pitch_emergency_${year}_${round}_${Date.now()}`,
      year,
      round,
      date,
      category: 'FINANCAS',
      title: 'Manutenção emergencial do gramado do estádio',
      description: `A sequência de jogos e chuvas pesadas desgastou o gramado do ${club.stadium.name}. O departamento de engenharia recomenda reforma expressa.`,
      choices: [
        {
          id: 'full_turf_upgrade',
          label: 'Troca expressa de padrão internacional',
          description: 'Gramado perfeito reduz desgaste físico e agrada elenco e torcida.',
          impactSummary: `Caixa -R$ ${(m(950_000) / 1_000_000).toFixed(2)}M · Energia +6% · Diretoria +4 · Torcida +4`,
          financeDelta: -m(950_000),
          staminaDelta: 6,
          boardConfidenceDelta: 4,
          fanHypeDelta: 4,
        },
        {
          id: 'quick_patch',
          label: 'Reparo paliativo econômico',
          description: 'Economiza no curto prazo sem comprometer a agenda.',
          impactSummary: `Caixa -R$ ${(m(250_000) / 1_000_000).toFixed(2)}M · Estabilidade preservada`,
          financeDelta: -m(250_000),
        },
      ],
    }),
  ];

  // Rotate through templates avoiding exact recent category repetition when possible
  const idx = (round + historyIds.length + Math.floor(Math.random() * templates.length)) % templates.length;
  return templates[idx]();
}

export function maybeTriggerRoundDilemma(params: {
  current: DilemmasState;
  club: Club;
  year: number;
  round: number;
  date: string;
}): DilemmasState {
  const { current, club, year, round, date } = params;
  if (current.activeDilemma) return current;
  const last = current.lastTriggeredRound ?? 0;
  if (round - last < 4) return current;
  // Trigger roughly every 4–6 rounds automatically
  if (round - last < 6 && Math.random() > 0.45) return current;

  const dilemma = generateDynamicDilemma({
    club,
    year,
    round,
    date,
    historyIds: current.history.map((h) => h.id),
  });

  return {
    ...current,
    activeDilemma: dilemma,
    lastTriggeredRound: round,
  };
}

export function resolveDynamicDilemmaChoice(params: {
  dilemma: DynamicDilemmaEvent;
  choice: DynamicDilemmaChoice;
  club: Club;
  fanPulse: FanPulseState;
  dilemmasState: DilemmasState;
  boardConfidence: number;
  date: string;
  round: number;
}): {
  updatedClub: Club;
  updatedFanPulse: FanPulseState;
  updatedDilemmasState: DilemmasState;
  updatedBoardConfidence: number;
  record: ResolvedDilemmaRecord;
} {
  const { dilemma, choice, club, fanPulse, dilemmasState, boardConfidence, date, round } = params;

  let nextFinances = club.finances;
  if (choice.financeDelta && choice.financeDelta !== 0) {
    nextFinances = recordFinanceLedgerMutation(nextFinances, {
      date,
      category: choice.financeDelta > 0 ? 'COMMERCIAL_EVENTS' : 'MATCHDAY_OPS',
      type: choice.financeDelta > 0 ? 'INCOME' : 'EXPENSE',
      amount: Math.abs(choice.financeDelta),
      description: `Decisão de Gestão: ${dilemma.title}`,
      applyToBalance: true,
    });
  }

  const nextSquad: Player[] = club.squad.map((p) => {
    let updated = p;

    if (choice.staminaDelta && choice.staminaDelta !== 0) {
      updated = {
        ...updated,
        condition: clamp(Math.round(updated.condition + choice.staminaDelta), 25, 100),
      };
    }

    if (choice.teamMoraleBoost === 'UP') {
      updated = { ...updated, morale: shiftMorale(updated.morale, 1) };
    } else if (choice.teamMoraleBoost === 'DOWN') {
      updated = { ...updated, morale: shiftMorale(updated.morale, -1) };
    }

    if (choice.targetPlayerId && p.id === choice.targetPlayerId) {
      if (choice.targetPlayerWageBoostPct) {
        const nextWage = Math.round(updated.wage * (1 + choice.targetPlayerWageBoostPct / 100));
        updated = { ...updated, wage: nextWage };
      }
      if (choice.targetPlayerMorale) {
        updated = { ...updated, morale: choice.targetPlayerMorale };
      }
      if (choice.targetPlayerOvrDelta) {
        const nextOvr = clamp(updated.overall + choice.targetPlayerOvrDelta, 40, 99);
        updated = {
          ...updated,
          overall: nextOvr,
          potential: Math.max(updated.potential ?? nextOvr, nextOvr),
        };
      }
    }

    return updated;
  });

  const updatedClub: Club = {
    ...club,
    finances: nextFinances,
    squad: nextSquad,
  };

  const fanDelta = choice.fanHypeDelta ?? 0;
  const sentiment: FanSocialPost['sentiment'] =
    fanDelta >= 3 ? 'POSITIVE' : fanDelta <= -3 ? 'CRITICAL' : 'NEUTRAL';

  const updatedFanPulse = appendFanPulsePost(
    fanPulse,
    {
      authorName: 'Plantão Bastidores',
      authorHandle: `@bastidores_${club.shortName.toLowerCase()}`,
      authorRole: 'JORNALISTA',
      sentiment,
      category: 'DILEMMA' as FanPostCategory,
      content: `Decisão no ${club.name}: sobre "${dilemma.title}", a gestão optou por "${choice.label}". ${choice.impactSummary}.`,
      date,
      round,
      likes: 430 + Math.floor(Math.random() * 680),
      reposts: 75 + Math.floor(Math.random() * 160),
    },
    fanDelta
  );

  const record: ResolvedDilemmaRecord = {
    id: dilemma.id,
    year: dilemma.year,
    round,
    date,
    title: dilemma.title,
    chosenLabel: choice.label,
    outcomeSummary: choice.impactSummary,
  };

  const updatedDilemmasState: DilemmasState = {
    ...dilemmasState,
    activeDilemma: null,
    history: [record, ...dilemmasState.history].slice(0, 40),
  };

  const updatedBoardConfidence = clamp(
    Math.round(boardConfidence + (choice.boardConfidenceDelta ?? 0)),
    0,
    100
  );

  return {
    updatedClub,
    updatedFanPulse,
    updatedDilemmasState,
    updatedBoardConfidence,
    record,
  };
}
