import { Club } from '../types/game';

export const EUROPE_TOP5_MANAGERS_VERSION = 1;

/**
 * Técnicos oficiais das 5 principais ligas da Europa na temporada 2026/27
 * (atualização até dezembro de 2026).
 */
export const EUROPE_TOP5_MANAGERS_OVERRIDE: Record<string, string> = {
  // === Premier League (Inglaterra — 17) ===
  eu_ars: 'Mikel Arteta',
  eu_avl: 'Unai Emery',
  eu_bou: 'Marco Rose',
  eu_bre: 'Keith Andrews',
  eu_bha: 'Fabian Hürzeler',
  eu_che: 'Xabi Alonso',
  eu_cry: 'Thomas Frank',
  eu_eve: 'David Moyes',
  eu_ful: 'Álvaro Arbeloa',
  eu_ips: "Gary O'Neil",
  eu_liv: 'Andoni Iraola',
  eu_mci: 'Enzo Maresca',
  eu_mun: 'Mauricio Pochettino',
  eu_new: 'Matthias Jaissle',
  eu_nfo: 'Oliver Glasner',
  eu_sun: 'Régis Le Bris',
  eu_tot: 'Roberto De Zerbi',

  // === La Liga (Espanha — 20) ===
  eu_atm: 'Diego Simeone',
  eu_ath: 'Edin Terzić',
  eu_osa: 'Jagoba Arrasate',
  eu_cel: 'Claudio Giráldez',
  eu_ala: 'Quique Sánchez Flores',
  eu_dep: 'Antonio Hidalgo',
  eu_elc: 'Eder Sarabia',
  eu_fcb: 'Hansi Flick',
  eu_get: 'José Bordalás',
  eu_lev: 'Luís Castro',
  eu_mlg: 'Juanfran Funes',
  eu_rcs: 'José Alberto López',
  eu_ray: 'Beñat San José',
  eu_esp: 'Manolo González',
  eu_bet: 'Manuel Pellegrini',
  eu_rma: 'José Mourinho',
  eu_rso: 'Pellegrino Matarazzo',
  eu_sev: 'Luis García Plaza',
  eu_val: 'Carlos Corberán',
  eu_vil: 'Íñigo Pérez',

  // === Serie A (Itália — 14) ===
  eu_bol_it: 'Raffaele Palladino',
  eu_cag: 'Fabio Pisacane',
  eu_com: 'Cesc Fàbregas',
  eu_gen: 'Daniele De Rossi',
  eu_int: 'Cristian Chivu',
  eu_juv: 'Luciano Spalletti',
  eu_laz: 'Gennaro Gattuso',
  eu_lec: 'Antonio Calabro',
  eu_acm: 'Rúben Amorim',
  eu_nap: 'Massimiliano Allegri',
  eu_par: 'Alberto Gilardino',
  eu_rom: 'Gian Piero Gasperini',
  eu_tor: 'Ignazio Abate',
  eu_ven: 'Davide Nicola',

  // === Bundesliga (Alemanha — 11) ===
  eu_fca: 'Manuel Baum',
  eu_b04: 'Carles Martínez Novell',
  eu_bay: 'Vincent Kompany',
  eu_bvb: 'Niko Kovač',
  eu_sge: 'Adi Hütter',
  eu_scf: 'Julian Schuster',
  eu_tsg: 'Christian Ilzer',
  eu_m05: 'Urs Fischer',
  eu_rbl: 'Martín Demichelis',
  eu_vfb: 'Sebastian Hoeneß',
  eu_fcu: 'Mauro Lustrinelli',

  // === Ligue 1 (França — 18) ===
  eu_sco: 'Stéphane Gilli',
  eu_aja_fr: 'Will Still',
  eu_sb29: 'Julien Lachuer',
  eu_hac: 'Didier Digard',
  eu_lem: 'Patrick Videira',
  eu_rcl: 'Yannick Cahuzac',
  eu_los: 'Davide Ancelotti',
  eu_fcl: 'Alexandre Dujeux',
  eu_ol: 'Paulo Fonseca',
  eu_om: 'Bruno Génésio',
  eu_asm: 'Filipe Luís',
  eu_ogc: 'Olivier Pantaloni',
  eu_pfc: 'Liam Rosenior',
  eu_psg: 'Luis Enrique',
  eu_srfc: 'Franck Haise',
  eu_rcsa: 'Hugo Oliveira',
  eu_tfc: 'Jens Berthel Askou',
  eu_est: 'Stéphane Dumont',
};

export function applyEuropeTop5ManagersOverrideToClub(club: Club): Club {
  const manager = EUROPE_TOP5_MANAGERS_OVERRIDE[club.id];
  if (!manager || club.managerName === manager) return club;
  return {
    ...club,
    managerName: manager,
  };
}

export function applyEuropeTop5ManagersOverride(clubs: Club[]): Club[] {
  let anyChanged = false;
  const next = clubs.map((club) => {
    const updated = applyEuropeTop5ManagersOverrideToClub(club);
    if (updated !== club) anyChanged = true;
    return updated;
  });
  return anyChanged ? next : clubs;
}
