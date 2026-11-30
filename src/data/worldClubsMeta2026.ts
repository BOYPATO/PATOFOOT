import { Division, SouthAmericanLeagueId, WorldLeagueId } from '../types/game';

export type NonEuClubMetaTuple = [
  string, // id
  string, // name
  string, // shortName
  string, // initials
  string, // state
  Division, // division
  SouthAmericanLeagueId | WorldLeagueId | null, // subLeagueId
  number, // reputation (1..5)
  string, // country
  string, // primaryColor
  string, // secondaryColor
  string, // textColor
  string, // stadiumName
  number, // capacity
  string, // managerName
];

export const BRAZIL_SERIES_A_B_C_META: NonEuClubMetaTuple[] = [
  // === SÉRIE A (20) ===
  ['fla', 'CR Flamengo', 'Flamengo', 'FLA', 'RJ', 'A', null, 5, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Maracanã', 78838, 'Filipe Luís'],
  ['pal', 'SE Palmeiras', 'Palmeiras', 'PAL', 'SP', 'A', null, 5, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Allianz Parque', 43713, 'Abel Ferreira'],
  ['bot', 'Botafogo FR', 'Botafogo', 'BOT', 'RJ', 'A', null, 5, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Nilton Santos', 46931, 'Renato Paiva'],
  ['cam', 'Atlético Mineiro', 'Atlético-MG', 'CAM', 'MG', 'A', null, 5, 'Brasil', '#18181b', '#ffffff', '#ffffff', 'Arena MRV', 46000, 'Cuca'],
  ['int', 'SC Internacional', 'Internacional', 'INT', 'RS', 'A', null, 5, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Beira-Rio', 50842, 'Roger Machado'],
  ['sao', 'São Paulo FC', 'São Paulo', 'SAO', 'SP', 'A', null, 5, 'Brasil', '#dc2626', '#111111', '#ffffff', 'MorumBIS', 66795, 'Luis Zubeldía'],
  ['cor', 'SC Corinthians', 'Corinthians', 'COR', 'SP', 'A', null, 5, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Neo Química Arena', 48905, 'Ramón Díaz'],
  ['cru', 'Cruzeiro EC', 'Cruzeiro', 'CRU', 'MG', 'A', null, 4, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Mineirão', 61927, 'Leonardo Jardim'],
  ['bah', 'EC Bahia', 'Bahia', 'BAH', 'BA', 'A', null, 4, 'Brasil', '#2563eb', '#dc2626', '#ffffff', 'Arena Fonte Nova', 47915, 'Rogério Ceni'],
  ['flu', 'Fluminense FC', 'Fluminense', 'FLU', 'RJ', 'A', null, 4, 'Brasil', '#7f1d1d', '#15803d', '#ffffff', 'Maracanã', 78838, 'Mano Menezes'],
  ['gre', 'Grêmio FBPA', 'Grêmio', 'GRE', 'RS', 'A', null, 4, 'Brasil', '#0284c7', '#111111', '#ffffff', 'Arena do Grêmio', 55662, 'Gustavo Quinteros'],
  ['vas', 'CR Vasco da Gama', 'Vasco', 'VAS', 'RJ', 'A', null, 4, 'Brasil', '#111111', '#ffffff', '#ffffff', 'São Januário', 21880, 'Fábio Carille'],
  ['san', 'Santos FC', 'Santos', 'SAN', 'SP', 'A', null, 4, 'Brasil', '#ffffff', '#111111', '#0f172a', 'Vila Belmiro', 16068, 'Pedro Caixinha'],
  ['cap', 'Athletico Paranaense', 'Athletico-PR', 'CAP', 'PR', 'A', null, 4, 'Brasil', '#b91c1c', '#111111', '#ffffff', 'Ligga Arena', 42372, 'Maurício Barbieri'],
  ['rbb', 'Red Bull Bragantino', 'RB Bragantino', 'RBB', 'SP', 'A', null, 4, 'Brasil', '#e11d48', '#ffffff', '#ffffff', 'Nabi Abi Chedid', 15010, 'Fernando Seabra'],
  ['vit', 'EC Vitória', 'Vitória', 'VIT', 'BA', 'A', null, 3, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Barradão', 30793, 'Thiago Carpini'],
  ['cfc', 'Coritiba FC', 'Coritiba', 'CFC', 'PR', 'A', null, 3, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Couto Pereira', 40502, 'Mozart'],
  ['mir', 'Mirassol FC', 'Mirassol', 'MIR', 'SP', 'A', null, 3, 'Brasil', '#facc15', '#15803d', '#0f172a', 'Maião', 15000, 'Eduardo Barroca'],
  ['rem', 'Clube do Remo', 'Remo', 'REM', 'PA', 'A', null, 3, 'Brasil', '#1e3a8a', '#ffffff', '#ffffff', 'Baenão', 13792, 'Rodrigo Santana'],
  ['cha', 'Associação Chapecoense', 'Chapecoense', 'CHA', 'SC', 'A', null, 3, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Arena Condá', 20089, 'Gilmar Dal Pozzo'],

  // === SÉRIE B (20) ===
  ['for', 'Fortaleza EC', 'Fortaleza', 'FOR', 'CE', 'B', null, 4, 'Brasil', '#1d4ed8', '#dc2626', '#ffffff', 'Arena Castelão', 63903, 'Juan Pablo Vojvoda'],
  ['cea', 'Ceará SC', 'Ceará', 'CEA', 'CE', 'B', null, 3, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Arena Castelão', 63903, 'Léo Condé'],
  ['spo', 'Sport Recife', 'Sport', 'SPO', 'PE', 'B', null, 3, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Ilha do Retiro', 26418, 'Pepa'],
  ['juv', 'EC Juventude', 'Juventude', 'JUV', 'RS', 'B', null, 3, 'Brasil', '#16a34a', '#ffffff', '#ffffff', 'Alfredo Jaconi', 19924, 'Fábio Matias'],
  ['mga', 'Maringá FC', 'Maringá', 'MGA', 'PR', 'B', null, 3, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Willie Davids', 16226, 'Jorge Castilho'],
  ['goi', 'Goiás EC', 'Goiás', 'GOI', 'GO', 'B', null, 3, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Hailé Pinheiro', 14450, 'Jair Ventura'],
  ['cui', 'Cuiabá EC', 'Cuiabá', 'CUI', 'MT', 'B', null, 3, 'Brasil', '#eab308', '#15803d', '#0f172a', 'Arena Pantanal', 42968, 'Bernardo Franco'],
  ['cri', 'Criciúma EC', 'Criciúma', 'CRI', 'SC', 'B', null, 3, 'Brasil', '#facc15', '#111111', '#0f172a', 'Heriberto Hülse', 19225, 'Zé Ricardo'],
  ['acg', 'Atlético Goianiense', 'Atlético-GO', 'ACG', 'GO', 'B', null, 3, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Antônio Accioly', 12500, 'Rafael Guanaes'],
  ['nov', 'Grêmio Novorizontino', 'Novorizontino', 'NOV', 'SP', 'B', null, 3, 'Brasil', '#facc15', '#111111', '#0f172a', 'Jorjão', 12398, 'Eduardo Baptista'],
  ['afe', 'Ferroviária SP', 'Ferroviária', 'AFE', 'SP', 'B', null, 3, 'Brasil', '#7f1d1d', '#ffffff', '#ffffff', 'Fonte Luminosa', 20950, 'Vinícius Bergantin'],
  ['vil', 'Vila Nova FC', 'Vila Nova', 'VIL', 'GO', 'B', null, 3, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Onésio Brasileiro Alvarenga', 11788, 'Rafael Lacerda'],
  ['crb', 'CRB', 'CRB', 'CRB', 'AL', 'B', null, 3, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Rei Pelé', 17126, 'Umberto Louzer'],
  ['ope', 'Operário Ferroviário', 'Operário-PR', 'OPE', 'PR', 'B', null, 3, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Germano Krüger', 10632, 'Bruno Pivetti'],
  ['lim', 'AA Internacional de Limeira', 'Inter de Limeira', 'LIM', 'SP', 'B', null, 2, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Limeirão', 18000, 'Felipe Conceição'],
  ['nau', 'Clube Náutico Capibaribe', 'Náutico', 'NAU', 'PE', 'B', null, 3, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Aflitos', 20856, 'Marquinhos Santos'],
  ['stc', 'Santa Cruz FC', 'Santa Cruz', 'STC', 'PE', 'B', null, 3, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Arruda', 60044, 'Itamar Schülle'],
  ['bsp', 'Botafogo-SP', 'Botafogo-SP', 'BSP', 'SP', 'B', null, 2, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Santa Cruz', 29292, 'Márcio Zanardi'],
  ['sbe', 'São Bernardo FC', 'São Bernardo', 'SBE', 'SP', 'B', null, 2, 'Brasil', '#facc15', '#111111', '#0f172a', '1º de Maio', 15159, 'Ricardo Catalá'],
  ['ath', 'Athletic Club', 'Athletic-MG', 'ATH', 'MG', 'B', null, 2, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Arena Sicredi', 6000, 'Roger Silva'],

  // === SÉRIE C (24 clubes — 46 rodadas + Playoff de Acesso 4º ao 7º) ===
  ['ube', 'Uberlândia EC', 'Uberlândia', 'UBE', 'MG', 'C', null, 2, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Parque do Sabiá', 53350, 'Paulo Roberto Santos'],
  ['asa', 'ASA de Arapiraca', 'ASA', 'ASA', 'AL', 'C', null, 2, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Fumeirão', 15332, 'Ranielle Ribeiro'],
  ['abc', 'ABC FC', 'ABC', 'ABC', 'RN', 'C', null, 2, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Frasqueirão', 18000, 'Evaristo Piza'],
  ['gam', 'SE Gama', 'Gama', 'GAM', 'DF', 'C', null, 2, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Bezerrão', 20310, 'Glauber Ramos'],
  ['gtb', 'Goiatuba EC', 'Goiatuba', 'GTB', 'GO', 'C', null, 2, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Divino Garcia Rosa', 10000, 'Felipe Moreira'],
  ['nam', 'Nacional FC', 'Nacional-AM', 'NAM', 'AM', 'C', null, 2, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Arena da Amazônia', 44000, 'Cléber Gaúcho'],
  ['itu', 'Ituano FC', 'Ituano', 'ITU', 'SP', 'C', null, 2, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Novelli Júnior', 18560, 'Mazola Júnior'],
  ['vre', 'Volta Redonda FC', 'Volta Redonda', 'VRE', 'RJ', 'C', null, 2, 'Brasil', '#facc15', '#111111', '#0f172a', 'Raulino de Oliveira', 18230, 'Rogério Corrêa'],
  ['ypi', 'Ypiranga FC', 'Ypiranga-RS', 'YPI', 'RS', 'C', null, 2, 'Brasil', '#facc15', '#15803d', '#0f172a', 'Colosso da Lagoa', 22000, 'Matheus Costa'],
  ['gua', 'Guarani FC', 'Guarani', 'GUA', 'SP', 'C', null, 3, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Brinco de Ouro', 29130, 'Maurício Souza'],
  ['fig', 'Figueirense FC', 'Figueirense', 'FIG', 'SC', 'C', null, 2, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Orlando Scarpelli', 19584, 'Thiago Carvalho'],
  ['mar', 'Maranhão AC', 'Maranhão', 'MAR', 'MA', 'C', null, 2, 'Brasil', '#1d4ed8', '#dc2626', '#ffffff', 'Castelão-MA', 40149, 'Flávio Araújo'],
  ['ama', 'Amazonas FC', 'Amazonas', 'AMA', 'AM', 'C', null, 2, 'Brasil', '#facc15', '#111111', '#0f172a', 'Arena da Amazônia', 44000, 'Aderbal Lana'],
  ['cax', 'SER Caxias do Sul', 'Caxias', 'CAX', 'RS', 'C', null, 2, 'Brasil', '#7f1d1d', '#1d4ed8', '#ffffff', 'Centenário', 22132, 'Luizinho Vieira'],
  ['bar', 'Barra FC', 'Barra-SC', 'BAR', 'SC', 'C', null, 2, 'Brasil', '#0284c7', '#111111', '#ffffff', 'Arena Barra', 6000, 'Eduardo Souza'],
  ['ana', 'Anápolis FC', 'Anápolis', 'ANA', 'GO', 'C', null, 2, 'Brasil', '#dc2626', '#1d4ed8', '#ffffff', 'Jonas Duarte', 14400, 'Ângelo Luiz'],
  ['bpb', 'Botafogo-PB', 'Botafogo-PB', 'BPB', 'PB', 'C', null, 2, 'Brasil', '#111111', '#dc2626', '#ffffff', 'Almeidão', 25770, 'João Burse'],
  ['flo', 'Floresta EC', 'Floresta', 'FLO', 'CE', 'C', null, 2, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Presidente Vargas', 20262, 'Marcelo Chamusca'],
  ['pay', 'Paysandu SC', 'Paysandu', 'PAY', 'PA', 'C', null, 3, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Curuzu', 16200, 'Luizinho Lopes'],
  ['bru', 'Brusque FC', 'Brusque', 'BRU', 'SC', 'C', null, 2, 'Brasil', '#facc15', '#15803d', '#0f172a', 'Augusto Bauer', 5000, 'Filipe Gouveia'],
  ['pon', 'AA Ponte Preta', 'Ponte Preta', 'PON', 'SP', 'C', null, 3, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Moisés Lucarelli', 17728, 'Alberto Valentim'],
  ['ame', 'América Mineiro', 'América-MG', 'AME', 'MG', 'C', null, 3, 'Brasil', '#15803d', '#111111', '#ffffff', 'Independência', 23018, 'William Batista'],
  ['lon', 'Londrina EC', 'Londrina', 'LON', 'PR', 'C', null, 2, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Estádio do Café', 30000, 'Claudinei Oliveira'],
  ['ava', 'Avaí FC', 'Avaí', 'AVA', 'SC', 'C', null, 3, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Ressacada', 17800, 'Enderson Moreira'],
];

export const BRAZIL_SERIE_D_META: NonEuClubMetaTuple[] = [
  // === NORTE (20 clubes oficiais CBF 2027) ===
  // Acre (3)
  ['est_ac_hum', 'SC Humaitá', 'Humaitá', 'HUM', 'AC', 'D', null, 1, 'Brasil', '#15803d', '#facc15', '#ffffff', 'Arena da Floresta', 13700, 'Kinho'],
  ['rba', 'Rio Branco FC', 'Rio Branco-AC', 'RBA', 'AC', 'D', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Arena da Floresta', 13700, 'Vaguinho Santos'],
  ['ac_scr', 'Santa Cruz EC-AC', 'Santa Cruz-AC', 'SCA', 'AC', 'D', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Arena da Floresta', 13700, 'Sandro Resende'],
  // Rondônia (3)
  ['est_ro_gua', 'Guaporé FC', 'Guaporé', 'GUA', 'RO', 'D', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Cassolão', 3000, 'Carlos'],
  ['pve', 'Porto Velho EC', 'Porto Velho', 'PVE', 'RO', 'D', null, 1, 'Brasil', '#facc15', '#15803d', '#0f172a', 'Aluizão', 7000, 'Paulo Eduardo'],
  ['est_ro_ari', 'Rondoniense SC', 'Rondoniense', 'RON', 'RO', 'D', null, 1, 'Brasil', '#0284c7', '#15803d', '#ffffff', 'Aluizão', 7000, 'Luciano'],
  // Amazonas (2)
  ['est_am_pri', 'Manauara EC', 'Manauara', 'MNR', 'AM', 'D', null, 2, 'Brasil', '#ea580c', '#111111', '#ffffff', 'Ismael Benigno', 10451, 'Marcelo Vilar'],
  ['man', 'Manaus FC', 'Manaus', 'MAN', 'AM', 'D', null, 2, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Arena da Amazônia', 44000, 'Júlio César Nunes'],
  // Roraima (3)
  ['est_rr_bar', 'Baré EC', 'Baré', 'BAR', 'RR', 'D', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Canarinho', 4556, 'Walter'],
  ['est_rr_gas', 'GAS', 'GAS', 'GAS', 'RR', 'D', null, 1, 'Brasil', '#facc15', '#1d4ed8', '#0f172a', 'Canarinho', 4556, 'Emerson'],
  ['srr', 'São Raimundo-RR', 'São Raimundo-RR', 'SRR', 'RR', 'D', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Canarinho', 4556, 'Chiquinho Viana'],
  // Amapá (3)
  ['est_ap_san', 'Santos-AP', 'Santos-AP', 'SAP', 'AP', 'D', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Zerão', 13680, 'Edson'],
  ['ap_sjo', 'SE São José-AP', 'São José-AP', 'SJA', 'AP', 'D', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Zerão', 13680, 'Rodrigo Santos'],
  ['est_ap_tre', 'Trem DC', 'Trem', 'TRE', 'AP', 'D', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Zerão', 13680, 'Sandro Macapá'],
  // Pará (4)
  ['agm', 'Águia de Marabá FC', 'Águia de Marabá', 'AGM', 'PA', 'D', null, 2, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Zinho de Oliveira', 5000, 'Sílvio Criciúma'],
  ['cmt', 'Cametá SC', 'Cametá', 'CMT', 'PA', 'D', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Parque do Bacurau', 10230, 'Rodrigo Reis'],
  ['cst', 'Castanhal EC', 'Castanhal', 'CST', 'PA', 'D', null, 1, 'Brasil', '#facc15', '#111111', '#0f172a', 'Modelão', 7500, 'Cacaio'],
  ['tun', 'Tuna Luso Brasileira', 'Tuna Luso', 'TUN', 'PA', 'D', null, 2, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Souza', 6000, 'Ignácio Neto'],
  // Tocantins (2)
  ['toc', 'Tocantinópolis EC', 'Tocantinópolis', 'TOC', 'TO', 'D', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Ribeirão', 8000, 'Jairo Nascimento'],
  ['est_to_uni', 'União Carmolandense', 'União-TO', 'UTO', 'TO', 'D', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Mirandão', 10000, 'Léo Goiano'],

  // === NORDESTE (29 clubes oficiais CBF 2027) ===
  // Maranhão (3)
  ['est_ma_iad', 'IAPE', 'IAPE', 'IAP', 'MA', 'D', null, 1, 'Brasil', '#1d4ed8', '#facc15', '#ffffff', 'Castelão-MA', 40149, 'Arlindo'],
  ['est_ma_imp', 'Imperatriz', 'Imperatriz', 'IMP', 'MA', 'D', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Frei Epifânio', 10000, 'Júnior Amorim'],
  ['sam', 'Sampaio Corrêa FC', 'Sampaio Corrêa', 'SAM', 'MA', 'D', null, 2, 'Brasil', '#15803d', '#dc2626', '#ffffff', 'Castelão-MA', 40149, 'Arlindo Maracanã'],
  // Piauí (4)
  ['alt', 'AA Altos', 'Altos', 'ALT', 'PI', 'D', null, 2, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Albertão', 44200, 'Francisco Diá'],
  ['est_pi_cap', 'Atlético Piauiense', 'Atlético-PI', 'API', 'PI', 'D', null, 1, 'Brasil', '#facc15', '#111111', '#0f172a', 'Albertão', 44200, 'Washington Luiz'],
  ['pi_flu', 'Fluminense EC-PI', 'Fluminense-PI', 'FPI', 'PI', 'D', null, 1, 'Brasil', '#7f1d1d', '#15803d', '#ffffff', 'Albertão', 44200, 'Marcinho Guerreiro'],
  ['pi_pia', 'Piauí EC', 'Piauí', 'PIA', 'PI', 'D', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Albertão', 44200, 'Roberto Fernandes'],
  // Ceará (4)
  ['fer', 'Ferroviário AC', 'Ferroviário', 'FER', 'CE', 'D', null, 2, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Presidente Vargas', 20262, 'Tiago Zorro'],
  ['est_ce_hcr', 'Horizonte FC', 'Horizonte', 'HOR', 'CE', 'D', null, 1, 'Brasil', '#facc15', '#1d4ed8', '#0f172a', 'Domingão', 10500, 'Leandro Campos'],
  ['igu', 'AD Iguatu', 'Iguatu', 'IGU', 'CE', 'D', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Morenão', 3600, 'Dico Wooley'],
  ['est_ce_mar', 'Maracanã EC', 'Maracanã-CE', 'MRC', 'CE', 'D', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Almir Dutra', 5000, 'Júnior Cearense'],
  // Rio Grande do Norte (2)
  ['arn', 'América de Natal', 'América-RN', 'ARN', 'RN', 'D', null, 2, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Arena das Dunas', 31375, 'Moacir Júnior'],
  ['rn_pot', 'ACD Potiguar de Mossoró', 'Potiguar-M', 'POT', 'RN', 'D', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Nogueirão', 4000, 'Allan Frederico'],
  // Paraíba (4)
  ['cmp', 'Campinense Clube', 'Campinense', 'CMP', 'PB', 'D', null, 2, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Amigão', 19000, 'Evandro Guimarães'],
  ['est_pb_ser', 'Serra Branca EC', 'Serra Branca', 'SBC', 'PB', 'D', null, 1, 'Brasil', '#0284c7', '#111111', '#ffffff', 'Amigão', 19000, 'Roberto Maschio'],
  ['sou', 'Sousa EC', 'Sousa', 'SOU', 'PB', 'D', null, 2, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Marizão', 12400, 'Paulo Foiani'],
  ['trz', 'Treze FC', 'Treze', 'TRZ', 'PB', 'D', null, 2, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Amigão', 19000, 'Marcelo Martelotte'],
  // Pernambuco (3)
  ['dec', 'Decisão FC', 'Decisão', 'DEC', 'PE', 'D', null, 1, 'Brasil', '#0284c7', '#111111', '#ffffff', 'Sesc Mendonça', 5000, 'Hélio Cabral'],
  ['mgy', 'AA Maguary', 'Maguary', 'MGY', 'PE', 'D', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Arthur Tavares', 4000, 'Sued Lima'],
  ['ret', 'Retrô FC Brasil', 'Retrô', 'RET', 'PE', 'D', null, 2, 'Brasil', '#1e3a8a', '#facc15', '#ffffff', 'Arena Pernambuco', 44300, 'Evaristo Piza'],
  // Alagoas (2)
  ['csa', 'CSA', 'CSA', 'CSA', 'AL', 'D', null, 2, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Rei Pelé', 17126, 'Higo Magalhães'],
  ['est_al_mur', 'Murici FC', 'Murici', 'MUR', 'AL', 'D', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'José Gomes', 3500, 'Flávio Barros'],
  // Sergipe (4)
  ['con', 'AD Confiança', 'Confiança', 'CON', 'SE', 'D', null, 2, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Batistão', 15575, 'Waguinho Dias'],
  ['se_des', 'AD Desportiva Aracaju', 'Desp. Aracaju', 'DAR', 'SE', 'D', null, 1, 'Brasil', '#1d4ed8', '#facc15', '#ffffff', 'Batistão', 15575, 'Elenilson Santos'],
  ['ita', 'AO Itabaiana', 'Itabaiana', 'ITA', 'SE', 'D', null, 2, 'Brasil', '#1d4ed8', '#dc2626', '#ffffff', 'Etelvino Mendonça', 10000, 'Roberto Cavalo'],
  ['ser', 'CS Sergipe', 'Sergipe', 'SER', 'SE', 'D', null, 2, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Batistão', 15575, 'Ailton Silva'],
  // Bahia (3)
  ['jac', 'EC Jacuipense', 'Jacuipense', 'JAC', 'BA', 'D', null, 2, 'Brasil', '#7f1d1d', '#ffffff', '#ffffff', 'Valfredão', 5000, 'Rodrigo Ribeiro'],
  ['jeq', 'AD Jequié', 'Jequié', 'JEQ', 'BA', 'D', null, 1, 'Brasil', '#facc15', '#15803d', '#0f172a', 'Waldomiro Borges', 4000, 'Alyson Dantas'],
  ['jua', 'SD Juazeirense', 'Juazeirense', 'JUA', 'BA', 'D', null, 2, 'Brasil', '#15803d', '#dc2626', '#ffffff', 'Adauto Moraes', 8000, 'Carlos Rabello'],

  // === CENTRO-OESTE (14 clubes) ===
  // Mato Grosso (2)
  ['luv', 'Luverdense EC', 'Luverdense', 'LUV', 'MT', 'D', null, 2, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Passo das Emas', 10000, 'Wagner Lopes'],
  ['mix', 'Mixto EC', 'Mixto-MT', 'MIX', 'MT', 'D', null, 2, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Arena Pantanal', 42968, 'Lucas Isotton'],
  // Distrito Federal (4)
  ['bsb', 'Brasiliense FC', 'Brasiliense', 'BSB', 'DF', 'D', null, 2, 'Brasil', '#facc15', '#111111', '#0f172a', 'Serejão', 27000, 'Luís Carlos Winck'],
  ['est_df_cap', 'Capital CF', 'Capital-DF', 'CAP', 'DF', 'D', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'JK Paranoá', 6000, 'Marcelo Cabo'],
  ['cei', 'Ceilândia EC', 'Ceilândia', 'CEI', 'DF', 'D', null, 2, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Abadião', 4000, 'Adelson de Almeida'],
  ['est_df_sob', 'Sobradinho EC', 'Sobradinho', 'SOB', 'DF', 'D', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Augustinho Lima', 15000, 'Léo Roquete'],
  // Goiás (5)
  ['abe', 'Agro FC', 'Agro FC', 'AGR', 'GO', 'D', null, 1, 'Brasil', '#15803d', '#facc15', '#ffffff', 'Luiz Benedito', 4000, 'Gabardo Júnior'],
  ['anp', 'AA Anapolina', 'Anapolina', 'ANP', 'GO', 'D', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Jonas Duarte', 14400, 'Alan George'],
  ['apa', 'AA Aparecidense', 'Aparecidense', 'APA', 'GO', 'D', null, 2, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Annibal Batista', 4800, 'Lúcio Flávio'],
  ['cra', 'CRAC', 'CRAC', 'CRA', 'GO', 'D', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Genervino da Fonseca', 8500, 'Alexandre Lopes'],
  ['jat', 'AE Jataiense', 'Jataiense', 'JAT', 'GO', 'D', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Arapucão', 12000, 'Augusto Fassina'],
  // Mato Grosso do Sul (3)
  ['ms_bat', 'AA Bataguassu', 'Bataguassu', 'BAT', 'MS', 'D', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'João de Souza', 3500, 'Fábio Giuntini'],
  ['est_ms_ivr', 'Ivinhema FC', 'Ivinhema', 'IVI', 'MS', 'D', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Saraivão', 5000, 'Douglas'],
  ['oms', 'Operário FC-MS', 'Operário-MS', 'OMS', 'MS', 'D', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Morenão', 24000, 'Leocir Dall Astra'],

  // === SUDESTE (18 clubes) ===
  // Espírito Santo (2)
  ['est_es_pno', 'Porto Vitória FC', 'Porto Vitória', 'PVI', 'ES', 'D', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Kleber Andrade', 21000, 'Rodrigo Chagas'],
  ['est_es_lin', 'Rio Branco FC-VN', 'Rio Branco-VN', 'RVN', 'ES', 'D', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Olímpio Perim', 4000, 'Leandro'],
  // Minas Gerais (5)
  ['bet', 'Betim Futebol', 'Betim', 'BET', 'MG', 'D', null, 1, 'Brasil', '#1d4ed8', '#dc2626', '#ffffff', 'Arena Vera Cruz', 5000, 'Alex Nascif'],
  ['mg_nor', 'North Esporte Clube', 'North', 'NOR', 'MG', 'D', null, 1, 'Brasil', '#0284c7', '#111111', '#ffffff', 'Arena Credinor', 6000, 'Paulão'],
  ['pou', 'Pouso Alegre FC', 'Pouso Alegre', 'POU', 'MG', 'D', null, 2, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Manduzão', 26000, 'Henrique Pacheco'],
  ['tom', 'Tombense FC', 'Tombense', 'TOM', 'MG', 'D', null, 2, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Almeidão-MG', 6555, 'Raul Cabral'],
  ['urt', 'URT', 'URT', 'URT', 'MG', 'D', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Zama Maciel', 4858, 'Gian Rodrigues'],
  // Rio de Janeiro (5)
  ['rj_ban', 'Bangu AC', 'Bangu', 'BAN', 'RJ', 'D', null, 2, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Moça Bonita', 9024, 'Junior Martins'],
  ['boa', 'Boavista SC', 'Boavista-RJ', 'BOA', 'RJ', 'D', null, 2, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Elcyr Resende', 4315, 'Caio Zanardi'],
  ['mad', 'Madureira EC', 'Madureira', 'MAD', 'RJ', 'D', null, 2, 'Brasil', '#7f1d1d', '#facc15', '#ffffff', 'Conselheiro Galvão', 5062, 'Daniel Neri'],
  ['nig', 'Nova Iguaçu FC', 'Nova Iguaçu', 'NIG', 'RJ', 'D', null, 2, 'Brasil', '#ea580c', '#ffffff', '#ffffff', 'Laranjão', 1810, 'Carlos Vitor'],
  ['prj', 'AA Portuguesa-RJ', 'Portuguesa-RJ', 'PRJ', 'RJ', 'D', null, 2, 'Brasil', '#15803d', '#dc2626', '#ffffff', 'Luso Brasileiro', 5044, 'Douglas Ferreira'],
  // São Paulo (6)
  ['sp_cap', 'Capivariano FC', 'Capivariano', 'CAP', 'SP', 'D', null, 2, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Arena Capivari', 14651, 'Élio Sizenando'],
  ['por', 'Associação Portuguesa', 'Portuguesa', 'POR', 'SP', 'D', null, 2, 'Brasil', '#dc2626', '#15803d', '#ffffff', 'Canindé', 21004, 'Cauan de Almeida'],
  ['sp_pri', 'EC Primavera', 'Primavera-SP', 'PRI', 'SP', 'D', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Ítalo Mário Limongi', 7820, 'Fernando Marchiori'],
  ['sp_sjo', 'São José EC', 'São José-SP', 'SJS', 'SP', 'D', null, 2, 'Brasil', '#1d4ed8', '#facc15', '#ffffff', 'Martins Pereira', 12234, 'Moacir Júnior'],
  ['sp_vel', 'AE Velo Clube', 'Velo Clube', 'VEL', 'SP', 'D', null, 2, 'Brasil', '#dc2626', '#15803d', '#ffffff', 'Benitão', 8136, 'Guilherme Alves'],
  ['sp_xvp', 'EC XV de Piracicaba', 'XV de Piracicaba', 'XVP', 'SP', 'D', null, 2, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Barão de Serra Negra', 18000, 'Moisés Egert'],

  // === SUL (15 clubes) ===
  // Paraná (5)
  ['azu', 'Azuriz FC', 'Azuriz', 'AZU', 'PR', 'D', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Os Pioneiros', 1500, 'Emerson Cris'],
  ['cas', 'FC Cascavel', 'Cascavel', 'CAS', 'PR', 'D', null, 2, 'Brasil', '#facc15', '#111111', '#0f172a', 'Olímpico Regional', 28125, 'Silvinho Canuto'],
  ['cia', 'Cianorte FC', 'Cianorte', 'CIA', 'PR', 'D', null, 2, 'Brasil', '#1e3a8a', '#ffffff', '#ffffff', 'Albino Turbay', 4000, 'Jerson Testoni'],
  ['pr_foz', 'Foz do Iguaçu FC', 'Foz do Iguaçu', 'FOZ', 'PR', 'D', null, 1, 'Brasil', '#1d4ed8', '#facc15', '#ffffff', 'Estádio do ABC', 6968, 'Negreiros'],
  ['sjs', 'Independente São Joseense', 'São Joseense', 'SJS', 'PR', 'D', null, 1, 'Brasil', '#1d4ed8', '#facc15', '#ffffff', 'Pinhão', 4047, 'Lucio Flávio'],
  // Santa Catarina (4)
  ['cvg', 'Camboriú FC', 'Camboriú', 'CVG', 'SC', 'D', null, 1, 'Brasil', '#15803d', '#facc15', '#ffffff', 'Robertão', 3300, 'Kinho Forgiarini'],
  ['joi', 'Joinville EC', 'Joinville', 'JOI', 'SC', 'D', null, 2, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Arena Joinville', 22400, 'Hemerson Maria'],
  ['mdi', 'CN Marcílio Dias', 'Marcílio Dias', 'MDI', 'SC', 'D', null, 2, 'Brasil', '#1e3a8a', '#dc2626', '#ffffff', 'Gigantão das Avenidas', 6010, 'Waguinho Dias'],
  ['sca', 'Santa Catarina Clube', 'Santa Catarina', 'SCA', 'SC', 'D', null, 1, 'Brasil', '#dc2626', '#15803d', '#ffffff', 'Alfredo João Krieck', 4500, 'Ademir Fesan'],
  // Rio Grande do Sul (6)
  ['bpe', 'GE Brasil de Pelotas', 'Brasil de Pelotas', 'BPE', 'RS', 'D', null, 2, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Bento Freitas', 18000, 'William de Mattia'],
  ['rs_gra', 'CE Gramadense', 'Gramadense', 'GRA', 'RS', 'D', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Vila Olímpica', 3000, 'Carlos Moraes'],
  ['gba', 'Guarany FC de Bagé', 'Guarany de Bagé', 'GBA', 'RS', 'D', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Estrela d Alva', 10000, 'Márcio Nunes'],
  ['nha', 'EC Novo Hamburgo', 'Novo Hamburgo', 'NHA', 'RS', 'D', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Estádio do Vale', 5196, 'Lucas Isotton'],
  ['sjr', 'EC São José', 'São José-RS', 'SJR', 'RS', 'D', null, 2, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Passo d Areia', 14000, 'Gabardo Júnior'],
  ['rs_slu', 'EC São Luiz', 'São Luiz', 'SLU', 'RS', 'D', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', '19 de Outubro', 5217, 'Iarley'],
];

export const BRAZIL_ESTADUAIS_EXTRA_META: NonEuClubMetaTuple[] = [
  // === CLUBES ESTADUAIS / SEM DIVISÃO NACIONAL EM 2027 (mantêm IDs para Estaduais e RNC) ===
  // RN POTIGUAR
  ['rn_scn', 'Santa Cruz de Natal', 'Santa Cruz-RN', 'SCN', 'RN', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Frasqueirão', 18000, 'João Paulo Oliveira'],
  ['rn_lag', 'Clube Laguna', 'Laguna-RN', 'LAG', 'RN', 'EST', null, 1, 'Brasil', '#0284c7', '#111111', '#ffffff', 'Arena das Dunas', 31375, 'Gustavo Nabinger'],
  ['rn_glo', 'Globo FC', 'Globo-RN', 'GLO', 'RN', 'EST', null, 1, 'Brasil', '#dc2626', '#facc15', '#ffffff', 'Barretão', 10000, 'André Caldas'],
  ['rn_brn', 'ACEC Baraúnas', 'Baraúnas', 'BRN', 'RN', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Nogueirão', 4000, 'Alexandre Dantas'],
  ['rn_qfc', 'QFC Natal', 'QFC', 'QFC', 'RN', 'EST', null, 1, 'Brasil', '#1e3a8a', '#facc15', '#ffffff', 'Arena das Dunas', 31375, 'Marcos Soares'],
  ['rn_pcn', 'ACD Potyguar Seridoense', 'Potyguar CN', 'PCN', 'RN', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'José Bezerra', 2500, 'Eugênio Gomes'],
  ['rn_ale', 'Alecrim FC', 'Alecrim', 'ALE', 'RN', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Barretão', 10000, 'Marcos Manoel'],
  ['rn_ass', 'ASSU', 'ASSU', 'ASS', 'RN', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Edgarzão', 4200, 'Barata'],
  ['rn_mos', 'Mossoró EC', 'Mossoró EC', 'MEC', 'RN', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Nogueirão', 4000, 'Edson Souza'],

  // === CEARÁ ===
  ['est_ce_cau', 'Caucaia EC', 'Caucaia', 'CAU', 'CE', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Raimundão', 10000, 'Roberto Carlos'],
  ['est_ce_qui', 'Quixadá FC', 'Quixadá', 'QUI', 'CE', 'EST', null, 1, 'Brasil', '#facc15', '#111111', '#0f172a', 'Abilhão', 5000, 'Juranilson'],
  ['est_ce_tir', 'AE Tiradentes', 'Tiradentes-CE', 'TIR', 'CE', 'EST', null, 1, 'Brasil', '#facc15', '#111111', '#0f172a', 'Presidente Vargas', 20262, 'Danilo Augusto'],

  // === PARÁ ===
  ['bpa', 'Paragominas FC', 'Paragominas', 'BPA', 'PA', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Arena Verde', 10000, 'Samuel Cândido'],
  ['sfp', 'São Raimundo-PA', 'São Raimundo-PA', 'SFP', 'PA', 'EST', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Colosso do Tapajós', 12000, 'Everton Goiano'],
  ['ipa', 'Independente Tucuruí', 'Independente-PA', 'IPA', 'PA', 'EST', null, 1, 'Brasil', '#0284c7', '#15803d', '#ffffff', 'Navegantão', 8200, 'Charles Guerreiro'],
  ['est_pa_bra', 'Bragantino Clube do Pará', 'Bragantino-PA', 'BRP', 'PA', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Diogão', 6000, 'Mathaus Sodré'],
  ['est_pa_cap', 'Capitão Poço EC', 'Capitão Poço', 'CPC', 'PA', 'EST', null, 1, 'Brasil', '#facc15', '#15803d', '#0f172a', 'Rufinão', 3000, 'Aldemir Costa'],
  ['est_pa_sfc', 'São Francisco FC', 'São Francisco-PA', 'SFC', 'PA', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Colosso do Tapajós', 12000, 'Samuel Cândido'],
  ['est_pa_cam', 'Caeté / Santa Rosa PA', 'Santa Rosa-PA', 'SRO', 'PA', 'EST', null, 1, 'Brasil', '#dc2626', '#15803d', '#ffffff', 'Curuzu', 16200, 'Netão'],

  // === ALAGOAS ===
  ['al_cru', 'EC Cruzeiro de Arapiraca', 'Cruzeiro-AL', 'CAL', 'AL', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Coaracy da Mata', 12500, 'Bilú'],
  ['est_al_pen', 'SC Penedense', 'Penedense', 'PEN', 'AL', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Alfredo Leahy', 6000, 'Bebeto Moraes'],
  ['est_al_cse', 'CSE', 'CSE', 'CSE', 'AL', 'EST', null, 1, 'Brasil', '#dc2626', '#15803d', '#ffffff', 'Juca Sampaio', 7000, 'Paranhos'],
  ['est_al_cor', 'AA Coruripe', 'Coruripe', 'COR', 'AL', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Gerson Amaral', 7000, 'Gilmar Batista'],
  ['est_al_ceo', 'CEO', 'CEO', 'CEO', 'AL', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Edson Matias', 3500, 'Ewerton Silva'],

  // === AMAZONAS ===
  ['am_fas', 'Nacional Fast Clube', 'Fast Clube', 'FAS', 'AM', 'EST', null, 1, 'Brasil', '#1d4ed8', '#dc2626', '#ffffff', 'Ismael Benigno', 10451, 'João Carlos Cavalo'],
  ['tap', 'Princesa do Solimões', 'Princesa-AM', 'TAP', 'AM', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Gilbertão', 15000, 'Maurinho Fonseca'],
  ['srs', 'Penarol AC', 'Penarol-AM', 'SRS', 'AM', 'EST', null, 1, 'Brasil', '#1d4ed8', '#facc15', '#ffffff', 'Floro de Mendonça', 5000, 'Igor Cearense'],
  ['est_am_rni', 'Atlético Rio Negro', 'Rio Negro-AM', 'RNM', 'AM', 'EST', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Ismael Benigno', 10451, 'Sidney Bento'],

  // === PERNAMBUCO ===
  ['cen', 'Central SC', 'Central-PE', 'CEN', 'PE', 'EST', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Lacerdão', 19478, 'Rafael Jaques'],
  ['pet', 'Petrolina SFC', 'Petrolina', 'PET', 'PE', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Paulo Coelho', 5000, 'Rui Scarpino'],
  ['afo', 'Afogados / América-PE', 'América-PE', 'AFO', 'PE', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Vianão', 3000, 'Pedro Manta'],
  ['sal', 'Salgueiro AC', 'Salgueiro', 'SAL', 'PE', 'EST', null, 1, 'Brasil', '#15803d', '#dc2626', '#ffffff', 'Cornélio de Barros', 12070, 'Daniel Neri'],

  // === BAHIA ===
  ['aal', 'Atlético de Alagoinhas', 'Atlético-BA', 'AAL', 'BA', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Carneirão', 16000, 'Agnaldo Liz'],
  ['bfe', 'Fluminense de Feira', 'Flu de Feira', 'BFE', 'BA', 'EST', null, 1, 'Brasil', '#7f1d1d', '#15803d', '#ffffff', 'Joia da Princesa', 16274, 'Paulo Sales'],
  ['bil', 'Galícia EC', 'Galícia', 'BIL', 'BA', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Pituaçu', 32157, 'Sérgio Araújo'],
  ['pba', 'Porto BA / Ypiranga', 'Porto-BA', 'PBA', 'BA', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Agnaldo Bento', 3000, 'Sandro Duarte'],
  ['vco', 'ECPP Vitória da Conquista', 'Vit. da Conquista', 'VCO', 'BA', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Lomanto Júnior', 12500, 'Guilherme Silva'],

  // === PARAÍBA ===
  ['est_pb_nac', 'Nacional de Patos', 'Nacional-PB', 'NAP', 'PB', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'José Cavalcanti', 5170, 'Michel Lima'],
  ['est_pb_atp', 'Atlético Cajazeirense', 'Atlético-PB', 'ATJ', 'PB', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Perpetão', 7000, 'Ederson Araújo'],
  ['est_pb_pob', 'Pombal EC', 'Pombal', 'POM', 'PB', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Pereirão', 3000, 'Adriano Souza'],
  ['est_pb_aut', 'Auto Esporte Clube', 'Auto Esporte', 'AUT', 'PB', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Almeidão', 25770, 'Ramiro Souza'],
  ['est_pb_esp', 'Esporte de Patos', 'Esporte-PB', 'ESP', 'PB', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'José Cavalcanti', 5170, 'Júlio Cesar'],

  // === SERGIPE ===
  ['est_se_lag', 'Lagarto FC', 'Lagarto', 'LGT', 'SE', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Barretão-SE', 8000, 'Alan Dotti'],
  ['est_se_fse', 'Falcon FC', 'Falcon', 'FAL', 'SE', 'EST', null, 1, 'Brasil', '#facc15', '#111111', '#0f172a', 'Batistão', 15575, 'Jaelson Marcelino'],
  ['est_se_dor', 'AD Dorense', 'Dorense', 'DOR', 'SE', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Ariston Azevedo', 3000, 'Elenilson Silva'],
  ['est_se_ame', 'América de Propriá', 'América-SE', 'AMS', 'SE', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Durval Feitosa', 3000, 'Carlos Silva'],
  ['est_se_gua', 'AA Guarany-SE', 'Guarany-SE', 'GSE', 'SE', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Caio Feitosa', 3000, 'Givanildo'],
  ['est_se_atl', 'AD Atlético Gloriense', 'Gloriense', 'GLO', 'SE', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Editon Oliveira', 3000, 'Ewerton'],
  ['est_se_car', 'Carmópolis SE', 'Carmópolis', 'CRM', 'SE', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Batistão', 15575, 'Paulo Henrique'],

  // === MARANHÃO ===
  ['est_ma_mot', 'Moto Club de São Luís', 'Moto Club', 'MOT', 'MA', 'EST', null, 2, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Castelão-MA', 40149, 'Zé Augusto'],
  ['est_ma_cor', 'Cordino EC', 'Cordino', 'CRD', 'MA', 'EST', null, 1, 'Brasil', '#facc15', '#15803d', '#0f172a', 'Leandrão', 3000, 'Marlon Cutrim'],
  ['est_ma_pnh', 'Pinheiro AC', 'Pinheiro', 'PIN', 'MA', 'EST', null, 1, 'Brasil', '#facc15', '#111111', '#0f172a', 'Costa Rodrigues', 5000, 'Vagner'],
  ['est_ma_tnt', 'Tuntum EC', 'Tuntum', 'TNT', 'MA', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Rafael Seabra', 3000, 'Danilo Brito'],

  // === PIAUÍ ===
  ['est_pi_riv', 'River AC', 'River-PI', 'RIV', 'PI', 'EST', null, 2, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Albertão', 44200, 'Lucas Andrade'],
  ['est_pi_par', 'Parnahyba SC', 'Parnahyba', 'PAR', 'PI', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Pedro Alelaf', 4700, 'Arnaldo Lira'],
  ['est_pi_fla', 'EC Flamengo-PI', 'Flamengo-PI', 'FLP', 'PI', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Lindolfo Monteiro', 5000, 'Jorge Saran'],
  ['est_pi_4de', '4 de Julho EC', '4 de Julho', '4DJ', 'PI', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Ytacoatiara', 8500, 'Emanoel Sacramento'],
  ['est_pi_oec', 'Oeirense', 'Oeirense', 'OEI', 'PI', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Gerson Campos', 4000, 'Carlos Alberto'],
  ['est_pi_cor', 'AA Corisabbá', 'Corisabbá', 'CSB', 'PI', 'EST', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Tibério Nunes', 5000, 'Toninho Pesso'],

  // === MATO GROSSO ===
  ['est_mt_uoo', 'União Rondonópolis', 'União-MT', 'UNI', 'MT', 'EST', null, 2, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Luthero Lopes', 18000, 'Leandro Sena'],
  ['est_mt_nov', 'Nova Mutum EC', 'Nova Mutum', 'NVM', 'MT', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Valdir Doilho', 3000, 'Mário Tilico'],
  ['est_mt_sin', 'Sinop FC', 'Sinop', 'SIN', 'MT', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Gigante do Norte', 13000, 'Marcos Birigui'],
  ['est_mt_dom', 'CE Dom Bosco', 'Dom Bosco', 'DOM', 'MT', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Arena Pantanal', 42968, 'Odil Soares'],
  ['est_mt_aca', 'Academia FC', 'Academia', 'ACA', 'MT', 'EST', null, 1, 'Brasil', '#1e3a8a', '#facc15', '#ffffff', 'Luthero Lopes', 18000, 'Edilson'],
  ['est_mt_cei', 'CEOV Operário', 'Operário VG', 'OVG', 'MT', 'EST', null, 1, 'Brasil', '#dc2626', '#15803d', '#ffffff', 'Dito Souza', 2600, 'Rogério Henrique'],
  ['est_mt_opo', 'Primavera AC', 'Primavera-MT', 'PRI', 'MT', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Cerradão', 3000, 'Gelson Conte'],
  ['mt_ssi', 'Sport Sinop', 'Sport Sinop', 'SSI', 'MT', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Gigante do Norte', 13000, 'Edilson Júnior'],
  ['mt_cha', 'Chapada FC', 'Chapada', 'CHP', 'MT', 'EST', null, 1, 'Brasil', '#15803d', '#facc15', '#ffffff', 'Apolônio Bouret', 3000, 'Gianni Freitas'],
  ['mt_cac', 'Cacerense EC', 'Cacerense', 'CAC', 'MT', 'EST', null, 1, 'Brasil', '#1d4ed8', '#facc15', '#ffffff', 'Geraldão-MT', 5000, 'Marcos Sequetto'],

  // === DISTRITO FEDERAL ===
  ['est_df_sam', 'Samambaia FC', 'Samambaia', 'SMB', 'DF', 'EST', null, 1, 'Brasil', '#dc2626', '#15803d', '#ffffff', 'Rorizão', 6000, 'Gabriel Teixeira'],
  ['est_df_par', 'Paranoá EC', 'Paranoá', 'PAR', 'DF', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'JK Paranoá', 6000, 'Klesio'],
  ['est_df_rea', 'Real Brasília FC', 'Real Brasília', 'RBR', 'DF', 'EST', null, 1, 'Brasil', '#facc15', '#1d4ed8', '#0f172a', 'Defelê', 1500, 'Kaká'],
  ['est_df_bra', 'Legião FC', 'Legião-DF', 'LEG', 'DF', 'EST', null, 1, 'Brasil', '#ea580c', '#111111', '#ffffff', 'Mané Garrincha', 72788, 'Marcus Vinicius'],
  ['est_df_cel', 'Ceilandense', 'Ceilandense', 'CEI', 'DF', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Abadião', 4000, 'Mário Zan'],
  ['df_can', 'Canaã EC', 'Canaã', 'CNA', 'DF', 'EST', null, 1, 'Brasil', '#15803d', '#facc15', '#ffffff', 'Defelê', 1500, 'Paulo Pereira'],
  ['df_tag', 'Taguatinga EC', 'Taguatinga', 'TAG', 'DF', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Serejão', 27000, 'Júnior Araújo'],

  // === GOIÁS ===
  ['gna', 'Goiânia EC', 'Goiânia', 'GNA', 'GO', 'EST', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Olímpico', 13500, 'Luan Carlos'],
  ['inh', 'Inhumas EC', 'Inhumas', 'INH', 'GO', 'EST', null, 1, 'Brasil', '#111111', '#facc15', '#ffffff', 'Zico Brandão', 4380, 'Daniel Franco'],
  ['go_rve', 'EC Rio Verde', 'Rio Verde', 'RVE', 'GO', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Mozart Veloso do Carmo', 7000, 'Lucas Oliveira'],
  ['go_gne', 'Goianésia EC', 'Goianésia', 'GNE', 'GO', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Valdeir José de Oliveira', 6000, 'Marcelo Chamusca'],

  // === MATO GROSSO DO SUL ===
  ['est_ms_cos', 'Costa Rica EC', 'Costa Rica-MS', 'CRE', 'MS', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Laertão', 5000, 'Rodrigo Cascca'],
  ['est_ms_dou', 'Dourados AC', 'Dourados', 'DOU', 'MS', 'EST', null, 1, 'Brasil', '#1d4ed8', '#facc15', '#ffffff', 'Douradão', 30000, 'Rogério'],
  ['est_ms_agu', 'Águia Negra', 'Águia Negra', 'AGN', 'MS', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Ninho da Águia', 5000, 'Rodrigo'],
  ['est_ms_cor', 'Corumbaense FC', 'Corumbaense', 'COR', 'MS', 'EST', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Arthur Marinho', 5000, 'Cláudio Roberto'],
  ['est_ms_nav', 'CE Naviraiense', 'Naviraiense', 'NAV', 'MS', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Virotão', 4000, 'Paulo'],
  ['est_ms_ppr', 'Aquidauanense FC', 'Aquidauanense', 'AQU', 'MS', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Noroeste', 5000, 'Mauro Marino'],
  ['est_ms_cra', 'Coxim AC', 'Coxim', 'COX', 'MS', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'André Borges', 3500, 'Edmilson'],
  ['est_ms_cem', 'EC Comercial-MS', 'Comercial-MS', 'CMS', 'MS', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Morenão', 24000, 'Tiago'],

  // === ESPÍRITO SANTO ===
  ['rbr', 'Rio Branco AC-ES', 'Rio Branco-ES', 'RBR', 'ES', 'EST', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Kleber Andrade', 21000, 'Rodrigo Fonseca'],
  ['des', 'Desportiva Ferroviária', 'Desportiva-ES', 'DES', 'ES', 'EST', null, 1, 'Brasil', '#7f1d1d', '#ffffff', '#ffffff', 'Engenheiro Araripe', 7700, 'Rafael Soriano'],
  ['est_es_ser', 'Serra FC', 'Serra', 'SER', 'ES', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Robertão-ES', 2000, 'Ney Barreto'],
  ['est_es_cap', 'Capixaba SC', 'Capixaba', 'CPX', 'ES', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Kleber Andrade', 21000, 'Eleomar'],
  ['est_es_nov', 'Nova Venécia FC', 'Nova Venécia', 'NVN', 'ES', 'EST', null, 1, 'Brasil', '#facc15', '#15803d', '#0f172a', 'Zenor Pedrosa', 2000, 'Cássio Barros'],
  ['est_es_rea', 'Real Noroeste', 'Real Noroeste', 'RNO', 'ES', 'EST', null, 1, 'Brasil', '#0284c7', '#facc15', '#ffffff', 'José Olímpio', 3500, 'Duzinho Reis'],
  ['est_es_vil', 'Vilavelhense FC', 'Vilavelhense', 'VLV', 'ES', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Kleber Andrade', 21000, 'Zé Humberto'],
  ['est_es_est', 'Estrela do Norte', 'Estrela do Norte', 'EST', 'ES', 'EST', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Sumaré', 6000, 'Vladimir'],
  ['es_vit', 'Vitória FC-ES', 'Vitória-ES', 'VES', 'ES', 'EST', null, 2, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Salvador Costa', 3000, 'Rafael Jaques'],
  ['es_for', 'Forte Rio Bananal FC', 'Forte FC', 'FOR', 'ES', 'EST', null, 1, 'Brasil', '#15803d', '#facc15', '#ffffff', 'Virgílio Grassi', 2500, 'Charles de Almeida'],
  ['es_lin', 'Linhares FC', 'Linhares FC', 'LNH', 'ES', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Joaquim Calmon', 2000, 'Paulo Foiani'],

  // === MINAS GERAIS / RIO DE JANEIRO / SÃO PAULO ===
  ['vnm', 'Villa Nova AC', 'Villa Nova-MG', 'VNM', 'MG', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Castor Cifuentes', 5160, 'Ricardo Drubscky'],
  ['dgv', 'EC Democrata', 'Democrata-GV', 'DGV', 'MG', 'EST', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Mamudão', 8674, 'Wladimir Araújo'],
  ['mg_dsl', 'Democrata FC', 'Democrata SL', 'DSL', 'MG', 'EST', null, 2, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Arena do Jacaré', 18870, 'Toninho Pesso'],
  ['itb', 'Itabirito FC', 'Itabirito', 'ITB', 'MG', 'EST', null, 1, 'Brasil', '#1e3a8a', '#facc15', '#ffffff', 'Independência', 23018, 'Cícero Júnior'],
  ['mrc', 'Maricá FC', 'Maricá', 'MRC', 'RJ', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'João Saldanha', 3000, 'Reinaldo'],
  ['srj', 'Sampaio Corrêa-RJ', 'Sampaio-RJ', 'SRJ', 'RJ', 'EST', null, 1, 'Brasil', '#0284c7', '#facc15', '#ffffff', 'Lourival Gomes', 1800, 'Alfredo Sampaio'],
  ['rj_ame', 'Americano FC', 'Americano', 'AMR', 'RJ', 'EST', null, 2, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Ferreirão', 8000, 'Josué Teixeira'],
  ['ags', 'EC Água Santa', 'Água Santa', 'AGS', 'SP', 'EST', null, 2, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Distrital do Inamar', 10000, 'Pintado'],
  ['sp_juv', 'CA Juventus', 'Juventus-SP', 'CAJ', 'SP', 'EST', null, 2, 'Brasil', '#7f1d1d', '#ffffff', '#ffffff', 'Rua Javari', 4000, 'Sérgio Soares'],
  ['sp_nor', 'EC Noroeste', 'Noroeste', 'NOR', 'SP', 'EST', null, 2, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Alfredo de Castilho', 15420, 'Paulo Comelli'],

  // === PARANÁ / SANTA CATARINA / RIO GRANDE DO SUL ===
  ['prc', 'Paraná Clube', 'Paraná', 'PRC', 'PR', 'EST', null, 2, 'Brasil', '#dc2626', '#1d4ed8', '#ffffff', 'Vila Capanema', 20083, 'Argel Fuchs'],
  ['and', 'Clube Andraus Brasil', 'Andraus', 'AND', 'PR', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Vila Capanema', 20083, 'Claudemir Sturion'],
  ['rbp', 'Rio Branco SC-PR', 'Rio Branco-PR', 'RBP', 'PR', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Estradinha', 4500, 'Fahel Júnior'],
  ['pr_pva', 'AC Paranavaí', 'Paranavaí', 'ACP', 'PR', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Waldemiro Wagner', 25000, 'Willian Sander'],
  ['hlu', 'Hercílio Luz FC', 'Hercílio Luz', 'HLU', 'SC', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Aníbal Costa', 3570, 'Paulo Baier'],
  ['ccd', 'Concórdia AC', 'Concórdia', 'CCD', 'SC', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Domingos Machado', 5000, 'Jailson Zatta'],
  ['ave', 'EC Avenida', 'Avenida', 'AVE', 'RS', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Eucaliptos', 3600, 'Gabriel Dutra'],
  ['pel', 'EC Pelotas', 'Pelotas', 'PEL', 'RS', 'EST', null, 1, 'Brasil', '#facc15', '#1d4ed8', '#0f172a', 'Boca do Lobo', 23336, 'Ariel Lanzini'],
  ['rs_paf', 'EC Passo Fundo', 'Passo Fundo', 'PAF', 'RS', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Vermelhão da Serra', 18000, 'Leandro Machado'],
  ['rs_mon', 'Monsoon FC', 'Monsoon', 'MON', 'RS', 'EST', null, 1, 'Brasil', '#0284c7', '#111111', '#ffffff', 'Estádio do Vale', 5196, 'Guilherme Weisheimer'],

  // === TOCANTINS ===
  ['est_to_arc', 'Araguaína FR', 'Araguaína', 'ARA', 'TO', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Mirandão', 10000, 'Célio Ivan'],
  ['est_to_pal', 'Palmas FR', 'Palmas', 'PLM', 'TO', 'EST', null, 1, 'Brasil', '#0284c7', '#facc15', '#ffffff', 'Nilton Santos-TO', 12000, 'Robson'],
  ['est_to_gup', 'Gurupi EC', 'Gurupi', 'GUR', 'TO', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Resendão', 5000, 'Wladimir'],
  ['est_to_cap', 'Capital FC-TO', 'Capital-TO', 'CTO', 'TO', 'EST', null, 1, 'Brasil', '#111111', '#facc15', '#ffffff', 'Nilton Santos-TO', 12000, 'Fabricio'],
  ['est_to_bel', 'Bela Vista-TO', 'Bela Vista', 'BVI', 'TO', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Batistão-TO', 3000, 'Eder'],
  ['est_to_bat', 'Batalhão FC', 'Batalhão', 'BAT', 'TO', 'EST', null, 1, 'Brasil', '#1e3a8a', '#ffffff', '#ffffff', 'Nilton Santos-TO', 12000, 'Marcos'],

  // === ACRE ===
  ['cpo', 'Atlético Acreano', 'Atlético-AC', 'CPO', 'AC', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Arena da Floresta', 13700, 'Álvaro Miguéis'],
  ['est_ac_gal', 'Galvez EC', 'Galvez', 'GAL', 'AC', 'EST', null, 1, 'Brasil', '#1e3a8a', '#facc15', '#ffffff', 'Arena da Floresta', 13700, 'Maurício'],
  ['est_ac_ind', 'Independência FC', 'Independência', 'IND', 'AC', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Arena da Floresta', 13700, 'Ivan Mazzuia'],
  ['est_ac_pld', 'Plácido de Castro FC', 'Plácido', 'PLA', 'AC', 'EST', null, 1, 'Brasil', '#dc2626', '#15803d', '#ffffff', 'Ferreirão-AC', 3000, 'Célio'],
  ['est_ac_naq', 'Náuas EC', 'Náuas', 'NAU', 'AC', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Arena Juruá', 4000, 'Sandro'],
  ['est_ac_sao', 'São Francisco-AC', 'São Francisco-AC', 'SFA', 'AC', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Arena da Floresta', 13700, 'Erick'],

  // === RONDÔNIA ===
  ['est_ro_gaz', 'Gazin Porto Velho', 'Gazin PVH', 'GPV', 'RO', 'EST', null, 1, 'Brasil', '#1d4ed8', '#ffffff', '#ffffff', 'Aluizão', 7000, 'Márcio Parreiras'],
  ['est_ro_pvh', 'Real Ariquemes', 'Real Ariquemes', 'RAQ', 'RO', 'EST', null, 1, 'Brasil', '#dc2626', '#111111', '#ffffff', 'Gentil Valério', 5000, 'Tiago Batizoco'],
  ['est_ro_ji', 'Ji-Paraná FC', 'Ji-Paraná', 'JPR', 'RO', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Biancão', 5000, 'Omar Feitosa'],
  ['est_ro_bar', 'Barcelona de Rondônia', 'Barcelona-RO', 'BRO', 'RO', 'EST', null, 1, 'Brasil', '#dc2626', '#1d4ed8', '#ffffff', 'Aluizão', 7000, 'Christian'],
  ['est_ro_vil', 'Vilhenense', 'Vilhenense', 'VLH', 'RO', 'EST', null, 1, 'Brasil', '#facc15', '#15803d', '#0f172a', 'Portal da Amazônia', 5000, 'Felipe'],

  // === RORAIMA ===
  ['est_rr_mon', 'Monte Roraima FC', 'Monte Roraima', 'MRR', 'RR', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Canarinho', 4556, 'Paulo Morgado'],
  ['est_rr_san', 'Real RR', 'Real-RR', 'RRR', 'RR', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Canarinho', 4556, 'Cássio'],
  ['est_rr_atl', 'Atlético Roraima', 'Atlético-RR', 'ARR', 'RR', 'EST', null, 1, 'Brasil', '#1d4ed8', '#dc2626', '#ffffff', 'Canarinho', 4556, 'Rodrigo'],
  ['est_rr_rio', 'Rio Negro-RR', 'Rio Negro-RR', 'RNR', 'RR', 'EST', null, 1, 'Brasil', '#111111', '#ffffff', '#ffffff', 'Canarinho', 4556, 'Jonas'],
  ['est_rr_nau', 'Náutico-RR', 'Náutico-RR', 'NRR', 'RR', 'EST', null, 1, 'Brasil', '#dc2626', '#ffffff', '#ffffff', 'Canarinho', 4556, 'Marcelo'],

  // === AMAPÁ ===
  ['est_ap_ind', 'Independente EC', 'Independente-AP', 'IAP', 'AP', 'EST', null, 1, 'Brasil', '#15803d', '#ffffff', '#ffffff', 'Zerão', 13680, 'Carlos'],
  ['est_ap_mac', 'EC Macapá', 'Macapá', 'MAC', 'AP', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Zerão', 13680, 'Júlio'],
  ['est_ap_ora', 'Oratório RC', 'Oratório', 'ORA', 'AP', 'EST', null, 1, 'Brasil', '#15803d', '#facc15', '#ffffff', 'Zerão', 13680, 'Renato'],
  ['est_ap_ypi', 'Ypiranga Clube', 'Ypiranga-AP', 'YAP', 'AP', 'EST', null, 1, 'Brasil', '#1d4ed8', '#111111', '#ffffff', 'Zerão', 13680, 'Vitor'],
  ['est_ap_cri', 'Cristal AC', 'Cristal', 'CRI', 'AP', 'EST', null, 1, 'Brasil', '#0284c7', '#ffffff', '#ffffff', 'Zerão', 13680, 'Anderson'],
  ['est_ap_por', 'Portuguesa-AP', 'Portuguesa-AP', 'PAP', 'AP', 'EST', null, 1, 'Brasil', '#dc2626', '#15803d', '#ffffff', 'Zerão', 13680, 'Lucas'],
];

export const SOUTH_AMERICA_CLUBS_META: NonEuClubMetaTuple[] = [
  // === ARGENTINA (30) ===
  ['riv', 'CA River Plate', 'River Plate', 'RIV', 'ARG', 'SA', 'liga_arg', 5, 'Argentina', '#ffffff', '#dc2626', '#0f172a', 'Mâs Monumental', 84567, 'Marcelo Gallardo'],
  ['boc', 'CA Boca Juniors', 'Boca Juniors', 'BOC', 'ARG', 'SA', 'liga_arg', 5, 'Argentina', '#1e3a8a', '#facc15', '#ffffff', 'La Bombonera', 54000, 'Fernando Gago'],
  ['rac', 'Racing Club', 'Racing', 'RAC', 'ARG', 'SA', 'liga_arg', 4, 'Argentina', '#38bdf8', '#ffffff', '#0f172a', 'El Cilindro', 55389, 'Gustavo Costas'],
  ['est', 'Estudiantes de La Plata', 'Estudiantes', 'EST', 'ARG', 'SA', 'liga_arg', 4, 'Argentina', '#dc2626', '#ffffff', '#ffffff', 'Estadio UNO', 32530, 'Eduardo Domínguez'],
  ['vel', 'CA Vélez Sarsfield', 'Vélez Sarsfield', 'VEL', 'ARG', 'SA', 'liga_arg', 4, 'Argentina', '#1d4ed8', '#ffffff', '#ffffff', 'José Amalfitani', 49540, 'Sebastián Domínguez'],
  ['ros', 'CA Rosario Central', 'Rosario Central', 'ROS', 'ARG', 'SA', 'liga_arg', 4, 'Argentina', '#1e3a8a', '#facc15', '#ffffff', 'Gigante de Arroyito', 46955, 'Ariel Holan'],
  ['slo', 'CA San Lorenzo', 'San Lorenzo', 'SLO', 'ARG', 'SA', 'liga_arg', 4, 'Argentina', '#1e3a8a', '#dc2626', '#ffffff', 'Nuevo Gasómetro', 47964, 'Miguel Ángel Russo'],
  ['ind', 'CA Independiente', 'Independiente', 'IND', 'ARG', 'SA', 'liga_arg', 4, 'Argentina', '#dc2626', '#ffffff', '#ffffff', 'Libertadores de América', 42069, 'Julio Vaccari'],
  ['tal', 'CA Talleres', 'Talleres', 'TAL', 'ARG', 'SA', 'liga_arg', 4, 'Argentina', '#1e3a8a', '#ffffff', '#ffffff', 'Mario Alberto Kempes', 57000, 'Alexander Medina'],
  ['lan', 'CA Lanús', 'Lanús', 'LAN', 'ARG', 'SA', 'liga_arg', 4, 'Argentina', '#7f1d1d', '#ffffff', '#ffffff', 'La Fortaleza', 47027, 'Mauricio Pellegrino'],
  ['arg_arj', 'AA Argentinos Juniors', 'Argentinos Jrs', 'ARJ', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#dc2626', '#ffffff', '#ffffff', 'Diego Armando Maradona', 24000, 'Nicolás Diez'],
  ['hur', 'CA Huracán', 'Huracán', 'HUR', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#ffffff', '#dc2626', '#0f172a', 'Tomás A. Ducó', 48314, 'Frank Kudelka'],
  ['irv', 'Independiente Rivadavia', 'Ind. Rivadavia', 'IRV', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#1e3a8a', '#ffffff', '#ffffff', 'Bautista Gargantini', 24000, 'Alfredo Berti'],
  ['tig', 'CA Tigre', 'Tigre', 'TIG', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#1d4ed8', '#dc2626', '#ffffff', 'José Dellagiovanna', 26282, 'Diego Dabove'],
  ['pla', 'CA Platense', 'Platense', 'PLA', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#78350f', '#ffffff', '#ffffff', 'Ciudad de Vicente López', 34530, 'Favio Orsi'],
  ['dyn', 'Defensa y Justicia', 'Defensa y Just.', 'DYJ', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#15803d', '#facc15', '#ffffff', 'Norberto Tomaghello', 20000, 'Pablo De Muner'],
  ['nob', "CA Newell's Old Boys", "Newell's", 'NOB', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#dc2626', '#111111', '#ffffff', 'Marcelo Bielsa', 42000, 'Mariano Soso'],
  ['bel', 'CA Belgrano', 'Belgrano', 'BEL', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#38bdf8', '#ffffff', '#0f172a', 'Julio César Villagra', 34830, 'Walter Erviti'],
  ['glp', 'Gimnasia La Plata', 'Gimnasia LP', 'GLP', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#1e3a8a', '#ffffff', '#ffffff', 'Juan Carmelo Zerillo', 21500, 'Marcelo Méndez'],
  ['uni_sf', 'CA Unión de Santa Fe', 'Unión-ARG', 'UNI', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#dc2626', '#ffffff', '#ffffff', '15 de Abril', 28000, 'Kily González'],
  ['aat', 'Atlético Tucumán', 'Atl. Tucumán', 'AAT', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#38bdf8', '#ffffff', '#0f172a', 'José Fierro', 35200, 'Facundo Sava'],
  ['ins', 'Instituto ACC', 'Instituto', 'INS', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#dc2626', '#ffffff', '#ffffff', 'Juan Domingo Perón', 26000, 'Pedro Troglio'],
  ['cco', 'Central Córdoba (SdE)', 'Central Córdoba', 'CCO', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#111111', '#ffffff', '#ffffff', 'Único Madre de Ciudades', 30000, 'Omar De Felippe'],
  ['bac', 'Barracas Central', 'Barracas', 'BAC', 'ARG', 'SA', 'liga_arg', 2, 'Argentina', '#dc2626', '#ffffff', '#ffffff', 'Claudio Tapia', 4400, 'Rubén Darío Insúa'],
  ['ban', 'CA Banfield', 'Banfield', 'BAN', 'ARG', 'SA', 'liga_arg', 3, 'Argentina', '#15803d', '#ffffff', '#ffffff', 'Florencio Sola', 34900, 'Ariel Broggi'],
  ['sar', 'CA Sarmiento', 'Sarmiento', 'SAR', 'ARG', 'SA', 'liga_arg', 2, 'Argentina', '#15803d', '#ffffff', '#ffffff', 'Eva Perón', 22000, 'Javier Sanguinetti'],
  ['rie', 'Deportivo Riestra', 'Dep. Riestra', 'RIE', 'ARG', 'SA', 'liga_arg', 2, 'Argentina', '#111111', '#ffffff', '#ffffff', 'Guillermo Laza', 3000, 'Cristian Fabbiani'],
  ['gme', 'Gimnasia de Mendoza', 'Gimnasia-MZA', 'GME', 'ARG', 'SA', 'liga_arg', 2, 'Argentina', '#111111', '#ffffff', '#ffffff', 'Víctor Legrotaglie', 14000, 'Ezequiel Medrán'],
  ['ald', 'CA Aldosivi', 'Aldosivi', 'ALD', 'ARG', 'SA', 'liga_arg', 2, 'Argentina', '#15803d', '#facc15', '#ffffff', 'José María Minella', 35180, 'Andrés Yllana'],
  ['erc', 'Estudiantes de Río Cuarto', 'Estudiantes-RC', 'ERC', 'ARG', 'SA', 'liga_arg', 2, 'Argentina', '#0284c7', '#ffffff', '#ffffff', 'Antonio Candini', 12000, 'Iván Delfino'],

  // === COLÔMBIA (20) ===
  ['atn', 'Atlético Nacional', 'Atl. Nacional', 'ATN', 'COL', 'SA', 'liga_col', 4, 'Colômbia', '#15803d', '#ffffff', '#ffffff', 'Atanasio Girardot', 44826, 'Javier Gandolfi'],
  ['amc', 'América de Cali', 'América-COL', 'AMC', 'COL', 'SA', 'liga_col', 4, 'Colômbia', '#dc2626', '#ffffff', '#ffffff', 'Pascual Guerrero', 37899, 'Jorge da Silva'],
  ['mil', 'Millonarios FC', 'Millonarios', 'MIL', 'COL', 'SA', 'liga_col', 4, 'Colômbia', '#1d4ed8', '#ffffff', '#ffffff', 'El Campín', 39000, 'David González'],
  ['jun', 'Junior FC', 'Junior', 'JUN', 'COL', 'SA', 'liga_col', 4, 'Colômbia', '#dc2626', '#1d4ed8', '#ffffff', 'Metropolitano', 46692, 'César Farías'],
  ['med', 'Independiente Medellín', 'Ind. Medellín', 'MED', 'COL', 'SA', 'liga_col', 4, 'Colômbia', '#dc2626', '#1e3a8a', '#ffffff', 'Atanasio Girardot', 44826, 'Alejandro Restrepo'],
  ['cal', 'Deportivo Cali', 'Dep. Cali', 'CAL', 'COL', 'SA', 'liga_col', 3, 'Colômbia', '#15803d', '#ffffff', '#ffffff', 'Deportivo Cali', 44000, 'Alfredo Arias'],
  ['tol', 'Deportes Tolima', 'Tolima', 'TOL', 'COL', 'SA', 'liga_col', 3, 'Colômbia', '#7f1d1d', '#facc15', '#ffffff', 'Manuel Murillo Toro', 28100, 'Ismael Rescalvo'],
  ['sfe', 'Independiente Santa Fe', 'Santa Fe', 'SFE', 'COL', 'SA', 'liga_col', 4, 'Colômbia', '#dc2626', '#ffffff', '#ffffff', 'El Campín', 39000, 'Pablo Peirano'],
  ['buc', 'Atlético Bucaramanga', 'Bucaramanga', 'BUC', 'COL', 'SA', 'liga_col', 3, 'Colômbia', '#facc15', '#15803d', '#0f172a', 'Américo Montanini', 28000, 'Gustavo Florentín'],
  ['onc', 'Once Caldas', 'Once Caldas', 'ONC', 'COL', 'SA', 'liga_col', 3, 'Colômbia', '#ffffff', '#111111', '#0f172a', 'Palogrande', 28678, 'Hernán Darío Herrera'],
  ['agu', 'Águilas Doradas', 'Águilas Doradas', 'AGU', 'COL', 'SA', 'liga_col', 3, 'Colômbia', '#facc15', '#111111', '#0f172a', 'Alberto Grisales', 14000, 'Pedro Depablos'],
  ['col_ibo', 'Internacional de Bogotá', 'Int. Bogotá', 'IBO', 'COL', 'SA', 'liga_col', 2, 'Colômbia', '#15803d', '#ffffff', '#ffffff', 'Metropolitano de Techo', 10000, 'Alexis García'],
  ['col_cuc', 'Cúcuta Deportivo', 'Cúcuta', 'CUC', 'COL', 'SA', 'liga_col', 2, 'Colômbia', '#dc2626', '#111111', '#ffffff', 'General Santander', 42000, 'Bernardo Redín'],
  ['for_co', 'Fortaleza CEIF', 'Fortaleza-COL', 'FCO', 'COL', 'SA', 'liga_col', 2, 'Colômbia', '#1e3a8a', '#dc2626', '#ffffff', 'Metropolitano de Techo', 10000, 'Sebastián Oliveros'],
  ['pas', 'Deportivo Pasto', 'Dep. Pasto', 'PAS', 'COL', 'SA', 'liga_col', 2, 'Colômbia', '#dc2626', '#1d4ed8', '#ffffff', 'Libertad', 20000, 'Camilo Ayala'],
  ['lla', 'Llaneros FC', 'Llaneros', 'LLA', 'COL', 'SA', 'liga_col', 2, 'Colômbia', '#15803d', '#ffffff', '#ffffff', 'Bello Horizonte', 15000, 'Jaime de la Pava'],
  ['ali', 'Alianza FC', 'Alianza-COL', 'ALI', 'COL', 'SA', 'liga_col', 2, 'Colômbia', '#facc15', '#111111', '#0f172a', 'Armando Maestre', 11000, 'Hubert Bodhert'],
  ['per', 'Deportivo Pereira', 'Dep. Pereira', 'PER', 'COL', 'SA', 'liga_col', 3, 'Colômbia', '#dc2626', '#facc15', '#ffffff', 'Hernán Ramírez Villegas', 30297, 'Luis Fernando Suárez'],
  ['col_jag', 'Jaguares de Córdoba', 'Jaguares-COL', 'JAG', 'COL', 'SA', 'liga_col', 2, 'Colômbia', '#0284c7', '#111111', '#ffffff', 'Jaraguay', 12000, 'Álvaro Hernández'],
  ['chi_co', 'Boyacá Chicó FC', 'Boyacá Chicó', 'BCH', 'COL', 'SA', 'liga_col', 2, 'Colômbia', '#111111', '#ffffff', '#ffffff', 'La Independencia', 20630, 'Juan Carlos Álvarez'],

  // === URUGUAI (16) ===
  ['pen', 'CA Peñarol', 'Peñarol', 'PEN', 'URU', 'SA', 'liga_uru', 4, 'Uruguai', '#facc15', '#111111', '#0f172a', 'Campeón del Siglo', 40700, 'Diego Aguirre'],
  ['nac', 'Club Nacional de Football', 'Nacional-URU', 'NAC', 'URU', 'SA', 'liga_uru', 4, 'Uruguai', '#1d4ed8', '#dc2626', '#ffffff', 'Gran Parque Central', 34000, 'Martín Lasarte'],
  ['mct', 'Montevideo City Torque', 'MC Torque', 'MCT', 'URU', 'SA', 'liga_uru', 3, 'Uruguai', '#38bdf8', '#ffffff', '#0f172a', 'Centenario', 60235, 'Martín Cicotello'],
  ['def', 'Defensor Sporting', 'Defensor', 'DEF', 'URU', 'SA', 'liga_uru', 3, 'Uruguai', '#7e22ce', '#ffffff', '#ffffff', 'Luis Franzini', 16000, 'Álvaro Navarro'],
  ['juy', 'CA Juventud', 'Juventud-URU', 'JUY', 'URU', 'SA', 'liga_uru', 2, 'Uruguai', '#0284c7', '#ffffff', '#ffffff', 'Parque Artigas', 12000, 'Diego Monarriz'],
  ['bor', 'CA Boston River', 'Boston River', 'BOR', 'URU', 'SA', 'liga_uru', 3, 'Uruguai', '#dc2626', '#15803d', '#ffffff', 'Campeones Olímpicos', 7000, 'Jadson Viera'],
  ['liv_uy', 'Liverpool FC', 'Liverpool-URU', 'LIV', 'URU', 'SA', 'liga_uru', 3, 'Uruguai', '#1e3a8a', '#111111', '#ffffff', 'Belvedere', 8500, 'Joaquín Papa'],
  ['uru_alb', 'Albion FC', 'Albion', 'ALB', 'URU', 'SA', 'liga_uru', 2, 'Uruguai', '#1e3a8a', '#dc2626', '#ffffff', 'Charrúa', 14000, 'Joaquín Boghossian'],
  ['rac_uy', 'Racing Club', 'Racing-URU', 'RAU', 'URU', 'SA', 'liga_uru', 2, 'Uruguai', '#15803d', '#ffffff', '#ffffff', 'Parque Osvaldo Roberto', 8500, 'Darío Rodríguez'],
  ['uru_ces', 'Central Español FC', 'Central Esp.', 'CES', 'URU', 'SA', 'liga_uru', 2, 'Uruguai', '#dc2626', '#1e3a8a', '#ffffff', 'Parque Palermo', 6500, 'Pablo De Ambrosio'],
  ['uru_mal', 'Deportivo Maldonado', 'Dep. Maldonado', 'MAL', 'URU', 'SA', 'liga_uru', 2, 'Uruguai', '#dc2626', '#15803d', '#ffffff', 'Domingo Burgueño', 25000, 'Martín Piñeyro'],
  ['pro_uy', 'CA Progreso', 'Progreso', 'PRO', 'URU', 'SA', 'liga_uru', 2, 'Uruguai', '#dc2626', '#facc15', '#ffffff', 'Abraham Paladino', 5400, 'Javier Méndez'],
  ['wan', 'Montevideo Wanderers', 'Wanderers', 'WAN', 'URU', 'SA', 'liga_uru', 3, 'Uruguai', '#111111', '#ffffff', '#ffffff', 'Parque Viera', 10000, 'Antonio Pacheco'],
  ['uru_cla', 'Cerro Largo FC', 'Cerro Largo', 'CLA', 'URU', 'SA', 'liga_uru', 2, 'Uruguai', '#1d4ed8', '#ffffff', '#ffffff', 'Ubilla de Melo', 9000, 'Danielo Núñez'],
  ['dan', 'Danubio FC', 'Danubio', 'DAN', 'URU', 'SA', 'liga_uru', 3, 'Uruguai', '#111111', '#ffffff', '#ffffff', 'Jardines del Hipódromo', 18000, 'Alejandro Apud'],
  ['cer_uy', 'CA Cerro', 'Cerro-URU', 'CER', 'URU', 'SA', 'liga_uru', 2, 'Uruguai', '#0284c7', '#ffffff', '#ffffff', 'Luis Tróccoli', 25000, 'Tabaré Silva'],

  // === EQUADOR (16) ===
  ['idv', 'Independiente del Valle', 'Ind. del Valle', 'IDV', 'EQU', 'SA', 'liga_equ', 4, 'Equador', '#1e3a8a', '#111111', '#ffffff', 'Banco Guayaquil', 12000, 'Javier Rabanal'],
  ['ldu', 'LDU Quito', 'LDU Quito', 'LDU', 'EQU', 'SA', 'liga_equ', 4, 'Equador', '#ffffff', '#dc2626', '#0f172a', 'Rodrigo Paz Delgado', 41575, 'Pablo Sánchez'],
  ['uca_eq', 'Universidad Católica', 'U. Católica-EQ', 'UCE', 'EQU', 'SA', 'liga_equ', 3, 'Equador', '#0284c7', '#ffffff', '#ffffff', 'Olímpico Atahualpa', 35258, 'Diego Martínez'],
  ['eme', 'CS Emelec', 'Emelec', 'EME', 'EQU', 'SA', 'liga_equ', 3, 'Equador', '#1d4ed8', '#ffffff', '#ffffff', 'George Capwell', 40000, 'Jorge Célico'],
  ['bsc', 'Barcelona SC', 'Barcelona-EQU', 'BSC', 'EQU', 'SA', 'liga_equ', 4, 'Equador', '#facc15', '#111111', '#0f172a', 'Monumental Banco Pichincha', 59283, 'Segundo Castillo'],
  ['auc', 'SD Aucas', 'Aucas', 'AUC', 'EQU', 'SA', 'liga_equ', 3, 'Equador', '#facc15', '#dc2626', '#0f172a', 'Gonzalo Pozo Ripalda', 18799, 'Gabriel Pereyra'],
  ['mac', 'CD Macará', 'Macará', 'MAC', 'EQU', 'SA', 'liga_equ', 3, 'Equador', '#0284c7', '#ffffff', '#ffffff', 'Bellavista', 16467, 'Alexandre Pallarés'],
  ['ore', 'Orense SC', 'Orense', 'ORE', 'EQU', 'SA', 'liga_equ', 2, 'Equador', '#15803d', '#ffffff', '#ffffff', '9 de Mayo', 16500, 'Santiago Escobar'],
  ['dcu', 'Deportivo Cuenca', 'Dep. Cuenca', 'DCU', 'EQU', 'SA', 'liga_equ', 3, 'Equador', '#dc2626', '#111111', '#ffffff', 'Alejandro Serrano Aguilar', 18549, 'Norberto Araujo'],
  ['equ_gua', 'Guayaquil City FC', 'Guayaquil City', 'GCY', 'EQU', 'SA', 'liga_equ', 2, 'Equador', '#38bdf8', '#111111', '#0f172a', 'Christian Benítez', 10152, 'Pool Gavilánez'],
  ['equ_leo', 'Leones FC', 'Leones-EQU', 'LEO', 'EQU', 'SA', 'liga_equ', 2, 'Equador', '#dc2626', '#facc15', '#ffffff', 'Olímpico Atahualpa', 35258, 'Juan Zubeldía'],
  ['lib_ec', 'Libertad FC', 'Libertad-EQU', 'LIB', 'EQU', 'SA', 'liga_equ', 2, 'Equador', '#ea580c', '#111111', '#ffffff', 'Reina del Cisne', 14935, 'Juan Carlos León'],
  ['mus', 'Mushuc Runa SC', 'Mushuc Runa', 'MUS', 'EQU', 'SA', 'liga_equ', 2, 'Equador', '#15803d', '#dc2626', '#ffffff', 'COAC Mushuc Runa', 8200, 'Éver Hugo Almeida'],
  ['dln', 'Delfín SC', 'Delfín', 'DLN', 'EQU', 'SA', 'liga_equ', 2, 'Equador', '#0284c7', '#facc15', '#ffffff', 'Jocay', 21000, 'Nicolás Chietino'],
  ['tec', 'Técnico Universitario', 'Técnico Univ.', 'TEC', 'EQU', 'SA', 'liga_equ', 2, 'Equador', '#dc2626', '#ffffff', '#ffffff', 'Bellavista', 16467, 'Paúl Vélez'],
  ['man_ec', 'Manta FC', 'Manta', 'MAN', 'EQU', 'SA', 'liga_equ', 2, 'Equador', '#38bdf8', '#1e3a8a', '#ffffff', 'Jocay', 21000, 'Efrén Mera'],

  // === CHILE (16) ===
  ['uca', 'CD Universidad Católica', 'U. Católica-CHI', 'UCA', 'CHI', 'SA', 'liga_chi', 4, 'Chile', '#ffffff', '#1d4ed8', '#0f172a', 'Claro Arena', 20000, 'Tiago Nunes'],
  ['ccl', 'CSD Colo-Colo', 'Colo-Colo', 'CCL', 'CHI', 'SA', 'liga_chi', 4, 'Chile', '#ffffff', '#111111', '#0f172a', 'Monumental David Arellano', 47347, 'Jorge Almirón'],
  ['uch', 'Universidad de Chile', 'Univ. de Chile', 'UCH', 'CHI', 'SA', 'liga_chi', 4, 'Chile', '#1d4ed8', '#ffffff', '#ffffff', 'Nacional Julio Martínez', 48665, 'Gustavo Álvarez'],
  ['ohi', "CD O'Higgins", "O'Higgins", 'OHI', 'CHI', 'SA', 'liga_chi', 3, 'Chile', '#38bdf8', '#ffffff', '#0f172a', 'El Teniente', 12476, 'Francisco Meneghini'],
  ['coq', 'Coquimbo Unido', 'Coquimbo', 'COQ', 'CHI', 'SA', 'liga_chi', 3, 'Chile', '#facc15', '#111111', '#0f172a', 'Francisco Sánchez Rumoroso', 18750, 'Esteban González'],
  ['aud', 'Audax Italiano', 'Audax Italiano', 'AUD', 'CHI', 'SA', 'liga_chi', 3, 'Chile', '#15803d', '#ffffff', '#ffffff', 'Bicentenario La Florida', 12000, 'Juan José Ribera'],
  ['eve_cl', 'Everton de Viña', 'Everton-CHI', 'EVE', 'CHI', 'SA', 'liga_chi', 3, 'Chile', '#1e3a8a', '#facc15', '#ffffff', 'Sausalito', 21000, 'Gustavo Leal'],
  ['pcl', 'CD Palestino', 'Palestino', 'PCL', 'CHI', 'SA', 'liga_chi', 3, 'Chile', '#dc2626', '#15803d', '#ffffff', 'La Cisterna', 8000, 'Lucas Bovaglio'],
  ['lim_cl', 'Deportes Limache', 'Limache', 'LIM', 'CHI', 'SA', 'liga_chi', 2, 'Chile', '#dc2626', '#111111', '#ffffff', 'Nicolás Chahuán', 9200, 'Víctor Rivero'],
  ['lse', 'Deportes La Serena', 'La Serena', 'LSE', 'CHI', 'SA', 'liga_chi', 2, 'Chile', '#7f1d1d', '#ffffff', '#ffffff', 'La Portada', 18243, 'Erwin Durán'],
  ['chi_udc', 'Universidad de Concepción', 'U. Concepción', 'UDC', 'CHI', 'SA', 'liga_chi', 2, 'Chile', '#facc15', '#1e3a8a', '#0f172a', 'Ester Roa', 30448, 'Cristián Muñoz'],
  ['nub', 'CD Ñublense', 'Ñublense', 'NUB', 'CHI', 'SA', 'liga_chi', 2, 'Chile', '#dc2626', '#111111', '#ffffff', 'Nelson Oyarzún', 12000, 'Francisco Arrué'],
  ['ula', 'Unión La Calera', 'U. La Calera', 'ULA', 'CHI', 'SA', 'liga_chi', 2, 'Chile', '#dc2626', '#ffffff', '#ffffff', 'Nicolás Chahuán', 9200, 'Walter Lemma'],
  ['hua', 'CD Huachipato', 'Huachipato', 'HUA', 'CHI', 'SA', 'liga_chi', 3, 'Chile', '#1d4ed8', '#111111', '#ffffff', 'CAP-Acero', 10500, 'Jaime García'],
  ['cob', 'CD Cobresal', 'Cobresal', 'COB', 'CHI', 'SA', 'liga_chi', 2, 'Chile', '#ea580c', '#ffffff', '#ffffff', 'El Cobre', 12000, 'Gustavo Huerta'],
  ['chi_dco', 'Deportes Concepción', 'Dep. Concepción', 'DCO', 'CHI', 'SA', 'liga_chi', 2, 'Chile', '#7e22ce', '#ffffff', '#ffffff', 'Ester Roa', 30448, 'Manuel Suárez'],

  // === PARAGUAI (12) ===
  ['oli', 'Club Olimpia', 'Olimpia', 'OLI', 'PAR', 'SA', 'liga_par', 4, 'Paraguai', '#111111', '#ffffff', '#ffffff', 'Osvaldo Domínguez Dibb', 22000, 'Martín Palermo'],
  ['cer', 'Club Cerro Porteño', 'Cerro Porteño', 'CER', 'PAR', 'SA', 'liga_par', 4, 'Paraguai', '#dc2626', '#1e3a8a', '#ffffff', 'La Nueva Olla', 45000, 'Diego Martínez'],
  ['lib', 'Club Libertad', 'Libertad', 'LIB', 'PAR', 'SA', 'liga_par', 4, 'Paraguai', '#111111', '#ffffff', '#ffffff', 'La Huerta', 10100, 'Sergio Aquino'],
  ['gua_py', 'Club Guaraní', 'Guaraní-PAR', 'GPY', 'PAR', 'SA', 'liga_par', 3, 'Paraguai', '#facc15', '#111111', '#0f172a', 'Rogelio Livieres', 8000, 'Francisco Arce'],
  ['nac_py', 'Club Nacional', 'Nacional-PAR', 'NPY', 'PAR', 'SA', 'liga_par', 3, 'Paraguai', '#ffffff', '#1d4ed8', '#0f172a', 'Arsenio Erico', 7500, 'Víctor Bernay'],
  ['luq', 'Sportivo Luqueño', 'Luqueño', 'LUQ', 'PAR', 'SA', 'liga_par', 3, 'Paraguai', '#facc15', '#1d4ed8', '#0f172a', 'Feliciano Cáceres', 26974, 'Gustavo Morínigo'],
  ['tri', 'Sportivo Trinidense', 'Trinidense', 'TRI', 'PAR', 'SA', 'liga_par', 2, 'Paraguai', '#facc15', '#1e3a8a', '#0f172a', 'Martín Torres', 3000, 'José Arrúa'],
  ['rec', 'Recoleta FC', 'Recoleta', 'REC', 'PAR', 'SA', 'liga_par', 2, 'Paraguai', '#facc15', '#111111', '#0f172a', 'Roque Battilana', 6000, 'Jorge González'],
  ['ame_py', 'Sportivo Ameliano', 'Ameliano', 'APY', 'PAR', 'SA', 'liga_par', 2, 'Paraguai', '#1d4ed8', '#ffffff', '#ffffff', 'Martín Torres', 3000, 'Aldo Bobadilla'],
  ['dos_may', 'CS 2 de Mayo', '2 de Mayo', '2DM', 'PAR', 'SA', 'liga_par', 2, 'Paraguai', '#0284c7', '#ffffff', '#ffffff', 'Río Parapití', 25000, 'Felipe Giménez'],
  ['par_rub', 'Club Rubio Ñu', 'Rubio Ñu', 'RNU', 'PAR', 'SA', 'liga_par', 2, 'Paraguai', '#15803d', '#ffffff', '#ffffff', 'La Arboleda', 8000, 'Héctor Marecos'],
  ['par_slo', 'Sportivo San Lorenzo', 'San Lorenzo-PAR', 'SLP', 'PAR', 'SA', 'liga_par', 2, 'Paraguai', '#dc2626', '#ffffff', '#ffffff', 'Gunther Vogel', 5000, 'Miguel Cristaldo'],

  // === PERU (18) ===
  ['uni', 'Universitario de Deportes', 'Universitario', 'UNI', 'PER', 'SA', 'liga_per', 4, 'Peru', '#fef3c7', '#7f1d1d', '#0f172a', 'Monumental U', 80093, 'Fabián Bustos'],
  ['ali_pe', 'Alianza Lima', 'Alianza Lima', 'ALI', 'PER', 'SA', 'liga_per', 4, 'Peru', '#1e3a8a', '#ffffff', '#ffffff', 'Alejandro Villanueva', 33938, 'Néstor Gorosito'],
  ['scr', 'Sporting Cristal', 'Sp. Cristal', 'SCR', 'PER', 'SA', 'liga_per', 4, 'Peru', '#38bdf8', '#ffffff', '#0f172a', 'Alberto Gallardo', 11600, 'Guillermo Farré'],
  ['mel', 'FBC Melgar', 'Melgar', 'MEL', 'PER', 'SA', 'liga_per', 3, 'Peru', '#dc2626', '#111111', '#ffffff', 'Monumental UNSA', 60370, 'Walter Ribonetto'],
  ['cus', 'Cusco FC', 'Cusco FC', 'CUS', 'PER', 'SA', 'liga_per', 3, 'Peru', '#111111', '#facc15', '#ffffff', 'Inca Garcilaso', 42000, 'Miguel Rondelli'],
  ['cie', 'Club Cienciano', 'Cienciano', 'CIE', 'PER', 'SA', 'liga_per', 3, 'Peru', '#dc2626', '#ffffff', '#ffffff', 'Inca Garcilaso', 42000, 'Cristian Díaz'],
  ['com', 'Comerciantes Unidos', 'Comerciantes', 'COM', 'PER', 'SA', 'liga_per', 2, 'Peru', '#7e22ce', '#ffffff', '#ffffff', 'Germán Contreras', 6300, 'Martín Cardetti'],
  ['sbo', 'Sport Boys', 'Sport Boys', 'SBO', 'PER', 'SA', 'liga_per', 2, 'Peru', '#ec4899', '#111111', '#ffffff', 'Miguel Grau', 17000, 'Cristian Paulucci'],
  ['dga', 'Deportivo Garcilaso', 'Dep. Garcilaso', 'DGA', 'PER', 'SA', 'liga_per', 2, 'Peru', '#0284c7', '#ffffff', '#ffffff', 'Inca Garcilaso', 42000, 'Guillermo Duró'],
  ['aas', 'Alianza Atlético Sullana', 'Alianza Atl.', 'AAS', 'PER', 'SA', 'liga_per', 2, 'Peru', '#1d4ed8', '#ffffff', '#ffffff', 'Campeones del 36', 12000, 'Gerardo Ameli'],
  ['shu', 'Sport Huancayo', 'Sp. Huancayo', 'SHU', 'PER', 'SA', 'liga_per', 2, 'Peru', '#dc2626', '#facc15', '#ffffff', 'Huancayo', 20000, 'Richard Pellejero'],
  ['jpa', 'Club Juan Pablo II', 'Juan Pablo II', 'JPA', 'PER', 'SA', 'liga_per', 2, 'Peru', '#facc15', '#ffffff', '#0f172a', 'Municipal Bernal', 7000, 'Santiago Acasiete'],
  ['adt', 'Asociación Deportiva Tarma', 'ADT Tarma', 'ADT', 'PER', 'SA', 'liga_per', 2, 'Peru', '#38bdf8', '#ffffff', '#0f172a', 'Unión Tarma', 9100, 'Carlos Desio'],
  ['agr', 'Club Atlético Grau', 'Atl. Grau', 'AGR', 'PER', 'SA', 'liga_per', 2, 'Peru', '#ffffff', '#facc15', '#0f172a', 'Campeones del 36', 12000, 'Ángel Comizzo'],
  ['per_caj', 'FC Cajamarca', 'FC Cajamarca', 'CAJ', 'PER', 'SA', 'liga_per', 2, 'Peru', '#1d4ed8', '#facc15', '#ffffff', 'Héroes de San Ramón', 10495, 'Pablo Bossi'],
  ['utc', 'UTC Cajamarca', 'UTC', 'UTC', 'PER', 'SA', 'liga_per', 2, 'Peru', '#7f1d1d', '#ffffff', '#ffffff', 'Germán Contreras', 6300, 'Hernán Darío Gómez'],
  ['cha_pe', 'CD Los Chankas', 'Los Chankas', 'CHA', 'PER', 'SA', 'liga_per', 2, 'Peru', '#7f1d1d', '#facc15', '#ffffff', 'Los Chankas', 10000, 'Jorge Vivaldo'],
  ['per_moq', 'Deportivo Moquegua', 'Dep. Moquegua', 'MOQ', 'PER', 'SA', 'liga_per', 2, 'Peru', '#dc2626', '#111111', '#ffffff', '25 de Noviembre', 21000, 'Jaime Serna'],

  // === BOLÍVIA (16) ===
  ['bol', 'Club Bolívar', 'Bolívar', 'BOL', 'BOL', 'SA', 'liga_bol', 4, 'Bolívia', '#38bdf8', '#ffffff', '#0f172a', 'Hernando Siles', 41143, 'Flavio Robatto'],
  ['blo', 'Club Blooming', 'Blooming', 'BLO', 'BOL', 'SA', 'liga_bol', 3, 'Bolívia', '#0284c7', '#ffffff', '#ffffff', 'Tahuichi Aguilera', 38000, 'Mauricio Soria'],
  ['nap_bo', 'CA Nacional Potosí', 'Nac. Potosí', 'NPO', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#dc2626', '#ffffff', '#ffffff', 'Víctor Agustín Ugarte', 32105, 'César Vigevani'],
  ['gua_bo', 'CD Guabirá', 'Guabirá', 'GUA', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#dc2626', '#ffffff', '#ffffff', 'Gilberto Parada', 18000, 'Rolando Carlen'],
  ['bol_str', 'The Strongest', 'The Strongest', 'STR', 'BOL', 'SA', 'liga_bol', 3, 'Bolívia', '#facc15', '#111111', '#0f172a', 'Hernando Siles', 41143, 'Antônio Carlos Zago'],
  ['ori', 'Oriente Petrolero', 'Oriente Pet.', 'ORI', 'BOL', 'SA', 'liga_bol', 3, 'Bolívia', '#15803d', '#ffffff', '#ffffff', 'Tahuichi Aguilera', 38000, 'Joaquín Monasterio'],
  ['alw', 'Club Always Ready', 'Always Ready', 'ALW', 'BOL', 'SA', 'liga_bol', 3, 'Bolívia', '#dc2626', '#ffffff', '#ffffff', 'Municipal de El Alto', 25000, 'Eduardo Villegas'],
  ['sab', 'San Antonio Bulo Bulo', 'San Antonio', 'SAB', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#38bdf8', '#15803d', '#0f172a', 'Carlos Villegas', 17000, 'Julio César Baldivieso'],
  ['uni_bo', 'Universitario de Vinto', 'U. de Vinto', 'UVI', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#15803d', '#ffffff', '#ffffff', 'Félix Capriles', 32000, 'Thiago Leitão'],
  ['abb', 'Club ABB', 'ABB', 'ABB', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#facc15', '#111111', '#0f172a', 'Municipal de El Alto', 25000, 'Julio Quinteros'],
  ['gvs', 'GV San José', 'GV San José', 'GVS', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#38bdf8', '#ffffff', '#0f172a', 'Jesús Bermúdez', 33000, 'Dalcio Giovagnoli'],
  ['aur', 'Club Aurora', 'Aurora', 'AUR', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#38bdf8', '#ffffff', '#0f172a', 'Félix Capriles', 32000, 'Daniel Farrar'],
  ['bol_rpo', 'Real Potosí', 'Real Potosí', 'RPO', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#7e22ce', '#ffffff', '#ffffff', 'Víctor Agustín Ugarte', 32105, 'Cleibson Ferreira'],
  ['tom_bo', 'CD Real Tomayapo', 'Real Tomayapo', 'TOM', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#15803d', '#ffffff', '#ffffff', 'IV Centenario', 15000, 'Humberto Viviani'],
  ['ipe', 'Independiente Petrolero', 'Ind. Petrolero', 'IPE', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#dc2626', '#ffffff', '#ffffff', 'Olímpico Patria', 30700, 'Marcelo Robledo'],
  ['ror', 'Real Oruro', 'Real Oruro', 'ROR', 'BOL', 'SA', 'liga_bol', 2, 'Bolívia', '#dc2626', '#facc15', '#ffffff', 'Jesús Bermúdez', 33000, 'Alberto Illanes'],

  // === VENEZUELA (14) ===
  ['mon', 'Monagas SC', 'Monagas', 'MON', 'VEN', 'SA', 'liga_ven', 2, 'Venezuela', '#1e3a8a', '#dc2626', '#ffffff', 'Monumental de Maturín', 51796, 'Jhonny Ferreira'],
  ['cbb', 'Carabobo FC', 'Carabobo', 'CBB', 'VEN', 'SA', 'liga_ven', 3, 'Venezuela', '#7f1d1d', '#ffffff', '#ffffff', 'Misael Delgado', 10400, 'Diego Merino'],
  ['ven_dtv', 'Deportivo Táchira', 'Dep. Táchira', 'DTA', 'VEN', 'SA', 'liga_ven', 3, 'Venezuela', '#facc15', '#111111', '#0f172a', 'Pueblo Nuevo', 38755, 'Edgar Pérez Greco'],
  ['pca', 'Academia Puerto Cabello', 'Puerto Cabello', 'PCA', 'VEN', 'SA', 'liga_ven', 2, 'Venezuela', '#1e3a8a', '#ea580c', '#ffffff', 'La Bombonerita', 7500, 'Vasco Faísca'],
  ['lgu', 'Deportivo La Guaira', 'La Guaira', 'LGU', 'VEN', 'SA', 'liga_ven', 3, 'Venezuela', '#ea580c', '#111111', '#ffffff', 'Olímpico UCV', 20900, 'Juan Domingo Tolisano'],
  ['met', 'Metropolitanos FC', 'Metropolitanos', 'MET', 'VEN', 'SA', 'liga_ven', 2, 'Venezuela', '#7e22ce', '#ffffff', '#ffffff', 'Olímpico UCV', 20900, 'Roland Marcenaro'],
  ['car', 'Caracas FC', 'Caracas', 'CAR', 'VEN', 'SA', 'liga_ven', 3, 'Venezuela', '#dc2626', '#111111', '#ffffff', 'Olímpico UCV', 20900, 'Fernando Aristeguieta'],
  ['por_ve', 'Portuguesa FC', 'Portuguesa-VEN', 'POR', 'VEN', 'SA', 'liga_ven', 2, 'Venezuela', '#dc2626', '#111111', '#ffffff', 'José Antonio Páez', 14000, 'Giancarlo Maldonado'],
  ['ucv', 'UCV FC', 'UCV', 'UCV', 'VEN', 'SA', 'liga_ven', 3, 'Venezuela', '#1d4ed8', '#dc2626', '#ffffff', 'Olímpico UCV', 20900, 'Daniel Sasso'],
  ['zam', 'Zamora FC', 'Zamora', 'ZAM', 'VEN', 'SA', 'liga_ven', 2, 'Venezuela', '#111111', '#ffffff', '#ffffff', 'Agustín Tovar', 29800, 'Adolfo Monsalve'],
  ['rzu', 'Deportivo Rayo Zuliano', 'Rayo Zuliano', 'RZU', 'VEN', 'SA', 'liga_ven', 2, 'Venezuela', '#0284c7', '#111111', '#ffffff', 'Pachencho Romero', 40800, 'Javier Villafraz'],
  ['anz', 'Anzoátegui FC', 'Anzoátegui', 'ANZ', 'VEN', 'SA', 'liga_ven', 2, 'Venezuela', '#facc15', '#dc2626', '#0f172a', 'José Antonio Anzoátegui', 37485, 'Leonardo González'],
  ['eme_ve', 'Estudiantes de Mérida', 'Est. Mérida', 'EMR', 'VEN', 'SA', 'liga_ven', 2, 'Venezuela', '#dc2626', '#ffffff', '#ffffff', 'Metropolitano de Mérida', 42200, 'Daniel Farías'],
  ['ven_tru', 'Trujillanos FC', 'Trujillanos', 'TRU', 'VEN', 'SA', 'liga_ven', 2, 'Venezuela', '#78350f', '#facc15', '#ffffff', 'José Alberto Pérez', 25000, 'Oswaldo Chaurant'],
];

export const WORLD_LEAGUES_CLUBS_META: NonEuClubMetaTuple[] = [
  // === EUA / MLS (30) ===
  ['wl_usa_mia', 'Inter Miami CF', 'Inter Miami', 'MIA', 'USA', 'WL', 'usa_mls', 4, 'Estados Unidos', '#f472b6', '#111111', '#0f172a', 'Nu Stadium', 26700, 'Javier Mascherano'],
  ['wl_usa_lafc', 'Los Angeles FC', 'LAFC', 'LAF', 'USA', 'WL', 'usa_mls', 4, 'Estados Unidos', '#111111', '#facc15', '#ffffff', 'BMO Stadium', 22000, 'Marc Dos Santos'],
  ['wl_usa_clb', 'Columbus Crew', 'Columbus Crew', 'CLB', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#facc15', '#111111', '#0f172a', 'ScottsMiracle-Gro Field', 20371, 'Henrik Rydström'],
  ['wl_usa_cin', 'FC Cincinnati', 'FC Cincinnati', 'CIN', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#1e3a8a', '#ea580c', '#ffffff', 'TQL Stadium', 26000, 'Pat Noonan'],
  ['wl_usa_lag', 'LA Galaxy', 'LA Galaxy', 'LAG', 'USA', 'WL', 'usa_mls', 4, 'Estados Unidos', '#ffffff', '#1e3a8a', '#0f172a', 'Dignity Health Sports Park', 27000, 'Greg Vanney'],
  ['wl_usa_sea', 'Seattle Sounders FC', 'Seattle Sounders', 'SEA', 'USA', 'WL', 'usa_mls', 4, 'Estados Unidos', '#16a34a', '#1e3a8a', '#ffffff', 'Lumen Field', 37722, 'Brian Schmetzer'],
  ['wl_usa_nyc', 'New York City FC', 'New York City', 'NYC', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#38bdf8', '#1e3a8a', '#0f172a', 'Yankee Stadium', 30321, 'Pascal Jansen'],
  ['wl_usa_phi', 'Philadelphia Union', 'Philadelphia Union', 'PHI', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#1e3a8a', '#facc15', '#ffffff', 'Subaru Park', 18500, 'Bradley Carnell'],
  ['wl_usa_van', 'Vancouver Whitecaps FC', 'Vancouver WC', 'VAN', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#1e3a8a', '#ffffff', '#ffffff', 'BC Place', 22120, 'Jesper Sørensen'],
  ['wl_usa_atl', 'Atlanta United FC', 'Atlanta United', 'ATL', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#dc2626', '#111111', '#ffffff', 'Mercedes-Benz Stadium', 42500, 'Gerardo Martino'],
  ['wl_usa_orl', 'Orlando City SC', 'Orlando City', 'ORL', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#7e22ce', '#facc15', '#ffffff', 'Inter&Co Stadium', 25500, 'Óscar Pareja'],
  ['wl_usa_hou', 'Houston Dynamo FC', 'Houston Dynamo', 'HOU', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#ea580c', '#111111', '#ffffff', 'Shell Energy Stadium', 22039, 'Ben Olsen'],
  ['wl_usa_min', 'Minnesota United FC', 'Minnesota Utd', 'MIN', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#475569', '#38bdf8', '#ffffff', 'Allianz Field', 19400, 'Eric Ramsay'],
  ['wl_usa_clt', 'Charlotte FC', 'Charlotte FC', 'CLT', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#0284c7', '#111111', '#ffffff', 'Bank of America Stadium', 38000, 'Dean Smith'],
  ['wl_usa_nsh', 'Nashville SC', 'Nashville SC', 'NSH', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#facc15', '#1e3a8a', '#0f172a', 'Geodis Park', 30000, 'B. J. Callaghan'],
  ['wl_usa_nyrb', 'Red Bull New York', 'NY Red Bulls', 'NYR', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#e11d48', '#ffffff', '#ffffff', 'Sports Illustrated Stadium', 25000, 'Michael Bradley'],
  ['wl_usa_rsl', 'Real Salt Lake', 'Real Salt Lake', 'RSL', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#b91c1c', '#1e3a8a', '#ffffff', 'America First Field', 20213, 'Pablo Mastroeni'],
  ['wl_usa_por', 'Portland Timbers', 'Portland Timbers', 'POR', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#15803d', '#facc15', '#ffffff', 'Providence Park', 25218, 'Phil Neville'],
  ['wl_usa_sd', 'San Diego FC', 'San Diego FC', 'SDF', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#1e3a8a', '#38bdf8', '#ffffff', 'Snapdragon Stadium', 35000, 'Mikey Varas'],
  ['wl_usa_dal', 'FC Dallas', 'FC Dallas', 'DAL', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#dc2626', '#1e3a8a', '#ffffff', 'Toyota Stadium', 19096, 'Eric Quill'],
  ['wl_usa_aus', 'Austin FC', 'Austin FC', 'AUS', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#16a34a', '#111111', '#ffffff', 'Q2 Stadium', 20738, 'Nico Estévez'],
  ['wl_usa_chi', 'Chicago Fire FC', 'Chicago Fire', 'CHI', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#dc2626', '#1e3a8a', '#ffffff', 'Soldier Field', 24995, 'Gregg Berhalter'],
  ['wl_usa_col', 'Colorado Rapids', 'Colorado Rapids', 'COL', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#7f1d1d', '#38bdf8', '#ffffff', "Dick's Sporting Goods Park", 18061, 'Matt Wells'],
  ['wl_usa_stl', 'St. Louis City SC', 'St. Louis City', 'STL', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#e11d48', '#1e3a8a', '#ffffff', 'Energizer Park', 22423, 'Yoann Damet'],
  ['wl_usa_sj', 'San Jose Earthquakes', 'SJ Earthquakes', 'SJE', 'USA', 'WL', 'usa_mls', 2, 'Estados Unidos', '#1d4ed8', '#111111', '#ffffff', 'PayPal Park', 18000, 'Bruce Arena'],
  ['wl_usa_ne', 'New England Revolution', 'NE Revolution', 'NER', 'USA', 'WL', 'usa_mls', 2, 'Estados Unidos', '#1e3a8a', '#dc2626', '#ffffff', 'Gillette Stadium', 20000, 'Marko Mitrović'],
  ['wl_usa_tor', 'Toronto FC', 'Toronto FC', 'TOR', 'USA', 'WL', 'usa_mls', 3, 'Estados Unidos', '#dc2626', '#111111', '#ffffff', 'BMO Field', 28351, 'Robin Fraser'],
  ['wl_usa_skc', 'Sporting Kansas City', 'Sporting KC', 'SKC', 'USA', 'WL', 'usa_mls', 2, 'Estados Unidos', '#38bdf8', '#1e3a8a', '#0f172a', "Children's Mercy Park", 18467, 'Raphaël Wicky'],
  ['wl_usa_dc', 'D.C. United', 'D.C. United', 'DCU', 'USA', 'WL', 'usa_mls', 2, 'Estados Unidos', '#111111', '#dc2626', '#ffffff', 'Audi Field', 20000, 'René Weiler'],
  ['wl_usa_mtl', 'CF Montréal', 'CF Montréal', 'MTL', 'USA', 'WL', 'usa_mls', 2, 'Estados Unidos', '#1d4ed8', '#111111', '#ffffff', 'Saputo Stadium', 19619, 'Marco Donadel'],

  // === MÉXICO / LIGA MX (18) ===
  ['wl_mex_ame', 'Club América', 'América-MEX', 'AME', 'MEX', 'WL', 'mex_ligamx', 4, 'México', '#facc15', '#1e3a8a', '#0f172a', 'Estadio Azteca', 87523, 'André Jardine'],
  ['wl_mex_tol', 'Deportivo Toluca', 'Toluca', 'TOL', 'MEX', 'WL', 'mex_ligamx', 4, 'México', '#dc2626', '#ffffff', '#ffffff', 'Nemesio Díez', 30000, 'Antonio Mohamed'],
  ['wl_mex_caz', 'Cruz Azul', 'Cruz Azul', 'CAZ', 'MEX', 'WL', 'mex_ligamx', 4, 'México', '#1d4ed8', '#ffffff', '#ffffff', 'Ciudad de los Deportes', 36681, 'Vicente Sánchez'],
  ['wl_mex_mty', 'CF Monterrey', 'Monterrey', 'MTY', 'MEX', 'WL', 'mex_ligamx', 4, 'México', '#1e3a8a', '#ffffff', '#ffffff', 'Estadio BBVA', 53500, 'Martín Demichelis'],
  ['wl_mex_tig', 'Tigres UANL', 'Tigres', 'TIG', 'MEX', 'WL', 'mex_ligamx', 4, 'México', '#facc15', '#1e3a8a', '#0f172a', 'Universitario UANL', 41886, 'Guido Pizarro'],
  ['wl_mex_chi', 'CD Guadalajara', 'Chivas', 'CHI', 'MEX', 'WL', 'mex_ligamx', 4, 'México', '#dc2626', '#ffffff', '#ffffff', 'Estadio Akron', 46232, 'Óscar García'],
  ['wl_mex_pum', 'Pumas UNAM', 'Pumas UNAM', 'PUM', 'MEX', 'WL', 'mex_ligamx', 3, 'México', '#1e3a8a', '#facc15', '#ffffff', 'Olímpico Universitario', 72000, 'Efraín Juárez'],
  ['wl_mex_pac', 'CF Pachuca', 'Pachuca', 'PAC', 'MEX', 'WL', 'mex_ligamx', 3, 'México', '#1e3a8a', '#ffffff', '#ffffff', 'Estadio Hidalgo', 30000, 'Guillermo Almada'],
  ['wl_mex_leo', 'Club León', 'León', 'LEO', 'MEX', 'WL', 'mex_ligamx', 3, 'México', '#15803d', '#ffffff', '#ffffff', 'Nou Camp', 31297, 'Eduardo Berizzo'],
  ['wl_mex_tij', 'Club Tijuana', 'Tijuana', 'TIJ', 'MEX', 'WL', 'mex_ligamx', 3, 'México', '#dc2626', '#111111', '#ffffff', 'Estadio Caliente', 27333, 'Juan Carlos Osorio'],
  ['wl_mex_atl', 'Atlas FC', 'Atlas', 'ATL', 'MEX', 'WL', 'mex_ligamx', 3, 'México', '#dc2626', '#111111', '#ffffff', 'Estadio Jalisco', 55020, 'Gonzalo Pineda'],
  ['wl_mex_nec', 'Club Necaxa', 'Necaxa', 'NEC', 'MEX', 'WL', 'mex_ligamx', 3, 'México', '#dc2626', '#ffffff', '#ffffff', 'Estadio Victoria', 25500, 'Nicolás Larcamón'],
  ['wl_mex_san', 'Santos Laguna', 'Santos Laguna', 'SAN', 'MEX', 'WL', 'mex_ligamx', 3, 'México', '#15803d', '#ffffff', '#ffffff', 'TSM Corona', 30000, 'Fernando Ortiz'],
  ['wl_mex_slp', 'Atlético de San Luis', 'San Luis', 'SLP', 'MEX', 'WL', 'mex_ligamx', 3, 'México', '#dc2626', '#1e3a8a', '#ffffff', 'Alfonso Lastras', 27029, 'Domènec Torrent'],
  ['wl_mex_jua', 'FC Juárez', 'FC Juárez', 'JUA', 'MEX', 'WL', 'mex_ligamx', 2, 'México', '#16a34a', '#dc2626', '#ffffff', 'Olímpico Benito Juárez', 19703, 'Martín Varini'],
  ['wl_mex_que', 'Querétaro FC', 'Querétaro', 'QUE', 'MEX', 'WL', 'mex_ligamx', 2, 'México', '#1d4ed8', '#111111', '#ffffff', 'Corregidora', 34107, 'Benjamín Mora'],
  ['wl_mex_pue', 'Club Puebla', 'Puebla', 'PUE', 'MEX', 'WL', 'mex_ligamx', 2, 'México', '#1d4ed8', '#ffffff', '#ffffff', 'Cuauhtémoc', 51726, 'Pablo Guede'],
  ['wl_mex_ate', 'CF Atlante', 'Atlante', 'ATE', 'MEX', 'WL', 'mex_ligamx', 2, 'México', '#1e3a8a', '#dc2626', '#ffffff', 'Ciudad de los Deportes', 36681, 'Miguel Fuentes'],

  // === CANADÁ / CPL (8) ===
  ['wl_can_for', 'Forge FC', 'Forge FC', 'FOR', 'CAN', 'WL', 'can_cpl', 2, 'Canadá', '#ea580c', '#111111', '#ffffff', 'Hamilton Stadium', 23218, 'Bobby Smyrniotis'],
  ['wl_can_ao', 'Atlético Ottawa', 'Atl. Ottawa', 'AOT', 'CAN', 'WL', 'can_cpl', 2, 'Canadá', '#dc2626', '#1e3a8a', '#ffffff', 'TD Place', 24000, 'Diego Mejía'],
  ['wl_can_cav', 'Cavalry FC', 'Cavalry FC', 'CAV', 'CAN', 'WL', 'can_cpl', 2, 'Canadá', '#dc2626', '#15803d', '#ffffff', 'ATCO Field', 6000, 'Tommy Wheeldon Jr.'],
  ['wl_can_tor', 'Inter Toronto FC', 'Inter Toronto', 'ITO', 'CAN', 'WL', 'can_cpl', 2, 'Canadá', '#15803d', '#111111', '#ffffff', 'York Lions Stadium', 4000, 'Mauro Eustáquio'],
  ['wl_can_pac', 'Pacific FC', 'Pacific FC', 'PAC', 'CAN', 'WL', 'can_cpl', 2, 'Canadá', '#7e22ce', '#38bdf8', '#ffffff', 'Starlight Stadium', 6000, 'James Merriman'],
  ['wl_can_hfx', 'HFX Wanderers FC', 'HFX Wanderers', 'HFX', 'CAN', 'WL', 'can_cpl', 2, 'Canadá', '#0284c7', '#1e3a8a', '#ffffff', 'Wanderers Grounds', 6500, 'Patrice Gheisar'],
  ['wl_can_van', 'Vancouver FC', 'Vancouver FC', 'VFC', 'CAN', 'WL', 'can_cpl', 2, 'Canadá', '#111111', '#dc2626', '#ffffff', 'Willoughby Stadium', 6560, 'Afshin Ghotbi'],
  ['wl_can_que', 'FC Supra du Québec', 'Supra Québec', 'QUE', 'CAN', 'WL', 'can_cpl', 1, 'Canadá', '#1d4ed8', '#ffffff', '#ffffff', 'Complexe Claude-Robillard', 9500, 'Martin Nash'],

  // === ARÁBIA SAUDITA (18) ===
  ['wl_sau_hil', 'Al-Hilal SFC', 'Al-Hilal', 'HIL', 'SAU', 'WL', 'sau_pro', 5, 'Arábia Saudita', '#1d4ed8', '#ffffff', '#ffffff', 'Kingdom Arena', 26000, 'Simone Inzaghi'],
  ['wl_sau_ahl', 'Al-Ahli Saudi FC', 'Al-Ahli', 'AHL', 'SAU', 'WL', 'sau_pro', 5, 'Arábia Saudita', '#15803d', '#ffffff', '#ffffff', 'King Abdullah Sports City', 62345, 'Matthias Jaissle'],
  ['wl_sau_nas', 'Al-Nassr FC', 'Al-Nassr', 'NAS', 'SAU', 'WL', 'sau_pro', 5, 'Arábia Saudita', '#facc15', '#1d4ed8', '#0f172a', 'Al-Awwal Park', 25000, 'Stefano Pioli'],
  ['wl_sau_itt', 'Al-Ittihad Club', 'Al-Ittihad', 'ITT', 'SAU', 'WL', 'sau_pro', 5, 'Arábia Saudita', '#facc15', '#111111', '#0f172a', 'King Abdullah Sports City', 62345, 'Laurent Blanc'],
  ['wl_sau_qad', 'Al-Qadsiah FC', 'Al-Qadsiah', 'QAD', 'SAU', 'WL', 'sau_pro', 4, 'Arábia Saudita', '#dc2626', '#facc15', '#ffffff', 'Prince Mohamed bin Fahd', 26000, 'Míchel'],
  ['wl_sau_neo', 'NEOM SC', 'NEOM SC', 'NEO', 'SAU', 'WL', 'sau_pro', 4, 'Arábia Saudita', '#0284c7', '#111111', '#ffffff', 'King Khalid Sport City', 12000, 'Péricles Chamusca'],
  ['wl_sau_shb', 'Al-Shabab FC', 'Al-Shabab', 'SHB', 'SAU', 'WL', 'sau_pro', 3, 'Arábia Saudita', '#111111', '#ffffff', '#ffffff', 'Al-Shabab Stadium', 15000, 'Fatih Terim'],
  ['wl_sau_ett', 'Al-Ettifaq FC', 'Al-Ettifaq', 'ETT', 'SAU', 'WL', 'sau_pro', 3, 'Arábia Saudita', '#15803d', '#dc2626', '#ffffff', 'EGO Stadium', 15000, 'Saad Al-Shehri'],
  ['wl_sau_taa', 'Al-Taawoun FC', 'Al-Taawoun', 'TAA', 'SAU', 'WL', 'sau_pro', 3, 'Arábia Saudita', '#facc15', '#1e3a8a', '#0f172a', 'King Abdullah Sport City', 25000, 'Rodolfo Arruabarrena'],
  ['wl_sau_fat', 'Al-Fateh SC', 'Al-Fateh', 'FAT', 'SAU', 'WL', 'sau_pro', 3, 'Arábia Saudita', '#15803d', '#ffffff', '#ffffff', 'Al-Fateh Stadium', 11000, 'José Gomes'],
  ['wl_sau_kha', 'Al-Khaleej FC', 'Al-Khaleej', 'KHA', 'SAU', 'WL', 'sau_pro', 3, 'Arábia Saudita', '#facc15', '#15803d', '#0f172a', 'Prince Mohamed bin Fahd', 26000, 'Georgios Donis'],
  ['wl_sau_fay', 'Al-Fayha FC', 'Al-Fayha', 'FAY', 'SAU', 'WL', 'sau_pro', 3, 'Arábia Saudita', '#ea580c', '#1e3a8a', '#ffffff', 'Al Majmaah Sports City', 7000, 'Pedro Emanuel'],
  ['wl_sau_riy', 'Al-Riyadh SC', 'Al-Riyadh', 'RIY', 'SAU', 'WL', 'sau_pro', 2, 'Arábia Saudita', '#dc2626', '#111111', '#ffffff', 'Prince Turki bin Abdul Aziz', 15000, 'Sabri Lamouchi'],
  ['wl_sau_kho', 'Al-Kholood Club', 'Al-Kholood', 'KHO', 'SAU', 'WL', 'sau_pro', 2, 'Arábia Saudita', '#dc2626', '#15803d', '#ffffff', 'Al-Hazem Club Stadium', 8000, 'Noureddine Zekri'],
  ['wl_sau_dir', 'Al-Diriyah FC', 'Al-Diriyah', 'DIR', 'SAU', 'WL', 'sau_pro', 2, 'Arábia Saudita', '#78350f', '#ffffff', '#ffffff', 'Prince Faisal bin Fahd', 22500, 'Fabiano Flora'],
  ['wl_sau_abh', 'Abha Club', 'Abha', 'ABH', 'SAU', 'WL', 'sau_pro', 2, 'Arábia Saudita', '#0284c7', '#dc2626', '#ffffff', 'Prince Sultan bin Abdulaziz', 20000, 'Pitso Mosimane'],
  ['wl_sau_fai', 'Al-Faisaly FC', 'Al-Faisaly', 'FAI', 'SAU', 'WL', 'sau_pro', 2, 'Arábia Saudita', '#7f1d1d', '#ffffff', '#ffffff', 'Al Majmaah Sports City', 7000, 'Filipe Gouveia'],
  ['wl_sau_haz', 'Al-Hazem SC', 'Al-Hazem', 'HAZ', 'SAU', 'WL', 'sau_pro', 2, 'Arábia Saudita', '#facc15', '#dc2626', '#0f172a', 'Al-Hazem Club Stadium', 8000, 'Daniel Carreño'],

  // === RÚSSIA (16) ===
  ['wl_rus_zen', 'FC Zenit', 'Zenit', 'ZEN', 'RUS', 'WL', 'rus_premier', 4, 'Rússia', '#0284c7', '#ffffff', '#ffffff', 'Gazprom Arena', 68000, 'Sergei Semak'],
  ['wl_rus_krs', 'FC Krasnodar', 'Krasnodar', 'KRS', 'RUS', 'WL', 'rus_premier', 4, 'Rússia', '#15803d', '#111111', '#ffffff', 'Krasnodar Stadium', 35179, 'Murad Musaev'],
  ['wl_rus_spa', 'Spartak Moscou', 'Spartak Moscou', 'SPA', 'RUS', 'WL', 'rus_premier', 4, 'Rússia', '#dc2626', '#ffffff', '#ffffff', 'Lukoil Arena', 45360, 'Dejan Stanković'],
  ['wl_rus_csk', 'CSKA Moscou', 'CSKA Moscou', 'CSK', 'RUS', 'WL', 'rus_premier', 4, 'Rússia', '#dc2626', '#1d4ed8', '#ffffff', 'VEB Arena', 30457, 'Marko Nikolić'],
  ['wl_rus_lok', 'Lokomotiv Moscou', 'Lokomotiv', 'LOK', 'RUS', 'WL', 'rus_premier', 4, 'Rússia', '#dc2626', '#15803d', '#ffffff', 'RZD Arena', 27320, 'Mikhail Galaktionov'],
  ['wl_rus_dyn', 'Dinamo Moscou', 'Dinamo Moscou', 'DYN', 'RUS', 'WL', 'rus_premier', 4, 'Rússia', '#1d4ed8', '#ffffff', '#ffffff', 'VTB Arena', 25716, 'Marcel Lička'],
  ['wl_rus_rub', 'Rubin Kazan', 'Rubin Kazan', 'RUB', 'RUS', 'WL', 'rus_premier', 3, 'Rússia', '#7f1d1d', '#15803d', '#ffffff', 'Ak Bars Arena', 45379, 'Rashid Rakhimov'],
  ['wl_rus_ros', 'FK Rostov', 'Rostov', 'ROS', 'RUS', 'WL', 'rus_premier', 3, 'Rússia', '#facc15', '#1d4ed8', '#0f172a', 'Rostov Arena', 45000, 'Valery Karpin'],
  ['wl_rus_bal', 'Baltika Kaliningrad', 'Baltika', 'BAL', 'RUS', 'WL', 'rus_premier', 3, 'Rússia', '#1d4ed8', '#ffffff', '#ffffff', 'Rostec Arena', 35016, 'Andrey Talalaev'],
  ['wl_rus_akh', 'Akhmat Grozny', 'Akhmat Grozny', 'AKH', 'RUS', 'WL', 'rus_premier', 3, 'Rússia', '#15803d', '#ffffff', '#ffffff', 'Akhmat Arena', 30597, 'Sergei Tashuev'],
  ['wl_rus_kry', 'Krylya Sovetov Samara', 'Krylya Sovetov', 'KRY', 'RUS', 'WL', 'rus_premier', 3, 'Rússia', '#0284c7', '#ffffff', '#ffffff', 'Solidarnost Samara Arena', 44918, 'Igor Osinkin'],
  ['wl_rus_akr', 'Akron Togliatti', 'Akron', 'AKR', 'RUS', 'WL', 'rus_premier', 2, 'Rússia', '#dc2626', '#111111', '#ffffff', 'Solidarnost Samara Arena', 44918, 'Zaur Tedeev'],
  ['wl_rus_mak', 'Dinamo Makhachkala', 'Din. Makhachkala', 'MAK', 'RUS', 'WL', 'rus_premier', 2, 'Rússia', '#1d4ed8', '#ffffff', '#ffffff', 'Anzhi Arena', 26500, 'Khasanbi Bidzhiev'],
  ['wl_rus_ore', 'FK Orenburg', 'Orenburg', 'ORE', 'RUS', 'WL', 'rus_premier', 2, 'Rússia', '#0284c7', '#ffffff', '#ffffff', 'Gazovik Stadium', 10046, 'Vladimir Slišković'],
  ['wl_rus_rod', 'Rodina Moscou', 'Rodina Moscou', 'ROD', 'RUS', 'WL', 'rus_premier', 2, 'Rússia', '#0284c7', '#ffffff', '#ffffff', 'Sapsan Arena', 10000, 'Zoran Zeljković'],
  ['wl_rus_fak', 'Fakel Voronezh', 'Fakel Voronezh', 'FAK', 'RUS', 'WL', 'rus_premier', 2, 'Rússia', '#1d4ed8', '#ffffff', '#ffffff', 'Fakel Stadium', 10052, 'Dmitri Pyatibratov'],

  // === JAPÃO / J1 LEAGUE (20) ===
  ['wl_jpn_kob', 'Vissel Kobe', 'Vissel Kobe', 'KOB', 'JPN', 'WL', 'jpn_j1', 4, 'Japão', '#7f1d1d', '#ffffff', '#ffffff', 'Noevir Stadium Kobe', 30132, 'Takayuki Yoshida'],
  ['wl_jpn_kas', 'Kashima Antlers', 'Kashima Antlers', 'KAS', 'JPN', 'WL', 'jpn_j1', 4, 'Japão', '#b91c1c', '#1e3a8a', '#ffffff', 'Kashima Soccer Stadium', 40728, 'Toru Oniki'],
  ['wl_jpn_hir', 'Sanfrecce Hiroshima', 'Sanfrecce', 'HIR', 'JPN', 'WL', 'jpn_j1', 4, 'Japão', '#7e22ce', '#ffffff', '#ffffff', 'Edion Peace Wing', 28520, 'Michael Skibbe'],
  ['wl_jpn_urw', 'Urawa Red Diamonds', 'Urawa Reds', 'URW', 'JPN', 'WL', 'jpn_j1', 4, 'Japão', '#dc2626', '#111111', '#ffffff', 'Saitama Stadium 2002', 63700, 'Maciej Skorża'],
  ['wl_jpn_gam', 'Gamba Osaka', 'Gamba Osaka', 'GAM', 'JPN', 'WL', 'jpn_j1', 3, 'Japão', '#1d4ed8', '#111111', '#ffffff', 'Panasonic Stadium Suita', 39694, 'Dani Poyatos'],
  ['wl_jpn_ksw', 'Kashiwa Reysol', 'Kashiwa Reysol', 'KSW', 'JPN', 'WL', 'jpn_j1', 3, 'Japão', '#facc15', '#111111', '#0f172a', 'Sankyo Frontier Kashiwa', 15109, 'Ricardo Rodríguez'],
  ['wl_jpn_kyo', 'Kyoto Sanga FC', 'Kyoto Sanga', 'KYO', 'JPN', 'WL', 'jpn_j1', 3, 'Japão', '#7e22ce', '#ffffff', '#ffffff', 'Sanga Stadium by Kyocera', 21600, 'Cho Kwi-jae'],
  ['wl_jpn_mac', 'FC Machida Zelvia', 'Machida Zelvia', 'MAC', 'JPN', 'WL', 'jpn_j1', 3, 'Japão', '#0284c7', '#ffffff', '#ffffff', 'Machida GION Stadium', 15489, 'Go Kuroda'],
  ['wl_jpn_kaw', 'Kawasaki Frontale', 'Kawasaki Frontale', 'KAW', 'JPN', 'WL', 'jpn_j1', 3, 'Japão', '#0284c7', '#111111', '#ffffff', 'Uvance Todoroki', 26232, 'Shigetoshi Hasebe'],
  ['wl_jpn_ymf', 'Yokohama F. Marinos', 'Yokohama F.M.', 'YFM', 'JPN', 'WL', 'jpn_j1', 3, 'Japão', '#1d4ed8', '#dc2626', '#ffffff', 'Nissan Stadium', 72327, 'Steve Holland'],
  ['wl_jpn_fct', 'FC Tokyo', 'FC Tokyo', 'FCT', 'JPN', 'WL', 'jpn_j1', 3, 'Japão', '#1d4ed8', '#dc2626', '#ffffff', 'Ajinomoto Stadium', 47851, 'Rikizo Matsuhashi'],
  ['wl_jpn_cer', 'Cerezo Osaka', 'Cerezo Osaka', 'CER', 'JPN', 'WL', 'jpn_j1', 3, 'Japão', '#ec4899', '#1e3a8a', '#ffffff', 'Yodoko Sakura Stadium', 24481, 'Arthur Papas'],
  ['wl_jpn_nag', 'Nagoya Grampus', 'Nagoya Grampus', 'NAG', 'JPN', 'WL', 'jpn_j1', 3, 'Japão', '#dc2626', '#facc15', '#ffffff', 'Toyota Stadium', 43739, 'Kenta Hasegawa'],
  ['wl_jpn_avi', 'Avispa Fukuoka', 'Avispa Fukuoka', 'AVI', 'JPN', 'WL', 'jpn_j1', 3, 'Japão', '#1e3a8a', '#ffffff', '#ffffff', 'Best Denki Stadium', 21562, 'Myong-hwi Kim'],
  ['wl_jpn_tok', 'Tokyo Verdy', 'Tokyo Verdy', 'VER', 'JPN', 'WL', 'jpn_j1', 2, 'Japão', '#15803d', '#facc15', '#ffffff', 'Ajinomoto Stadium', 47851, 'Hiroshi Jofuku'],
  ['wl_jpn_shm', 'Shimizu S-Pulse', 'Shimizu S-Pulse', 'SHM', 'JPN', 'WL', 'jpn_j1', 2, 'Japão', '#ea580c', '#1e3a8a', '#ffffff', 'IAI Stadium Nihondaira', 19594, 'Tadahiro Akiba'],
  ['wl_jpn_okg', 'Fagiano Okayama', 'Fagiano Okayama', 'OKA', 'JPN', 'WL', 'jpn_j1', 2, 'Japão', '#7f1d1d', '#1e3a8a', '#ffffff', 'JFE Harenokuni Stadium', 15479, 'Takashi Kiyama'],
  ['wl_jpn_sho', 'Shonan Bellmare', 'Shonan Bellmare', 'SHO', 'JPN', 'WL', 'jpn_j1', 2, 'Japão', '#16a34a', '#1d4ed8', '#ffffff', 'Lemon Gas Stadium', 15380, 'Satoshi Yamaguchi'],
  ['wl_jpn_niig', 'Albirex Niigata', 'Albirex Niigata', 'NII', 'JPN', 'WL', 'jpn_j1', 2, 'Japão', '#ea580c', '#1d4ed8', '#ffffff', 'Denka Big Swan', 41684, 'Daisuke Kimori'],
  ['wl_jpn_yfc', 'Yokohama FC', 'Yokohama FC', 'YFC', 'JPN', 'WL', 'jpn_j1', 2, 'Japão', '#38bdf8', '#ffffff', '#0f172a', 'NHK Spring Mitsuzawa', 15454, 'Shuhei Yomoda'],

  // === EGITO (18) ===
  ['wl_egy_ahl', 'Al Ahly SC', 'Al Ahly', 'AHL', 'EGY', 'WL', 'egy_premier', 4, 'Egito', '#dc2626', '#ffffff', '#ffffff', 'Cairo International Stadium', 75000, 'Marcel Koller'],
  ['wl_egy_pyr', 'Pyramids FC', 'Pyramids', 'PYR', 'EGY', 'WL', 'egy_premier', 4, 'Egito', '#0284c7', '#1e3a8a', '#ffffff', '30 June Stadium', 30000, 'Krunoslav Jurčić'],
  ['wl_egy_zam', 'Zamalek SC', 'Zamalek', 'ZAM', 'EGY', 'WL', 'egy_premier', 4, 'Egito', '#ffffff', '#dc2626', '#0f172a', 'Cairo International Stadium', 75000, 'José Peseiro'],
  ['wl_egy_mas', 'Al Masry SC', 'Al Masry', 'MAS', 'EGY', 'WL', 'egy_premier', 3, 'Egito', '#15803d', '#ffffff', '#ffffff', 'Borg El Arab', 86000, 'Ali Maher'],
  ['wl_egy_fut', 'Modern Sport FC', 'Modern Sport', 'MOD', 'EGY', 'WL', 'egy_premier', 3, 'Egito', '#111111', '#dc2626', '#ffffff', 'Cairo International Stadium', 75000, 'Frank Dury'],
  ['wl_egy_cer', 'Ceramica Cleopatra', 'Ceramica', 'CER', 'EGY', 'WL', 'egy_premier', 3, 'Egito', '#7f1d1d', '#facc15', '#ffffff', 'Osman Ahmed Osman', 35000, 'Ayman El Ramady'],
  ['wl_egy_enp', 'ENPPI SC', 'ENPPI', 'ENP', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#1d4ed8', '#ffffff', '#ffffff', 'Petrosport Stadium', 16000, 'Mohamed Ismail'],
  ['wl_egy_zec', 'ZED FC', 'ZED FC', 'ZED', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#15803d', '#111111', '#ffffff', 'Cairo International Stadium', 75000, 'Magdy Abdel-Aty'],
  ['wl_egy_ism', 'Ismaily SC', 'Ismaily', 'ISM', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#facc15', '#1d4ed8', '#0f172a', 'Ismailia Stadium', 18525, 'Hamad Ibrahim'],
  ['wl_egy_iti', 'Al Ittihad Alexandria', 'Al Ittihad-EGY', 'ITI', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#15803d', '#ffffff', '#ffffff', 'Alexandria Stadium', 19676, 'Talaat Youssef'],
  ['wl_egy_smo', 'Smouha SC', 'Smouha', 'SMO', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#0284c7', '#ffffff', '#ffffff', 'Alexandria Stadium', 19676, 'Ahmed Samy'],
  ['wl_egy_nbk', 'National Bank of Egypt', 'National Bank', 'NBK', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#ea580c', '#15803d', '#ffffff', 'Cairo International Stadium', 75000, 'Tarek Mostafa'],
  ['wl_egy_phc', 'Pharco FC', 'Pharco', 'PHC', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#ea580c', '#111111', '#ffffff', 'Haras El Hodoud Stadium', 22000, 'Ahmed Khattab'],
  ['wl_egy_tal', "Tala'ea El Gaish", 'El Gaish', 'TAL', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#dc2626', '#111111', '#ffffff', 'Gehaz El Reyada', 20000, 'Abdel-Hamid Bassiouny'],
  ['wl_egy_gou', 'El Gouna FC', 'El Gouna', 'GOU', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#111111', '#ffffff', '#ffffff', 'Khaled Bichara', 12000, 'Alaa Abdel-Aal'],
  ['wl_egy_mah', 'Ghazl El Mahalla', 'El Mahalla', 'MAH', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#0284c7', '#111111', '#ffffff', 'El Mahalla Stadium', 20000, 'Shawky Gharib'],
  ['wl_egy_har', 'Haras El Hodoud', 'Haras El Hodoud', 'HAR', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#dc2626', '#111111', '#ffffff', 'Haras El Hodoud Stadium', 22000, 'Mohamed Youssef'],
  ['wl_egy_pet', 'Petrojet FC', 'Petrojet', 'PET', 'EGY', 'WL', 'egy_premier', 2, 'Egito', '#1d4ed8', '#dc2626', '#ffffff', 'Osman Ahmed Osman', 35000, 'Sayed Eid'],

  // === MARROCOS (16) ===
  ['wl_mar_far', 'AS FAR Rabat', 'AS FAR', 'FAR', 'MAR', 'WL', 'mar_botola', 4, 'Marrocos', '#111111', '#dc2626', '#ffffff', 'Prince Moulay Abdellah', 53000, 'Alexandre Santos'],
  ['wl_mar_rca', 'Raja Casablanca', 'Raja Casablanca', 'RCA', 'MAR', 'WL', 'mar_botola', 4, 'Marrocos', '#15803d', '#ffffff', '#ffffff', 'Stade Mohammed V', 45891, 'Lassaad Chabbi'],
  ['wl_mar_wac', 'Wydad AC', 'Wydad AC', 'WAC', 'MAR', 'WL', 'mar_botola', 4, 'Marrocos', '#dc2626', '#ffffff', '#ffffff', 'Stade Mohammed V', 45891, 'Rulani Mokwena'],
  ['wl_mar_rsb', 'RS Berkane', 'RS Berkane', 'RSB', 'MAR', 'WL', 'mar_botola', 4, 'Marrocos', '#ea580c', '#111111', '#ffffff', 'Stade Municipal de Berkane', 15000, 'Mouine Chaabani'],
  ['wl_mar_fus', 'FUS Rabat', 'FUS Rabat', 'FUS', 'MAR', 'WL', 'mar_botola', 3, 'Marrocos', '#dc2626', '#ffffff', '#ffffff', 'Moulay Hassan', 12000, 'Said Chiba'],
  ['wl_mar_ocs', 'Olympic Safi', 'Olympic Safi', 'OCS', 'MAR', 'WL', 'mar_botola', 3, 'Marrocos', '#1d4ed8', '#dc2626', '#ffffff', 'Stade El Massira', 15000, 'Amine El Karma'],
  ['wl_mar_mas', 'MAS de Fès', 'MAS Fès', 'MAS', 'MAR', 'WL', 'mar_botola', 3, 'Marrocos', '#facc15', '#111111', '#0f172a', 'Complexe Sportif de Fès', 45000, 'Akram Roumani'],
  ['wl_mar_irt', 'IR Tanger', 'IR Tanger', 'IRT', 'MAR', 'WL', 'mar_botola', 3, 'Marrocos', '#0284c7', '#ffffff', '#ffffff', 'Ibn Batouta Stadium', 65000, 'Hilal Et-Tair'],
  ['wl_mar_uts', 'Union Touarga', 'Union Touarga', 'UTS', 'MAR', 'WL', 'mar_botola', 2, 'Marrocos', '#facc15', '#15803d', '#0f172a', 'Moulay Hassan', 12000, 'Abdelouahed Zamrat'],
  ['wl_mar_husa', 'Hassania Agadir', 'Hassania Agadir', 'HUS', 'MAR', 'WL', 'mar_botola', 2, 'Marrocos', '#dc2626', '#ffffff', '#ffffff', 'Stade Adrar', 45480, 'Abdelhadi Sektioui'],
  ['wl_mar_rca_z', 'RCA Zemamra', 'Zemamra', 'ZEM', 'MAR', 'WL', 'mar_botola', 2, 'Marrocos', '#1d4ed8', '#ffffff', '#ffffff', 'Ahmed Choukri', 10000, 'Mohamed Benhachem'],
  ['wl_mar_dhj', 'Difaâ El Jadidi', 'El Jadidi', 'DHJ', 'MAR', 'WL', 'mar_botola', 2, 'Marrocos', '#15803d', '#ffffff', '#ffffff', 'Ben M\'Hamed El Abdi', 15000, 'Zakaria Aboub'],
  ['wl_mar_codm', 'COD Meknès', 'COD Meknès', 'COD', 'MAR', 'WL', 'mar_botola', 2, 'Marrocos', '#dc2626', '#ffffff', '#ffffff', 'Stade d\'Honneur', 20000, 'Abdellatif Jrindou'],
  ['wl_mar_mat', 'Moghreb Tétouan', 'Tétouan', 'MAT', 'MAR', 'WL', 'mar_botola', 2, 'Marrocos', '#dc2626', '#ffffff', '#ffffff', 'Saniat Rmel', 15000, 'Aziz El Amri'],
  ['wl_mar_jss', 'JS Soualem', 'JS Soualem', 'JSS', 'MAR', 'WL', 'mar_botola', 2, 'Marrocos', '#facc15', '#111111', '#0f172a', 'Municipal Had Soualem', 5000, 'Redouane El Haimer'],
  ['wl_mar_kacm', 'Kawkab Marrakech', 'Kawkab', 'KAC', 'MAR', 'WL', 'mar_botola', 2, 'Marrocos', '#dc2626', '#ffffff', '#ffffff', 'Grand Stade de Marrakech', 45240, 'Reda Hakam'],
];
