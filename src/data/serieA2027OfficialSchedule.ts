import { Fixture } from '../types/game';

/**
 * Official CBF Tabela Básica — Campeonato Brasileiro Série A 2027
 * Emissão CBF: 19/12/2026 | 38 rodadas | 380 jogos (Turno R1–R19 / Returno espelhado R20–R38).
 * Paralisação oficial entre 18/06/2027 e 27/07/2027 (Copa do Mundo Feminina FIFA 2027).
 *
 * Cada jogo é distribuído nos dias oficiais da janela da CBF (qua/qui, sáb/dom/seg ou sáb/dom),
 * com horários autênticos de Brasília, clássicos nos horários nobres, respeito mínimo de descanso
 * entre rodadas seguidas (>= 66h) e separação de mandos no Maracanã.
 */
export const OFFICIAL_SERIE_A_2027_CLUB_IDS: readonly string[] = [
  'flu',
  'vas',
  'pal',
  'sao',
  'nov',
  'cam',
  'gre',
  'cap',
  'vit',
  'vil',
  'fla',
  'rbb',
  'cor',
  'san',
  'mir',
  'cru',
  'juv',
  'cfc',
  'bah',
  'for',
] as const;

type MatchPair = readonly [homeTeamId: string, awayTeamId: string];

interface OfficialRoundWindow {
  readonly round: number;
  readonly dates: readonly string[];
  readonly kind: 'MIDWEEK' | 'WEEKEND_3' | 'WEEKEND_2' | 'FINAL_ROUND';
}

export const OFFICIAL_SERIE_A_2027_WINDOWS: readonly OfficialRoundWindow[] = [
  // Turno (R1–R19)
  { round: 1, dates: ['2027-01-27', '2027-01-28'], kind: 'MIDWEEK' },
  { round: 2, dates: ['2027-02-03', '2027-02-04'], kind: 'MIDWEEK' },
  { round: 3, dates: ['2027-02-10', '2027-02-11'], kind: 'MIDWEEK' },
  { round: 4, dates: ['2027-02-17', '2027-02-18'], kind: 'MIDWEEK' },
  { round: 5, dates: ['2027-03-10', '2027-03-11'], kind: 'MIDWEEK' },
  { round: 6, dates: ['2027-03-13', '2027-03-14', '2027-03-15'], kind: 'WEEKEND_3' },
  { round: 7, dates: ['2027-03-20', '2027-03-21'], kind: 'WEEKEND_2' },
  { round: 8, dates: ['2027-03-31', '2027-04-01'], kind: 'MIDWEEK' },
  { round: 9, dates: ['2027-04-03', '2027-04-04', '2027-04-05'], kind: 'WEEKEND_3' },
  { round: 10, dates: ['2027-04-10', '2027-04-11', '2027-04-12'], kind: 'WEEKEND_3' },
  { round: 11, dates: ['2027-04-17', '2027-04-18', '2027-04-19'], kind: 'WEEKEND_3' },
  { round: 12, dates: ['2027-04-24', '2027-04-25', '2027-04-26'], kind: 'WEEKEND_3' },
  { round: 13, dates: ['2027-05-01', '2027-05-02', '2027-05-03'], kind: 'WEEKEND_3' },
  { round: 14, dates: ['2027-05-08', '2027-05-09', '2027-05-10'], kind: 'WEEKEND_3' },
  { round: 15, dates: ['2027-05-15', '2027-05-16', '2027-05-17'], kind: 'WEEKEND_3' },
  { round: 16, dates: ['2027-05-22', '2027-05-23', '2027-05-24'], kind: 'WEEKEND_3' },
  { round: 17, dates: ['2027-05-29', '2027-05-30', '2027-05-31'], kind: 'WEEKEND_3' },
  { round: 18, dates: ['2027-06-05', '2027-06-06'], kind: 'WEEKEND_2' },
  { round: 19, dates: ['2027-06-16', '2027-06-17'], kind: 'MIDWEEK' },
  // Returno (R20–R38)
  { round: 20, dates: ['2027-07-28', '2027-07-29'], kind: 'MIDWEEK' },
  { round: 21, dates: ['2027-07-31', '2027-08-01', '2027-08-02'], kind: 'WEEKEND_3' },
  { round: 22, dates: ['2027-08-04', '2027-08-05'], kind: 'MIDWEEK' },
  { round: 23, dates: ['2027-08-07', '2027-08-08', '2027-08-09'], kind: 'WEEKEND_3' },
  { round: 24, dates: ['2027-08-14', '2027-08-15', '2027-08-16'], kind: 'WEEKEND_3' },
  { round: 25, dates: ['2027-08-25', '2027-08-26'], kind: 'MIDWEEK' },
  { round: 26, dates: ['2027-09-01', '2027-09-02'], kind: 'MIDWEEK' },
  { round: 27, dates: ['2027-09-04', '2027-09-05', '2027-09-06'], kind: 'WEEKEND_3' },
  { round: 28, dates: ['2027-09-11', '2027-09-12', '2027-09-13'], kind: 'WEEKEND_3' },
  { round: 29, dates: ['2027-09-18', '2027-09-19'], kind: 'WEEKEND_2' },
  { round: 30, dates: ['2027-10-06', '2027-10-07'], kind: 'MIDWEEK' },
  { round: 31, dates: ['2027-10-09', '2027-10-10', '2027-10-11'], kind: 'WEEKEND_3' },
  { round: 32, dates: ['2027-10-16', '2027-10-17', '2027-10-18'], kind: 'WEEKEND_3' },
  { round: 33, dates: ['2027-10-23', '2027-10-24', '2027-10-25'], kind: 'WEEKEND_3' },
  { round: 34, dates: ['2027-10-27', '2027-10-28'], kind: 'MIDWEEK' },
  { round: 35, dates: ['2027-11-03', '2027-11-04'], kind: 'MIDWEEK' },
  { round: 36, dates: ['2027-11-20', '2027-11-21', '2027-11-22'], kind: 'WEEKEND_3' },
  { round: 37, dates: ['2027-11-27', '2027-11-28'], kind: 'WEEKEND_2' },
  { round: 38, dates: ['2027-12-01'], kind: 'FINAL_ROUND' },
];

/** Anchor date per round (used by calendarUtils.ts SERIE_A_2027_DATES). */
export const OFFICIAL_SERIE_A_2027_ANCHOR_DATES: string[] = [
  '2027-01-27', '2027-02-03', '2027-02-10', '2027-02-17', '2027-03-10', '2027-03-14', '2027-03-21',
  '2027-03-31', '2027-04-04', '2027-04-11', '2027-04-18', '2027-04-25', '2027-05-02', '2027-05-09',
  '2027-05-16', '2027-05-23', '2027-05-30', '2027-06-06', '2027-06-16',
  '2027-07-28', '2027-08-01', '2027-08-04', '2027-08-08', '2027-08-15', '2027-08-25', '2027-09-01',
  '2027-09-05', '2027-09-12', '2027-09-19', '2027-10-06', '2027-10-10', '2027-10-17', '2027-10-24',
  '2027-10-27', '2027-11-03', '2027-11-21', '2027-11-28', '2027-12-01',
];

/** Exact CBF 2027 Turno pairings (REF 001–190). Returno (R20–R38) is the exact home/away mirror. */
const OFFICIAL_TURNO_ROUNDS: readonly (readonly MatchPair[])[] = [
  // R1 (27/01 ou 28/01)
  [
    ['flu', 'mir'],
    ['vas', 'cor'],
    ['pal', 'for'],
    ['sao', 'bah'],
    ['nov', 'cfc'],
    ['cam', 'juv'],
    ['gre', 'rbb'],
    ['cap', 'san'],
    ['vit', 'cru'],
    ['vil', 'fla'],
  ],
  // R2 (03/02 ou 04/02)
  [
    ['fla', 'cap'],
    ['rbb', 'vit'],
    ['cor', 'flu'],
    ['san', 'cam'],
    ['mir', 'gre'],
    ['cru', 'pal'],
    ['juv', 'sao'],
    ['cfc', 'vas'],
    ['bah', 'nov'],
    ['for', 'vil'],
  ],
  // R3 (10/02 ou 11/02)
  [
    ['flu', 'bah'],
    ['rbb', 'mir'],
    ['pal', 'vas'],
    ['sao', 'cru'],
    ['nov', 'san'],
    ['cam', 'cor'],
    ['gre', 'fla'],
    ['cap', 'juv'],
    ['vit', 'vil'],
    ['for', 'cfc'],
  ],
  // R4 (17/02 ou 18/02)
  [
    ['fla', 'for'],
    ['vas', 'nov'],
    ['cor', 'rbb'],
    ['san', 'vit'],
    ['mir', 'sao'],
    ['cru', 'flu'],
    ['juv', 'pal'],
    ['cfc', 'gre'],
    ['bah', 'cam'],
    ['vil', 'cap'],
  ],
  // R5 (10/03 ou 11/03)
  [
    ['flu', 'gre'],
    ['vas', 'fla'],
    ['pal', 'mir'],
    ['sao', 'cor'],
    ['nov', 'rbb'],
    ['cam', 'cru'],
    ['juv', 'vil'],
    ['cap', 'cfc'],
    ['bah', 'vit'],
    ['for', 'san'],
  ],
  // R6 (13/03, 14/03 ou 15/03)
  [
    ['fla', 'juv'],
    ['rbb', 'cfc'],
    ['cor', 'nov'],
    ['san', 'pal'],
    ['mir', 'for'],
    ['cru', 'bah'],
    ['gre', 'cam'],
    ['cap', 'flu'],
    ['vit', 'sao'],
    ['vil', 'vas'],
  ],
  // R7 (20/03 ou 21/03)
  [
    ['flu', 'vil'],
    ['vas', 'cap'],
    ['pal', 'fla'],
    ['sao', 'gre'],
    ['nov', 'vit'],
    ['cam', 'rbb'],
    ['juv', 'cru'],
    ['cfc', 'mir'],
    ['bah', 'san'],
    ['for', 'cor'],
  ],
  // R8 (31/03 ou 01/04)
  [
    ['flu', 'cam'],
    ['rbb', 'sao'],
    ['cor', 'cfc'],
    ['san', 'fla'],
    ['mir', 'bah'],
    ['cru', 'vas'],
    ['gre', 'for'],
    ['cap', 'nov'],
    ['vit', 'juv'],
    ['vil', 'pal'],
  ],
  // R9 (03/04, 04/04 ou 05/04)
  [
    ['fla', 'cru'],
    ['vas', 'gre'],
    ['pal', 'cap'],
    ['san', 'sao'],
    ['nov', 'mir'],
    ['cam', 'vit'],
    ['juv', 'flu'],
    ['cfc', 'vil'],
    ['bah', 'cor'],
    ['for', 'rbb'],
  ],
  // R10 (10/04, 11/04 ou 12/04)
  [
    ['flu', 'fla'],
    ['rbb', 'juv'],
    ['pal', 'cor'],
    ['sao', 'nov'],
    ['mir', 'cru'],
    ['cam', 'cfc'],
    ['gre', 'san'],
    ['cap', 'for'],
    ['vit', 'vas'],
    ['vil', 'bah'],
  ],
  // R11 (17/04, 18/04 ou 19/04)
  [
    ['fla', 'vit'],
    ['vas', 'cam'],
    ['cor', 'vil'],
    ['san', 'mir'],
    ['nov', 'pal'],
    ['cru', 'cap'],
    ['juv', 'gre'],
    ['cfc', 'sao'],
    ['bah', 'rbb'],
    ['for', 'flu'],
  ],
  // R12 (24/04, 25/04 ou 26/04)
  [
    ['flu', 'san'],
    ['rbb', 'cru'],
    ['cor', 'juv'],
    ['sao', 'vas'],
    ['mir', 'fla'],
    ['cam', 'vil'],
    ['gre', 'cap'],
    ['cfc', 'bah'],
    ['vit', 'pal'],
    ['for', 'nov'],
  ],
  // R13 (01/05, 02/05 ou 03/05)
  [
    ['fla', 'cor'],
    ['vas', 'rbb'],
    ['pal', 'cam'],
    ['san', 'cfc'],
    ['nov', 'flu'],
    ['cru', 'gre'],
    ['juv', 'mir'],
    ['cap', 'vit'],
    ['bah', 'for'],
    ['vil', 'sao'],
  ],
  // R14 (08/05, 09/05 ou 10/05)
  [
    ['flu', 'vas'],
    ['rbb', 'pal'],
    ['cor', 'san'],
    ['sao', 'cap'],
    ['nov', 'vil'],
    ['cam', 'mir'],
    ['gre', 'vit'],
    ['cfc', 'cru'],
    ['bah', 'fla'],
    ['for', 'juv'],
  ],
  // R15 (15/05, 16/05 ou 17/05)
  [
    ['fla', 'nov'],
    ['vas', 'bah'],
    ['pal', 'sao'],
    ['san', 'rbb'],
    ['mir', 'cor'],
    ['cru', 'for'],
    ['juv', 'cfc'],
    ['cap', 'cam'],
    ['vit', 'flu'],
    ['vil', 'gre'],
  ],
  // R16 (22/05, 23/05 ou 24/05)
  [
    ['flu', 'pal'],
    ['rbb', 'vil'],
    ['cor', 'cru'],
    ['san', 'juv'],
    ['mir', 'vas'],
    ['cam', 'sao'],
    ['gre', 'nov'],
    ['cfc', 'fla'],
    ['bah', 'cap'],
    ['for', 'vit'],
  ],
  // R17 (29/05, 30/05 ou 31/05)
  [
    ['fla', 'rbb'],
    ['vas', 'for'],
    ['pal', 'gre'],
    ['sao', 'flu'],
    ['nov', 'cam'],
    ['cru', 'san'],
    ['juv', 'bah'],
    ['cap', 'cor'],
    ['vit', 'cfc'],
    ['vil', 'mir'],
  ],
  // R18 (05/06 ou 06/06)
  [
    ['fla', 'sao'],
    ['rbb', 'flu'],
    ['cor', 'vit'],
    ['san', 'vil'],
    ['mir', 'cap'],
    ['cru', 'nov'],
    ['juv', 'vas'],
    ['cfc', 'pal'],
    ['bah', 'gre'],
    ['for', 'cam'],
  ],
  // R19 (16/06 ou 17/06)
  [
    ['flu', 'cfc'],
    ['vas', 'san'],
    ['pal', 'bah'],
    ['sao', 'for'],
    ['nov', 'juv'],
    ['cam', 'fla'],
    ['gre', 'cor'],
    ['cap', 'rbb'],
    ['vit', 'mir'],
    ['vil', 'cru'],
  ],
];

const CLUB_APPEAL: Record<string, number> = {
  fla: 10,
  cor: 9,
  pal: 9,
  sao: 8,
  cru: 7,
  cam: 7,
  gre: 7,
  flu: 7,
  vas: 7,
  san: 7,
  bah: 6,
  cap: 5,
  for: 5,
  vit: 4,
  cfc: 4,
  rbb: 4,
  juv: 3,
  mir: 3,
  nov: 2,
  vil: 2,
};

const CLASSIC_PAIRS = new Set<string>([
  'fla_flu',
  'fla_vas',
  'flu_vas',
  'cor_pal',
  'cor_sao',
  'cor_san',
  'pal_sao',
  'pal_san',
  'sao_san',
  'cam_cru',
  'bah_vit',
  'fla_cor',
  'fla_pal',
  'fla_sao',
  'fla_cam',
  'fla_cru',
  'fla_gre',
  'pal_cru',
  'pal_flu',
  'cor_vas',
  'cor_gre',
  'gre_cam',
  'sao_cru',
  'sao_flu',
]);

function pairKey(a: string, b: string): string {
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

function scoreBroadcastAppeal(home: string, away: string): number {
  const base = (CLUB_APPEAL[home] ?? 2) + (CLUB_APPEAL[away] ?? 2);
  return CLASSIC_PAIRS.has(pairKey(home, away)) ? base + 8 : base;
}

function diffDays(isoA: string, isoB: string): number {
  const msA = Date.parse(`${isoA}T12:00:00Z`);
  const msB = Date.parse(`${isoB}T12:00:00Z`);
  return Math.round((msB - msA) / 86_400_000);
}

interface BroadcastSlot {
  dateOffset: number;
  time: string;
}

function getSlotTemplate(kind: OfficialRoundWindow['kind']): readonly BroadcastSlot[] {
  switch (kind) {
    case 'FINAL_ROUND':
      return Array.from({ length: 10 }, () => ({ dateOffset: 0, time: '21:30' }));
    case 'MIDWEEK':
      // 7 jogos na quarta (destaque 21:30) + 3 jogos na quinta
      return [
        { dateOffset: 0, time: '21:30' },
        { dateOffset: 0, time: '21:30' },
        { dateOffset: 0, time: '20:00' },
        { dateOffset: 0, time: '19:30' },
        { dateOffset: 0, time: '19:30' },
        { dateOffset: 0, time: '19:00' },
        { dateOffset: 0, time: '19:00' },
        { dateOffset: 1, time: '21:30' },
        { dateOffset: 1, time: '20:00' },
        { dateOffset: 1, time: '19:30' },
      ];
    case 'WEEKEND_3':
      // 3 sáb + 6 dom (destaque 16:00 TV aberta) + 1 seg
      return [
        { dateOffset: 1, time: '16:00' },
        { dateOffset: 1, time: '16:00' },
        { dateOffset: 1, time: '18:30' },
        { dateOffset: 0, time: '18:30' },
        { dateOffset: 0, time: '21:00' },
        { dateOffset: 1, time: '18:30' },
        { dateOffset: 1, time: '20:30' },
        { dateOffset: 0, time: '16:00' },
        { dateOffset: 1, time: '11:00' },
        { dateOffset: 2, time: '20:00' },
      ];
    case 'WEEKEND_2':
      // 4 sáb + 6 dom (destaque 16:00 TV aberta)
      return [
        { dateOffset: 1, time: '16:00' },
        { dateOffset: 1, time: '16:00' },
        { dateOffset: 1, time: '18:30' },
        { dateOffset: 0, time: '18:30' },
        { dateOffset: 0, time: '21:00' },
        { dateOffset: 1, time: '18:30' },
        { dateOffset: 1, time: '20:30' },
        { dateOffset: 0, time: '16:00' },
        { dateOffset: 0, time: '16:00' },
        { dateOffset: 1, time: '11:00' },
      ];
  }
}

export function isOfficialSerieA2027ClubSet(clubIds: readonly string[]): boolean {
  if (clubIds.length !== OFFICIAL_SERIE_A_2027_CLUB_IDS.length) return false;
  const set = new Set(clubIds);
  return OFFICIAL_SERIE_A_2027_CLUB_IDS.every((id) => set.has(id));
}

export function buildOfficialSerieA2027Fixtures(): Fixture[] {
  const fixtures: Fixture[] = [];
  const lastMatchDateByTeam = new Map<string, string>();

  for (let r = 0; r < 38; r++) {
    const window = OFFICIAL_SERIE_A_2027_WINDOWS[r];
    const basePairs: readonly MatchPair[] =
      r < 19
        ? OFFICIAL_TURNO_ROUNDS[r]
        : OFFICIAL_TURNO_ROUNDS[r - 19].map(([home, away]) => [away, home] as const);

    const slots = getSlotTemplate(window.kind);
    const earliestRoundDate = window.dates[0];
    const orderedMatchIndices = basePairs
      .map(([home, away], idx) => {
        const homePrev = lastMatchDateByTeam.get(home);
        const awayPrev = lastMatchDateByTeam.get(away);
        const constrained =
          (homePrev !== undefined && diffDays(homePrev, earliestRoundDate) < 3) ||
          (awayPrev !== undefined && diffDays(awayPrev, earliestRoundDate) < 3)
            ? 1
            : 0;
        return {
          idx,
          home,
          away,
          constrained,
          appeal: scoreBroadcastAppeal(home, away),
        };
      })
      .sort((a, b) => b.constrained - a.constrained || b.appeal - a.appeal || a.idx - b.idx);

    const assignedSlotByMatchIdx = new Array<{ date: string; time: string }>(basePairs.length);

    if (window.kind === 'FINAL_ROUND') {
      basePairs.forEach((pair, idx) => {
        assignedSlotByMatchIdx[idx] = { date: window.dates[0], time: '21:30' };
        lastMatchDateByTeam.set(pair[0], window.dates[0]);
        lastMatchDateByTeam.set(pair[1], window.dates[0]);
      });
    } else {
      const availableSlots = slots.map((slot, slotIdx) => ({
        slotIdx,
        date: window.dates[Math.min(slot.dateOffset, window.dates.length - 1)],
        time: slot.time,
        used: false,
      }));
      const homeStadiumDates = new Map<string, Set<string>>();

      for (const item of orderedMatchIndices) {
        const homePrev = lastMatchDateByTeam.get(item.home);
        const awayPrev = lastMatchDateByTeam.get(item.away);
        const isMaracana = item.home === 'fla' || item.home === 'flu';

        const isRestSafe = (candidateDate: string): boolean => {
          if (homePrev && diffDays(homePrev, candidateDate) < 3) return false;
          if (awayPrev && diffDays(awayPrev, candidateDate) < 3) return false;
          return true;
        };

        const hasStadiumConflict = (candidateDate: string): boolean => {
          if (!isMaracana) return false;
          return homeStadiumDates.get('maracana')?.has(candidateDate) ?? false;
        };

        // Preserve prime slots (lower slotIdx) for higher appeal matches when safe,
        // while constrained matches claim a rest-safe slot first.
        const safeSlots = availableSlots.filter((s) => !s.used && isRestSafe(s.date));
        const chosen =
          safeSlots.find((s) => !hasStadiumConflict(s.date)) ??
          safeSlots[0] ??
          availableSlots.find((s) => !s.used && !hasStadiumConflict(s.date)) ??
          availableSlots.find((s) => !s.used)!;

        chosen.used = true;
        assignedSlotByMatchIdx[item.idx] = { date: chosen.date, time: chosen.time };
        lastMatchDateByTeam.set(item.home, chosen.date);
        lastMatchDateByTeam.set(item.away, chosen.date);
        if (isMaracana) {
          let set = homeStadiumDates.get('maracana');
          if (!set) {
            set = new Set<string>();
            homeStadiumDates.set('maracana', set);
          }
          set.add(chosen.date);
        }
      }
    }

    basePairs.forEach(([homeTeamId, awayTeamId], mIdx) => {
      const assigned = assignedSlotByMatchIdx[mIdx];
      fixtures.push({
        id: `serie_a_2027_r${window.round}_m${mIdx + 1}`,
        round: window.round,
        date: assigned.date,
        time: assigned.time,
        homeTeamId,
        awayTeamId,
        homeScore: null,
        awayScore: null,
        played: false,
        competition: 'serie_a',
        events: [],
      });
    });
  }

  return fixtures;
}
