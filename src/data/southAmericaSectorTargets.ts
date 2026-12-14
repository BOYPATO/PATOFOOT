export interface SectorTargetTuple {
  def: number;
  mei: number;
  ata: number;
}

/**
 * Perfis de força por setor (DEF, MEI, ATA) dos clubes das 9 ligas sul-americanas (Temporada 2026).
 * Escala realista e equilibrada com o Brasil (Série A: 68–77, média ~74.0):
 * - Argentina LPF: 65–75 (média ~69.5; River 75, Boca 74, Estudiantes/Rosario/Belgrano 73)
 * - Equador / Uruguai / Colômbia / Chile / Paraguai: 63–72 (média ~65.8–66.6)
 * - Peru: 61–68 (média ~64.0) | Bolívia / Venezuela: 60–68 (média ~62.7–63.0)
 */
export const SOUTH_AMERICA_SECTOR_TARGETS: Record<string, SectorTargetTuple> = {
  // === ARGENTINA LPF (30 clubes — média ~69.5) ===
  riv: { def: 76, mei: 76, ata: 75 }, // OVR 75
  boc: { def: 73, mei: 75, ata: 73 }, // OVR 74
  est: { def: 73, mei: 73, ata: 76 }, // OVR 73
  ros: { def: 72, mei: 74, ata: 72 }, // OVR 73
  bel: { def: 72, mei: 72, ata: 75 }, // OVR 73
  lan: { def: 71, mei: 72, ata: 70 }, // OVR 72
  rac: { def: 72, mei: 70, ata: 73 }, // OVR 71
  vel: { def: 73, mei: 71, ata: 68 }, // OVR 71
  ind: { def: 70, mei: 70, ata: 73 }, // OVR 71
  irv: { def: 71, mei: 71, ata: 74 }, // OVR 71
  arg_arj: { def: 69, mei: 70, ata: 70 }, // OVR 70
  tal: { def: 69, mei: 69, ata: 71 }, // OVR 70
  slo: { def: 67, mei: 70, ata: 70 }, // OVR 69
  glp: { def: 69, mei: 68, ata: 68 }, // OVR 69
  ins: { def: 69, mei: 68, ata: 70 }, // OVR 69
  dyn: { def: 70, mei: 68, ata: 69 }, // OVR 69
  hur: { def: 68, mei: 69, ata: 69 }, // OVR 69
  pla: { def: 68, mei: 69, ata: 72 }, // OVR 69
  bac: { def: 69, mei: 69, ata: 69 }, // OVR 69
  uni_sf: { def: 66, mei: 68, ata: 71 }, // OVR 68
  cco: { def: 68, mei: 67, ata: 69 }, // OVR 68
  aat: { def: 67, mei: 65, ata: 71 }, // OVR 67
  tig: { def: 65, mei: 68, ata: 69 }, // OVR 67
  sar: { def: 68, mei: 67, ata: 69 }, // OVR 67
  erc: { def: 67, mei: 67, ata: 65 }, // OVR 67
  rie: { def: 66, mei: 66, ata: 67 }, // OVR 67
  ban: { def: 67, mei: 66, ata: 65 }, // OVR 66
  ald: { def: 65, mei: 65, ata: 70 }, // OVR 66
  gme: { def: 64, mei: 68, ata: 66 }, // OVR 66
  nob: { def: 67, mei: 62, ata: 69 }, // OVR 65

  // === COLÔMBIA (21 clubes — 63–71, média ~66.6) ===
  atn: { def: 70, mei: 71, ata: 72 },
  col: { def: 69, mei: 70, ata: 70 },
  amc: { def: 69, mei: 69, ata: 70 },
  mil: { def: 69, mei: 69, ata: 69 },
  jun: { def: 68, mei: 69, ata: 69 },
  med: { def: 68, mei: 68, ata: 69 },
  sfe: { def: 68, mei: 68, ata: 68 },
  tol: { def: 67, mei: 68, ata: 68 },
  cal: { def: 67, mei: 67, ata: 67 },
  buc: { def: 66, mei: 67, ata: 67 },
  onc: { def: 66, mei: 66, ata: 66 },
  agu: { def: 66, mei: 66, ata: 66 },
  per: { def: 65, mei: 66, ata: 66 },
  pas: { def: 65, mei: 65, ata: 65 },
  col_ibo: { def: 64, mei: 65, ata: 65 },
  for_co: { def: 64, mei: 64, ata: 64 },
  ali: { def: 64, mei: 64, ata: 64 },
  col_cuc: { def: 64, mei: 64, ata: 64 },
  lla: { def: 63, mei: 63, ata: 64 },
  col_jag: { def: 63, mei: 63, ata: 63 },
  chi_co: { def: 63, mei: 63, ata: 63 },

  // === URUGUAI (16 clubes — 63–72, média ~66.2) ===
  pen: { def: 71, mei: 72, ata: 72 },
  nac: { def: 70, mei: 71, ata: 71 },
  def: { def: 67, mei: 68, ata: 68 },
  liv_uy: { def: 67, mei: 67, ata: 67 },
  mct: { def: 66, mei: 67, ata: 67 },
  bor: { def: 66, mei: 66, ata: 66 },
  juy: { def: 66, mei: 66, ata: 66 },
  dan: { def: 65, mei: 65, ata: 65 },
  wan: { def: 65, mei: 65, ata: 65 },
  rac_uy: { def: 65, mei: 65, ata: 65 },
  cer_uy: { def: 65, mei: 65, ata: 65 },
  uru_cla: { def: 64, mei: 64, ata: 65 },
  uru_alb: { def: 64, mei: 64, ata: 64 },
  uru_ces: { def: 64, mei: 64, ata: 64 },
  uru_mal: { def: 63, mei: 64, ata: 64 },
  pro_uy: { def: 63, mei: 63, ata: 63 },

  // === EQUADOR (16 clubes — 63–72, média ~66.2) ===
  idv: { def: 71, mei: 72, ata: 72 },
  ldu: { def: 70, mei: 71, ata: 71 },
  bsc: { def: 69, mei: 70, ata: 70 },
  uca_eq: { def: 67, mei: 68, ata: 68 },
  eme: { def: 67, mei: 67, ata: 67 },
  auc: { def: 66, mei: 67, ata: 67 },
  dcu: { def: 66, mei: 66, ata: 66 },
  mac: { def: 65, mei: 65, ata: 66 },
  ore: { def: 65, mei: 65, ata: 65 },
  mus: { def: 65, mei: 65, ata: 65 },
  dln: { def: 64, mei: 65, ata: 65 },
  lib_ec: { def: 64, mei: 64, ata: 64 },
  equ_gua: { def: 64, mei: 64, ata: 64 },
  equ_leo: { def: 63, mei: 64, ata: 64 },
  tec: { def: 63, mei: 63, ata: 64 },
  man_ec: { def: 63, mei: 63, ata: 63 },

  // === CHILE (16 clubes — 63–70, média ~65.8) ===
  ccl: { def: 69, mei: 70, ata: 70 },
  uch: { def: 68, mei: 69, ata: 69 },
  uca: { def: 68, mei: 68, ata: 69 },
  coq: { def: 67, mei: 67, ata: 67 },
  pcl: { def: 66, mei: 67, ata: 67 },
  ohi: { def: 66, mei: 66, ata: 66 },
  aud: { def: 66, mei: 66, ata: 66 },
  hua: { def: 65, mei: 65, ata: 66 },
  eve_cl: { def: 65, mei: 65, ata: 65 },
  nub: { def: 65, mei: 65, ata: 65 },
  cob: { def: 65, mei: 65, ata: 65 },
  lse: { def: 64, mei: 64, ata: 65 },
  ula: { def: 64, mei: 64, ata: 64 },
  chi_udc: { def: 64, mei: 64, ata: 64 },
  lim_cl: { def: 63, mei: 63, ata: 64 },
  chi_dco: { def: 63, mei: 63, ata: 63 },

  // === PARAGUAI (12 clubes — 63–70, média ~66.3) ===
  oli: { def: 69, mei: 70, ata: 70 },
  cer: { def: 68, mei: 69, ata: 69 },
  lib: { def: 68, mei: 69, ata: 69 },
  gua_py: { def: 66, mei: 67, ata: 67 },
  nac_py: { def: 66, mei: 66, ata: 66 },
  luq: { def: 65, mei: 66, ata: 66 },
  tri: { def: 65, mei: 65, ata: 65 },
  rec: { def: 65, mei: 65, ata: 65 },
  ame_py: { def: 64, mei: 65, ata: 65 },
  dos_may: { def: 64, mei: 64, ata: 64 },
  par_rub: { def: 63, mei: 64, ata: 64 },
  par_slo: { def: 63, mei: 63, ata: 63 },

  // === PERU (18 clubes — 61–68, média ~64.0) ===
  uni: { def: 68, mei: 68, ata: 69 },
  ali_pe: { def: 67, mei: 68, ata: 68 },
  scr: { def: 67, mei: 68, ata: 68 },
  mel: { def: 66, mei: 66, ata: 67 },
  cus: { def: 65, mei: 65, ata: 66 },
  cie: { def: 65, mei: 65, ata: 65 },
  dga: { def: 64, mei: 64, ata: 65 },
  shu: { def: 64, mei: 64, ata: 64 },
  adt: { def: 64, mei: 64, ata: 64 },
  sbo: { def: 63, mei: 64, ata: 64 },
  aas: { def: 63, mei: 63, ata: 63 },
  agr: { def: 63, mei: 63, ata: 63 },
  com: { def: 63, mei: 63, ata: 63 },
  cha_pe: { def: 62, mei: 62, ata: 63 },
  utc: { def: 62, mei: 62, ata: 62 },
  jpa: { def: 62, mei: 62, ata: 62 },
  per_caj: { def: 61, mei: 62, ata: 62 },
  per_moq: { def: 61, mei: 61, ata: 61 },

  // === BOLÍVIA (16 clubes — 60–68, média ~63.0) ===
  bol: { def: 68, mei: 69, ata: 69 },
  bol_str: { def: 67, mei: 67, ata: 68 },
  alw: { def: 65, mei: 66, ata: 66 },
  blo: { def: 64, mei: 65, ata: 65 },
  ori: { def: 64, mei: 64, ata: 64 },
  nap_bo: { def: 63, mei: 64, ata: 64 },
  ipe: { def: 63, mei: 63, ata: 63 },
  gua_bo: { def: 63, mei: 63, ata: 63 },
  sab: { def: 62, mei: 62, ata: 63 },
  uni_bo: { def: 62, mei: 62, ata: 62 },
  aur: { def: 62, mei: 62, ata: 62 },
  gvs: { def: 62, mei: 62, ata: 62 },
  tom_bo: { def: 61, mei: 61, ata: 62 },
  bol_rpo: { def: 61, mei: 61, ata: 61 },
  abb: { def: 61, mei: 61, ata: 61 },
  ror: { def: 60, mei: 61, ata: 61 },

  // === VENEZUELA (14 clubes — 60–66, média ~62.7) ===
  ven_dtv: { def: 66, mei: 67, ata: 67 },
  cbb: { def: 65, mei: 66, ata: 66 },
  lgu: { def: 65, mei: 65, ata: 66 },
  ucv: { def: 64, mei: 65, ata: 65 },
  car: { def: 64, mei: 64, ata: 65 },
  pca: { def: 63, mei: 64, ata: 64 },
  mon: { def: 63, mei: 63, ata: 64 },
  met: { def: 63, mei: 63, ata: 63 },
  por_ve: { def: 62, mei: 62, ata: 63 },
  zam: { def: 62, mei: 62, ata: 62 },
  rzu: { def: 61, mei: 62, ata: 62 },
  anz: { def: 61, mei: 61, ata: 62 },
  eme_ve: { def: 61, mei: 61, ata: 61 },
  ven_tru: { def: 60, mei: 61, ata: 61 },
};
