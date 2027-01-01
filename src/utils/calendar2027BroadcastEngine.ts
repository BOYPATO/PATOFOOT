import { CompetitionType, Fixture } from '../types/game';

interface TvSlot {
  dayOffset: number;
  time: string;
}

const SERIE_B_MIDWEEK_SLOTS: TvSlot[] = [
  { dayOffset: -1, time: '19:00' }, // Terça
  { dayOffset: -1, time: '21:30' }, // Terça nobre
  { dayOffset: 0, time: '19:00' },  // Quarta
  { dayOffset: 0, time: '21:30' },  // Quarta nobre
  { dayOffset: 1, time: '19:30' },  // Quinta
];

const SERIE_B_WEEKEND_SLOTS: TvSlot[] = [
  { dayOffset: -2, time: '19:00' }, // Sexta
  { dayOffset: -2, time: '21:30' }, // Sexta nobre
  { dayOffset: -1, time: '16:00' }, // Sábado
  { dayOffset: -1, time: '18:30' }, // Sábado
  { dayOffset: -1, time: '21:00' }, // Sábado
  { dayOffset: 0, time: '16:00' },  // Domingo
  { dayOffset: 0, time: '18:30' },  // Domingo
];

const PREMIER_LEAGUE_SLOTS: TvSlot[] = [
  { dayOffset: -1, time: '12:30' }, // Saturday early
  { dayOffset: -1, time: '15:00' }, // Saturday 3pm
  { dayOffset: -1, time: '17:30' }, // Saturday late
  { dayOffset: 0, time: '14:00' },  // Super Sunday early
  { dayOffset: 0, time: '16:30' },  // Super Sunday main
  { dayOffset: 1, time: '20:00' },  // Monday Night Football
];

const LA_LIGA_SLOTS: TvSlot[] = [
  { dayOffset: -2, time: '21:00' }, // Friday night
  { dayOffset: -1, time: '14:00' },
  { dayOffset: -1, time: '16:15' },
  { dayOffset: -1, time: '18:30' },
  { dayOffset: -1, time: '21:00' },
  { dayOffset: 0, time: '14:00' },
  { dayOffset: 0, time: '16:15' },
  { dayOffset: 0, time: '18:30' },
  { dayOffset: 0, time: '21:00' },
  { dayOffset: 1, time: '21:00' },  // Monday
];

const SERIE_A_IT_SLOTS: TvSlot[] = [
  { dayOffset: -2, time: '20:45' },
  { dayOffset: -1, time: '15:00' },
  { dayOffset: -1, time: '18:00' },
  { dayOffset: -1, time: '20:45' },
  { dayOffset: 0, time: '12:30' },
  { dayOffset: 0, time: '15:00' },
  { dayOffset: 0, time: '18:00' },
  { dayOffset: 0, time: '20:45' },
  { dayOffset: 1, time: '20:45' },
];

const BUNDESLIGA_SLOTS: TvSlot[] = [
  { dayOffset: -2, time: '20:30' }, // Freitag
  { dayOffset: -1, time: '15:30' }, // Konferenz
  { dayOffset: -1, time: '18:30' }, // Topspiel
  { dayOffset: 0, time: '15:30' },
  { dayOffset: 0, time: '17:30' },
];

const LIGUE1_SLOTS: TvSlot[] = [
  { dayOffset: -2, time: '20:45' },
  { dayOffset: -1, time: '17:00' },
  { dayOffset: -1, time: '19:00' },
  { dayOffset: -1, time: '21:00' },
  { dayOffset: 0, time: '15:00' },
  { dayOffset: 0, time: '17:00' },
  { dayOffset: 0, time: '20:45' },
];

const BROADCAST_SLOTS_BY_COMP: Partial<Record<CompetitionType, TvSlot[]>> = {
  eng_premier: PREMIER_LEAGUE_SLOTS,
  esp_laliga: LA_LIGA_SLOTS,
  ita_serie_a: SERIE_A_IT_SLOTS,
  ger_bundesliga: BUNDESLIGA_SLOTS,
  fra_ligue1: LIGUE1_SLOTS,
};

function addDaysIso(isoDate: string, deltaDays: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) return isoDate;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + deltaDays));
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
  const da = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${mo}-${da}`;
}

function getIsoWeekday(isoDate: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!m) return 0;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay();
}

/**
 * Applies authentic TV broadcast day/time windows for Série B 2027 and Top-5 European leagues
 * while preserving simultaneous final-round kickoff integrity.
 */
export function applyBroadcastWindowsToFixtures(
  fixtures: Fixture[],
  competition: CompetitionType,
  seasonYear: number
): Fixture[] {
  if (fixtures.length === 0) return fixtures;

  const isSerieB2027 = competition === 'serie_b' && seasonYear === 2027;
  const euSlots = BROADCAST_SLOTS_BY_COMP[competition];
  if (!isSerieB2027 && !euSlots) return fixtures;

  const regularFixtures = fixtures.filter((f) => !f.cupPhase);
  if (regularFixtures.length === 0) return fixtures;

  const maxRound = regularFixtures.reduce((m, f) => Math.max(m, f.round), 1);
  const byRound = new Map<number, Fixture[]>();
  for (const f of regularFixtures) {
    const arr = byRound.get(f.round) || [];
    arr.push(f);
    byRound.set(f.round, arr);
  }

  const slotMap = new Map<string, { date: string; time: string }>();

  for (const [round, list] of byRound.entries()) {
    const baseDate = list[0]?.date;
    if (!baseDate) continue;

    // Final regular round is always simultaneous (authentic league integrity)
    if (round === maxRound && maxRound >= 28) {
      const simTime = isSerieB2027 ? '18:30' : competition === 'eng_premier' ? '16:00' : '20:45';
      for (const f of list) {
        slotMap.set(f.id, { date: baseDate, time: simTime });
      }
      continue;
    }

    if (isSerieB2027) {
      const wd = getIsoWeekday(baseDate);
      const isMidweek = wd >= 2 && wd <= 4;
      const pool = isMidweek ? SERIE_B_MIDWEEK_SLOTS : SERIE_B_WEEKEND_SLOTS;
      list.forEach((f, idx) => {
        const slot = pool[(idx + round) % pool.length];
        slotMap.set(f.id, {
          date: addDaysIso(baseDate, slot.dayOffset),
          time: slot.time,
        });
      });
    } else if (euSlots) {
      list.forEach((f, idx) => {
        const slot = euSlots[(idx + round) % euSlots.length];
        slotMap.set(f.id, {
          date: addDaysIso(baseDate, slot.dayOffset),
          time: slot.time,
        });
      });
    }
  }

  return fixtures.map((f) => {
    const next = slotMap.get(f.id);
    if (!next) return f;
    return { ...f, date: next.date, time: next.time };
  });
}
