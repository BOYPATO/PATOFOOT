import { DetailedRole } from '../types/game';

export interface Portugal2ClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  isBTeam?: boolean;
  players: Array<[string, DetailedRole, number, number, number, string]>;
}

/**
 * Equipas B da Liga Portugal 2 Meu Super 2026/27:
 * Não podem subir à Primeira Liga nem ocupam vaga de acesso ou play-off de subida.
 */
export const PORTUGAL_B_TEAM_IDS = new Set<string>([
  'eu_por2_slbb',
  'eu_por2_scpb',
  'eu_por2_fcpb',
]);

export function isPortugalBTeam(clubId?: string | null): boolean {
  if (!clubId) return false;
  return PORTUGAL_B_TEAM_IDS.has(clubId);
}

const PORTUGUESE_FILL_FIRST = [
  'Afonso', 'André', 'Bernardo', 'Bruno', 'Diogo', 'Duarte', 'Fábio', 'Francisco',
  'Gabriel', 'Gonçalo', 'Guilherme', 'Henrique', 'Hugo', 'João', 'Lucas', 'Luís',
  'Martim', 'Mateus', 'Miguel', 'Nuno', 'Pedro', 'Rafael', 'Ricardo', 'Rodrigo',
  'Rúben', 'Rui', 'Tiago', 'Tomás', 'Vasco', 'Vítor',
];

const PORTUGUESE_FILL_LAST = [
  'Almeida', 'Alves', 'Antunes', 'Barbosa', 'Borges', 'Cabral', 'Cardoso', 'Carvalho',
  'Coelho', 'Correia', 'Costa', 'Cunha', 'Dias', 'Duarte', 'Faria', 'Fernandes',
  'Ferreira', 'Figueiredo', 'Fonseca', 'Freitas', 'Gomes', 'Gonçalves', 'Lopes', 'Martins',
  'Mendes', 'Monteiro', 'Moreira', 'Mota', 'Neves', 'Nunes', 'Oliveira', 'Pereira',
  'Pinto', 'Pires', 'Ramos', 'Reis', 'Ribeiro', 'Rocha', 'Rodrigues', 'Santos',
  'Silva', 'Simões', 'Soares', 'Sousa', 'Tavares', 'Teixeira', 'Valente', 'Vieira',
];

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) || 1337;
}

function makeDepth(
  clubId: string,
  baseOvr: number,
  slots: Array<{ role: DetailedRole; ovrDelta: number; age: number; shirt: number }>
): Array<[string, DetailedRole, number, number, number, string]> {
  let s = hashSeed(clubId);
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const used = new Set<string>();
  return slots.map((slot) => {
    let name = '';
    for (let i = 0; i < 30; i++) {
      const candidate = `${PORTUGUESE_FILL_FIRST[Math.floor(rand() * PORTUGUESE_FILL_FIRST.length)]} ${PORTUGUESE_FILL_LAST[Math.floor(rand() * PORTUGUESE_FILL_LAST.length)]}`;
      if (!used.has(candidate)) {
        used.add(candidate);
        name = candidate;
        break;
      }
    }
    if (!name) name = `Diogo Silva ${slot.shirt}`;
    const ovr = Math.max(54, Math.min(72, baseOvr + slot.ovrDelta + (Math.floor(rand() * 3) - 1)));
    return [name, slot.role, ovr, slot.age, slot.shirt, 'Portugal'];
  });
}

type SquadEntry = [string, DetailedRole, number, number, number, string];

function makeNamedRoster(
  seedKey: string,
  baseOvr: number,
  gk: string[],
  def: string[],
  mid: string[],
  att: string[],
  overrides?: {
    isYoung?: boolean;
    featured?: Record<string, { role?: DetailedRole; ovr?: number; age?: number; nationality?: string }>;
  }
): SquadEntry[] {
  let s = hashSeed(seedKey);
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out: SquadEntry[] = [];
  let shirt = 1;
  const pickShirt = (preferred: number) => {
    const val = preferred > 0 ? preferred : shirt;
    shirt++;
    return val;
  };

  const pushGroup = (names: string[], roles: DetailedRole[], baseAges: number[], spread: number) => {
    names.forEach((rawName, idx) => {
      const name = rawName.trim();
      if (!name) return;
      const ov = overrides?.featured?.[name];
      const role = ov?.role || roles[idx % roles.length];
      const defaultAge = overrides?.isYoung
        ? 18 + (Math.floor(rand() * 5))
        : baseAges[idx % baseAges.length] + (Math.floor(rand() * 5) - 2);
      const age = ov?.age ?? Math.max(17, Math.min(35, defaultAge));
      const rankBonus = idx < 3 ? 2 : idx < 7 ? 0 : -1;
      const jitter = Math.floor(rand() * spread) - Math.floor(spread / 2);
      const ovr = ov?.ovr ?? Math.max(55, Math.min(72, baseOvr + rankBonus + jitter));
      const nat = ov?.nationality || 'Portugal';
      out.push([name, role, ovr, age, pickShirt(idx === 0 && role === 'GOL' ? 1 : 0), nat]);
    });
  };

  pushGroup(gk, ['GOL'], [27, 24, 21], 3);
  pushGroup(def, ['ZAG', 'LAT', 'ZAG', 'LAT'], [25, 23, 27, 22], 3);
  pushGroup(mid, ['VOL', 'MEI', 'VOL', 'MEI'], [24, 26, 22, 25], 3);
  pushGroup(att, ['ATA'], [24, 26, 22, 25], 3);

  return out;
}

export const PORTUGAL_LEAGUE_2_2026: Portugal2ClubData[] = [
  {
    id: 'eu_por2_slbb',
    name: 'SL Benfica B',
    shortName: 'Benfica B',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Benfica Campus, Seixal',
    managerName: 'Nélson Veríssimo',
    isBTeam: true,
    players: makeNamedRoster(
      'eu_por2_slbb',
      64,
      ['Diogo Ferreira', 'Arnas Voitinovičius', 'Gonçalo da Silva'],
      ['Gabriel Índio', 'Rui Silva', 'João Fonseca', 'Guilherme Gaspar', 'José Neto', 'João Capucho', 'Leandro Martins', 'Daniel Banjaqui', 'Duarte Soares', 'Kevin Pinto', 'Diogo Coelho'],
      ['Nuno Félix', 'Martim Ferreira', 'Rafael Quintas', 'Miguel Figueiredo', 'Federico Coletta', 'Tiago Freitas', 'Gonçalo Moreira', 'Stevan'],
      ['Olivio Tomé', 'Bernardes', 'Tomás Soares', 'Dudu', 'Tiago Rodrigues', 'Anísio Cabral', 'Peter Edokpolor', 'Francisco Silva', 'Felipe Lima'],
      { isYoung: true }
    ),
  },
  {
    id: 'eu_por2_scpb',
    name: 'Sporting CP B',
    shortName: 'Sporting B',
    reputation: 3,
    primaryColor: '#15803d',
    stadiumName: 'Estádio Aurélio Pereira, Alcochete',
    managerName: 'João Pereira',
    isBTeam: true,
    players: makeNamedRoster(
      'eu_por2_scpb',
      64,
      ['Guilherme Pires', 'Luka Petric', 'Miguel Gouveia'],
      ['Eduardo Felicíssimo', 'João Muniz', 'Bruno Ramos', 'Atanásio', 'Lucas Taibo', 'Miguel Alves', 'Rafael Mota', 'Afonso Lee', 'Djibril Gueye', 'Diego Coxi', 'Moncef Zekri', 'Rodrigo Dias', 'Rayhan Momade', 'Salvador Blopa', 'Daniel Costa'],
      ['Mateo Tanlongo', 'Zaïd Bafdili', 'Ivanildo', 'Samuel Justo', 'Catarino', 'Kauã Oliveira', 'Rafael Besugo', 'Rafael Camacho', 'Leonardo Varela'],
      ['Paulo Cardoso', 'Sebastián Osorio', 'Manuel Kissanga', 'Mauro Couto', 'Rodrigo Rodrigues', 'Bidu', 'Micael Sanhá', 'Chris Ivan', 'Rafael Nel', 'Lucas Anjos', 'Gabriel Silva', 'Miguel Almeida'],
      { isYoung: true }
    ),
  },
  {
    id: 'eu_por2_fcpb',
    name: 'FC Porto B',
    shortName: 'Porto B',
    reputation: 3,
    primaryColor: '#004b87',
    stadiumName: 'Estádio Dr. Jorge Sampaio, Vila Nova de Gaia',
    managerName: 'João Brandão',
    isBTeam: true,
    players: [
      ...makeNamedRoster(
        'eu_por2_fcpb',
        63,
        ['João Afonso', 'Gonçalo Ribeiro', 'Gonçalo Silva'],
        ['Chelmik', 'Luís Gomes', 'António Ribeiro', 'Tiago Ferreira', 'Salvador Gomes', 'Yoan Pereira', 'Martim Cunha', 'Dinis', 'Emanuel', 'Hjalte Froholdt'],
        ['Tiago Silva', 'André Oliveira', 'Gonçalo Oliveira', 'Kauê', 'João Teixeira', 'Eirik Granaas', 'Bernardo Lima', 'Mateus Mide'],
        ['Cardoso Varela'],
        { isYoung: true }
      ),
      ...makeDepth('eu_por2_fcpb_att', 62, [
        { role: 'ATA', ovrDelta: 1, age: 20, shirt: 29 },
        { role: 'ATA', ovrDelta: 0, age: 19, shirt: 31 },
        { role: 'ATA', ovrDelta: -1, age: 19, shirt: 37 },
        { role: 'ATA', ovrDelta: -1, age: 21, shirt: 39 },
      ]),
    ],
  },
  {
    id: 'eu_por2_tor',
    name: 'SC União Torreense',
    shortName: 'Torreense',
    reputation: 2,
    primaryColor: '#1d4ed8',
    stadiumName: 'Estádio Manuel Marques, Torres Vedras',
    managerName: 'Tiago Fernandes',
    players: [
      ...makeNamedRoster(
        'eu_por2_tor',
        63,
        ['Lucas Paes', 'Adriel', 'Lisandru Olmeta'],
        ['Mohamed Ali Diadié', 'Volnei', 'Hugo Pérez', 'Jérémy Mounsesse', 'Brian Agbor', 'Stopira', 'Javi Vázquez', 'Juan María Alcedo', 'Jonathan Mutombo', 'Danilo', 'David Bruno'],
        ['Amine Oudrhiri', 'Alejandro Alfaro', 'André Simões', 'Joel Romero', 'Carraro Injai', 'Nuha Jatta', 'Carlos Reina', 'Costinha'],
        ['Dany Jean']
      ),
      ...makeDepth('eu_por2_tor_att', 63, [
        { role: 'ATA', ovrDelta: 2, age: 25, shirt: 9 },
        { role: 'ATA', ovrDelta: 1, age: 24, shirt: 11 },
        { role: 'ATA', ovrDelta: 0, age: 23, shirt: 17 },
        { role: 'ATA', ovrDelta: -1, age: 22, shirt: 19 },
        { role: 'ATA', ovrDelta: -1, age: 26, shirt: 27 },
      ]),
    ],
  },
  {
    id: 'eu_por2_ton',
    name: 'CD Tondela',
    shortName: 'Tondela',
    reputation: 3,
    primaryColor: '#eab308',
    stadiumName: 'Estádio João Cardoso, Tondela',
    managerName: 'Luís Pinto',
    players: [
      ...makeNamedRoster(
        'eu_por2_ton',
        66,
        ['Carlão', 'Lucas Cañizares', 'Ruly García', 'Rodrigo da Silva'],
        ['Brayan Medina', 'Christian Marques', 'Farru', 'João Afonso', 'Bruno Almeida', 'Zé Ricardo', 'Ian Kamga', 'Gabriel Ramalho', 'Carraça', 'Bebeto'],
        ['Mateus Sarará', 'Cícero', 'Yaya Sithole', 'Hélder Tavares', 'Hugo Félix', 'Xabi Huarte'],
        ['Tomané'],
        { featured: { Tomané: { ovr: 68, age: 33, role: 'ATA' } } }
      ),
      ...makeDepth('eu_por2_ton_att', 65, [
        { role: 'ATA', ovrDelta: 1, age: 25, shirt: 7 },
        { role: 'ATA', ovrDelta: 1, age: 24, shirt: 11 },
        { role: 'ATA', ovrDelta: 0, age: 22, shirt: 17 },
        { role: 'ATA', ovrDelta: 0, age: 26, shirt: 19 },
        { role: 'ATA', ovrDelta: -1, age: 21, shirt: 29 },
        { role: 'ATA', ovrDelta: -1, age: 23, shirt: 77 },
      ]),
    ],
  },
  {
    id: 'eu_por2_viz',
    name: 'FC Vizela',
    shortName: 'Vizela',
    reputation: 3,
    primaryColor: '#2563eb',
    stadiumName: 'Estádio do FC Vizela',
    managerName: 'Fábio Pereira',
    players: makeNamedRoster(
      'eu_por2_viz',
      66,
      ['Aleksandar Vulic', 'Pedro Souza'],
      ['José Sampaio', 'Andrea Hristov', 'Jean-Pierre Rhyner', 'Luís Rocha', 'José González', 'Bright Godwin', 'Ismaël Diallo', 'Jójó', 'Luis Mina', 'Alfred Caicedo'],
      ['Giovani Bamba', 'Moustapha Sanogo', 'Miguel Pires', 'Aliou Traoré', 'Neto', 'Heinz Mörschel', 'Angel Bastunov'],
      ['Alexis Tibidi', 'Cristián Cañozales', 'Matías Lacava', 'Thio', 'Miguel Tavares', 'Rodrigo Ramos', 'Lucas Antañón', 'Yassin Fortuné', 'Manu Garrido', 'Anthony Carter', 'Augustine Adamu']
    ),
  },
  {
    id: 'eu_por2_lei',
    name: 'UD Leiria',
    shortName: 'Leiria',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Estádio Dr. Magalhães Pessoa, Leiria',
    managerName: 'Silas',
    players: makeNamedRoster(
      'eu_por2_lei',
      65,
      ['Jakob Odehnal', 'Christian Joel'],
      ['Zé Pedro', 'Miguel Nóbrega', 'Quilma', 'Leo Mascaró', 'Marcelo', 'Marc Baró', 'Hugo Masaki', 'Maga'],
      ['Ibrahima Guirassy', 'Eboue Kouassi', 'Diogo Amado', 'Albert Lottin', 'Reko', 'Tharlley', 'Bernardo Gomes', 'Diogo Martins'],
      ['Damien Loppy', 'Nabil Ondó', 'Jair Silva', 'Jordan van der Gaag', 'Jaiminho', 'Pedro Oliveira', 'Juan Muñoz', 'Pablo Fernández', 'Borislav Rupanov', 'Samuel Ntanda', 'Stefan']
    ),
  },
  {
    id: 'eu_por2_cha',
    name: 'GD Chaves',
    shortName: 'Chaves',
    reputation: 3,
    primaryColor: '#b91c1c',
    stadiumName: 'Estádio Municipal Eng.º Manuel Branco Teixeira, Chaves',
    managerName: 'Marco Alves',
    players: makeNamedRoster(
      'eu_por2_cha',
      65,
      ['Marko Gudžulić', 'Rodrigo Moura'],
      ['Bruno Rodrigues', 'Tiago Simões', 'Mamadou Tounkara', 'Néstor Araújo', 'Ricardo Alves', 'Ivo Vázquez', 'Kiko', 'Aarón Romero', 'Léo Alaba', 'Antony Herbert'],
      ['Gilberto García', 'Aílson Tavares', 'Brice Eboudjé', 'Dru Yearwood', 'Pedro Pelágio', 'Mohamed Fofana', 'João Teixeira', 'André Rodrigues', 'Di Cardoso'],
      ['Robyn Esajas', 'Costinha', 'Lucas Lima', 'GB', 'Wilson Tavares', 'Marquinhos', 'Armando Jr', 'Roberto', 'Divin Muteba']
    ),
  },
  {
    id: 'eu_por2_afs',
    name: 'AVS Futebol SAD',
    shortName: 'AVS',
    reputation: 3,
    primaryColor: '#dc2626',
    stadiumName: 'Estádio do CD das Aves, Vila das Aves',
    managerName: 'Rui Ferreira',
    players: makeNamedRoster(
      'eu_por2_afs',
      66,
      ['Dani Rebollo', 'Raul', 'Estevão'],
      ['Bernardo Conde', 'Davi Schuindt', 'Lazar Rosic', 'Ponck', 'Daniel Rivas', 'André Sousa', 'Mateus Pivô', 'Diogo Brasido'],
      ['Roni', 'Fernando Almeida', 'Hiago', 'Pedro Pimentel', 'Andrey'],
      ['Jorge Meireles', 'Guilherme Neiva', 'Abdoulaye Keita', 'Guga', 'Rafael Lobato', 'Ruan Assis', "Régis N'Do", 'Deandre Kerr', 'Talles Wander', 'Rodrigo Pinho'],
      { featured: { 'Rodrigo Pinho': { ovr: 68, age: 35, role: 'ATA', nationality: 'Brasil' } } }
    ),
  },
  {
    id: 'eu_por2_far',
    name: 'SC Farense',
    shortName: 'Farense',
    reputation: 3,
    primaryColor: '#111827',
    stadiumName: 'Estádio de São Luís, Faro',
    managerName: 'Tozé Marreco',
    players: makeNamedRoster(
      'eu_por2_far',
      66,
      ['Jakob Tånnander', 'Kauã Paes'],
      ['Rodrigo Borges', 'Nermin Zolotic', 'Gonçalo Silva', 'Bernardo Antunes', 'Toni Herrero', 'Derick Poloni', 'Alex Pinto', "Lucas D'Agrella", 'Dário Miranda'],
      ['Claudio Falcão', 'Miguel Menino', 'Sarpreet Singh', 'Joseph Nduquidi', 'Rafinha', 'Mattheus', 'Rodrigo Laranjeira'],
      ['Vitinho', 'André Candeias', 'Edi Semedo', 'João Resende', 'Gabriel Barbosa', 'Cuba', 'João Gastão', 'Leonardo Oliveira', 'Nélson Oliveira'],
      { featured: { 'Nélson Oliveira': { ovr: 68, age: 35, role: 'ATA' } } }
    ),
  },
  {
    id: 'eu_por2_fel',
    name: 'FC Felgueiras 1932',
    shortName: 'Felgueiras',
    reputation: 2,
    primaryColor: '#1d4ed8',
    stadiumName: 'Estádio Dr. Machado de Matos, Felgueiras',
    managerName: 'Agostinho Bento',
    players: [
      ...makeNamedRoster(
        'eu_por2_fel',
        63,
        [],
        [],
        ['Francisco França'],
        ['Tiago Leite', 'Mario Rivas', 'Tiago Ventura', 'Bilal Ouacharaf']
      ),
      ...makeDepth('eu_por2_fel_depth', 62, [
        { role: 'GOL', ovrDelta: 1, age: 27, shirt: 1 },
        { role: 'GOL', ovrDelta: -1, age: 23, shirt: 12 },
        { role: 'GOL', ovrDelta: -2, age: 20, shirt: 24 },
        { role: 'ZAG', ovrDelta: 2, age: 28, shirt: 4 },
        { role: 'ZAG', ovrDelta: 1, age: 25, shirt: 5 },
        { role: 'ZAG', ovrDelta: 0, age: 24, shirt: 15 },
        { role: 'ZAG', ovrDelta: -1, age: 22, shirt: 25 },
        { role: 'LAT', ovrDelta: 1, age: 25, shirt: 2 },
        { role: 'LAT', ovrDelta: 0, age: 26, shirt: 3 },
        { role: 'LAT', ovrDelta: -1, age: 22, shirt: 14 },
        { role: 'LAT', ovrDelta: -1, age: 23, shirt: 18 },
        { role: 'VOL', ovrDelta: 2, age: 27, shirt: 6 },
        { role: 'VOL', ovrDelta: 0, age: 24, shirt: 16 },
        { role: 'VOL', ovrDelta: -1, age: 21, shirt: 26 },
        { role: 'MEI', ovrDelta: 2, age: 26, shirt: 8 },
        { role: 'MEI', ovrDelta: 1, age: 24, shirt: 10 },
        { role: 'MEI', ovrDelta: 0, age: 23, shirt: 20 },
        { role: 'MEI', ovrDelta: -1, age: 21, shirt: 28 },
        { role: 'ATA', ovrDelta: 1, age: 24, shirt: 19 },
        { role: 'ATA', ovrDelta: 0, age: 22, shirt: 21 },
        { role: 'ATA', ovrDelta: -1, age: 20, shirt: 29 },
      ]),
    ],
  },
  {
    id: 'eu_por2_lxs',
    name: 'Leixões SC',
    shortName: 'Leixões',
    reputation: 2,
    primaryColor: '#dc2626',
    stadiumName: 'Estádio do Mar, Matosinhos',
    managerName: 'Carlos Fangueiro',
    players: makeNamedRoster(
      'eu_por2_lxs',
      63,
      ['Caio Secco', 'Igor Stefanović', 'João Cardoso'],
      ['Lourenço', 'Hugo Faria', 'Alysson', 'Semeu Commey', 'Matheus Costa', 'Daniel Nolasco', 'Serif Nhaga', 'Simãozinho', 'Fernando Fonseca', 'Paulinho', 'António Gonçalves'],
      ['Amadu Baldé', 'João Assunção', 'Agustin De Armas', 'Cláudio Araújo', 'Miguel Sousa', 'Bruno Costa', 'Arthur Baggio', 'Rafael Barbosa'],
      ['Rúben Pina', 'Salvador Agra', 'Bica', 'Luccas Paraizo', 'Kaique', 'Bryan Róchez', 'Morufdeen Moshood']
    ),
  },
  {
    id: 'eu_por2_fei',
    name: 'CD Feirense',
    shortName: 'Feirense',
    reputation: 2,
    primaryColor: '#1d4ed8',
    stadiumName: 'Estádio Marcolino de Castro, Santa Maria da Feira',
    managerName: 'Vítor Martins',
    players: [
      ...makeNamedRoster(
        'eu_por2_fei',
        63,
        ['Francisco Meixedo', 'Diego Altube'],
        ['Antonio Leal', 'João Queirós', 'Edgar Ié', 'Pedro Pinto', 'Kaiquy', 'Miguel Rocha', 'Diego Moreno', 'André Lopes', 'Bolaji', 'Luiz Gustavo', 'Jójó', 'Dorival'],
        ['Samad Popoola'],
        []
      ),
      ...makeDepth('eu_por2_fei_depth', 63, [
        { role: 'VOL', ovrDelta: 2, age: 27, shirt: 6 },
        { role: 'VOL', ovrDelta: 0, age: 24, shirt: 16 },
        { role: 'MEI', ovrDelta: 2, age: 26, shirt: 8 },
        { role: 'MEI', ovrDelta: 1, age: 25, shirt: 10 },
        { role: 'MEI', ovrDelta: 0, age: 22, shirt: 20 },
        { role: 'ATA', ovrDelta: 2, age: 26, shirt: 9 },
        { role: 'ATA', ovrDelta: 1, age: 24, shirt: 7 },
        { role: 'ATA', ovrDelta: 1, age: 25, shirt: 11 },
        { role: 'ATA', ovrDelta: 0, age: 23, shirt: 19 },
        { role: 'ATA', ovrDelta: -1, age: 21, shirt: 27 },
      ]),
    ],
  },
  {
    id: 'eu_por2_lus',
    name: 'Lusitânia de Lourosa FC',
    shortName: 'Lourosa',
    reputation: 2,
    primaryColor: '#facc15',
    stadiumName: 'Estádio do Lusitânia de Lourosa FC',
    managerName: 'Pedro Miguel',
    players: makeNamedRoster(
      'eu_por2_lus',
      62,
      ['Brian Araújo', 'Gabriel Souza', 'Marco Ribeiro'],
      ['Dylan Collard', 'Bruno Faria', 'Guilherme Soares', 'Silvério', 'Josué Sá', 'Leonardo Paiva', 'Francisco Machado', 'Luís Rocha', 'Ricardinho', 'Danny'],
      ['Diogo Paulo', 'António Montez', 'Miguel Teixeira', 'Fabinho', 'André Ricardo', 'Francisco Reis'],
      ['Mika Borges', 'Paulité', 'Moises Tablante', 'Arsénio', 'Manel', 'Saliou Mandiang', 'João Santos', 'Iuri Moreira', 'João Silva']
    ),
  },
  {
    id: 'eu_por2_ptm',
    name: 'Portimonense SAD',
    shortName: 'Portimonense',
    reputation: 3,
    primaryColor: '#0f172a',
    stadiumName: 'Estádio Municipal de Portimão',
    managerName: 'Ricardo Pessoa',
    players: makeNamedRoster(
      'eu_por2_ptm',
      65,
      ['Sébastien Cibois', 'Wellington Santana', 'Lagartinho'],
      ['Jarleysom', 'Marlon Júnior', 'Samy', 'Italo Cabelinho', 'Georgiy Tunguliyadi', 'Thauan Lara', 'João Reis', 'Edney'],
      ['Xavier', 'Yanis da Rocha', 'Felipe Favero', 'João Casimiro', 'Caleb Okereke', 'Shoya Nakajima', 'Samuel Yépié Yépié', 'Ericson', 'Wermeson'],
      ['Dânio Djassi', 'Jader Gentil', 'Gonçalo Águas', 'Zinho', 'Mamede', 'Dudá', 'Welinton Junior', 'João Mendes', 'Midana Cassamá', 'Paulinho'],
      { featured: { 'Shoya Nakajima': { ovr: 68, age: 32, role: 'MEI', nationality: 'Japão' } } }
    ),
  },
  {
    id: 'eu_por2_oaf',
    name: 'Académica de Coimbra',
    shortName: 'Académica',
    reputation: 3,
    primaryColor: '#111827',
    stadiumName: 'Estádio Cidade de Coimbra',
    managerName: 'António Barbosa',
    players: makeNamedRoster(
      'eu_por2_oaf',
      63,
      ['Victor Braga', 'Carlos Alves', 'Nuno Macedo'],
      ['Ricardo Teixeira', 'Ni', 'Kauan', 'Gui Silva', 'Hélder Lopes', 'Káká', 'Xavi Grande', 'Pontus Texel', 'Edson Farias'],
      ['Leverton Pierre', 'João Oliveira', 'Jean Sinisterra', 'Leandro Silva', 'Hugo Nunes', 'Marcos Paulo', 'Tiago Soares'],
      ['Alioune Mané', 'Rui Gomes', 'Afonso Rodrigues', 'Kévin Zohi', 'Martim Tavares', 'Ilies Faure', 'Amadou Coundoul']
    ),
  },
  {
    id: 'eu_por2_pen',
    name: 'FC Penafiel',
    shortName: 'Penafiel',
    reputation: 2,
    primaryColor: '#111827',
    stadiumName: 'Estádio Municipal 25 de Abril, Penafiel',
    managerName: 'Hélder Cristóvão',
    players: makeNamedRoster(
      'eu_por2_pen',
      63,
      ['Eric Puerto', 'Alexéi Rojas', 'Miguel Oliveira'],
      ['Cláudio Silva', 'Adrián Pica', 'Jaime Sánchez', 'João Miguel', 'Jorge Meré', 'Meireles Injai', 'Iano Simão', 'Teddy Alloh', 'Martim Alberto', 'Douglas Borel', 'Gonçalo Negrão', 'Duarte Oliveira'],
      ['Francisco Varela', 'Mairlon Ramon', 'Pedro Sá', 'Carlinhos Augusto', 'Àlex Carbonell', 'João Pinto', 'Tomás Teixeira'],
      ['Davo', 'Juanda Fuentes', 'Konrad Sinyam', 'Nuninho', 'Max Svensson', 'Ricardo Schutte', 'Clau Mendes']
    ),
  },
  {
    id: 'eu_por2_ama',
    name: 'Amarante FC',
    shortName: 'Amarante',
    reputation: 2,
    primaryColor: '#111827',
    stadiumName: 'Estádio Municipal de Amarante',
    managerName: 'Álvaro Madureira',
    players: makeNamedRoster(
      'eu_por2_ama',
      61,
      ['Diogo Fernandes', 'Didi', 'Rafael Flores'],
      ['Feliciano', 'João Filipe', 'Gonçalo Cunha', 'Diogo Costa', 'Rodrigo Beirão', 'João Ricardo', 'Ian Custódio', 'Alemão', 'Lawrence', 'Rúben Silva'],
      ['Nito', 'Rodrigo Guedes', 'Rodrigo Carvalho', 'Tokinho Dória', 'Rúben Alves', 'Faissal Zangré'],
      ['Simão Silva', 'Melvin Costa', 'Leandro Ferreira', 'Luís Machado', 'Rudi Almeida', 'Arome', 'Kenneth Ikugar', 'Cardoso']
    ),
  },
];
