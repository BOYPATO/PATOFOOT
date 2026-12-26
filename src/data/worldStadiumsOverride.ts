import { Club } from '../types/game';
import { StadiumOverrideEntry } from './brazilStadiumsOverride';

export const WORLD_STADIUMS_VERSION = 1;

export const WORLD_STADIUMS_OVERRIDE: Record<string, StadiumOverrideEntry> = {
  // === ESTADOS UNIDOS — MAJOR LEAGUE SOCCER (30 clubes) ===
  wl_usa_atl: { name: 'Mercedes-Benz Stadium', capacity: 42500 },
  wl_usa_aus: { name: 'Q2 Stadium', capacity: 20738 },
  wl_usa_mtl: { name: 'Saputo Stadium', capacity: 19619 },
  wl_usa_clt: { name: 'Bank of America Stadium', capacity: 38000 },
  wl_usa_chi: { name: 'Soldier Field', capacity: 24955 },
  wl_usa_col: { name: "Dick's Sporting Goods Park", capacity: 18061 },
  wl_usa_clb: { name: 'ScottsMiracle-Gro Field', capacity: 20011 },
  wl_usa_dc: { name: 'Audi Field', capacity: 20000 },
  wl_usa_cin: { name: 'TQL Stadium', capacity: 26000 },
  wl_usa_dal: { name: 'Toyota Stadium', capacity: 20500 },
  wl_usa_hou: { name: 'Shell Energy Stadium', capacity: 22039 },
  wl_usa_mia: { name: 'Nu Stadium', capacity: 26700 },
  wl_usa_lag: { name: 'Dignity Health Sports Park', capacity: 27000 },
  wl_usa_lafc: { name: 'BMO Stadium', capacity: 22000 },
  wl_usa_min: { name: 'Allianz Field', capacity: 19400 },
  wl_usa_nsh: { name: 'Geodis Park', capacity: 30000 },
  wl_usa_ne: { name: 'Gillette Stadium', capacity: 20000 },
  wl_usa_nyc: { name: 'Yankee Stadium', capacity: 28743 },
  wl_usa_nyrb: { name: 'Sports Illustrated Stadium', capacity: 25000 },
  wl_usa_orl: { name: 'Inter&Co Stadium', capacity: 25500 },
  wl_usa_phi: { name: 'Subaru Park', capacity: 18500 },
  wl_usa_por: { name: 'Providence Park', capacity: 25218 },
  wl_usa_rsl: { name: 'America First Field', capacity: 20213 },
  wl_usa_sd: { name: 'Snapdragon Stadium', capacity: 35000 },
  wl_usa_sj: { name: 'PayPal Park', capacity: 18000 },
  wl_usa_sea: { name: 'Lumen Field', capacity: 37722 },
  wl_usa_skc: { name: 'Sporting Park', capacity: 18467 },
  wl_usa_stl: { name: 'Energizer Park', capacity: 22423 },
  wl_usa_tor: { name: 'BMO Field', capacity: 28351 },
  wl_usa_van: { name: 'BC Place', capacity: 22120 },

  // === MÉXICO — LIGA MX (18 clubes) ===
  wl_mex_ame: { name: 'Estadio Azteca', capacity: 87523 },
  wl_mex_ate: { name: 'Estadio Azteca', capacity: 87523 },
  wl_mex_atl: { name: 'Estadio Jalisco', capacity: 55020 },
  wl_mex_slp: { name: 'Estadio Libertad Financiera', capacity: 27029 },
  wl_mex_caz: { name: 'Estadio Azteca', capacity: 87523 },
  wl_mex_chi: { name: 'Estadio Akron', capacity: 46232 },
  wl_mex_jua: { name: 'Estadio Olímpico Benito Juárez', capacity: 19703 },
  wl_mex_leo: { name: 'Estadio León', capacity: 31297 },
  wl_mex_mty: { name: 'Estadio BBVA', capacity: 53500 },
  wl_mex_nec: { name: 'Estadio Victoria', capacity: 23851 },
  wl_mex_pac: { name: 'Estadio Hidalgo', capacity: 25922 },
  wl_mex_pue: { name: 'Estadio Cuauhtémoc', capacity: 51726 },
  wl_mex_pum: { name: 'Estadio Olímpico Universitario', capacity: 58445 },
  wl_mex_que: { name: 'Estadio Corregidora', capacity: 34107 },
  wl_mex_san: { name: 'Estadio Corona', capacity: 29101 },
  wl_mex_tig: { name: 'Estadio Universitario', capacity: 41886 },
  wl_mex_tij: { name: 'Estadio Caliente', capacity: 31158 },
  wl_mex_tol: { name: 'Estadio Nemesio Diez', capacity: 27273 },

  // === ARÁBIA SAUDITA — SAUDI PRO LEAGUE (18 clubes) ===
  wl_sau_abh: { name: 'Al-Mahalah Stadium', capacity: 20000 },
  wl_sau_ahl: { name: 'King Abdullah Sports City Stadium', capacity: 60342 },
  wl_sau_ett: { name: 'EGO Stadium', capacity: 12984 },
  wl_sau_fai: { name: "Al-Majma'ah Sports City Stadium", capacity: 7000 },
  wl_sau_fat: { name: 'Maydan Tamweel Aloula', capacity: 11851 },
  wl_sau_fay: { name: 'Majmaah Sports City Stadium', capacity: 6843 },
  wl_sau_haz: { name: 'Al-Hazem Club Stadium', capacity: 5100 },
  wl_sau_hil: { name: 'Kingdom Arena', capacity: 26090 },
  wl_sau_itt: { name: 'King Abdullah Sports City Stadium', capacity: 60342 },
  wl_sau_kha: { name: 'Prince Mohamed bin Fahd Stadium', capacity: 22042 },
  wl_sau_kho: { name: 'Al-Hazem Club Stadium', capacity: 5100 },
  wl_sau_nas: { name: 'Al-Awwal Park', capacity: 26004 },
  wl_sau_qad: { name: 'Prince Mohamed bin Fahd Stadium', capacity: 22042 },
  wl_sau_riy: { name: 'SHG Arena', capacity: 13537 },
  wl_sau_shb: { name: 'SHG Arena', capacity: 13537 },
  wl_sau_taa: { name: 'King Abdullah Sports City Stadium Buraidah', capacity: 30180 },
  wl_sau_dir: { name: 'SHG Arena', capacity: 13537 },
  wl_sau_neo: { name: 'King Khalid Sport City Stadium', capacity: 12000 },
};

export function applyWorldStadiumsOverrideToClub(club: Club): Club {
  const override = WORLD_STADIUMS_OVERRIDE[club.id];
  if (!override) return club;
  return {
    ...club,
    stadium: {
      ...club.stadium,
      name: override.name,
      capacity: override.capacity,
    },
  };
}

export function applyWorldStadiumsOverride(clubs: Club[]): Club[] {
  return clubs.map(applyWorldStadiumsOverrideToClub);
}
