import { Club, DetailedRole, Division, Player, Position } from '../types/game';
import { getClubEconomyProfile } from '../utils/clubEconomyScale';
import { computeRealisticPotential, recalculatePlayerEconomics } from '../utils/clubRatingsEngine';

export const DECEMBER_2026_TRANSFERS_VERSION = 13;

interface ClubToClubTransferSpec {
  name: string;
  fromClubId: string;
  toClubId: string;
  age?: number;
  detailedRole?: DetailedRole;
  nationality?: string;
  targetName?: string;
}

interface FreeAgentSigningSpec {
  name: string;
  toClubId: string;
  age: number;
  detailedRole: DetailedRole;
  overall: number;
  nationality: string;
}

interface ClubDepartureSpec {
  name: string;
  fromClubId: string;
  age?: number;
}

interface NewSigningSpec {
  idSuffix: string;
  name: string;
  toClubId: string;
  age: number;
  detailedRole: DetailedRole;
  overall: number;
  nationality: string;
  pitchRoleCode?: string;
  preferredFoot?: Player['preferredFoot'];
  injuryWeeks?: number;
  injuryDetails?: Player['injuryDetails'];
}

// Grupo 1: Transferências Clube → Clube (atletas reais presentes no clube de origem no jogo)
const CLUB_TO_CLUB_TRANSFERS: readonly ClubToClubTransferSpec[] = [
  // Lote 1 (Dezembro 2026)
  { name: 'Jack Maher', fromClubId: 'wl_usa_nsh', toClubId: 'wl_usa_sj', age: 27, detailedRole: 'ZAG' },
  { name: 'Nathan Bishop', fromClubId: 'eu_wim', toClubId: 'eu_lut', age: 27, detailedRole: 'GOL' },
  { name: 'Tobias Brenan', fromClubId: 'eu_bro', toClubId: 'eu_eng5_wea', age: 20, detailedRole: 'MEI' },
  { name: 'Jeff King', fromClubId: 'eu_yor', toClubId: 'eu_eng5_bor', age: 30, detailedRole: 'MEI' },
  { name: 'Ronan Maher', fromClubId: 'eu_wal', toClubId: 'eu_eng5_yeo', age: 21, detailedRole: 'MEI' },
  { name: 'Craig Hewitt', fromClubId: 'eu_yor', toClubId: 'eu_eng5_scu', age: 23, detailedRole: 'MEI' },
  { name: 'Mathis Lainé', fromClubId: 'eu_sb29', toClubId: 'eu_fra3_fbb', age: 19, detailedRole: 'ATA' },
  { name: 'César Obongo', fromClubId: 'eu_dfco', toClubId: 'eu_fra3_orl', age: 20, detailedRole: 'LAT' },
  // Lote 2 (Dezembro 2026)
  { name: 'Zé Marcos', fromClubId: 'vit', toClubId: 'sp_juv', age: 28, detailedRole: 'ZAG' },
  { name: 'Zé Ricardo', fromClubId: 'ava', toClubId: 'cha', age: 30, detailedRole: 'VOL' },
  { name: 'Riquelme', fromClubId: 'vas', toClubId: 'crb', age: 24, detailedRole: 'LAT' },
  { name: 'Jáderson', fromClubId: 'rem', toClubId: 'afe', age: 26, detailedRole: 'ATA' },
  { name: 'Patrick Brey', fromClubId: 'bsp', toClubId: 'rem', age: 29, detailedRole: 'LAT' },
  { name: 'Thiaguinho', fromClubId: 'crb', toClubId: 'juv', age: 25, detailedRole: 'ATA' },
  { name: 'Lucas Lovat', fromClubId: 'crb', toClubId: 'afe', age: 29, detailedRole: 'LAT' },
  { name: 'Jota', fromClubId: 'ath', toClubId: 'sp_juv', age: 22, detailedRole: 'MEI' },
  { name: 'André Luís', fromClubId: 'mir', toClubId: 'vil', age: 32, detailedRole: 'ATA' },
  { name: 'Kaique Rocha', fromClubId: 'eu_cas_pt', toClubId: 'cea', age: 25, detailedRole: 'ZAG' },
  { name: 'Marcelo Hermes', fromClubId: 'cri', toClubId: 'nov', age: 31, detailedRole: 'LAT' },
  { name: 'Lucas Ribeiro', fromClubId: 'goi', toClubId: 'nov', age: 27, detailedRole: 'ZAG' },
  { name: 'Miranda', fromClubId: 'ope', toClubId: 'cea', age: 26, detailedRole: 'ZAG' },
  { name: 'Pedro Henrique', fromClubId: 'cui', toClubId: 'eu_pol_rad', age: 30, detailedRole: 'ATA' },
  { name: 'Piero Magalhães', fromClubId: 'shu', toClubId: 'mel', age: 25, detailedRole: 'ATA' },
  { name: 'Erick Canales', fromClubId: 'dga', toClubId: 'scr', age: 25, detailedRole: 'LAT' },
  { name: 'David Seger', fromClubId: 'eu_hac_se', toClubId: 'eu_aik_se', age: 27, detailedRole: 'MEI' },
  { name: 'Daniel De Sousa', fromClubId: 'ucv', toClubId: 'lgu', age: 22, detailedRole: 'ATA' },
  { name: 'Antônio Velasco', fromClubId: 'anz', toClubId: 'por_ve', age: 27, detailedRole: 'ATA' },
  { name: 'Édgar Zaldívar', fromClubId: 'wl_mex_atl', toClubId: 'wl_mex_nec', age: 30, detailedRole: 'VOL' },
  { name: 'Andy Velasco', fromClubId: 'idv', toClubId: 'cus', age: 28, detailedRole: 'ZAG' },
  { name: 'Pedrinho', fromClubId: 'sbe', toClubId: 'sp_juv', age: 27, detailedRole: 'ATA' },
  { name: 'Júnior Hernández', fromClubId: 'tol', toClubId: 'jun', age: 27, detailedRole: 'LAT' },
  { name: 'Brayan Rovira', fromClubId: 'tol', toClubId: 'jun', age: 30, detailedRole: 'VOL' },
  { name: 'Esteban Obregón', fromClubId: 'mct', toClubId: 'wl_mex_pue', age: 25, detailedRole: 'ATA' },
  { name: 'Daniel Rojas', fromClubId: 'ipe', toClubId: 'aur', age: 26, detailedRole: 'VOL' },
  { name: 'Oliver Zandén', fromClubId: 'eu_bp_se', toClubId: 'eu_sp1_plz', age: 25, detailedRole: 'LAT' },
  { name: 'José Rivera', fromClubId: 'uni', toClubId: 'mel', age: 29, detailedRole: 'ATA' },
  { name: 'Misael Pedroza', fromClubId: 'wl_mex_nec', toClubId: 'wl_mxe_tla', age: 23, detailedRole: 'ATA' },
  { name: 'Emílio Martínez', fromClubId: 'wl_mex_nec', toClubId: 'wl_mxe_lap', age: 23, detailedRole: 'LAT' },
  { name: 'Lucas Fernandes', fromClubId: 'sbe', toClubId: 'sp_nor', age: 29, detailedRole: 'MEI' },
  { name: 'Chukwubuikem Ikwuemesi', fromClubId: 'eu_ohl', toClubId: 'eu_sp2_est', age: 25, detailedRole: 'ATA' },
  { name: 'Moisés Villarroel', fromClubId: 'blo', toClubId: 'bol', age: 28, detailedRole: 'MEI' },
  { name: 'Adalide Terrazas', fromClubId: 'sab', toClubId: 'alw', age: 26, detailedRole: 'MEI' },
  { name: 'Jordan Morán', fromClubId: 'equ_leo', toClubId: 'sa_equ2_9_de_octubre', age: 24, detailedRole: 'LAT' },
  { name: 'Eduardo', fromClubId: 'mir', toClubId: 'nov', age: 37, detailedRole: 'MEI' },
  { name: 'Thiago Servín', fromClubId: 'gua_py', toClubId: 'uca', age: 23, detailedRole: 'ZAG' },
  { name: 'Sergio Akieme', fromClubId: 'eu_sdr', toClubId: 'eu_mlg', age: 29, detailedRole: 'LAT' },
  { name: 'Ramón Juárez', fromClubId: 'wl_mex_ame', toClubId: 'wl_mex_atl', age: 25, detailedRole: 'ZAG' },
  { name: 'Cristian Pavón', fromClubId: 'gre', toClubId: 'tal', age: 30, detailedRole: 'ATA' },
  { name: 'Sebastian Nebyla', fromClubId: 'eu_sp2_jab', toClubId: 'eu_sp1_plz', age: 24, detailedRole: 'MEI' },
  { name: 'Strahinja Manojlović', fromClubId: 'eu_srb_radnis', toClubId: 'eu_srb_np', age: 24, detailedRole: 'GOL' },
  { name: 'Gregori Anangonó', fromClubId: 'uca_eq', toClubId: 'eme', age: 28, detailedRole: 'LAT' },
  { name: 'Josué Colmán', fromClubId: 'nac_py', toClubId: 'lib', age: 28, detailedRole: 'ATA' },
  { name: 'Tim Oermann', fromClubId: 'eu_b04', toClubId: 'eu_wob', age: 23, detailedRole: 'ZAG' },
  { name: 'Neto Moura', fromClubId: 'mir', toClubId: 'nov', age: 30, detailedRole: 'VOL' },
  { name: 'Diego Medina', fromClubId: 'wl_mex_san', toClubId: 'wl_mxe_jai', age: 25, detailedRole: 'ATA' },
  { name: 'Antonio Briseño', fromClubId: 'wl_mex_tol', toClubId: 'wl_mex_que', age: 32, detailedRole: 'ZAG' },
  { name: 'Mathías Laborda', fromClubId: 'wl_usa_van', toClubId: 'wl_mex_pum', age: 27, detailedRole: 'ZAG' },
  { name: 'Felipe Mora', fromClubId: 'wl_mex_slp', toClubId: 'uch', age: 33, detailedRole: 'ATA' },
  { name: 'Fidel Brice Ambina', fromClubId: 'eu_val_no', toClubId: 'wl_usa_sj', age: 25, detailedRole: 'VOL' },
  { name: 'Matthew Corcoran', fromClubId: 'wl_usa_nsh', toClubId: 'wl_usa_clt', age: 20, detailedRole: 'VOL' },
  { name: 'Nicolás Johansen', fromClubId: 'coq', toClubId: 'wl_mex_ate', age: 27, detailedRole: 'ATA' },
  { name: 'Finn Porath', fromClubId: 'eu_s04', toClubId: 'eu_vfl', age: 29, detailedRole: 'MEI' },
  { name: 'André Boman', fromClubId: 'eu_hal_se', toClubId: 'eu_sp2_ste', age: 25, detailedRole: 'LAT' },
  { name: 'Hernan Lupu', fromClubId: 'aas', toClubId: 'uni', age: 22, detailedRole: 'VOL' },
  { name: 'Felipe Obradovich', fromClubId: 'sa_arg2_ferro', toClubId: 'eu_fcn', age: 20, detailedRole: 'VOL' },
  { name: 'Luís Gamboa', fromClubId: 'wl_mex_atl', toClubId: 'wl_mex_san', age: 18, detailedRole: 'ATA' },
  { name: 'Alejandro Gómez', fromClubId: 'wl_mex_tij', toClubId: 'wl_mex_mty', age: 24, detailedRole: 'ZAG' },
  { name: 'Jordânia Mohor', fromClubId: 'mac', toClubId: 'eme', age: 26, detailedRole: 'MEI' },
  { name: 'Lucas Bruera', fromClubId: 'erc', toClubId: 'eme_ve', age: 29, detailedRole: 'GOL' },
  { name: 'Jack Elliott', fromClubId: 'wl_usa_chi', toClubId: 'wl_usa_aus', age: 31, detailedRole: 'ZAG' },
  { name: 'Isak Hansen-Aarøen', fromClubId: 'eu_nec', toClubId: 'eu_ham_se', age: 22, detailedRole: 'MEI' },
  { name: 'Denzell García', fromClubId: 'wl_mex_jua', toClubId: 'wl_mex_atl', age: 23, detailedRole: 'VOL' },
  { name: 'José Pachuca', fromClubId: 'wl_mex_pue', toClubId: 'wl_mex_tij', age: 21, detailedRole: 'ZAG' },
  { name: 'Mateo Gamarra', fromClubId: 'oli', toClubId: 'wl_mex_mty', age: 26, detailedRole: 'ZAG' },
  { name: 'Pablo González', fromClubId: 'equ_gua', toClubId: 'mac', age: 30, detailedRole: 'MEI' },
  { name: 'Mauricio Arrasco', fromClubId: 'per_caj', toClubId: 'ali', age: 22, detailedRole: 'MEI' },
  { name: 'Facundo Silvera', fromClubId: 'mct', toClubId: 'nac', age: 29, detailedRole: 'LAT' },
  { name: 'Segundo Portocarrero', fromClubId: 'equ_leo', toClubId: 'wl_irn_prs', age: 30, detailedRole: 'LAT' },
  { name: 'Richarlison', fromClubId: 'eu_tot', toClubId: 'eu_tra_tr', age: 29, detailedRole: 'ATA' },
  { name: 'Richet Gómez', fromClubId: 'alw', toClubId: 'bol', age: 28, detailedRole: 'ZAG' },
  { name: 'Juan David Cuesta', fromClubId: 'onc', toClubId: 'jun', age: 29, detailedRole: 'LAT' },
  // Lote 3 (Dezembro 2026)
  { name: 'Wagner Leonardo', fromClubId: 'gre', toClubId: 'bah', age: 27, detailedRole: 'ZAG' },
  { name: 'Rafael Santos', fromClubId: 'wl_usa_stl', toClubId: 'vil', age: 28, detailedRole: 'LAT' },
  { name: 'Adu Ares', fromClubId: 'eu_eib', toClubId: 'wl_rus_krs', age: 25, detailedRole: 'ATA' },
  { name: 'Marlon Ruidías', fromClubId: 'cus', toClubId: 'shu', age: 27, detailedRole: 'LAT' },
  { name: 'Julián Araújo', fromClubId: 'eu_bou', toClubId: 'wl_mex_mty', age: 25, detailedRole: 'LAT' },
  { name: 'Gu-rum Choi', fromClubId: 'cus', toClubId: 'per_moq', age: 28, detailedRole: 'ZAG' },
  { name: 'Luan Cândido', fromClubId: 'vit', toClubId: 'cap', age: 25, detailedRole: 'LAT' },
  { name: 'Juan Carlos Arana', fromClubId: 'eu_rcs', toClubId: 'eu_ovi', age: 26, detailedRole: 'ATA' },
  { name: 'Dominik Prpić', fromClubId: 'eu_fcp', toClubId: 'eu_lev', age: 22, detailedRole: 'ZAG' },
  { name: 'Maximiliano Falcón', fromClubId: 'wl_usa_mia', toClubId: 'eve_cl', age: 29, detailedRole: 'ZAG' },
  { name: 'Salvador Reyes', fromClubId: 'wl_mex_leo', toClubId: 'wl_mex_nec', age: 28, detailedRole: 'LAT' },
  { name: 'Fernando Martínez', fromClubId: 'cco', toClubId: 'arg_arj', age: 26, detailedRole: 'LAT' },
  { name: 'Robert Santos', fromClubId: 'cha', toClubId: 'crb', age: 23, detailedRole: 'MEI' },
  { name: 'Fabinho', fromClubId: 'cfc', toClubId: 'vil', age: 26, detailedRole: 'ATA' },
  { name: 'Kevin Silva', fromClubId: 'mct', toClubId: 'wl_mex_jua', age: 23, detailedRole: 'ZAG' },
  // Lote 4 (Dezembro 2026)
  { name: 'Nemanja Tekijaski', fromClubId: 'eu_sp2_jab', toClubId: 'eu_sp1_spa', age: 29, detailedRole: 'ZAG', nationality: 'Sérvia' },
  { name: 'Germán Barrios', fromClubId: 'def', toClubId: 'wl_mex_jua', age: 22, detailedRole: 'MEI', nationality: 'Uruguai' },
  { name: 'Adrián Quiroz', fromClubId: 'uni', toClubId: 'jpa', age: 27, detailedRole: 'MEI', nationality: 'Peru' },
  { name: 'Alexis Peña', fromClubId: 'wl_mex_nec', toClubId: 'wl_mex_pum', age: 30, detailedRole: 'ZAG', nationality: 'México' },
  { name: 'Alejandro García', fromClubId: 'cap', toClubId: 'cea', age: 25, detailedRole: 'MEI', nationality: 'Colômbia' },
  { name: 'Aarón Mejía', fromClubId: 'wl_mex_tij', toClubId: 'wl_mex_pue', age: 25, detailedRole: 'LAT', nationality: 'México' },
  { name: 'Paulo Vitor', fromClubId: 'ava', toClubId: 'cri', age: 22, detailedRole: 'VOL', nationality: 'Brasil' },
  { name: 'Ilyes Hamache', fromClubId: 'eu_cam_nl', toClubId: 'eu_vil', age: 23, detailedRole: 'ATA', nationality: 'França' },
  { name: 'Álvaro Campuzano', fromClubId: 'lib', toClubId: 'cer', age: 31, detailedRole: 'VOL', nationality: 'Paraguai' },
  { name: 'Sebastián Ferreira', fromClubId: 'oli', toClubId: 'lib', age: 28, detailedRole: 'ATA', nationality: 'Paraguai' },
  { name: 'Ariel Gauto', fromClubId: 'tri', toClubId: 'lib', age: 23, detailedRole: 'VOL', nationality: 'Paraguai' },
  { name: 'Paulos Abraham', fromClubId: 'eu_ham_se', toClubId: 'eu_fro', age: 24, detailedRole: 'ATA', nationality: 'Suécia' },
  { name: 'David Zec', fromClubId: 'eu_ksv', toClubId: 'eu_sp2_est', age: 26, detailedRole: 'ZAG', nationality: 'Eslovênia' },
  { name: 'Matías Núñez', fromClubId: 'cbb', toClubId: 'pas', age: 26, detailedRole: 'VOL', nationality: 'Argentina' },
  { name: 'Kauê Leonardo', fromClubId: 'lon', toClubId: 'cea', age: 21, detailedRole: 'LAT', nationality: 'Brasil' },
  { name: 'Vitor Bueno', fromClubId: 'rem', toClubId: 'juv', age: 32, detailedRole: 'MEI', nationality: 'Brasil' },
  { name: 'Thiago Pitarch', fromClubId: 'eu_rma', toClubId: 'eu_rcs', age: 19, detailedRole: 'MEI', nationality: 'Espanha' },
  { name: 'Johnatan Candia', fromClubId: 'bac', toClubId: 'sa_arg2_madryn', age: 31, detailedRole: 'ATA', nationality: 'Uruguai' },
  { name: 'Mathías Bernatene', fromClubId: 'liv_uy', toClubId: 'eme', age: 26, detailedRole: 'GOL', nationality: 'Uruguai' },
  { name: 'Juan Pintado', fromClubId: 'uni_sf', toClubId: 'juy', age: 29, detailedRole: 'LAT', nationality: 'Uruguai' },
  { name: 'Ronald', fromClubId: 'eu_swa', toClubId: 'wl_mex_nec', age: 25, detailedRole: 'ATA', nationality: 'Brasil' },
  // Lote 5 (Dezembro 2026)
  { name: 'Ryunosuke Sato', fromClubId: 'eu_val', toClubId: 'eu_eld', age: 20, detailedRole: 'ATA', nationality: 'Japão' },
  { name: 'Miguel García', fromClubId: 'wl_mex_slp', toClubId: 'wl_mex_tij', age: 25, detailedRole: 'ZAG', nationality: 'México' },
  { name: 'Cade Cowell', fromClubId: 'wl_usa_nyrb', toClubId: 'wl_mex_atl', age: 23, detailedRole: 'ATA', nationality: 'Estados Unidos' },
  { name: 'Jhegson Méndez', fromClubId: 'idv', toClubId: 'wl_rsa_sun', age: 29, detailedRole: 'VOL', nationality: 'Equador' },
  { name: 'Braian Cufré', fromClubId: 'ald', toClubId: 'sa_arg2_godoy_cruz', age: 30, detailedRole: 'LAT', nationality: 'Argentina' },
  { name: 'Facundo Mansilla', fromClubId: 'cco', toClubId: 'sa_arg2_madryn', age: 27, detailedRole: 'ZAG', nationality: 'Argentina' },
  { name: 'Rodrigo Saravia', fromClubId: 'bor', toClubId: 'sfe', age: 26, detailedRole: 'VOL', nationality: 'Uruguai' },
  { name: 'Roberto Hinojoza', fromClubId: 'blo', toClubId: 'cie', age: 27, detailedRole: 'MEI', nationality: 'Colômbia' },
  { name: 'Ilias Akhomach', fromClubId: 'eu_vil', toClubId: 'eu_val', age: 22, detailedRole: 'ATA', nationality: 'Marrocos' },
  { name: 'Tadeu', fromClubId: 'goi', toClubId: 'int', age: 34, detailedRole: 'GOL', nationality: 'Brasil' },
  // Lote 7 (Dezembro 2026)
  { name: 'André', fromClubId: 'cor', toClubId: 'eu_nap', age: 20, detailedRole: 'MEI', nationality: 'Brasil' },
  { name: 'Mailton', fromClubId: 'for', toClubId: 'vil', age: 28, detailedRole: 'LAT', nationality: 'Brasil' },
  { name: 'David Strelec', fromClubId: 'eu_mid', toClubId: 'eu_sp1_plz', age: 25, detailedRole: 'ATA', nationality: 'Eslováquia' },
  { name: 'Federico Martínez', fromClubId: 'liv_uy', toClubId: 'scr', age: 30, detailedRole: 'ATA', nationality: 'Uruguai' },
  { name: 'Martín Pino', fromClubId: 'sa_arg2_godoy_cruz', toClubId: 'eu_eld', age: 28, detailedRole: 'ATA', nationality: 'Argentina' },
  { name: 'Francisco Salinas', fromClubId: 'coq', toClubId: 'uca', age: 27, detailedRole: 'LAT', nationality: 'Chile' },
  { name: 'Mateo Peralta', fromClubId: 'dan', toClubId: 'bot', age: 20, detailedRole: 'MEI', nationality: 'Uruguai' },
  { name: 'Sérgio Aguayo', fromClubId: 'tol', toClubId: 'wl_mex_nec', age: 24, detailedRole: 'ATA', nationality: 'México' },
  { name: 'Víctor Guzmán', fromClubId: 'wl_mex_tol', toClubId: 'wl_mex_san', age: 31, detailedRole: 'MEI', nationality: 'México' },
  { name: 'Mitja Ilenic', fromClubId: 'wl_usa_nyc', toClubId: 'eu_cze_sig', age: 22, detailedRole: 'LAT', nationality: 'Eslovênia' },
  { name: 'Yilmar Velásquez', fromClubId: 'sfe', toClubId: 'wl_usa_dc', age: 27, detailedRole: 'VOL', nationality: 'Colômbia' },
  { name: 'Juan Torres', fromClubId: 'wl_mex_nec', toClubId: 'jun', age: 22, detailedRole: 'MEI', nationality: 'Colômbia' },
  { name: 'Morten Bjørlo', fromClubId: 'eu_tro_no', toClubId: 'eu_gen_tr', age: 31, detailedRole: 'MEI', nationality: 'Noruega' },
  { name: 'Abdihakim Ali', fromClubId: 'eu_aik_se', toClubId: 'eu_spa', age: 24, detailedRole: 'MEI', nationality: 'Suécia' },
  { name: 'Guilherme Lobo', fromClubId: 'cri', toClubId: 'cha', age: 27, detailedRole: 'MEI', nationality: 'Brasil' },
  // Lote 8 — Atualização oficial do elenco do Goiás EC (Técnico: Roger Silva)
  { name: 'Fábio Alemão', fromClubId: 'crb', toClubId: 'goi', age: 30, detailedRole: 'ZAG', nationality: 'Brasil' },
  { name: 'Igor Cariús', fromClubId: 'vil', toClubId: 'goi', age: 33, detailedRole: 'LAT', nationality: 'Brasil' },
  { name: 'Moraes', targetName: 'Moraes Jr', fromClubId: 'ope', toClubId: 'goi', age: 29, detailedRole: 'LAT', nationality: 'Brasil' },
  { name: 'Jean Lucas', fromClubId: 'ava', toClubId: 'goi', age: 31, detailedRole: 'MEI', nationality: 'Brasil' },
  // Lote 9 — Atualização do elenco do Liverpool FC Montevideo (liv_uy)
  { name: 'Francisco Bregante', fromClubId: 'cer_uy', toClubId: 'liv_uy', age: 22, detailedRole: 'LAT', nationality: 'Uruguai' },
  { name: 'Franco Nicola', fromClubId: 'aat', toClubId: 'liv_uy', age: 24, detailedRole: 'ATA', nationality: 'Uruguai' },
  { name: 'Alfonso de Luca', fromClubId: 'uru_cla', toClubId: 'liv_uy', age: 21, detailedRole: 'ATA', nationality: 'Uruguai' },
  { name: 'Sérgio Núñez', targetName: 'Sergio Núñez', fromClubId: 'hua', toClubId: 'liv_uy', age: 26, detailedRole: 'ATA', nationality: 'Uruguai' },
  // Lote 10 (Dezembro 2026)
  { name: 'Marco Rente', fromClubId: 'eu_gro', toClubId: 'wl_chn_shs', age: 29, detailedRole: 'ZAG', nationality: 'Alemanha' },
  { name: 'Ademir', fromClubId: 'bah', toClubId: 'bot', age: 31, detailedRole: 'ATA', nationality: 'Brasil' },
  { name: 'Gastón Benedetti', fromClubId: 'est', toClubId: 'bot', age: 25, detailedRole: 'LAT', nationality: 'Argentina' },
  { name: 'Marco Collao', fromClubId: 'aud', toClubId: 'sa_chi2_cobreloa', age: 28, detailedRole: 'MEI', nationality: 'Chile' },
  // Lote 11 (Janeiro 2027)
  { name: 'Adrián Marín', fromClubId: 'wl_usa_orl', toClubId: 'eu_gir', age: 29, detailedRole: 'LAT', nationality: 'Espanha' },
  { name: 'Eduardo Agüero', fromClubId: 'mct', toClubId: 'pen', age: 22, detailedRole: 'LAT', nationality: 'Uruguai' },
  { name: 'Cristian Olivera', fromClubId: 'bah', toClubId: 'nac', age: 24, detailedRole: 'ATA', nationality: 'Uruguai' },
  { name: 'Jean', fromClubId: 'amc', toClubId: 'wl_mex_nec', age: 31, detailedRole: 'GOL', nationality: 'Brasil' },
  { name: 'Álvaro López', fromClubId: 'uru_alb', toClubId: 'wl_mex_ate', age: 28, detailedRole: 'ATA', nationality: 'Argentina' },
  { name: 'Augusto Aguirre', fromClubId: 'lim_cl', toClubId: 'wl_mex_ate', age: 27, detailedRole: 'ZAG', nationality: 'Argentina' },
  { name: 'Davie Selke', fromClubId: 'eu_bas', toClubId: 'eu_fcu', age: 31, detailedRole: 'ATA', nationality: 'Alemanha' },
  { name: 'Abdou-Salam Konaté', fromClubId: 'eu_par', toClubId: 'eu_vic_it', age: 20, detailedRole: 'MEI', nationality: 'Senegal' },
  { name: 'Vitinho', fromClubId: 'bot', toClubId: 'cru', age: 27, detailedRole: 'LAT', nationality: 'Brasil' },
  { name: 'Patrick', fromClubId: 'nov', toClubId: 'sao', age: 27, detailedRole: 'ZAG', nationality: 'Brasil' },
  { name: 'Álex Pozo', fromClubId: 'eu_ado', toClubId: 'eu_cad', age: 27, detailedRole: 'ATA', nationality: 'Espanha' },
  { name: 'Arda Ünyay', fromClubId: 'eu_gal', toClubId: 'eu_bas', age: 19, detailedRole: 'ZAG', nationality: 'Turquia' },
  { name: 'Boris Mamuzah Lum', fromClubId: 'eu_bsc', toClubId: 'eu_ger3_msv', age: 19, detailedRole: 'VOL', nationality: 'Alemanha' },
  { name: 'Luca Kerber', fromClubId: 'eu_fch', toClubId: 'eu_ksv', age: 24, detailedRole: 'MEI', nationality: 'Alemanha' },
  { name: 'Max Moerstedt', fromClubId: 'eu_tsg', toClubId: 'eu_bsc', age: 20, detailedRole: 'ATA', nationality: 'Alemanha' },
  { name: 'João Victor', fromClubId: 'mir', toClubId: 'wl_jpn_shm', age: 29, detailedRole: 'ZAG', nationality: 'Brasil' },
];

// Grupo 2: Agentes livres já presentes no mercado → Clube do jogo
const FREE_AGENT_SIGNINGS: readonly FreeAgentSigningSpec[] = [
  // Lote 1
  { name: 'Glenn Bijl', toClubId: 'eu_exc', age: 31, detailedRole: 'LAT', overall: 69, nationality: 'Holanda' },
  { name: 'Carlos Júnior', toClubId: 'wl_tha_bru', age: 31, detailedRole: 'ATA', overall: 75, nationality: 'Brasil' },
  // Lote 2
  { name: 'Choco Lozano', toClubId: 'pas', age: 33, detailedRole: 'ATA', overall: 69, nationality: 'Honduras' },
  { name: 'Luka Gagnidze', toClubId: 'eu_sp2_rig', age: 23, detailedRole: 'MEI', overall: 71, nationality: 'Geórgia' },
  { name: 'Carlos Gruezo', toClubId: 'uni', age: 31, detailedRole: 'VOL', overall: 72, nationality: 'Equador' },
  { name: 'Ricardo Graça', toClubId: 'stc', age: 29, detailedRole: 'ZAG', overall: 69, nationality: 'Brasil' },
  { name: 'Alef Manga', toClubId: 'sbe', age: 32, detailedRole: 'ATA', overall: 72, nationality: 'Brasil' },
  { name: 'Oleksandr Zinchenko', toClubId: 'eu_ant', age: 30, detailedRole: 'LAT', overall: 79, nationality: 'Ucrânia' },
  { name: 'Rodrigo Schlegel', toClubId: 'wl_mex_jua', age: 29, detailedRole: 'ZAG', overall: 75, nationality: 'Argentina' },
  // Lote 3 (Dezembro 2026)
  { name: 'Marouan Azarkan', toClubId: 'wl_uae_kho', age: 25, detailedRole: 'ATA', overall: 72, nationality: 'Marrocos' },
  // Corrige saves que aplicaram a v6 (Tadeu liberado do Goiás -> Internacional RS)
  { name: 'Tadeu', toClubId: 'int', age: 34, detailedRole: 'GOL', overall: 73, nationality: 'Brasil' },
  // Lote 7 (Dezembro 2026)
  { name: 'Idrissa Doumbia', toClubId: 'eu_mar', age: 28, detailedRole: 'VOL', overall: 72, nationality: 'Costa do Marfim' },
  // Lote 8 — Goiás EC
  { name: 'Patrick de Paula', toClubId: 'goi', age: 27, detailedRole: 'VOL', overall: 69, nationality: 'Brasil' },
];

// Grupo 3A: Aposentadorias (remove do clube, não vai para agentes livres)
const RETIREMENTS: readonly ClubDepartureSpec[] = [
  // Lote 1
  { name: 'Nuno Santos', fromClubId: 'eu_scp' },
  { name: 'Hugo Wentges', fromClubId: 'eu_ned2_mvv' },
  // Lote 2
  { name: 'Hugo Lloris', fromClubId: 'wl_usa_lafc' },
  { name: 'Jack Skahan', fromClubId: 'wl_usa_sj' },
  { name: 'Jeffrey Gouweleeuw', fromClubId: 'eu_fca' },
];

// Grupo 3B: Rescisões / Sem clube (remove do clube e envia para agentes livres)
const RELEASES_TO_FREE_AGENTS: readonly ClubDepartureSpec[] = [
  // Lote 1
  { name: 'Benito Raman', fromClubId: 'eu_mec', age: 32 },
  { name: 'Jawad El Yamiq', fromClubId: 'eu_eyu', age: 34 },
  { name: 'Aleksandar Jovanović', fromClubId: 'eu_koc', age: 33 },
  // Lote 2
  { name: 'Héctor Herrera', fromClubId: 'wl_usa_hou', age: 36 },
  { name: 'Diadié Samassekou', fromClubId: 'wl_usa_hou', age: 30 },
  { name: 'Duane Holmes', fromClubId: 'wl_usa_hou', age: 32 },
  { name: 'Tchê Tchê', fromClubId: 'vas', age: 34 },
  { name: 'Daniel Fuzato', fromClubId: 'vas', age: 29 },
  { name: 'Fabricio Bustos', fromClubId: 'cfc', age: 30 },
  { name: 'Dylan Borrero', fromClubId: 'cha', age: 24 },
  { name: 'Jair', fromClubId: 'vas', age: 32 },
  { name: 'Yago Felipe', fromClubId: 'cha', age: 31 },
  { name: 'Marcinho', fromClubId: 'cha', age: 31 },
  { name: 'Everton Ribeiro', fromClubId: 'bah', age: 37 },
  { name: 'João Paulo', fromClubId: 'cha', age: 29 },
  { name: 'Carlos Terán', fromClubId: 'cap', age: 26 },
  { name: 'Hereda', fromClubId: 'crb', age: 28 },
  { name: 'Danielzinho', fromClubId: 'crb', age: 30 },
  { name: 'Jailson', fromClubId: 'for', age: 31 },
  { name: 'Thalis', fromClubId: 'lon', age: 30 },
  { name: 'Fábio Gomes', fromClubId: 'cui', age: 29 },
  { name: 'Antônio Carlos', fromClubId: 'wl_usa_hou', age: 33 },
  { name: 'Yeimar Gómez Andrade', fromClubId: 'wl_usa_sea', age: 34 },
  { name: 'Antino Lopez', fromClubId: 'wl_usa_sea', age: 24 },
  { name: 'Caden Clark', fromClubId: 'wl_usa_sea', age: 23 },
  { name: 'Kamal Miller', fromClubId: 'wl_usa_por', age: 29 },
  { name: 'Omir Fernandez', fromClubId: 'wl_usa_por', age: 27 },
  { name: 'Filipe Quinton', fromClubId: 'wl_usa_rsl', age: 27 },
  { name: 'Saba Lobjanidze', fromClubId: 'wl_usa_rsl', age: 32 },
  { name: 'Alexandros Katranis', fromClubId: 'wl_usa_rsl', age: 28 },
  { name: 'David Ayala', fromClubId: 'wl_usa_mia', age: 24 },
  { name: 'Ulrik Fredriksen', fromClubId: 'eu_fre_no', age: 27 },
  { name: 'Tah Anunga', fromClubId: 'wl_usa_cin', age: 30 },
  { name: 'Adolescente Hadebe', fromClubId: 'wl_usa_cin', age: 31 },
  { name: 'Anderson Julio', fromClubId: 'wl_usa_dal', age: 30 },
  { name: 'Amine Benchaib', fromClubId: 'eu_sp2_zal', age: 28 },
  { name: 'Guido Vadalá', fromClubId: 'coq', age: 29 },
  { name: 'Stiven Vega', fromClubId: 'mil', age: 28 },
  { name: 'Jonathan González', fromClubId: 'wl_usa_sj', age: 27 },
  { name: 'Noel Buck', fromClubId: 'wl_usa_sj', age: 21 },
  { name: 'Ian Harkes', fromClubId: 'wl_usa_sj', age: 31 },
  { name: 'Steven Moreira', fromClubId: 'wl_usa_clb', age: 32 },
  { name: 'Luis Suárez', fromClubId: 'wl_usa_mia', age: 39 },
  { name: 'Sergio Reguilón', fromClubId: 'wl_usa_mia', age: 30 },
  { name: 'Juan Ignacio Díaz', fromClubId: 'uca', age: 28 },
  { name: 'Marcelo Benevenuto', fromClubId: 'spo', age: 30 },
  { name: 'Patrick de Paula', fromClubId: 'spo', age: 27 },
  { name: 'Abdoulaye Doucouré', fromClubId: 'wl_usa_clt', age: 33 },
  { name: 'Djibril Diani', fromClubId: 'wl_usa_clt', age: 28 },
  { name: 'Liel Abada', fromClubId: 'wl_usa_clt', age: 25 },
  { name: 'Rafael Monti', fromClubId: 'auc', age: 27 },
  { name: 'Rafael Tolói', fromClubId: 'sao', age: 36 },
  { name: 'Rogelio Cortéz', fromClubId: 'wl_mex_nec', age: 22 },
  { name: 'Carlos Vargas', fromClubId: 'wl_mex_nec', age: 27 },
  { name: 'Kevin Rosero', fromClubId: 'wl_mex_nec', age: 28 },
  { name: 'Sang-bin Jeong', fromClubId: 'wl_usa_stl', age: 24 },
  { name: 'Kyle Hiebert', fromClubId: 'wl_usa_stl', age: 29 },
  { name: 'Tomas Ostrák', fromClubId: 'wl_usa_stl', age: 26 },
  { name: 'Célio Pompeu', fromClubId: 'wl_usa_stl', age: 27 },
  { name: 'Gaëtan Laborde', fromClubId: 'wl_sau_dir', age: 32 },
  { name: 'Francisco Solé', fromClubId: 'ucv', age: 29 },
  { name: 'Joan Castro', fromClubId: 'col_ibo', age: 29 },
  { name: 'Ever Valencia', fromClubId: 'tol', age: 29 },
  { name: 'Pedro Silva Torrejón', fromClubId: 'glp', age: 29 },
  { name: 'Rémy Cabella', fromClubId: 'eu_vol_gr', age: 36 },
  { name: 'Sérgio Rochet', fromClubId: 'int', age: 33 },
  { name: 'Yuri Alberto', fromClubId: 'cor', age: 25 },
  { name: 'Martín Ortega', fromClubId: 'nob', age: 27 },
  { name: 'Ian Glavinovich', fromClubId: 'nob', age: 25 },
  { name: 'Thiago Maia', fromClubId: 'int', age: 29 },
  { name: 'Rodrigo Rey', fromClubId: 'ind', age: 35 },
  { name: 'Juan Camilo Pérez', fromClubId: 'cbb', age: 28 },
  { name: 'Diego Valdés', fromClubId: 'vel', age: 32 },
  { name: 'Tanner Beason', fromClubId: 'wl_usa_ne', age: 29 },
  { name: 'Diego Fagúndez', fromClubId: 'wl_usa_ne', age: 31 },
  { name: 'Wilson Harris', fromClubId: 'wl_usa_ne', age: 27 },
  { name: 'Sam Adekugbe', fromClubId: 'wl_usa_van', age: 31 },
  { name: 'Ranko Veselinović', fromClubId: 'wl_usa_van', age: 27 },
  { name: 'Hamza Mendyl', fromClubId: 'eu_vol_gr', age: 29 },
  { name: 'Aldair Gutiérrez', fromClubId: 'buc', age: 28 },
  { name: 'Franco Cristaldo', fromClubId: 'tal', age: 30 },
  { name: 'Matías Pellegrini', fromClubId: 'vel', age: 26 },
  { name: 'Jesse Lingard', fromClubId: 'cor', age: 34 },
  { name: 'Hugo', fromClubId: 'cor', age: 29 },
  { name: 'Ronaldo', fromClubId: 'int', age: 30 },
  { name: 'Alejandro Azócar', fromClubId: 'coq', age: 26 },
  { name: 'Santiago Cartagena', fromClubId: 'uru_mal', age: 24 },
  { name: 'Dorny Romero', fromClubId: 'bol', age: 28 },
  { name: 'Fernandinho', fromClubId: 'mir', age: 29 },
  { name: 'Santiago Kubiszyn', fromClubId: 'sa_arg2_moron', age: 24 },
  { name: 'Bård Finne', fromClubId: 'eu_bra_no', age: 31 },
  { name: 'Fabrício Daniel', fromClubId: 'sbe', age: 29 },
  // Lote 3 (Dezembro 2026)
  { name: 'Joshuan Berríos', fromClubId: 'cbb', age: 29 },
  { name: 'Agustín Pérez', fromClubId: 'ven_dtv', age: 26 },
  { name: 'Estalin Segura', fromClubId: 'eme', age: 26 },
  { name: 'Arnór Sigurdsson', fromClubId: 'eu_kal_gr', age: 27 },
  { name: 'Leonel Bucca', fromClubId: 'irv', age: 27 },
  // Lote 4 (Dezembro 2026)
  { name: 'Allan', fromClubId: 'bot', age: 35 },
  { name: 'Tiquinho Soares', fromClubId: 'bot', age: 35 },
  { name: 'Fabri', fromClubId: 'vit', age: 26 },
  { name: 'Lucas Vera', fromClubId: 'wl_rus_lok', age: 29 },
  { name: 'Tiago Volpi', fromClubId: 'rbb', age: 36 },
  { name: 'Melk', fromClubId: 'cea', age: 20 },
  { name: 'Emerson Negueba', fromClubId: 'wl_kor_jej', age: 26 },
  { name: 'Sava Petrov', fromClubId: 'wl_kor_hwa', age: 28 },
  { name: 'Antonijs Cernomordijs', fromClubId: 'eu_sp2_rig', age: 30 },
  { name: 'Abdelhamid Sabiri', fromClubId: 'eu_eyu', age: 30 },
  { name: 'Carl Lundahl Persson', fromClubId: 'eu_swe2_oster', age: 26 },
  // Lote 5 (Dezembro 2026)
  { name: 'Bjarne Pudel', fromClubId: 'eu_den2_aab', age: 25 },
  { name: 'Sang-woo Kang', fromClubId: 'wl_kor_uls', age: 33 },
  { name: 'Naeem Mohammed', fromClubId: 'wl_kor_asa', age: 30 },
  { name: 'Jae-won Hwang', fromClubId: 'wl_kor_dae', age: 24 },
  { name: 'Ilizat Akhmetov', fromClubId: 'wl_rus_kry', age: 28 },
  { name: 'Cristian Ramírez', fromClubId: 'wl_rus_lok', age: 32 },
  { name: 'André Carrillo', fromClubId: 'cor', age: 35 },
  { name: 'Lucca', fromClubId: 'cea', age: 23 },
  { name: 'Cristian Cuevas', fromClubId: 'uca', age: 31 },
  // Lote 7 (Dezembro 2026)
  { name: 'Ramon Pascal Lundqvist', fromClubId: 'eu_ifk_se', age: 29 },
  { name: 'Alejo Cruz', fromClubId: 'juy', age: 26 },
  { name: 'Sander Moen Foss', fromClubId: 'eu_lil_no', age: 28 },
  { name: 'Félix Vá', fromClubId: 'eu_lil_no', age: 28 },
  { name: 'Eric Kitolano', fromClubId: 'eu_lil_no', age: 29 },
  { name: 'Andrés Reyes', fromClubId: 'atn', age: 27 },
  { name: 'Alonso Ramírez', fromClubId: 'wl_mex_pue', age: 25 },
  { name: 'David Ramírez', fromClubId: 'wl_mex_leo', age: 31 },
  { name: 'Frederik Elkær', fromClubId: 'eu_lil_no', age: 25 },
  { name: 'Josip Juranovic', fromClubId: 'eu_fcu', age: 31 },
  // Lote 8 — Saídas do elenco antigo do Goiás EC para agentes livres
  { name: 'Thiago Rodrigues', fromClubId: 'goi', age: 37 },
  { name: 'Messias', fromClubId: 'goi', age: 31 },
  { name: 'Sander', fromClubId: 'goi', age: 35 },
  { name: 'Marcão Silva', fromClubId: 'goi', age: 35 },
  { name: 'Vitinho', fromClubId: 'goi', age: 25 },
  { name: 'Régis', fromClubId: 'goi', age: 33 },
  { name: 'Welliton Matheus', fromClubId: 'goi', age: 25 },
  { name: 'Edu', fromClubId: 'goi', age: 33 },
  { name: 'Thiago Galhardo', fromClubId: 'goi', age: 36 },
  { name: 'Paulo Baya', fromClubId: 'goi', age: 26 },
  { name: 'Breno Herculano', fromClubId: 'goi', age: 27 },
  // Lote 10 (Dezembro 2026)
  { name: 'Tomás Cardona', fromClubId: 'for', age: 31 },
  { name: 'Henrik Udahl', fromClubId: 'eu_ham_no', age: 29 },
  { name: 'Sigurd Kvile', fromClubId: 'eu_fre_no', age: 26 },
  // Lote 11 (Janeiro 2027)
  { name: 'Facundo Miño', fromClubId: 'rie', age: 27 },
  { name: 'Lucas Cunha', fromClubId: 'pon', age: 29 },
  { name: 'Sergi Canós', fromClubId: 'eu_val', age: 29 },
];

// Grupo 3C: Empréstimos para clubes fora do jogo (remove do clube de origem)
const EXTERNAL_LOANS_OUT: readonly ClubDepartureSpec[] = [
  { name: 'Louis Millard', fromClubId: 'eu_swi' },
  { name: 'Justin Ferizaj', fromClubId: 'eu_cra' },
  { name: 'Michael Luxon', fromClubId: 'eu_gil' },
  { name: 'Jackson Izquierdo', fromClubId: 'eu_cra' },
  // Lote 11 (Janeiro 2027) — empréstimos para clubes fora do jogo
  { name: 'Pharrell Hensel', fromClubId: 'eu_wob', age: 19 },
  { name: 'Dorian Paloschi', fromClubId: 'eu_gcz_ch', age: 21 },
];

// Remoções de atletas inexistentes/inválidos em elencos específicos (sem enviar para agentes livres)
const REMOVED_INVALID_PLAYERS: readonly ClubDepartureSpec[] = [
  { name: 'Luiz da Silva', fromClubId: 'fla' },
  // Remove duplicata de Diego Caito no Goiás (mantém no Grêmio)
  { name: 'Diego Caito', fromClubId: 'goi', age: 22 },
  // Remove duplicatas de transferências já aplicadas no Lote 2
  { name: 'Lucas Lovat', fromClubId: 'goi', age: 29 },
  { name: 'Nathan Camargo', fromClubId: 'vil', age: 21 },
  // Remove duplicata de Rafael Gava no Goiás (mantém no Botafogo-SP) e entradas antigas substituídas no Lote 8
  { name: 'Rafael Gava', fromClubId: 'goi', age: 33 },
  { name: 'Luis Felipe', fromClubId: 'goi', age: 25 },
  { name: 'Juninho', fromClubId: 'goi', age: 38 },
];

// Grupo 4: Contratações para clubes existentes no jogo (atleta ainda não presente no clube)
const NEW_SIGNINGS: readonly NewSigningSpec[] = [
  // Lote 1
  { idSuffix: 'tariqe_fosu', name: 'Tariqe Fosu', toClubId: 'eu_bro', age: 31, detailedRole: 'ATA', overall: 64, nationality: 'Gana' },
  { idSuffix: 'jadel_katongo', name: 'Jadel Katongo', toClubId: 'eu_shw', age: 22, detailedRole: 'ZAG', overall: 65, nationality: 'Inglaterra' },
  { idSuffix: 'tobi_oluwayemi', name: 'Tobi Oluwayemi', toClubId: 'eu_sco_mot', age: 23, detailedRole: 'GOL', overall: 66, nationality: 'Inglaterra' },
  { idSuffix: 'evan_khouri', name: 'Evan Khouri', toClubId: 'eu_bnt', age: 23, detailedRole: 'MEI', overall: 62, nationality: 'Inglaterra' },
  { idSuffix: 'ismael_benktib', name: 'Ismael Benktib', toClubId: 'wl_mar_codm', age: 28, detailedRole: 'MEI', overall: 64, nationality: 'Marrocos' },
  { idSuffix: 'alex_blesa', name: 'Álex Blesa', toClubId: 'eu_esp3_ter', age: 24, detailedRole: 'MEI', overall: 63, nationality: 'Espanha' },
  { idSuffix: 'rico_browne', name: 'Rico Browne', toClubId: 'eu_eng5_fgr', age: 22, detailedRole: 'ZAG', overall: 61, nationality: 'Inglaterra' },
  { idSuffix: 'jokubas_mazionis', name: 'Jokūbas Mažionis', toClubId: 'eu_eng5_fgr', age: 20, detailedRole: 'ZAG', overall: 60, nationality: 'Lituânia' },
  { idSuffix: 'noah_dupont', name: 'Noah DuPont', toClubId: 'eu_eng5_sby', age: 19, detailedRole: 'ZAG', overall: 59, nationality: 'Inglaterra' },
  { idSuffix: 'belkacem_dali_amar', name: 'Belkacem Dali-Amar', toClubId: 'eu_fra3_aub', age: 28, detailedRole: 'MEI', overall: 63, nationality: 'França' },
  { idSuffix: 'everton_oleary', name: "Everton O'Leary", toClubId: 'wl_aus_auk', age: 22, detailedRole: 'LAT', overall: 63, nationality: 'Nova Zelândia' },
  { idSuffix: 'hui_gyun_lee', name: 'Hui Gyun Lee', toClubId: 'wl_kor_gcm', age: 28, detailedRole: 'ATA', overall: 68, nationality: 'Coreia do Sul' },
  { idSuffix: 'niklas_ramsbacher', name: 'Niklas Ramsbacher', toClubId: 'eu_aut_wac', age: 19, detailedRole: 'MEI', overall: 62, nationality: 'Áustria' },
  // Lote 2
  { idSuffix: 'nathan_camargo', name: 'Nathan Camargo', toClubId: 'cha', age: 21, detailedRole: 'VOL', overall: 62, nationality: 'Brasil' },
  { idSuffix: 'jose_martines', name: 'José Martines', toClubId: 'gua_bo', age: 24, detailedRole: 'ATA', overall: 61, nationality: 'Bolívia' },
  { idSuffix: 'elio_rufener', name: 'Elio Rufener', toClubId: 'eu_vad_ch', age: 19, detailedRole: 'MEI', overall: 62, nationality: 'Suíça' },
  { idSuffix: 'andre_bava', name: 'André Bava', toClubId: 'stc', age: 29, detailedRole: 'ATA', overall: 65, nationality: 'Brasil' },
  // Lote 3 (Dezembro 2026)
  { idSuffix: 'matias_esquivel', name: 'Matías Esquivel', toClubId: 'sa_arg2_ferro', age: 27, detailedRole: 'MEI', overall: 66, nationality: 'Argentina' },
  // Lote 4 (Dezembro 2026)
  { idSuffix: 'hoyeon_jung', name: 'Ho-yeon Jung', toClubId: 'wl_kor_ssb', age: 26, detailedRole: 'MEI', overall: 69, nationality: 'Coreia do Sul' },
  { idSuffix: 'cornelius_olsson', name: 'Cornelius Olsson', toClubId: 'eu_nor2_sandnes_ulf', age: 20, detailedRole: 'ZAG', overall: 60, nationality: 'Dinamarca' },
  { idSuffix: 'giovanni_herbert', name: 'Giovanni Herbert', toClubId: 'eu_ukr_kry', age: 21, detailedRole: 'MEI', overall: 64, nationality: 'Panamá' },
  { idSuffix: 'tigran_avanesyan', name: 'Tigran Avanesyan', toClubId: 'wl_rus_vol', age: 24, detailedRole: 'VOL', overall: 62, nationality: 'Armênia' },
  { idSuffix: 'franco_fagundez', name: 'Franco Fagúndez', toClubId: 'sfe', age: 26, detailedRole: 'ATA', overall: 71, nationality: 'Uruguai' },
  { idSuffix: 'formose_mendy', name: 'Formose Mendy', toClubId: 'eu_sco', age: 25, detailedRole: 'ZAG', overall: 73, nationality: 'Senegal' },
  // Lote 5 (Dezembro 2026)
  { idSuffix: 'joon_hyuck_kang', name: 'Joon-hyuck Kang', toClubId: 'wl_kor_ssb', age: 27, detailedRole: 'LAT', overall: 68, nationality: 'Coreia do Sul' },
  { idSuffix: 'hyun_taek_cho', name: 'Hyun-taek Cho', toClubId: 'wl_jpn_okg', age: 25, detailedRole: 'LAT', overall: 68, nationality: 'Coreia do Sul' },
  { idSuffix: 'tae_seok_lee', name: 'Tae-seok Lee', toClubId: 'wl_kor_ssb', age: 24, detailedRole: 'LAT', overall: 70, nationality: 'Coreia do Sul' },
  // Lote 6 — Jogadores ausentes do arquivo POSI_OES_455abeca.txt (sem duplicar atletas existentes ou transferidos)
  // Bahia
  { idSuffix: 'iuri_gk', name: 'Iuri', toClubId: 'bah', age: 20, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'fredi_lippert', name: 'Fredi Lippert', toClubId: 'bah', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'sidney', name: 'Sidney', toClubId: 'bah', age: 20, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 63, nationality: 'Brasil' },
  { idSuffix: 'wendel_passos', name: 'Wendel Passos', toClubId: 'bah', age: 19, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 61, nationality: 'Brasil' },
  // Corinthians
  { idSuffix: 'matheus_donelli', name: 'Matheus Donelli', toClubId: 'cor', age: 24, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 69, nationality: 'Brasil' },
  { idSuffix: 'yago_melo', name: 'Yago Melo', toClubId: 'cor', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 60, nationality: 'Brasil' },
  // Coritiba
  { idSuffix: 'alejandro_ararat', name: 'Alejandro Ararat', toClubId: 'cfc', age: 22, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 64, nationality: 'Colômbia' },
  // Cruzeiro
  { idSuffix: 'vitor_lamonier', name: 'Vítor Lamonier', toClubId: 'cru', age: 19, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 59, nationality: 'Brasil' },
  { idSuffix: 'militao_base', name: 'Militão', toClubId: 'cru', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'dayvinho', name: 'Dayvinho', toClubId: 'cru', age: 19, detailedRole: 'LAT', pitchRoleCode: 'LD', preferredFoot: 'Destro', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'eduardo_pape', name: 'Eduardo Pape', toClubId: 'cru', age: 19, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'alessandro_base', name: 'Alessandro', toClubId: 'cru', age: 19, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'rhuan_gabriel', name: 'Rhuan Gabriel', toClubId: 'cru', age: 20, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 61, nationality: 'Brasil' },
  // Flamengo
  { idSuffix: 'leo_nannetti', name: 'Léo Nannetti', toClubId: 'fla', age: 19, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'gabriel_werneck', name: 'Gabriel Werneck', toClubId: 'fla', age: 19, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'johnny_goes', name: 'Johnny Góes', toClubId: 'fla', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'daniel_sales', name: 'Daniel Sales', toClubId: 'fla', age: 20, detailedRole: 'LAT', pitchRoleCode: 'LD', preferredFoot: 'Destro', overall: 63, nationality: 'Brasil' },
  { idSuffix: 'joshua', name: 'Joshua', toClubId: 'fla', age: 19, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 62, nationality: 'Brasil' },
  { idSuffix: 'josmar', name: 'Josmar', toClubId: 'fla', age: 19, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 61, nationality: 'Brasil' },
  // Fluminense
  { idSuffix: 'g_felix', name: 'G. Félix', toClubId: 'flu', age: 20, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'kayk_almeida', name: 'Kayk Almeida', toClubId: 'flu', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'jhonny_lat', name: 'Jhonny', toClubId: 'flu', age: 19, detailedRole: 'LAT', pitchRoleCode: 'LD', preferredFoot: 'Destro', overall: 61, nationality: 'Brasil' },
  // Fortaleza
  { idSuffix: 'benjamin_kuscevic', name: 'Benjamín Kuscevic', toClubId: 'for', age: 30, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 72, nationality: 'Chile' },
  { idSuffix: 'matheus_rossetto', name: 'Matheus Rossetto', toClubId: 'for', age: 30, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 69, nationality: 'Brasil' },
  // Juventude
  { idSuffix: 'wilker_angel', name: 'Wilker Ángel', toClubId: 'juv', age: 33, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 69, nationality: 'Venezuela' },
  { idSuffix: 'cipriano_zag', name: 'Cipriano', toClubId: 'juv', age: 23, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 63, nationality: 'Brasil' },
  { idSuffix: 'reginaldo_ld', name: 'Reginaldo', toClubId: 'juv', age: 33, detailedRole: 'LAT', pitchRoleCode: 'LD', preferredFoot: 'Destro', overall: 66, nationality: 'Brasil' },
  { idSuffix: 'enio_pe', name: 'Ênio', toClubId: 'juv', age: 25, detailedRole: 'ATA', pitchRoleCode: 'PE', overall: 67, nationality: 'Brasil' },
  // Mirassol
  { idSuffix: 'ph_le', name: 'PH', toClubId: 'mir', age: 23, detailedRole: 'LAT', pitchRoleCode: 'LE', preferredFoot: 'Canhoto', overall: 63, nationality: 'Brasil' },
  { idSuffix: 'jose_aldo', name: 'José Aldo', toClubId: 'mir', age: 28, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 68, nationality: 'Brasil' },
  { idSuffix: 'iury_castilho', name: 'Iury Castilho', toClubId: 'mir', age: 31, detailedRole: 'ATA', pitchRoleCode: 'PD', overall: 68, nationality: 'Brasil' },
  { idSuffix: 'leo_gamalho', name: 'Léo Gamalho', toClubId: 'mir', age: 40, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 67, nationality: 'Brasil' },
  // Novorizontino
  { idSuffix: 'p_fagundes', name: 'P. Fagundes', toClubId: 'nov', age: 20, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 59, nationality: 'Brasil' },
  { idSuffix: 'k_alemao', name: 'K. Alemão', toClubId: 'nov', age: 22, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'jefferson_maciel', name: 'Jefferson Maciel', toClubId: 'nov', age: 23, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 63, nationality: 'Brasil' },
  // Palmeiras
  { idSuffix: 'luiz_sa', name: 'Luiz Sá', toClubId: 'pal', age: 19, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'kaua_lima', name: 'Kauã Lima', toClubId: 'pal', age: 19, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 59, nationality: 'Brasil' },
  { idSuffix: 'geovanne', name: 'Geovanne', toClubId: 'pal', age: 20, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'kone_zie_mohamed', name: 'Koné Zie Mohamed', toClubId: 'pal', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 61, nationality: 'Costa do Marfim' },
  { idSuffix: 'robson_zag', name: 'Robson', toClubId: 'pal', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'andre_lucas', name: 'André Lucas', toClubId: 'pal', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'gilberto_ld', name: 'Gilberto', toClubId: 'pal', age: 21, detailedRole: 'LAT', pitchRoleCode: 'LD', preferredFoot: 'Destro', overall: 64, nationality: 'Brasil' },
  { idSuffix: 'rafael_coutinho', name: 'Rafael Coutinho', toClubId: 'pal', age: 20, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 62, nationality: 'Brasil' },
  { idSuffix: 'heittor', name: 'Heittor', toClubId: 'pal', age: 19, detailedRole: 'ATA', pitchRoleCode: 'PD', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'eduardo_conceicao', name: 'Eduardo Conceição', toClubId: 'pal', age: 18, detailedRole: 'ATA', pitchRoleCode: 'PD', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'joao_vitor_oliveira', name: 'João Vitor Oliveira', toClubId: 'pal', age: 19, detailedRole: 'ATA', pitchRoleCode: 'PD', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'miguel_bilong', name: 'Miguel Bilong', toClubId: 'pal', age: 19, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 61, nationality: 'Camarões' },
  // Santos
  { idSuffix: 'gil_zag', name: 'Gil', toClubId: 'san', age: 39, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 71, nationality: 'Brasil' },
  // São Paulo
  { idSuffix: 'n_bosshardt', name: 'N. Bosshardt', toClubId: 'sao', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'luan_santos', name: 'Luan Santos', toClubId: 'sao', age: 27, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 70, nationality: 'Brasil' },
  { idSuffix: 'f_negrucci', name: 'F. Negrucci', toClubId: 'sao', age: 22, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 64, nationality: 'Brasil' },
  { idSuffix: 'i_ly', name: 'I. Ly', toClubId: 'sao', age: 19, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'hugo_leonardo', name: 'Hugo Leonardo', toClubId: 'sao', age: 19, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'm_gomes', name: 'M. Gomes', toClubId: 'sao', age: 19, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'pedro_bezerra', name: 'Pedro Bezerra', toClubId: 'sao', age: 19, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'l_marques', name: 'L. Marques', toClubId: 'sao', age: 19, detailedRole: 'ATA', pitchRoleCode: 'PE', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'artur_guimaraes', name: 'Artur Guimarães', toClubId: 'sao', age: 19, detailedRole: 'ATA', pitchRoleCode: 'PD', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'p_sergio', name: 'P. Sérgio', toClubId: 'sao', age: 19, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'd_junior', name: 'D. Junior', toClubId: 'sao', age: 19, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 60, nationality: 'Brasil' },
  // Vasco da Gama
  { idSuffix: 'phillipe_gabriel', name: 'Phillipe Gabriel', toClubId: 'vas', age: 20, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'walace_fernandes', name: 'Walace Fernandes', toClubId: 'vas', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'lukas_zuccarello', name: 'Lukas Zuccarello', toClubId: 'vas', age: 20, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 62, nationality: 'Brasil' },
  { idSuffix: 'bruno_lopes_ca', name: 'Bruno Lopes', toClubId: 'vas', age: 19, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 60, nationality: 'Brasil' },
  // Vila Nova
  { idSuffix: 'halls_gk', name: 'Halls', toClubId: 'vil', age: 27, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 66, nationality: 'Brasil' },
  { idSuffix: 'walisson_maia', name: 'Walisson Maia', toClubId: 'vil', age: 35, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 65, nationality: 'Brasil' },
  { idSuffix: 'ralf_vol', name: 'Ralf', toClubId: 'vil', age: 42, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 65, nationality: 'Brasil' },
  { idSuffix: 'jean_mota', name: 'Jean Mota', toClubId: 'vil', age: 33, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 68, nationality: 'Brasil' },
  // Vitória
  { idSuffix: 'willian_oliveira', name: 'Willian Oliveira', toClubId: 'vit', age: 33, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 70, nationality: 'Brasil' },
  { idSuffix: 'ricardo_ryller', name: 'Ricardo Ryller', toClubId: 'vit', age: 32, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 68, nationality: 'Brasil' },
  { idSuffix: 'wellington_rato', name: 'Wellington Rato', toClubId: 'vit', age: 34, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 70, nationality: 'Brasil' },
  // Lote 7 (Dezembro 2026) — atletas ausentes no elenco de origem
  { idSuffix: 'leonardo_farah_shahin', name: 'Leonardo Farah Shahin', toClubId: 'eu_pol2_miedz', age: 23, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 63, nationality: 'Líbano' },
  { idSuffix: 'joao_vitor_stc', name: 'João Vitor', toClubId: 'stc', age: 28, detailedRole: 'MEI', pitchRoleCode: 'MC', overall: 62, nationality: 'Brasil' },
  { idSuffix: 'dean_lico', name: 'Dean Lico', toClubId: 'eu_tur2_sariyer', age: 26, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 63, nationality: 'Albânia' },
  { idSuffix: 'ismael_govea', name: 'Ismael Govea', toClubId: 'wl_mxe_jai', age: 29, detailedRole: 'LAT', pitchRoleCode: 'LD', preferredFoot: 'Destro', overall: 62, nationality: 'México' },
  { idSuffix: 'ismael_maiga', name: 'Ismael Maiga', toClubId: 'wl_usa_aus', age: 23, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 65, nationality: 'Burkina Faso' },
  // Lote 8 — Elenco atualizado do Goiás EC (Roger Silva)
  { idSuffix: 'ezequiel_gk', name: 'Ezequiel', toClubId: 'goi', age: 23, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 63, nationality: 'Brasil' },
  { idSuffix: 'murillo_gk', name: 'Murillo', toClubId: 'goi', age: 20, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'danilo_cunha', name: 'Danilo Cunha', toClubId: 'goi', age: 19, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 59, nationality: 'Brasil' },
  { idSuffix: 'julio_cesar_def', name: 'Julio César', toClubId: 'goi', age: 21, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'rodrigo_soares', name: 'Rodrigo Soares', toClubId: 'goi', age: 34, detailedRole: 'LAT', pitchRoleCode: 'LD', preferredFoot: 'Destro', overall: 67, nationality: 'Brasil' },
  { idSuffix: 'murilo_camara', name: 'Murilo Camara', toClubId: 'goi', age: 20, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 60, nationality: 'Brasil' },
  { idSuffix: 'luiz_felipe_def', name: 'Luiz Felipe', toClubId: 'goi', age: 33, detailedRole: 'ZAG', pitchRoleCode: 'ZAG', overall: 66, nationality: 'Brasil' },
  { idSuffix: 'baldoria', name: 'Baldória', toClubId: 'goi', age: 21, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'juninho_39', name: 'Juninho', toClubId: 'goi', age: 39, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 65, nationality: 'Brasil' },
  { idSuffix: 'jean_carlos_mei', name: 'Jean Carlos', toClubId: 'goi', age: 21, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 61, nationality: 'Brasil' },
  { idSuffix: 'vitor_fonseca', name: 'Vitor Fonseca', toClubId: 'goi', age: 21, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 61, nationality: 'Brasil' },
  {
    idSuffix: 'lucas_rodrigues',
    name: 'Lucas Rodrigues',
    toClubId: 'goi',
    age: 19,
    detailedRole: 'MEI',
    pitchRoleCode: 'MEI',
    overall: 70,
    nationality: 'Brasil',
    injuryWeeks: 12,
    injuryDetails: {
      injuryType: 'Lesão no Joelho',
      diagnosisDate: '2026-12-01',
      severity: 'Grave',
      initialDays: 84,
      remainingDays: 84,
      stage: 'Fisioterapia',
      doctorNotes: 'Em recuperação de lesão no joelho.',
      treatmentPlan: 'Fisioterapia intensiva e fortalecimento articular.',
    },
  },
  { idSuffix: 'kadu_sousa', name: 'Kadu Sousa', toClubId: 'goi', age: 24, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 63, nationality: 'Brasil' },
  { idSuffix: 'halerrandrio', name: 'Halerrandrio', toClubId: 'goi', age: 20, detailedRole: 'ATA', pitchRoleCode: 'PE', overall: 62, nationality: 'Brasil' },
  { idSuffix: 'pedrinho_ata', name: 'Pedrinho', toClubId: 'goi', age: 22, detailedRole: 'ATA', pitchRoleCode: 'PD', overall: 63, nationality: 'Brasil' },
  // Lote 9 — Liverpool FC Montevideo (liv_uy)
  { idSuffix: 'diego_cabrera_gk', name: 'Diego Cabrera', toClubId: 'liv_uy', age: 23, detailedRole: 'GOL', pitchRoleCode: 'G', overall: 62, nationality: 'Uruguai' },
  { idSuffix: 'joaquin_pintos', name: 'Joaquín Pintos', toClubId: 'liv_uy', age: 22, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 62, nationality: 'Uruguai' },
  { idSuffix: 'hebert_vergara', name: 'Hebert Vergara', toClubId: 'liv_uy', age: 21, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 62, nationality: 'Uruguai' },
  // Lote 10 (Dezembro 2026) — atletas ausentes no elenco de origem
  { idSuffix: 'sharof_mukhitdinov', name: 'Sharof Mukhitdinov', toClubId: 'wl_uzb_nav', age: 29, detailedRole: 'MEI', pitchRoleCode: 'MEI', overall: 64, nationality: 'Uzbequistão' },
  { idSuffix: 'khozhimat_erkinov', name: 'Khozhimat Erkinov', toClubId: 'wl_uzb_nav', age: 25, detailedRole: 'ATA', pitchRoleCode: 'PE', overall: 66, nationality: 'Uzbequistão' },
  // Lote 11 (Janeiro 2027) — atletas ausentes no elenco de origem ou vindos de agentes livres
  { idSuffix: 'cedric_teuchert', name: 'Cedric Teuchert', toClubId: 'eu_d98', age: 29, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 70, nationality: 'Alemanha' },
  { idSuffix: 'kevin_escamilla', name: 'Kevin Escamilla', toClubId: 'wl_mxe_cor', age: 32, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 66, nationality: 'México' },
  { idSuffix: 'breno_herculano', name: 'Breno Herculano', toClubId: 'sp_nor', age: 27, detailedRole: 'ATA', pitchRoleCode: 'CA', overall: 64, nationality: 'Brasil' },
  { idSuffix: 'faitout_maouassa', name: 'Faitout Maouassa', toClubId: 'eu_sco', age: 28, detailedRole: 'LAT', pitchRoleCode: 'LE', preferredFoot: 'Canhoto', overall: 71, nationality: 'França' },
  { idSuffix: 'solly_march', name: 'Solly March', toClubId: 'eu_cha', age: 32, detailedRole: 'ATA', pitchRoleCode: 'PD', preferredFoot: 'Canhoto', overall: 71, nationality: 'Inglaterra' },
  { idSuffix: 'simone_panada', name: 'Simone Panada', toClubId: 'eu_car_it', age: 24, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 66, nationality: 'Itália' },
  { idSuffix: 'magnus_dalpiaz', name: 'Magnus Dalpiaz', toClubId: 'eu_fcm', age: 19, detailedRole: 'LAT', pitchRoleCode: 'LD', preferredFoot: 'Destro', overall: 64, nationality: 'Áustria' },
  { idSuffix: 'santiago_colombatto', name: 'Santiago Colombatto', toClubId: 'eu_leg', age: 29, detailedRole: 'VOL', pitchRoleCode: 'VOL', overall: 71, nationality: 'Argentina' },
];

export const DECEMBER_2026_CONSUMED_FREE_AGENT_NAMES = new Set<string>(
  FREE_AGENT_SIGNINGS.map((s) => normPlayerName(s.name))
);

export function normPlayerName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`\-_.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getPositionFromRole(role: DetailedRole): Position {
  if (role === 'GOL') return 'GK';
  if (role === 'ZAG' || role === 'LAT') return 'DF';
  if (role === 'VOL' || role === 'MEI') return 'MF';
  return 'FW';
}

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function getDefaultSpecialSkill(role: DetailedRole, overall: number, seed: number): string {
  const skillsByRole: Record<DetailedRole, string[]> = {
    GOL: ['Reflexos', 'Saída de Gol', 'Defesa de Pênalti', 'Reposição Rápida'],
    ZAG: ['Marcação Firme', 'Jogo Aéreo', 'Desarme Limpo', 'Liderança Defensiva'],
    LAT: ['Cruzamento Preciso', 'Apoio Ofensivo', 'Fôlego', 'Cobertura Rápida'],
    VOL: ['Cão de Guarda', 'Passe Vertical', 'Interceptação', 'Resistência'],
    MEI: ['Visão de Jogo', 'Passe Decisivo', 'Chute de Longe', 'Bola Parada'],
    ATA: ['Finalizador Clínico', 'Drible Curto', 'Faro de Gol', 'Velocista'],
  };
  if (overall < 64 && seed % 3 === 0) return 'Regular';
  const pool = skillsByRole[role];
  return pool[seed % pool.length];
}

function pickAvailableSquadNumber(squad: Player[], role: DetailedRole, seed: number): number {
  const used = new Set(squad.map((p) => p.squadNumber));
  const preferred: number[] =
    role === 'GOL'
      ? [1, 12, 22, 23, 30, 31, 33, 40]
      : role === 'ZAG'
      ? [2, 3, 4, 5, 13, 14, 15, 24, 26, 28, 34]
      : role === 'LAT'
      ? [2, 6, 16, 19, 21, 25, 27, 29, 32]
      : role === 'VOL'
      ? [5, 6, 8, 15, 17, 18, 21, 24, 28, 35]
      : role === 'MEI'
      ? [7, 8, 10, 11, 14, 16, 18, 20, 22, 27, 36]
      : [9, 10, 11, 17, 18, 19, 20, 23, 29, 37, 39];
  for (const num of preferred) {
    if (!used.has(num)) return num;
  }
  for (let n = 1; n <= 99; n++) {
    const candidate = ((n + seed) % 99) + 1;
    if (!used.has(candidate)) return candidate;
  }
  return 99;
}

function buildClubContext(club: Club) {
  return {
    id: club.id,
    division: club.division,
    reputation: club.reputation,
    country: club.country,
    europeanLeagueId: club.europeanLeagueId,
    southAmericanLeagueId: club.southAmericanLeagueId,
    worldLeagueId: club.worldLeagueId,
  };
}

function adaptPlayerEconomicsForClub(player: Player, club: Club): Player {
  const ctx = buildClubContext(club);
  const { marketValue, wage } = recalculatePlayerEconomics(
    player.overall,
    player.age,
    club.division,
    ctx
  );
  const profile = getClubEconomyProfile(ctx);
  const releaseClause = Math.max(
    profile.clauseFloor,
    Math.round((marketValue * (player.overall >= 80 ? 2.4 : 1.9)) / 10_000) * 10_000
  );
  return {
    ...player,
    wage,
    marketValue,
    releaseClause,
    potential: computeRealisticPotential(player.overall, player.age, club.division),
  };
}

function createSignedPlayer(
  id: string,
  name: string,
  detailedRole: DetailedRole,
  overall: number,
  age: number,
  nationality: string,
  club: Club,
  pitchRoleCode?: string,
  preferredFootOverride?: Player['preferredFoot']
): Player {
  const seed = stableHash(`${id}_${name}_${club.id}`);
  const safeOvr = Math.max(48, Math.min(96, Math.round(overall)));
  const safeAge = Math.max(16, Math.min(43, Math.round(age)));
  const squadNumber = pickAvailableSquadNumber(club.squad, detailedRole, seed);
  const ctx = buildClubContext(club);
  const { marketValue, wage } = recalculatePlayerEconomics(safeOvr, safeAge, club.division, ctx);
  const profile = getClubEconomyProfile(ctx);
  const releaseClause = Math.max(
    profile.clauseFloor,
    Math.round((marketValue * (safeOvr >= 80 ? 2.4 : 1.9)) / 10_000) * 10_000
  );
  const contractYears =
    safeAge <= 21 ? 3 + (seed % 2) : safeAge >= 33 ? 1 + (seed % 2) : 2 + (seed % 3);
  const preferredFoot: Player['preferredFoot'] =
    preferredFootOverride ??
    (seed % 11 === 0 ? 'Ambidestro' : seed % 4 === 0 ? 'Canhoto' : 'Destro');

  return {
    id,
    name,
    nationality,
    position: getPositionFromRole(detailedRole),
    detailedRole,
    pitchRoleCode,
    overall: safeOvr,
    age: safeAge,
    condition: 96 + (seed % 5),
    morale: 'Boa',
    wage,
    marketValue,
    releaseClause,
    contractYears,
    preferredFoot,
    specialSkill: getDefaultSpecialSkill(detailedRole, safeOvr, seed),
    matches: 0,
    goals: 0,
    assists: 0,
    yellowCards: 0,
    redCards: 0,
    competitionYellowCards: {},
    competitionRedCards: {},
    suspensions: [],
    isSuspended: false,
    injuryWeeks: 0,
    isStarter: false,
    isSubstitute: false,
    squadNumber,
    ratingAverage: Number((6.5 + Math.min(1.1, Math.max(0, (safeOvr - 62) * 0.035))).toFixed(1)),
    seasonStartOverall: safeOvr,
    potential: computeRealisticPotential(safeOvr, safeAge, club.division),
  };
}

function promoteReplacementIfStarterRemoved(squad: Player[], removed: Player): Player[] {
  if (!removed.isStarter) return squad;
  const currentStarters = squad.filter((p) => p.isStarter).length;
  if (currentStarters >= 11) return squad;

  const candidates = squad
    .filter((p) => !p.isStarter)
    .sort((a, b) => {
      const aSamePos = a.position === removed.position ? 1 : 0;
      const bSamePos = b.position === removed.position ? 1 : 0;
      if (aSamePos !== bSamePos) return bSamePos - aSamePos;
      const aSub = a.isSubstitute ? 1 : 0;
      const bSub = b.isSubstitute ? 1 : 0;
      if (aSub !== bSub) return bSub - aSub;
      return b.overall - a.overall;
    });
  const replacement = candidates[0];
  if (!replacement) return squad;

  return squad.map((p) =>
    p.id === replacement.id
      ? {
          ...p,
          isStarter: true,
          isSubstitute: false,
          pitchSlot: removed.pitchSlot,
        }
      : p
  );
}

function removePlayerFromClub(
  club: Club,
  targetName: string
): { updatedClub: Club; removedPlayer: Player | null } {
  const targetNorm = normPlayerName(targetName);
  const idx = club.squad.findIndex((p) => normPlayerName(p.name) === targetNorm);
  if (idx === -1) return { updatedClub: club, removedPlayer: null };

  const removed = club.squad[idx];
  const remaining = club.squad.filter((_, i) => i !== idx);
  const rebalanced = promoteReplacementIfStarterRemoved(remaining, removed);
  return {
    updatedClub: {
      ...club,
      squad: rebalanced,
    },
    removedPlayer: removed,
  };
}

function hasPlayerByName(club: Club, name: string): boolean {
  const target = normPlayerName(name);
  return club.squad.some((p) => normPlayerName(p.name) === target);
}

function recalcClubOverallSummary(club: Club): Club {
  if (club.squad.length === 0) return club;
  const starters = club.squad.filter((p) => p.isStarter);
  const pool =
    starters.length > 0
      ? starters
      : [...club.squad].sort((a, b) => b.overall - a.overall).slice(0, 11);
  const avg = (items: Player[], fallback: number) =>
    items.length > 0
      ? Math.round(items.reduce((sum, p) => sum + p.overall, 0) / items.length)
      : fallback;

  const overall = avg(pool, 60);
  const attack = avg(
    pool.filter((p) => p.position === 'FW'),
    overall
  );
  const midfield = avg(
    pool.filter((p) => p.position === 'MF'),
    overall
  );
  const defense = avg(
    pool.filter((p) => p.position === 'GK' || p.position === 'DF'),
    overall
  );
  const totalSquadWages = club.squad.reduce((sum, p) => sum + (p.wage || 0), 0);

  return {
    ...club,
    finances: club.finances
      ? {
          ...club.finances,
          weeklyExpenses: totalSquadWages,
        }
      : club.finances,
    ...(club.seasonStartSectorRatings
      ? {
          seasonStartSectorRatings: {
            overall,
            defense,
            midfield,
            attack,
          },
        }
      : {}),
  };
}

export interface December2026TransfersResult {
  clubs: Club[];
  releasedToFreeAgents: Player[];
  consumedFreeAgentIds: Set<string>;
  consumedFreeAgentNames: Set<string>;
  touchedClubIds: Set<string>;
}

export function applyDecember2026TransfersToClubs(
  clubs: Club[],
  freeAgentsSource: Player[] = []
): December2026TransfersResult {
  const clubIndexById = new Map<string, number>();
  for (let i = 0; i < clubs.length; i++) {
    clubIndexById.set(clubs[i].id, i);
  }

  const nextClubs = clubs.slice();
  const touchedClubIds = new Set<string>();
  const releasedToFreeAgents: Player[] = [];
  const consumedFreeAgentIds = new Set<string>();
  const consumedFreeAgentNames = new Set<string>();

  const getClub = (id: string): Club | null => {
    const idx = clubIndexById.get(id);
    return idx === undefined ? null : nextClubs[idx];
  };
  const setClub = (club: Club) => {
    const idx = clubIndexById.get(club.id);
    if (idx === undefined) return;
    nextClubs[idx] = club;
    touchedClubIds.add(club.id);
  };

  // Build lookup of free agents by normalized name
  const freeAgentByNormName = new Map<string, Player>();
  for (const fa of freeAgentsSource) {
    const key = normPlayerName(fa.name);
    if (!freeAgentByNormName.has(key)) {
      freeAgentByNormName.set(key, fa);
    }
  }

  // 1) Club → Club transfers
  for (const spec of CLUB_TO_CLUB_TRANSFERS) {
    const fromClub = getClub(spec.fromClubId);
    const toClub = getClub(spec.toClubId);
    if (!fromClub || !toClub) continue;

    const { updatedClub: updatedFrom, removedPlayer } = removePlayerFromClub(fromClub, spec.name);
    if (removedPlayer) {
      setClub(updatedFrom);
    }

    const destinationName = spec.targetName || spec.name;
    if (hasPlayerByName(toClub, destinationName)) {
      continue;
    }

    if (removedPlayer) {
      const targetRole = spec.detailedRole || removedPlayer.detailedRole;
      const movedBase: Player = {
        ...removedPlayer,
        name: destinationName,
        age: spec.age ?? removedPlayer.age,
        detailedRole: targetRole,
        position: getPositionFromRole(targetRole),
        nationality: spec.nationality || removedPlayer.nationality,
        isStarter: false,
        isSubstitute: false,
        pitchSlot: undefined,
        squadNumber: pickAvailableSquadNumber(
          toClub.squad,
          targetRole,
          stableHash(`${removedPlayer.id}_${toClub.id}`)
        ),
        matches: 0,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        competitionYellowCards: {},
        competitionRedCards: {},
        suspensions: [],
        isSuspended: false,
        injuryWeeks: 0,
      };
      const movedPlayer = adaptPlayerEconomicsForClub(movedBase, toClub);
      setClub({
        ...toClub,
        squad: [...toClub.squad, movedPlayer],
      });
    }
  }

  // 2) Free Agents → In-game Clubs
  for (const spec of FREE_AGENT_SIGNINGS) {
    const toClub = getClub(spec.toClubId);
    if (!toClub) continue;
    const key = normPlayerName(spec.name);
    const sourceFa = freeAgentByNormName.get(key);
    if (sourceFa) {
      consumedFreeAgentIds.add(sourceFa.id);
    }
    consumedFreeAgentNames.add(key);

    if (hasPlayerByName(toClub, spec.name)) {
      continue;
    }

    const signedPlayer = sourceFa
      ? adaptPlayerEconomicsForClub(
          {
            ...sourceFa,
            age: spec.age,
            detailedRole: spec.detailedRole,
            position: getPositionFromRole(spec.detailedRole),
            nationality: sourceFa.nationality || spec.nationality,
            isStarter: false,
            isSubstitute: false,
            pitchSlot: undefined,
            squadNumber: pickAvailableSquadNumber(
              toClub.squad,
              spec.detailedRole,
              stableHash(`${sourceFa.id}_${toClub.id}`)
            ),
          },
          toClub
        )
      : createSignedPlayer(
          `dec2026_fa_${spec.toClubId}_${key.replace(/\s+/g, '_')}`,
          spec.name,
          spec.detailedRole,
          spec.overall,
          spec.age,
          spec.nationality,
          toClub
        );

    setClub({
      ...toClub,
      squad: [...toClub.squad, signedPlayer],
    });
  }

  // 3A) Retirements (remove from origin club only)
  for (const spec of RETIREMENTS) {
    const fromClub = getClub(spec.fromClubId);
    if (!fromClub) continue;
    const { updatedClub, removedPlayer } = removePlayerFromClub(fromClub, spec.name);
    if (removedPlayer) {
      setClub(updatedClub);
    }
  }

  // 3B) Releases (remove from origin club & add to Free Agents)
  for (const spec of RELEASES_TO_FREE_AGENTS) {
    const fromClub = getClub(spec.fromClubId);
    if (!fromClub) continue;
    const { updatedClub, removedPlayer } = removePlayerFromClub(fromClub, spec.name);
    if (removedPlayer) {
      setClub(updatedClub);
      const targetDiv: Division =
        removedPlayer.overall >= 76
          ? 'A'
          : removedPlayer.overall >= 70
          ? 'B'
          : removedPlayer.overall >= 62
          ? 'C'
          : 'EST';
      const nat = removedPlayer.nationality || fromClub.country || 'Brasil';
      const age = spec.age ?? removedPlayer.age;
      const { marketValue, wage } = recalculatePlayerEconomics(
        removedPlayer.overall,
        age,
        targetDiv,
        { division: targetDiv, country: nat }
      );
      releasedToFreeAgents.push({
        ...removedPlayer,
        id: `fa_dec2026_${normPlayerName(removedPlayer.name).replace(/\s+/g, '_')}`,
        age,
        wage,
        marketValue,
        isStarter: false,
        isSubstitute: false,
        pitchSlot: undefined,
        contractYears: 1,
        matches: 0,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
        competitionYellowCards: {},
        competitionRedCards: {},
        suspensions: [],
        isSuspended: false,
      });
    }
  }

  // 3C) Loans out to non-game clubs (remove from origin club only)
  for (const spec of EXTERNAL_LOANS_OUT) {
    const fromClub = getClub(spec.fromClubId);
    if (!fromClub) continue;
    const { updatedClub, removedPlayer } = removePlayerFromClub(fromClub, spec.name);
    if (removedPlayer) {
      setClub(updatedClub);
    }
  }

  // 3D) Remove invalid/non-existent players from specific clubs
  for (const spec of REMOVED_INVALID_PLAYERS) {
    const fromClub = getClub(spec.fromClubId);
    if (!fromClub) continue;
    const { updatedClub, removedPlayer } = removePlayerFromClub(fromClub, spec.name);
    if (removedPlayer) {
      setClub(updatedClub);
    }
  }

  // 4) New signings into in-game clubs
  for (const spec of NEW_SIGNINGS) {
    const toClub = getClub(spec.toClubId);
    if (!toClub) continue;
    if (hasPlayerByName(toClub, spec.name)) continue;

    const createdPlayer = createSignedPlayer(
      `dec2026_${spec.toClubId}_${spec.idSuffix}`,
      spec.name,
      spec.detailedRole,
      spec.overall,
      spec.age,
      spec.nationality,
      toClub,
      spec.pitchRoleCode,
      spec.preferredFoot
    );
    const signedPlayer: Player =
      spec.injuryWeeks && spec.injuryWeeks > 0
        ? {
            ...createdPlayer,
            injuryWeeks: spec.injuryWeeks,
            injuryDetails: spec.injuryDetails,
          }
        : createdPlayer;
    setClub({
      ...toClub,
      squad: [...toClub.squad, signedPlayer],
    });
  }

  // Atualiza técnico oficial do Goiás EC
  const goiClub = getClub('goi');
  if (goiClub && goiClub.managerName !== 'Roger Silva') {
    setClub({
      ...goiClub,
      managerName: 'Roger Silva',
    });
  }

  // Ajusta função/nome pontuais no elenco do Liverpool FC Montevideo (liv_uy)
  const livClub = getClub('liv_uy');
  if (livClub) {
    let livChanged = false;
    const adjustedSquad = livClub.squad.map((p) => {
      const nk = normPlayerName(p.name);
      if (nk === 'thiago brizuela' && p.detailedRole !== 'ATA') {
        livChanged = true;
        return {
          ...p,
          detailedRole: 'ATA' as DetailedRole,
          position: getPositionFromRole('ATA'),
          pitchRoleCode: 'PD',
        };
      }
      if (nk === 'santiago milao' && p.name !== 'Santiago Milano') {
        livChanged = true;
        return { ...p, name: 'Santiago Milano' };
      }
      return p;
    });
    if (livChanged) {
      setClub({ ...livClub, squad: adjustedSquad });
    }
  }

  // Recalculate summary ratings/wages for touched clubs
  for (const clubId of touchedClubIds) {
    const idx = clubIndexById.get(clubId);
    if (idx !== undefined) {
      nextClubs[idx] = recalcClubOverallSummary(nextClubs[idx]);
    }
  }

  return {
    clubs: nextClubs,
    releasedToFreeAgents,
    consumedFreeAgentIds,
    consumedFreeAgentNames,
    touchedClubIds,
  };
}

export function applyDecember2026TransfersToFreeAgents(
  freeAgents: Player[],
  clubsAfter: Club[],
  releasedToFreeAgents: Player[],
  consumedFreeAgentIds: Set<string>,
  consumedFreeAgentNames: Set<string> = DECEMBER_2026_CONSUMED_FREE_AGENT_NAMES
): Player[] {
  const clubPlayerIds = new Set<string>();
  const clubPlayerNormNames = new Set<string>();
  for (const club of clubsAfter) {
    for (const p of club.squad || []) {
      clubPlayerIds.add(p.id);
      clubPlayerNormNames.add(normPlayerName(p.name));
    }
  }

  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const result: Player[] = [];

  for (const fa of freeAgents) {
    const norm = normPlayerName(fa.name);
    if (consumedFreeAgentIds.has(fa.id)) continue;
    if (consumedFreeAgentNames.has(norm)) continue;
    if (clubPlayerIds.has(fa.id)) continue;
    if (seenIds.has(fa.id) || seenNames.has(norm)) continue;
    seenIds.add(fa.id);
    seenNames.add(norm);
    result.push(fa);
  }

  for (const released of releasedToFreeAgents) {
    const norm = normPlayerName(released.name);
    if (consumedFreeAgentNames.has(norm)) continue;
    if (clubPlayerIds.has(released.id)) continue;
    if (seenIds.has(released.id) || seenNames.has(norm)) continue;
    seenIds.add(released.id);
    seenNames.add(norm);
    result.push(released);
  }

  return result;
}

export function applyInvalidPlayersCleanup(clubs: Club[]): Club[] {
  const targetClubIds = new Set(REMOVED_INVALID_PLAYERS.map((s) => s.fromClubId));
  let changed = false;
  const next = clubs.map((club) => {
    if (!targetClubIds.has(club.id)) return club;
    let current = club;
    let clubChanged = false;
    for (const spec of REMOVED_INVALID_PLAYERS) {
      if (spec.fromClubId !== club.id) continue;
      const { updatedClub, removedPlayer } = removePlayerFromClub(current, spec.name);
      if (removedPlayer) {
        current = updatedClub;
        clubChanged = true;
      }
    }
    if (!clubChanged) return club;
    changed = true;
    return recalcClubOverallSummary(current);
  });
  return changed ? next : clubs;
}

// Preserva o overall e potencial reais exatos dos jogadores transferidos no Lote 3
// quando a tabela de overalls de origem (ou o nivelamento de clubes menores) rodaria depois da transferência.
const PINNED_BATCH3_OVERALLS_BY_CLUB: Record<
  string,
  ReadonlyArray<readonly [string, number, number, number]>
> = {
  bah: [['Wagner Leonardo', 73, 75, 27]],
  cap: [['Luan Cândido', 72, 74, 25]],
  crb: [['Robert Santos', 67, 77, 23]],
  vil: [
    ['Rafael Santos', 66, 66, 28],
    ['Fabinho', 67, 67, 26],
  ],
  wl_rus_krs: [['Adu Ares', 67, 73, 25]],
  wl_mex_mty: [['Julián Araújo', 74, 79, 25]],
  eu_ovi: [['Juan Carlos Arana', 70, 77, 26]],
  eu_lev: [['Dominik Prpić', 73, 83, 22]],
  eve_cl: [['Maximiliano Falcón', 67, 70, 29]],
  wl_mex_nec: [
    ['Salvador Reyes', 66, 68, 28],
    ['Jean', 71, 71, 31],
  ],
  wl_uae_kho: [['Marouan Azarkan', 72, 76, 25]],
  shu: [['Marlon Ruidías', 67, 69, 27]],
  per_moq: [['Gu-rum Choi', 65, 67, 28]],
  arg_arj: [['Fernando Martínez', 64, 68, 26]],
  wl_mex_jua: [['Kevin Silva', 67, 73, 23]],
  goi: [
    ['Ezequiel', 63, 70, 23],
    ['Murillo', 60, 71, 20],
    ['Fábio Alemão', 66, 66, 30],
    ['Danilo Cunha', 59, 71, 19],
    ['Julio César', 61, 71, 21],
    ['Rodrigo Soares', 67, 67, 34],
    ['Murilo Camara', 60, 71, 20],
    ['Igor Cariús', 68, 68, 33],
    ['Luiz Felipe', 66, 66, 33],
    ['Moraes Jr', 66, 67, 29],
    ['Jean Lucas', 64, 64, 31],
    ['Baldória', 61, 71, 21],
    ['Juninho', 65, 65, 39],
    ['Jean Carlos', 61, 71, 21],
    ['Vitor Fonseca', 61, 71, 21],
    ['Patrick de Paula', 69, 72, 27],
    ['Lucas Rodrigues', 70, 81, 19],
    ['Kadu Sousa', 64, 69, 24],
    ['Halerrandrio', 63, 74, 20],
    ['Pedrinho', 63, 72, 22],
  ],
  liv_uy: [['Franco Nicola', 70, 77, 24]],
  // Lote 10 (Dezembro 2026)
  bot: [
    ['Ademir', 72, 73, 31],
    ['Gastón Benedetti', 74, 77, 25],
  ],
  wl_chn_shs: [['Marco Rente', 68, 68, 29]],
  sa_chi2_cobreloa: [['Marco Collao', 68, 69, 28]],
  wl_uzb_nav: [
    ['Sharof Mukhitdinov', 64, 64, 29],
    ['Khozhimat Erkinov', 66, 70, 25],
  ],
  // Lote 11 (Janeiro 2027)
  cru: [['Vitinho', 76, 77, 27]],
  sao: [['Patrick', 69, 71, 27]],
  wl_jpn_shm: [['João Victor', 73, 73, 29]],
  wl_mex_ate: [
    ['Álvaro López', 67, 68, 28],
    ['Augusto Aguirre', 65, 67, 27],
  ],
  eu_fcu: [['Davie Selke', 72, 72, 31]],
  eu_bas: [['Arda Ünyay', 65, 76, 19]],
  eu_bsc: [['Max Moerstedt', 69, 80, 20]],
  eu_ksv: [['Luca Kerber', 68, 73, 24]],
  eu_d98: [['Cedric Teuchert', 70, 70, 29]],
  eu_cad: [['Álex Pozo', 69, 70, 27]],
  eu_sco: [['Faitout Maouassa', 71, 72, 28]],
  eu_cha: [['Solly March', 71, 71, 32]],
  eu_leg: [['Santiago Colombatto', 71, 72, 29]],
  sp_nor: [['Breno Herculano', 64, 65, 27]],
  nac: [['Cristian Olivera', 74, 78, 24]],
  pen: [['Eduardo Agüero', 69, 75, 22]],
};

const PINNED_GOIAS_ROLES_AND_VALUES: Record<
  string,
  { role?: DetailedRole; pitchRoleCode?: string; marketValue?: number }
> = {
  'julio cesar': { role: 'ZAG', pitchRoleCode: 'ZAG' },
  'rodrigo soares': { role: 'LAT', pitchRoleCode: 'LD', marketValue: 625_000 },
  'luiz felipe': { role: 'ZAG', pitchRoleCode: 'ZAG', marketValue: 250_000 },
  'moraes jr': { role: 'LAT', pitchRoleCode: 'LE', marketValue: 325_000 },
  'jean lucas': { role: 'MEI', pitchRoleCode: 'MC', marketValue: 150_000 },
  juninho: { role: 'VOL', pitchRoleCode: 'VOL', marketValue: 25_000 },
  'patrick de paula': { role: 'VOL', pitchRoleCode: 'VOL', marketValue: 1_500_000 },
  'lucas rodrigues': { role: 'MEI', pitchRoleCode: 'MEI', marketValue: 3_600_000 },
  pedrinho: { role: 'ATA', pitchRoleCode: 'PD' },
};

const PINNED_LIV_UY_ROLES: Record<string, { role: DetailedRole; pitchRoleCode?: string }> = {
  'franco nicola': { role: 'ATA', pitchRoleCode: 'PD' },
};

const PINNED_BATCH10_ROLES: Record<string, Record<string, { role: DetailedRole; pitchRoleCode?: string }>> = {
  wl_chn_shs: {
    'marco rente': { role: 'ZAG', pitchRoleCode: 'ZAG' },
  },
  wl_uzb_nav: {
    'khozhimat erkinov': { role: 'ATA', pitchRoleCode: 'PE' },
    'sharof mukhitdinov': { role: 'MEI', pitchRoleCode: 'MEI' },
  },
  wl_jpn_shm: {
    'joao victor': { role: 'ZAG', pitchRoleCode: 'ZAG' },
  },
  sao: {
    patrick: { role: 'ZAG', pitchRoleCode: 'ZAG' },
  },
};

export function applyDecember2026TransferredOveralls(clubs: Club[]): Club[] {
  let anyChanged = false;
  const nextClubs = clubs.map((club) => {
    const tuples = PINNED_BATCH3_OVERALLS_BY_CLUB[club.id];
    if (!tuples || tuples.length === 0) return club;

    let clubChanged = false;
    const isGoi = club.id === 'goi';
    const isLiv = club.id === 'liv_uy';
    const batch10Roles = PINNED_BATCH10_ROLES[club.id];
    const updatedSquad = club.squad.map((p) => {
      const nk = normPlayerName(p.name);
      const match = tuples.find(
        ([name, , , age]) => normPlayerName(name) === nk && Math.abs((p.age || 0) - age) <= 2
      );
      if (!match) return p;
      const safeOvr = Math.max(46, Math.min(96, Math.round(match[1])));
      const safePot = Math.max(safeOvr, Math.min(97, Math.round(match[2])));
      const goiPin = isGoi ? PINNED_GOIAS_ROLES_AND_VALUES[nk] : undefined;
      const livPin = isLiv ? PINNED_LIV_UY_ROLES[nk] : undefined;
      const batch10Pin = batch10Roles?.[nk];
      const targetRole = goiPin?.role ?? livPin?.role ?? batch10Pin?.role ?? p.detailedRole;
      const targetPos = getPositionFromRole(targetRole);
      const targetPitch = goiPin?.pitchRoleCode ?? livPin?.pitchRoleCode ?? batch10Pin?.pitchRoleCode ?? p.pitchRoleCode;
      const targetMv = goiPin?.marketValue;

      if (
        p.overall === safeOvr &&
        p.potential === safePot &&
        p.seasonStartOverall === safeOvr &&
        p.detailedRole === targetRole &&
        p.position === targetPos &&
        p.pitchRoleCode === targetPitch &&
        (targetMv === undefined || p.marketValue === targetMv)
      ) {
        return p;
      }
      clubChanged = true;
      const adapted = adaptPlayerEconomicsForClub(
        {
          ...p,
          detailedRole: targetRole,
          position: targetPos,
          pitchRoleCode: targetPitch,
          overall: safeOvr,
          seasonStartOverall: safeOvr,
          potential: safePot,
        },
        club
      );
      return {
        ...adapted,
        potential: safePot,
        ...(targetMv !== undefined ? { marketValue: targetMv } : {}),
      };
    });

    if (!clubChanged) return club;
    anyChanged = true;
    return recalcClubOverallSummary({
      ...club,
      squad: updatedSquad,
    });
  });

  return anyChanged ? nextClubs : clubs;
}

