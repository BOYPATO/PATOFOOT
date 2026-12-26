import { Club } from '../types/game';

export const BRAZIL_STADIUMS_VERSION = 1;

export interface StadiumOverrideEntry {
  name: string;
  capacity: number;
}

export const BRAZIL_STADIUMS_OVERRIDE: Record<string, StadiumOverrideEntry> = {
  // === SÉRIE A (20 clubes) ===
  cap: { name: 'Arena da Baixada', capacity: 42372 },
  cam: { name: 'Arena MRV', capacity: 44892 },
  bah: { name: 'Arena Fonte Nova', capacity: 50025 },
  bot: { name: 'Nilton Santos', capacity: 46831 },
  cha: { name: 'Arena Condá', capacity: 22600 },
  cor: { name: 'Neo Química Arena', capacity: 49205 },
  cfc: { name: 'Couto Pereira', capacity: 40502 },
  cru: { name: 'Mineirão', capacity: 61927 },
  fla: { name: 'Maracanã', capacity: 78838 },
  flu: { name: 'Maracanã', capacity: 78838 },
  gre: { name: 'Arena do Grêmio', capacity: 55662 },
  int: { name: 'Beira-Rio', capacity: 50942 },
  mir: { name: 'Maião', capacity: 14534 },
  pal: { name: 'Nubank Parque', capacity: 43713 },
  rbb: { name: 'Cícero de Souza Marques', capacity: 12000 },
  rem: { name: 'Mangueirão / Baenão', capacity: 53645 },
  san: { name: 'Vila Belmiro', capacity: 16068 },
  sao: { name: 'MorumBIS', capacity: 72039 },
  vas: { name: 'São Januário', capacity: 24584 },
  vit: { name: 'Barradão', capacity: 30793 },

  // === SÉRIE B (16 clubes além dos 4 já listados acima) ===
  ath: { name: 'Arena Sicredi', capacity: 6324 },
  acg: { name: 'Antônio Accioly', capacity: 13000 },
  bsp: { name: 'Arena Nicnet', capacity: 29292 },
  cea: { name: 'Arena Castelão', capacity: 63903 },
  crb: { name: 'Rei Pelé', capacity: 19105 },
  cri: { name: 'Heriberto Hülse', capacity: 19225 },
  cui: { name: 'Arena Pantanal', capacity: 44097 },
  afe: { name: 'Fonte Luminosa', capacity: 20000 },
  goi: { name: 'Hailé Pinheiro', capacity: 14525 },
  lim: { name: 'Limeirão', capacity: 18000 },
  mga: { name: 'Regional Willie Davids', capacity: 18676 },
  nau: { name: 'Aflitos', capacity: 22856 },
  ope: { name: 'Germano Krüger', capacity: 10632 },
  stc: { name: 'Arena de Pernambuco', capacity: 45500 },
  sbe: { name: 'Primeiro de Maio', capacity: 16000 },
  spo: { name: 'Ilha do Retiro', capacity: 27325 },

  // === SÉRIE C (24 clubes) ===
  abc: { name: 'Frasqueirão', capacity: 15082 },
  ama: { name: 'Carlos Zamith / Arena da Amazônia', capacity: 44000 },
  ame: { name: 'Independência', capacity: 23018 },
  ana: { name: 'Jonas Duarte', capacity: 17170 },
  asa: { name: 'Fumeirão', capacity: 12000 },
  ava: { name: 'Ressacada', capacity: 17826 },
  bar: { name: 'Arena Barra FC', capacity: 5500 },
  bpb: { name: 'Almeidão', capacity: 25770 },
  bru: { name: 'Augusto Bauer', capacity: 6000 },
  cax: { name: 'Centenário', capacity: 22132 },
  fig: { name: 'Orlando Scarpelli', capacity: 19584 },
  flo: { name: 'Presidente Vargas', capacity: 20268 },
  gam: { name: 'Bezerrão', capacity: 20310 },
  gtb: { name: 'Divino Garcia Rosa', capacity: 15000 },
  gua: { name: 'Brinco de Ouro', capacity: 29130 },
  itu: { name: 'Novelli Júnior', capacity: 18560 },
  lon: { name: 'Estádio do Café', capacity: 30000 },
  mar: { name: 'Castelão', capacity: 40149 },
  nam: { name: 'Arena da Amazônia', capacity: 44000 },
  pay: { name: 'Curuzu', capacity: 16200 },
  pon: { name: 'Moisés Lucarelli', capacity: 17728 },
  ube: { name: 'Parque do Sabiá', capacity: 53350 },
  vre: { name: 'Raulino de Oliveira', capacity: 18230 },
  ypi: { name: 'Colosso da Lagoa', capacity: 22000 },

  // === SÉRIE D — NORDESTE (30 clubes) ===
  csa: { name: 'Rei Pelé', capacity: 19105 },
  est_al_mur: { name: 'José Gomes da Costa', capacity: 3500 },
  jac: { name: 'Valfredão', capacity: 5000 },
  jeq: { name: 'Waldomiro Borges', capacity: 3220 },
  jua: { name: 'Adauto Moraes', capacity: 8000 },
  fer: { name: 'Presidente Vargas', capacity: 20268 },
  est_ce_hcr: { name: 'Domingão', capacity: 10500 },
  igu: { name: 'Morenão', capacity: 3600 },
  est_ce_mar: { name: 'Almir Dutra', capacity: 18000 },
  est_ma_iad: { name: 'Nhozinho Santos', capacity: 12891 },
  est_ma_imp: { name: 'Frei Epifânio', capacity: 10100 },
  est_ma_mot: { name: 'Castelão', capacity: 40149 },
  sam: { name: 'Castelão', capacity: 40149 },
  cmp: { name: 'Amigão', capacity: 19000 },
  est_pb_ser: { name: 'Amigão', capacity: 19000 },
  sou: { name: 'Marizão', capacity: 12400 },
  trz: { name: 'Amigão', capacity: 19000 },
  dec: { name: 'Odilon Ferreira', capacity: 5000 },
  mgy: { name: 'Arthur Tavares de Melo', capacity: 4000 },
  ret: { name: 'Arena de Pernambuco', capacity: 45500 },
  alt: { name: 'Albertão', capacity: 44200 },
  est_pi_cap: { name: 'Albertão', capacity: 44200 },
  pi_flu: { name: 'Albertão', capacity: 44200 },
  pi_pia: { name: 'Albertão', capacity: 44200 },
  arn: { name: 'Arena das Dunas', capacity: 42086 },
  rn_pot: { name: 'Nogueirão', capacity: 5000 },
  con: { name: 'Arena Batistão', capacity: 15586 },
  se_des: { name: 'Arena Batistão', capacity: 15586 },
  ita: { name: 'Etelvino Mendonça', capacity: 11244 },
  ser: { name: 'Arena Batistão', capacity: 15586 },

  // === SÉRIE D — NORTE (19 clubes) ===
  est_ac_hum: { name: 'Arena da Floresta', capacity: 13700 },
  rba: { name: 'Arena da Floresta', capacity: 13700 },
  ac_scr: { name: 'Arena da Floresta', capacity: 13700 },
  est_ap_san: { name: 'Zerão', capacity: 13680 },
  ap_sjo: { name: 'Zerão', capacity: 13680 },
  est_ap_tre: { name: 'Zerão', capacity: 13680 },
  est_am_pri: { name: 'Ismael Benigno', capacity: 10451 },
  man: { name: 'Arena da Amazônia', capacity: 44000 },
  agm: { name: 'Zinho de Oliveira', capacity: 5000 },
  cmt: { name: 'Parque do Bacurau', capacity: 10230 },
  cst: { name: 'Modelão', capacity: 5000 },
  tun: { name: 'Francisco Vasques', capacity: 5000 },
  est_ro_gua: { name: 'Cassolão', capacity: 5000 },
  pve: { name: 'Aluizão', capacity: 7000 },
  est_ro_ari: { name: 'Aluizão', capacity: 7000 },
  est_rr_bar: { name: 'Canarinho', capacity: 4556 },
  est_rr_gas: { name: 'Canarinho', capacity: 4556 },
  toc: { name: 'Ribeirão', capacity: 8000 },
  est_to_uni: { name: 'Mirandão', capacity: 10000 },

  // === SÉRIE D — SUDESTE (18 clubes) ===
  est_es_pno: { name: 'Kleber Andrade', capacity: 21800 },
  est_es_lin: { name: 'Olímpio Perim', capacity: 2100 },
  bet: { name: 'Arena Vera Cruz', capacity: 2000 },
  mg_nor: { name: 'Arena Credinor', capacity: 3600 },
  pou: { name: 'Manduzão', capacity: 26000 },
  tom: { name: 'Almeidão', capacity: 6555 },
  urt: { name: 'Zama Maciel', capacity: 4858 },
  rj_ban: { name: 'Moça Bonita', capacity: 9024 },
  boa: { name: 'Elcyr Resende', capacity: 4315 },
  mad: { name: 'Conselheiro Galvão', capacity: 5014 },
  nig: { name: 'Laranjão', capacity: 1810 },
  prj: { name: 'Luso-Brasileiro', capacity: 5044 },
  sp_cap: { name: 'Arena Capivari', capacity: 14651 },
  por: { name: 'Canindé', capacity: 21004 },
  sp_pri: { name: 'Ítalo Mário Limongi', capacity: 7820 },
  sp_sjo: { name: 'Martins Pereira', capacity: 12234 },
  sp_vel: { name: 'Benitão', capacity: 8136 },
  sp_xvp: { name: 'Barão da Serra Negra', capacity: 18799 },

  // === SÉRIE D — SUL (15 clubes) ===
  azu: { name: 'Os Pioneiros', capacity: 1500 },
  cia: { name: 'Albino Turbay', capacity: 3000 },
  cas: { name: 'Olímpico Regional', capacity: 25000 },
  pr_foz: { name: 'ABC', capacity: 6968 },
  sjs: { name: 'Pinhão', capacity: 4047 },
  bpe: { name: 'Bento Freitas', capacity: 10500 },
  rs_gra: { name: 'Vila Olímpica da Várzea Grande', capacity: 2500 },
  gba: { name: "Estrela D'Alva", capacity: 10000 },
  nha: { name: 'Estádio do Vale', capacity: 5196 },
  sjr: { name: "Passo d'Areia", capacity: 10646 },
  rs_slu: { name: '19 de Outubro', capacity: 5217 },
  cvg: { name: 'Robertão', capacity: 3300 },
  joi: { name: 'Arena Joinville', capacity: 17515 },
  mdi: { name: 'Gigantão das Avenidas', capacity: 6010 },
  sca: { name: 'Alfredo João Krieck', capacity: 4000 },

  // === SÉRIE D — CENTRO-OESTE (14 clubes) ===
  bsb: { name: 'Serejão', capacity: 27000 },
  est_df_cap: { name: 'JK', capacity: 6000 },
  cei: { name: 'Abadião', capacity: 4200 },
  est_df_sob: { name: 'Augustinho Lima', capacity: 15000 },
  abe: { name: 'Luiz Benedito', capacity: 1000 },
  anp: { name: 'Jonas Duarte', capacity: 17170 },
  apa: { name: 'Annibal Batista de Toledo', capacity: 4800 },
  cra: { name: 'Genervino da Fonseca', capacity: 8500 },
  jat: { name: 'Arapucão', capacity: 17000 },
  luv: { name: 'Passo das Emas', capacity: 10000 },
  mix: { name: 'Dutrinha / Arena Pantanal', capacity: 44097 },
  ms_bat: { name: 'João de Souza', capacity: 3000 },
  est_ms_ivr: { name: 'Saraivão', capacity: 6000 },
  oms: { name: 'Jacques da Luz', capacity: 4500 },

  // === CAMPEONATO POTIGUAR (EST) ===
  rn_ass: { name: 'Edgarzão', capacity: 4200 },
};

export function applyBrazilStadiumsOverrideToClub(club: Club): Club {
  const override = BRAZIL_STADIUMS_OVERRIDE[club.id];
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

export function applyBrazilStadiumsOverride(clubs: Club[]): Club[] {
  return clubs.map(applyBrazilStadiumsOverrideToClub);
}
