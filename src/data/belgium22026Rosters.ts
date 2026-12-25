import { DetailedRole } from '../types/game';

export interface Belgium2ClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  isU23Team?: boolean;
  players: Array<[string, DetailedRole, number, number, number, string]>;
}

/**
 * Equipes Sub-23 da Challenger Pro League 2026/27:
 * - Não podem subir para a Jupiler Pro League nem disputar os Promotion Play-offs.
 * - Não disputam a Croky Cup.
 * - A partir de 2026/27 (decisão da BMA), caem normalmente se terminarem em 14º ou 15º!
 */
export const BELGIUM_U23_TEAM_IDS = new Set<string>([
  'eu_bel2_club_nxt',
  'eu_bel2_jong_genk',
  'eu_bel2_jong_gent',
  'eu_bel2_rsca_futures',
]);

export function isBelgiumU23Team(clubId?: string | null): boolean {
  if (!clubId) return false;
  return BELGIUM_U23_TEAM_IDS.has(clubId);
}

export const BELGIUM_LEAGUE_2_2026: Belgium2ClubData[] = [
  {
    "id": "eu_bel2_club_nxt",
    "name": "Club NXT",
    "shortName": "Club NXT",
    "reputation": 3,
    "primaryColor": "#0055A5",
    "stadiumName": "Schiervelde Stadion (Roeselare)",
    "managerName": "Robin Veldman",
    "isU23Team": true,
    "players": [
      [
        "Stefan Ostoici",
        "GOL",
        63,
        20,
        61,
        "Bélgica"
      ],
      [
        "Axl De Corte",
        "GOL",
        68,
        18,
        71,
        "Bélgica"
      ],
      [
        "Argus Vanden Driessche",
        "GOL",
        62,
        19,
        81,
        "Bélgica"
      ],
      [
        "Thibeau Kestemont",
        "GOL",
        63,
        18,
        91,
        "Bélgica"
      ],
      [
        "Samba Coulibaly",
        "ZAG",
        65,
        17,
        54,
        "Bélgica"
      ],
      [
        "Emmanuel Fejokwu",
        "LAT",
        64,
        20,
        60,
        "Bélgica"
      ],
      [
        "Briek Morel",
        "ZAG",
        64,
        20,
        73,
        "Bélgica"
      ],
      [
        "Mateo Haesaert",
        "ZAG",
        62,
        18,
        74,
        "Bélgica"
      ],
      [
        "Dahrel Tchitchi",
        "LAT",
        64,
        21,
        75,
        "Bélgica"
      ],
      [
        "Samuel Gomez Van Hoogen",
        "ZAG",
        67,
        18,
        82,
        "Bélgica"
      ],
      [
        "Andre Garcia",
        "ZAG",
        66,
        17,
        90,
        "Bélgica"
      ],
      [
        "Alexander Vandeperre",
        "LAT",
        66,
        19,
        92,
        "Bélgica"
      ],
      [
        "Wout Verlinden",
        "ZAG",
        64,
        17,
        93,
        "Bélgica"
      ],
      [
        "Mohamed Galal Elbay",
        "ZAG",
        63,
        17,
        95,
        "Bélgica"
      ],
      [
        "Denis Odoi",
        "LAT",
        63,
        18,
        96,
        "Bélgica"
      ],
      [
        "Axl Wins",
        "ZAG",
        62,
        21,
        98,
        "Bélgica"
      ],
      [
        "Elijah Ly",
        "VOL",
        66,
        18,
        57,
        "Bélgica"
      ],
      [
        "Utku Kurtal",
        "MEI",
        64,
        21,
        68,
        "Bélgica"
      ],
      [
        "Alejandro Granados",
        "MEI",
        66,
        17,
        70,
        "Bélgica"
      ],
      [
        "Jessi Da Silva",
        "VOL",
        62,
        21,
        72,
        "Bélgica"
      ],
      [
        "Lucas Delorge",
        "MEI",
        62,
        17,
        76,
        "Bélgica"
      ],
      [
        "Ilyas Bouazzaoui",
        "MEI",
        62,
        21,
        80,
        "Bélgica"
      ],
      [
        "Tian Koren",
        "VOL",
        67,
        20,
        85,
        "Bélgica"
      ],
      [
        "Gianluca Okon-Engstler",
        "MEI",
        68,
        19,
        86,
        "Bélgica"
      ],
      [
        "Clever Ossohou",
        "MEI",
        64,
        21,
        87,
        "Bélgica"
      ],
      [
        "Emiel Callens",
        "VOL",
        62,
        20,
        94,
        "Bélgica"
      ],
      [
        "Naïm Amengai",
        "MEI",
        63,
        20,
        97,
        "Bélgica"
      ],
      [
        "Wisdom Mike",
        "ATA",
        65,
        17,
        27,
        "Bélgica"
      ],
      [
        "Milan Robberechts",
        "ATA",
        68,
        20,
        39,
        "Bélgica"
      ],
      [
        "Al-Hassan Kamara",
        "ATA",
        66,
        19,
        67,
        "Bélgica"
      ],
      [
        "Andrej Vasovic",
        "ATA",
        64,
        21,
        77,
        "Bélgica"
      ],
      [
        "Matteo Soria",
        "ATA",
        67,
        17,
        84,
        "Bélgica"
      ],
      [
        "Jakke Van Britsom",
        "ATA",
        66,
        18,
        89,
        "Bélgica"
      ],
      [
        "Kevin Angulo",
        "ATA",
        64,
        19,
        99,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_dender",
    "name": "FCV Dender EH",
    "shortName": "DEN",
    "reputation": 3,
    "primaryColor": "#1d4ed8",
    "stadiumName": "Van Roystadion (Denderleeuw)",
    "managerName": "Vincent Euvrard",
    "players": [
      [
        "Louis Fortin",
        "GOL",
        69,
        25,
        1,
        "Bélgica"
      ],
      [
        "Mattéo Nkurunziza",
        "GOL",
        66,
        25,
        13,
        "Bélgica"
      ],
      [
        "Julien Devriendt",
        "GOL",
        71,
        29,
        16,
        "Bélgica"
      ],
      [
        "Christopher Jullien",
        "ZAG",
        71,
        21,
        2,
        "Bélgica"
      ],
      [
        "Bo De Kerf",
        "LAT",
        69,
        25,
        6,
        "Bélgica"
      ],
      [
        "Pedro Gomes",
        "ZAG",
        65,
        28,
        12,
        "Bélgica"
      ],
      [
        "Kobe Cools",
        "ZAG",
        71,
        30,
        21,
        "Bélgica"
      ],
      [
        "Ilias Breugelmans",
        "LAT",
        66,
        19,
        22,
        "Bélgica"
      ],
      [
        "Martin Expérience",
        "ZAG",
        65,
        27,
        23,
        "Bélgica"
      ],
      [
        "Nail Moutha-Sebtaoui",
        "ZAG",
        70,
        20,
        67,
        "Bélgica"
      ],
      [
        "Marsoni Sambu",
        "LAT",
        69,
        31,
        70,
        "Bélgica"
      ],
      [
        "Oskar Szulc",
        "VOL",
        70,
        23,
        8,
        "Bélgica"
      ],
      [
        "Krzysztof Koton",
        "MEI",
        71,
        21,
        15,
        "Bélgica"
      ],
      [
        "Nathan Rôdes",
        "MEI",
        68,
        30,
        18,
        "Bélgica"
      ],
      [
        "David Hrncar",
        "VOL",
        67,
        21,
        20,
        "Bélgica"
      ],
      [
        "Malcolm Viltard",
        "MEI",
        71,
        31,
        24,
        "Bélgica"
      ],
      [
        "Amine Daali",
        "MEI",
        67,
        22,
        45,
        "Bélgica"
      ],
      [
        "Oumar Baldé",
        "VOL",
        71,
        30,
        60,
        "Bélgica"
      ],
      [
        "Emmanuel Mballa Amougou",
        "ATA",
        66,
        27,
        7,
        "Bélgica"
      ],
      [
        "David Toshevski",
        "ATA",
        71,
        29,
        9,
        "Bélgica"
      ],
      [
        "Kembo Diliwidi",
        "ATA",
        69,
        28,
        11,
        "Bélgica"
      ],
      [
        "Gerard Vandeplas",
        "ATA",
        68,
        28,
        14,
        "Bélgica"
      ],
      [
        "Pjotr Kestens",
        "ATA",
        69,
        26,
        17,
        "Bélgica"
      ],
      [
        "Adam Nhaili",
        "ATA",
        69,
        20,
        53,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_jong_gent",
    "name": "Jong KAA Gent",
    "shortName": "Jong Gent",
    "reputation": 3,
    "primaryColor": "#004B9B",
    "stadiumName": "Planet Group Arena (Gent)",
    "managerName": "Thomas Matton",
    "isU23Team": true,
    "players": [
      [
        "Kjell Peersman",
        "GOL",
        63,
        18,
        30,
        "Bélgica"
      ],
      [
        "Bas Evers",
        "GOL",
        67,
        19,
        31,
        "Bélgica"
      ],
      [
        "Noa Vandenabeele",
        "GOL",
        62,
        19,
        50,
        "Bélgica"
      ],
      [
        "Victor De Coninck",
        "GOL",
        65,
        17,
        51,
        "Bélgica"
      ],
      [
        "Liam Wauters",
        "GOL",
        67,
        18,
        16,
        "Bélgica"
      ],
      [
        "Lars Cooman",
        "ZAG",
        64,
        21,
        29,
        "Bélgica"
      ],
      [
        "Gilles De Meyer",
        "LAT",
        62,
        18,
        35,
        "Bélgica"
      ],
      [
        "Abdoul Rachid Ayindé",
        "ZAG",
        65,
        20,
        39,
        "Bélgica"
      ],
      [
        "Hannes Vernemmen",
        "ZAG",
        63,
        18,
        54,
        "Bélgica"
      ],
      [
        "Eric Junior Simpore",
        "LAT",
        64,
        21,
        55,
        "Bélgica"
      ],
      [
        "Mamadou Diallo",
        "ZAG",
        67,
        20,
        56,
        "Bélgica"
      ],
      [
        "Preben Blondeel",
        "ZAG",
        61,
        18,
        71,
        "Bélgica"
      ],
      [
        "Trey Kongolo",
        "LAT",
        61,
        17,
        74,
        "Bélgica"
      ],
      [
        "Victor Vandenbroucke",
        "ZAG",
        66,
        17,
        76,
        "Bélgica"
      ],
      [
        "Michiel Cauwel",
        "ZAG",
        65,
        20,
        90,
        "Bélgica"
      ],
      [
        "Arthur De Kimpe",
        "LAT",
        62,
        21,
        40,
        "Bélgica"
      ],
      [
        "Matisse Samoise",
        "VOL",
        61,
        20,
        18,
        "Bélgica"
      ],
      [
        "Mohammed El Âdfaoui",
        "MEI",
        66,
        18,
        28,
        "Bélgica"
      ],
      [
        "Joachim Shango",
        "MEI",
        65,
        21,
        58,
        "Bélgica"
      ],
      [
        "Oleksandr Soroka",
        "VOL",
        66,
        19,
        67,
        "Bélgica"
      ],
      [
        "Alexandre Chaidron",
        "MEI",
        67,
        18,
        72,
        "Bélgica"
      ],
      [
        "Gyano Vanderdonck",
        "MEI",
        62,
        19,
        77,
        "Bélgica"
      ],
      [
        "Briek Van Hoorick",
        "VOL",
        66,
        17,
        80,
        "Bélgica"
      ],
      [
        "Noah Laghmich",
        "MEI",
        65,
        17,
        37,
        "Bélgica"
      ],
      [
        "Miķelis Menniks",
        "MEI",
        62,
        19,
        38,
        "Bélgica"
      ],
      [
        "Loris Pirotte",
        "VOL",
        66,
        20,
        39,
        "Bélgica"
      ],
      [
        "Alseny Soumah",
        "MEI",
        63,
        21,
        40,
        "Bélgica"
      ],
      [
        "Moctar Diop",
        "ATA",
        61,
        20,
        19,
        "Bélgica"
      ],
      [
        "El Hadji Seck",
        "ATA",
        67,
        20,
        59,
        "Bélgica"
      ],
      [
        "Simon Buggea",
        "ATA",
        67,
        20,
        60,
        "Bélgica"
      ],
      [
        "Abubakar Abdullahi",
        "ATA",
        66,
        20,
        61,
        "Bélgica"
      ],
      [
        "Ali Donny Sylla",
        "ATA",
        67,
        20,
        73,
        "Bélgica"
      ],
      [
        "Ibrahima Cissé",
        "ATA",
        61,
        19,
        75,
        "Bélgica"
      ],
      [
        "David Mukuna Trouet",
        "ATA",
        64,
        19,
        78,
        "Bélgica"
      ],
      [
        "Rayan Garcia",
        "ATA",
        62,
        19,
        85,
        "Bélgica"
      ],
      [
        "Yassin Mohammed",
        "ATA",
        64,
        21,
        95,
        "Bélgica"
      ],
      [
        "Saïdou Touré",
        "ATA",
        61,
        18,
        97,
        "Bélgica"
      ],
      [
        "Jemiah Umolu",
        "ATA",
        67,
        21,
        40,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_beerschot",
    "name": "Beerschot VA",
    "shortName": "BEE",
    "reputation": 3,
    "primaryColor": "#6d28d9",
    "stadiumName": "Olympisch Stadion 'Het Kiel' (Antuérpia)",
    "managerName": "Dirk Kuyt",
    "players": [
      [
        "William Popp",
        "GOL",
        66,
        27,
        13,
        "Bélgica"
      ],
      [
        "Nick Shinton",
        "GOL",
        65,
        26,
        33,
        "Bélgica"
      ],
      [
        "Colin Dagba",
        "ZAG",
        70,
        29,
        2,
        "Bélgica"
      ],
      [
        "Milan Govaers",
        "LAT",
        71,
        23,
        3,
        "Bélgica"
      ],
      [
        "Brian Plat",
        "ZAG",
        71,
        21,
        4,
        "Bélgica"
      ],
      [
        "Bas Van den Eynden",
        "ZAG",
        69,
        23,
        6,
        "Bélgica"
      ],
      [
        "Andres Labie",
        "LAT",
        71,
        26,
        16,
        "Bélgica"
      ],
      [
        "Edisson Jordanov",
        "ZAG",
        71,
        20,
        24,
        "Bélgica"
      ],
      [
        "Derrick Tshimanga",
        "ZAG",
        68,
        26,
        26,
        "Bélgica"
      ],
      [
        "Marco Weymans",
        "LAT",
        65,
        24,
        28,
        "Bélgica"
      ],
      [
        "Nilton Varela",
        "ZAG",
        71,
        27,
        75,
        "Bélgica"
      ],
      [
        "Dennis Gyamfi",
        "ZAG",
        67,
        19,
        76,
        "Bélgica"
      ],
      [
        "Lukas Van Eenoo",
        "VOL",
        67,
        20,
        8,
        "Bélgica"
      ],
      [
        "Glenn Claes",
        "MEI",
        68,
        23,
        10,
        "Bélgica"
      ],
      [
        "Emre Uzun",
        "MEI",
        66,
        25,
        11,
        "Bélgica"
      ],
      [
        "Axl Van Himbeeck",
        "VOL",
        66,
        19,
        17,
        "Bélgica"
      ],
      [
        "Ryan Sanusi",
        "MEI",
        70,
        23,
        18,
        "Bélgica"
      ],
      [
        "Oscar Vargas",
        "MEI",
        66,
        21,
        41,
        "Bélgica"
      ],
      [
        "Xander Joosen",
        "VOL",
        70,
        22,
        43,
        "Bélgica"
      ],
      [
        "Rayhan El Grafel",
        "MEI",
        65,
        29,
        44,
        "Bélgica"
      ],
      [
        "Keryane Mansouri",
        "MEI",
        69,
        27,
        46,
        "Bélgica"
      ],
      [
        "Ken Masui",
        "VOL",
        69,
        26,
        71,
        "Bélgica"
      ],
      [
        "Genki Haraguchi",
        "MEI",
        68,
        30,
        78,
        "Bélgica"
      ],
      [
        "Cyril Khetir",
        "MEI",
        69,
        27,
        94,
        "Bélgica"
      ],
      [
        "Rajiv van La Parra",
        "ATA",
        65,
        23,
        7,
        "Bélgica"
      ],
      [
        "Arnold Vula",
        "ATA",
        71,
        30,
        15,
        "Bélgica"
      ],
      [
        "Sabri Guendouz",
        "ATA",
        71,
        19,
        19,
        "Bélgica"
      ],
      [
        "Anas Haj Mohamed",
        "ATA",
        66,
        31,
        21,
        "Bélgica"
      ],
      [
        "Siviwe Magidigidi",
        "ATA",
        71,
        30,
        25,
        "Bélgica"
      ],
      [
        "D'Margio Wright-Phillips",
        "ATA",
        71,
        25,
        32,
        "Bélgica"
      ],
      [
        "Ensar Brahic",
        "ATA",
        65,
        25,
        45,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_jong_genk",
    "name": "Jong Genk",
    "shortName": "Jong Genk",
    "reputation": 3,
    "primaryColor": "#004B9B",
    "stadiumName": "Cegeka Arena (Genk)",
    "managerName": "Thomas Buffel",
    "isU23Team": true,
    "players": [
      [
        "Daan Van Laere",
        "GOL",
        65,
        18,
        61,
        "Bélgica"
      ],
      [
        "Vic Debusschere",
        "GOL",
        65,
        18,
        81,
        "Bélgica"
      ],
      [
        "Mariyan Boev",
        "GOL",
        68,
        18,
        87,
        "Bélgica"
      ],
      [
        "Emile Doucouré",
        "GOL",
        62,
        20,
        97,
        "Bélgica"
      ],
      [
        "Kayden Pierre",
        "ZAG",
        65,
        19,
        2,
        "Bélgica"
      ],
      [
        "Yaimar Medina",
        "LAT",
        63,
        20,
        19,
        "Bélgica"
      ],
      [
        "Brad Manguelle",
        "ZAG",
        67,
        17,
        22,
        "Bélgica"
      ],
      [
        "Sami El Morabet",
        "ZAG",
        63,
        21,
        54,
        "Bélgica"
      ],
      [
        "Yumeki Yoshinaga",
        "LAT",
        62,
        17,
        55,
        "Bélgica"
      ],
      [
        "Wout Kapers",
        "ZAG",
        64,
        21,
        59,
        "Bélgica"
      ],
      [
        "Zion Henry",
        "ZAG",
        63,
        19,
        63,
        "Bélgica"
      ],
      [
        "Alpha Amadou Barry",
        "LAT",
        68,
        19,
        72,
        "Bélgica"
      ],
      [
        "Elie Mbavu",
        "ZAG",
        68,
        17,
        73,
        "Bélgica"
      ],
      [
        "Kiyan Achahbar",
        "ZAG",
        64,
        20,
        78,
        "Bélgica"
      ],
      [
        "Emmanuel Sarfo",
        "LAT",
        62,
        19,
        84,
        "Bélgica"
      ],
      [
        "Tinus Moorthamer",
        "ZAG",
        66,
        17,
        98,
        "Bélgica"
      ],
      [
        "Moussa Koné",
        "VOL",
        65,
        18,
        50,
        "Bélgica"
      ],
      [
        "Manu Mocsnik",
        "MEI",
        68,
        20,
        53,
        "Bélgica"
      ],
      [
        "August De Wannemacker",
        "MEI",
        64,
        21,
        56,
        "Bélgica"
      ],
      [
        "Lander Borgers",
        "VOL",
        63,
        21,
        68,
        "Bélgica"
      ],
      [
        "Loïc Alvarez Fernandez",
        "MEI",
        66,
        19,
        74,
        "Bélgica"
      ],
      [
        "Precious Ogbeiwi",
        "MEI",
        64,
        17,
        75,
        "Bélgica"
      ],
      [
        "Jelle Driessen",
        "VOL",
        62,
        19,
        76,
        "Bélgica"
      ],
      [
        "Jens De Groof",
        "MEI",
        66,
        18,
        83,
        "Bélgica"
      ],
      [
        "Kenan Haroun",
        "MEI",
        67,
        20,
        86,
        "Bélgica"
      ],
      [
        "Robin Mirisola",
        "ATA",
        63,
        18,
        29,
        "Bélgica"
      ],
      [
        "Noah Adedeji-Sternberg",
        "ATA",
        65,
        20,
        32,
        "Bélgica"
      ],
      [
        "Mustapha Koma",
        "ATA",
        64,
        21,
        57,
        "Bélgica"
      ],
      [
        "Prince N'Salambi",
        "ATA",
        67,
        20,
        58,
        "Bélgica"
      ],
      [
        "Saif Eddien Lazar",
        "ATA",
        66,
        21,
        60,
        "Bélgica"
      ],
      [
        "Jonathan Coenen",
        "ATA",
        66,
        18,
        66,
        "Bélgica"
      ],
      [
        "Ali Camara",
        "ATA",
        64,
        17,
        67,
        "Bélgica"
      ],
      [
        "Shakhmurat Dauletov",
        "ATA",
        64,
        20,
        70,
        "Bélgica"
      ],
      [
        "Djoully Nzoko",
        "ATA",
        62,
        21,
        79,
        "Bélgica"
      ],
      [
        "Myung-jun Kim",
        "ATA",
        64,
        17,
        89,
        "Bélgica"
      ],
      [
        "Victory Beniangba",
        "ATA",
        62,
        19,
        90,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_eupen",
    "name": "KAS Eupen",
    "shortName": "EUP",
    "reputation": 3,
    "primaryColor": "#18181b",
    "stadiumName": "Kehrwegstadion (Eupen)",
    "managerName": "Mersad Selimbegović",
    "players": [
      [
        "Marco Hiller",
        "GOL",
        65,
        19,
        1,
        "Bélgica"
      ],
      [
        "Antoine Lejoly",
        "GOL",
        68,
        20,
        24,
        "Bélgica"
      ],
      [
        "Julian Renner",
        "GOL",
        69,
        24,
        44,
        "Bélgica"
      ],
      [
        "Louis Van Aubel",
        "GOL",
        64,
        20,
        55,
        "Bélgica"
      ],
      [
        "Gaël Criminisi",
        "GOL",
        67,
        23,
        77,
        "Bélgica"
      ],
      [
        "Yentl Van Genechten",
        "ZAG",
        64,
        28,
        2,
        "Bélgica"
      ],
      [
        "Michael Precious",
        "LAT",
        67,
        27,
        3,
        "Bélgica"
      ],
      [
        "Nicolas Gavory",
        "ZAG",
        68,
        19,
        5,
        "Bélgica"
      ],
      [
        "Lorenzo Youndje",
        "ZAG",
        66,
        22,
        13,
        "Bélgica"
      ],
      [
        "Malam Malú",
        "LAT",
        68,
        26,
        21,
        "Bélgica"
      ],
      [
        "Rune Paeshuyse",
        "ZAG",
        64,
        27,
        28,
        "Bélgica"
      ],
      [
        "Igor Plastun",
        "ZAG",
        70,
        22,
        32,
        "Bélgica"
      ],
      [
        "Diego Baudon",
        "LAT",
        66,
        31,
        39,
        "Bélgica"
      ],
      [
        "Sacha Bescond",
        "ZAG",
        69,
        31,
        60,
        "Bélgica"
      ],
      [
        "Gaëtan Hendrickx",
        "VOL",
        64,
        24,
        6,
        "Bélgica"
      ],
      [
        "Chris-Kévin Nadje",
        "MEI",
        68,
        25,
        10,
        "Bélgica"
      ],
      [
        "Raphaël Di Matteo",
        "MEI",
        69,
        20,
        14,
        "Bélgica"
      ],
      [
        "Amadou Keita",
        "VOL",
        65,
        24,
        18,
        "Bélgica"
      ],
      [
        "Jaden Malhage",
        "MEI",
        69,
        19,
        25,
        "Bélgica"
      ],
      [
        "Mark Müller",
        "MEI",
        69,
        24,
        27,
        "Bélgica"
      ],
      [
        "Théo Maréchal",
        "VOL",
        68,
        19,
        47,
        "Bélgica"
      ],
      [
        "Matteo Filorizzo",
        "MEI",
        64,
        24,
        56,
        "Bélgica"
      ],
      [
        "Victor Tihon",
        "MEI",
        66,
        31,
        57,
        "Bélgica"
      ],
      [
        "Mathias Fixelles",
        "VOL",
        69,
        29,
        70,
        "Bélgica"
      ],
      [
        "Isaac Nuhu",
        "ATA",
        66,
        26,
        7,
        "Bélgica"
      ],
      [
        "Aron Sulejmani",
        "ATA",
        67,
        23,
        9,
        "Bélgica"
      ],
      [
        "Ba-Muaka Simakala",
        "ATA",
        66,
        21,
        11,
        "Bélgica"
      ],
      [
        "Sandro Vidigal",
        "ATA",
        64,
        26,
        17,
        "Bélgica"
      ],
      [
        "Bertan Çalışkan",
        "ATA",
        70,
        27,
        19,
        "Bélgica"
      ],
      [
        "Logan Delaurier-Chaubet",
        "ATA",
        67,
        28,
        22,
        "Bélgica"
      ],
      [
        "Kikas",
        "ATA",
        64,
        24,
        98,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_rsca_futures",
    "name": "RSCA Futures",
    "shortName": "RSCA Fut.",
    "reputation": 3,
    "primaryColor": "#5B21B6",
    "stadiumName": "Koning Boudewijnstadion (Bruxelas)",
    "managerName": "Jelle Coen",
    "isU23Team": true,
    "players": [
      [
        "Timon Vanhoutte",
        "GOL",
        67,
        17,
        63,
        "Bélgica"
      ],
      [
        "Zoumana Keita",
        "ZAG",
        69,
        19,
        2,
        "Bélgica"
      ],
      [
        "Thomas Foket",
        "LAT",
        68,
        19,
        25,
        "Bélgica"
      ],
      [
        "Jöel Matadi",
        "ZAG",
        67,
        19,
        41,
        "Bélgica"
      ],
      [
        "Kylian Liema Olinga",
        "ZAG",
        68,
        19,
        46,
        "Bélgica"
      ],
      [
        "Kaïs Barry",
        "LAT",
        66,
        21,
        50,
        "Bélgica"
      ],
      [
        "Gabriel Djondo",
        "ZAG",
        65,
        20,
        52,
        "Bélgica"
      ],
      [
        "Amine Mahroug",
        "ZAG",
        68,
        20,
        56,
        "Bélgica"
      ],
      [
        "Basile Vroninks",
        "LAT",
        68,
        20,
        62,
        "Bélgica"
      ],
      [
        "Ludovick Wola-Wetshay",
        "ZAG",
        69,
        19,
        65,
        "Bélgica"
      ],
      [
        "Nunzio Engwanda-Ongena",
        "ZAG",
        63,
        19,
        71,
        "Bélgica"
      ],
      [
        "Babatunde Akomolede",
        "LAT",
        65,
        20,
        72,
        "Bélgica"
      ],
      [
        "Enzo Sternal",
        "VOL",
        64,
        21,
        28,
        "Bélgica"
      ],
      [
        "Adjani Mujangi Bia",
        "MEI",
        69,
        19,
        40,
        "Bélgica"
      ],
      [
        "Thomas Vervloet",
        "MEI",
        69,
        19,
        43,
        "Bélgica"
      ],
      [
        "Joël Kana",
        "VOL",
        68,
        18,
        45,
        "Bélgica"
      ],
      [
        "Ilyas Benktib",
        "MEI",
        66,
        17,
        48,
        "Bélgica"
      ],
      [
        "Omar Sarr",
        "MEI",
        64,
        18,
        51,
        "Bélgica"
      ],
      [
        "Alexander De Ridder",
        "VOL",
        68,
        21,
        64,
        "Bélgica"
      ],
      [
        "Alexis Flips",
        "MEI",
        69,
        17,
        70,
        "Bélgica"
      ],
      [
        "Nathan De Cat",
        "MEI",
        69,
        19,
        74,
        "Bélgica"
      ],
      [
        "Anas Tajaouart",
        "VOL",
        66,
        17,
        78,
        "Bélgica"
      ],
      [
        "Ali Maamar",
        "MEI",
        69,
        17,
        79,
        "Bélgica"
      ],
      [
        "Devon De Corte",
        "MEI",
        69,
        19,
        80,
        "Bélgica"
      ],
      [
        "Mihajlo Cvetković",
        "ATA",
        69,
        19,
        9,
        "Bélgica"
      ],
      [
        "Elyèss Dao",
        "ATA",
        67,
        21,
        22,
        "Bélgica"
      ],
      [
        "Rami Lougmani",
        "ATA",
        66,
        19,
        42,
        "Bélgica"
      ],
      [
        "Gabriel Biladi",
        "ATA",
        63,
        20,
        47,
        "Bélgica"
      ],
      [
        "Jayden Onia-Seke",
        "ATA",
        66,
        17,
        49,
        "Bélgica"
      ],
      [
        "Noa Ojea",
        "ATA",
        66,
        18,
        53,
        "Bélgica"
      ],
      [
        "Gassimou Sylla",
        "ATA",
        67,
        18,
        57,
        "Bélgica"
      ],
      [
        "Dwight Eriyo",
        "ATA",
        63,
        19,
        60,
        "Bélgica"
      ],
      [
        "Joshua Nga Kana",
        "ATA",
        64,
        20,
        61,
        "Bélgica"
      ],
      [
        "Terry Van de Ven",
        "ATA",
        66,
        18,
        76,
        "Bélgica"
      ],
      [
        "Samuel Ntanda",
        "ATA",
        63,
        20,
        82,
        "Bélgica"
      ],
      [
        "Tristan Degreef",
        "ATA",
        63,
        19,
        83,
        "Bélgica"
      ],
      [
        "Pape N'dao",
        "ATA",
        67,
        20,
        90,
        "Bélgica"
      ],
      [
        "Ibrahim Kanaté",
        "ATA",
        69,
        18,
        99,
        "Bélgica"
      ],
      [
        "Joachim Imbrechts",
        "GOL",
        61,
        19,
        81,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_lokeren",
    "name": "KSC Lokeren",
    "shortName": "LOK",
    "reputation": 2,
    "primaryColor": "#ca8a04",
    "stadiumName": "Daknamstadion (Lokeren)",
    "managerName": "Hans Cornelis",
    "players": [
      [
        "Jorn Brondeel",
        "GOL",
        65,
        19,
        1,
        "Bélgica"
      ],
      [
        "Simon Vervacke",
        "GOL",
        68,
        19,
        56,
        "Bélgica"
      ],
      [
        "Viktor Van Israel",
        "GOL",
        63,
        21,
        61,
        "Bélgica"
      ],
      [
        "Céryl De Schrijver",
        "GOL",
        64,
        24,
        81,
        "Bélgica"
      ],
      [
        "Robin Denuit",
        "ZAG",
        66,
        27,
        2,
        "Bélgica"
      ],
      [
        "Djovkar Doudaev",
        "LAT",
        62,
        27,
        3,
        "Bélgica"
      ],
      [
        "Jordi Palacios",
        "ZAG",
        65,
        26,
        16,
        "Bélgica"
      ],
      [
        "Matias Lloci",
        "ZAG",
        66,
        19,
        19,
        "Bélgica"
      ],
      [
        "Jérôme Arens",
        "LAT",
        64,
        31,
        25,
        "Bélgica"
      ],
      [
        "Jarno Vervaque",
        "ZAG",
        68,
        25,
        26,
        "Bélgica"
      ],
      [
        "Andreas Spegelaere",
        "ZAG",
        67,
        31,
        29,
        "Bélgica"
      ],
      [
        "Jonas Lietaert",
        "LAT",
        63,
        26,
        76,
        "Bélgica"
      ],
      [
        "Luan Simnica",
        "VOL",
        64,
        25,
        8,
        "Bélgica"
      ],
      [
        "Maxime Pau",
        "MEI",
        63,
        30,
        10,
        "Bélgica"
      ],
      [
        "Toon Janssen",
        "MEI",
        66,
        31,
        14,
        "Bélgica"
      ],
      [
        "Rune Van Den Bergh",
        "VOL",
        67,
        26,
        27,
        "Bélgica"
      ],
      [
        "Jassim Mazouz",
        "MEI",
        66,
        29,
        34,
        "Bélgica"
      ],
      [
        "Sam Van Aerschot",
        "MEI",
        62,
        20,
        55,
        "Bélgica"
      ],
      [
        "Anisse Brrou",
        "ATA",
        62,
        30,
        7,
        "Bélgica"
      ],
      [
        "Jorden Aigboje",
        "ATA",
        64,
        29,
        9,
        "Bélgica"
      ],
      [
        "Vancy Mabanza",
        "ATA",
        64,
        29,
        11,
        "Bélgica"
      ],
      [
        "Aboubacar Dindane",
        "ATA",
        65,
        30,
        17,
        "Bélgica"
      ],
      [
        "Ademola Ola-Adebomi",
        "ATA",
        62,
        31,
        20,
        "Bélgica"
      ],
      [
        "Salim Ben Seghir",
        "ATA",
        66,
        30,
        21,
        "Bélgica"
      ],
      [
        "Ilyas Zerioh",
        "ATA",
        63,
        20,
        75,
        "Bélgica"
      ],
      [
        "Modeste Duku",
        "ATA",
        64,
        20,
        80,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_patro_eisden",
    "name": "Patro Eisden Maasmechelen",
    "shortName": "PAT",
    "reputation": 2,
    "primaryColor": "#7e22ce",
    "stadiumName": "Patro Stadion (Maasmechelen)",
    "managerName": "Stijn Stijnen",
    "players": [
      [
        "Jordi Belin",
        "GOL",
        69,
        30,
        1,
        "Bélgica"
      ],
      [
        "Alesio Pano",
        "GOL",
        68,
        31,
        26,
        "Bélgica"
      ],
      [
        "Lars Van Parys",
        "GOL",
        64,
        24,
        28,
        "Bélgica"
      ],
      [
        "Koen Van Langendonck",
        "GOL",
        65,
        30,
        37,
        "Bélgica"
      ],
      [
        "Lars Dietz",
        "ZAG",
        65,
        29,
        2,
        "Bélgica"
      ],
      [
        "Kevin Kis",
        "LAT",
        65,
        20,
        3,
        "Bélgica"
      ],
      [
        "Hasan Jahic",
        "ZAG",
        66,
        30,
        5,
        "Bélgica"
      ],
      [
        "Jordan Renson",
        "ZAG",
        67,
        19,
        14,
        "Bélgica"
      ],
      [
        "Kjetil Borry",
        "LAT",
        64,
        31,
        24,
        "Bélgica"
      ],
      [
        "Justin Munezero",
        "ZAG",
        66,
        22,
        27,
        "Bélgica"
      ],
      [
        "Aloïs Penin",
        "ZAG",
        66,
        30,
        62,
        "Bélgica"
      ],
      [
        "Raoul Kenne",
        "LAT",
        68,
        19,
        37,
        "Bélgica"
      ],
      [
        "Radja Nainggolan",
        "VOL",
        63,
        23,
        4,
        "Bélgica"
      ],
      [
        "Stef Peeters",
        "MEI",
        67,
        24,
        8,
        "Bélgica"
      ],
      [
        "Tsubasa Kasayanagi",
        "MEI",
        68,
        30,
        10,
        "Bélgica"
      ],
      [
        "Sami Lahssaini",
        "VOL",
        63,
        31,
        15,
        "Bélgica"
      ],
      [
        "Jimmy Kaparos",
        "MEI",
        63,
        27,
        18,
        "Bélgica"
      ],
      [
        "Haji Mnoga",
        "MEI",
        65,
        27,
        22,
        "Bélgica"
      ],
      [
        "Burak Sayın",
        "VOL",
        64,
        20,
        30,
        "Bélgica"
      ],
      [
        "Louis Verstraete",
        "MEI",
        65,
        26,
        33,
        "Bélgica"
      ],
      [
        "Tarek Loutfi",
        "MEI",
        66,
        27,
        34,
        "Bélgica"
      ],
      [
        "Seok-ju Hong",
        "ATA",
        69,
        23,
        7,
        "Bélgica"
      ],
      [
        "Zakaria Atteri",
        "ATA",
        63,
        22,
        9,
        "Bélgica"
      ],
      [
        "Rento Takaoka",
        "ATA",
        67,
        23,
        20,
        "Bélgica"
      ],
      [
        "Jan Dahlke",
        "ATA",
        63,
        19,
        25,
        "Bélgica"
      ],
      [
        "Isaías Delpupo",
        "ATA",
        69,
        27,
        77,
        "Bélgica"
      ],
      [
        "Jeremy Bokila",
        "ATA",
        69,
        23,
        88,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_lierse",
    "name": "K. Lierse S.K.",
    "shortName": "LIE",
    "reputation": 2,
    "primaryColor": "#eab308",
    "stadiumName": "Herman Vanderpoortenstadion (Lier)",
    "managerName": "Christophe Grégoire",
    "players": [
      [
        "Jarno De Smet",
        "GOL",
        66,
        31,
        1,
        "Bélgica"
      ],
      [
        "Louis Daems",
        "GOL",
        66,
        31,
        16,
        "Bélgica"
      ],
      [
        "Arnaud Dobbels",
        "GOL",
        68,
        20,
        18,
        "Bélgica"
      ],
      [
        "Willem Van Clemen",
        "GOL",
        62,
        24,
        32,
        "Bélgica"
      ],
      [
        "Kieran Baskett",
        "GOL",
        64,
        27,
        16,
        "Bélgica"
      ],
      [
        "Pietro Perdichizzi",
        "ZAG",
        66,
        31,
        2,
        "Bélgica"
      ],
      [
        "Thiebe Van Elsuwege",
        "LAT",
        63,
        27,
        3,
        "Bélgica"
      ],
      [
        "Sam Vanderhallen",
        "ZAG",
        64,
        23,
        4,
        "Bélgica"
      ],
      [
        "Wout De Buyser",
        "ZAG",
        64,
        27,
        14,
        "Bélgica"
      ],
      [
        "Dylan Dassy",
        "LAT",
        63,
        30,
        20,
        "Bélgica"
      ],
      [
        "Jano Willems",
        "ZAG",
        68,
        29,
        24,
        "Bélgica"
      ],
      [
        "Pieter De Schrijver",
        "ZAG",
        64,
        29,
        30,
        "Bélgica"
      ],
      [
        "Vincent De Vos",
        "LAT",
        68,
        23,
        58,
        "Bélgica"
      ],
      [
        "Jenthe Mertens",
        "ZAG",
        63,
        21,
        66,
        "Bélgica"
      ],
      [
        "Bryan Smeets",
        "VOL",
        65,
        31,
        5,
        "Bélgica"
      ],
      [
        "Noam Mayoka-Tika",
        "MEI",
        63,
        23,
        6,
        "Bélgica"
      ],
      [
        "Christian Kouam",
        "MEI",
        68,
        27,
        8,
        "Bélgica"
      ],
      [
        "Elton Yeboah",
        "VOL",
        62,
        20,
        21,
        "Bélgica"
      ],
      [
        "Daan De Peuter",
        "MEI",
        65,
        30,
        27,
        "Bélgica"
      ],
      [
        "Saïf-Eddine Boutkabout",
        "MEI",
        63,
        31,
        36,
        "Bélgica"
      ],
      [
        "Yassin Aouriaghel",
        "VOL",
        65,
        27,
        44,
        "Bélgica"
      ],
      [
        "Rayan El Touile",
        "MEI",
        62,
        29,
        70,
        "Bélgica"
      ],
      [
        "Pierre Dwomoh",
        "MEI",
        64,
        19,
        79,
        "Bélgica"
      ],
      [
        "Marko Mitrovic",
        "VOL",
        68,
        27,
        80,
        "Bélgica"
      ],
      [
        "Yohan Mboko",
        "ATA",
        67,
        24,
        7,
        "Bélgica"
      ],
      [
        "Cristian Makaté",
        "ATA",
        68,
        30,
        9,
        "Bélgica"
      ],
      [
        "Alexandre Stanic",
        "ATA",
        67,
        25,
        10,
        "Bélgica"
      ],
      [
        "Samih El Touile",
        "ATA",
        64,
        21,
        11,
        "Bélgica"
      ],
      [
        "Virgil Bachy",
        "ATA",
        68,
        22,
        15,
        "Bélgica"
      ],
      [
        "Kyan Himpe",
        "ATA",
        62,
        23,
        19,
        "Bélgica"
      ],
      [
        "Jayden Braaf",
        "ATA",
        64,
        30,
        73,
        "Bélgica"
      ],
      [
        "Lun Boncina",
        "ATA",
        68,
        31,
        99,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_francs_borains",
    "name": "Francs Borains",
    "shortName": "FRB",
    "reputation": 2,
    "primaryColor": "#15803d",
    "stadiumName": "Stade Robert Urbain (Boussu)",
    "managerName": "Karim Belhocine",
    "players": [
      [
        "Noah Jauny",
        "GOL",
        62,
        19,
        1,
        "Bélgica"
      ],
      [
        "Victor Swinnen",
        "GOL",
        67,
        25,
        20,
        "Bélgica"
      ],
      [
        "Paul Tilloy",
        "GOL",
        64,
        30,
        72,
        "Bélgica"
      ],
      [
        "Rafael Celsi",
        "GOL",
        61,
        27,
        76,
        "Bélgica"
      ],
      [
        "Maximiliano Caufriez",
        "ZAG",
        67,
        24,
        5,
        "Bélgica"
      ],
      [
        "Yannis Kari",
        "LAT",
        63,
        24,
        17,
        "Bélgica"
      ],
      [
        "Levi Malungu",
        "ZAG",
        62,
        24,
        23,
        "Bélgica"
      ],
      [
        "Dorian Dessoleil",
        "ZAG",
        62,
        22,
        24,
        "Bélgica"
      ],
      [
        "Nicolas Wasbauer",
        "LAT",
        61,
        24,
        27,
        "Bélgica"
      ],
      [
        "Mathias Francotte",
        "ZAG",
        65,
        23,
        28,
        "Bélgica"
      ],
      [
        "Maxime Bastian",
        "ZAG",
        64,
        20,
        29,
        "Bélgica"
      ],
      [
        "Xavier Preijs",
        "LAT",
        65,
        20,
        51,
        "Bélgica"
      ],
      [
        "Jason Dalle Molle",
        "ZAG",
        61,
        26,
        77,
        "Bélgica"
      ],
      [
        "Roméo Monticelli",
        "ZAG",
        62,
        22,
        78,
        "Bélgica"
      ],
      [
        "Rabby Mateta Pepa",
        "VOL",
        63,
        27,
        6,
        "Bélgica"
      ],
      [
        "Philipp Wydra",
        "MEI",
        63,
        31,
        7,
        "Bélgica"
      ],
      [
        "Kéres Masangu",
        "MEI",
        64,
        29,
        8,
        "Bélgica"
      ],
      [
        "Jovan Mituljikic",
        "VOL",
        65,
        30,
        9,
        "Bélgica"
      ],
      [
        "Enguerran Faucon",
        "MEI",
        61,
        23,
        16,
        "Bélgica"
      ],
      [
        "Noah Diliberto",
        "MEI",
        67,
        19,
        33,
        "Bélgica"
      ],
      [
        "Nils Ortel",
        "VOL",
        61,
        30,
        36,
        "Bélgica"
      ],
      [
        "Aboubacar Ali",
        "ATA",
        63,
        25,
        10,
        "Bélgica"
      ],
      [
        "Dieumerci Ndongala",
        "ATA",
        66,
        20,
        11,
        "Bélgica"
      ],
      [
        "Raymond Asante",
        "ATA",
        61,
        20,
        12,
        "Bélgica"
      ],
      [
        "Lucas Lima",
        "ATA",
        66,
        26,
        14,
        "Bélgica"
      ],
      [
        "Enzo Faty",
        "ATA",
        62,
        21,
        19,
        "Bélgica"
      ],
      [
        "Corenthyn Lavie",
        "ATA",
        62,
        30,
        25,
        "Bélgica"
      ],
      [
        "Hossni Soye Ndime",
        "ATA",
        65,
        23,
        47,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_hasselt",
    "name": "Sporting Hasselt",
    "shortName": "HAS",
    "reputation": 2,
    "primaryColor": "#2563eb",
    "stadiumName": "Stedelijk Sportstadion (Hasselt)",
    "managerName": "Frédéric Frans",
    "players": [
      [
        "Jitse Vandermotten",
        "GOL",
        65,
        30,
        12,
        "Bélgica"
      ],
      [
        "Thomas Vranken",
        "GOL",
        61,
        19,
        13,
        "Bélgica"
      ],
      [
        "Cheikh Thiam",
        "ZAG",
        60,
        29,
        3,
        "Bélgica"
      ],
      [
        "Loïc Masscho",
        "LAT",
        62,
        27,
        8,
        "Bélgica"
      ],
      [
        "Daniel Tshilanda",
        "ZAG",
        63,
        27,
        8,
        "Bélgica"
      ],
      [
        "Mathisse Dassen",
        "ZAG",
        64,
        28,
        22,
        "Bélgica"
      ],
      [
        "Jarno Jourquin",
        "LAT",
        63,
        23,
        24,
        "Bélgica"
      ],
      [
        "Joël Mokam",
        "ZAG",
        62,
        25,
        42,
        "Bélgica"
      ],
      [
        "Mehdi Bounou",
        "ZAG",
        64,
        24,
        36,
        "Bélgica"
      ],
      [
        "Ilias El Hari",
        "LAT",
        60,
        25,
        37,
        "Bélgica"
      ],
      [
        "Jerome Kroonen",
        "ZAG",
        65,
        24,
        38,
        "Bélgica"
      ],
      [
        "Beni Mpanzu",
        "ZAG",
        61,
        29,
        39,
        "Bélgica"
      ],
      [
        "Kel Ofori Appiah",
        "LAT",
        62,
        21,
        40,
        "Bélgica"
      ],
      [
        "Niels Verburgh",
        "ZAG",
        61,
        28,
        41,
        "Bélgica"
      ],
      [
        "Lucas Vankerkhoven",
        "VOL",
        60,
        31,
        17,
        "Bélgica"
      ],
      [
        "Elias Sierra",
        "MEI",
        61,
        30,
        19,
        "Bélgica"
      ],
      [
        "Nicolas Gerits",
        "MEI",
        64,
        20,
        23,
        "Bélgica"
      ],
      [
        "Max Bette",
        "VOL",
        63,
        22,
        72,
        "Bélgica"
      ],
      [
        "Alain Matoka",
        "MEI",
        66,
        31,
        80,
        "Bélgica"
      ],
      [
        "Mathise Reumers",
        "MEI",
        66,
        26,
        35,
        "Bélgica"
      ],
      [
        "Tibe Vanhaeren",
        "ATA",
        66,
        30,
        9,
        "Bélgica"
      ],
      [
        "Livio Milts",
        "ATA",
        62,
        27,
        11,
        "Bélgica"
      ],
      [
        "Tuur Dierckx",
        "ATA",
        63,
        26,
        55,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_virton",
    "name": "Royal Excelsior Virton",
    "shortName": "VIR",
    "reputation": 2,
    "primaryColor": "#16a34a",
    "stadiumName": "Stade Yvan Georges (Virton)",
    "managerName": "Jérémy De Vriendt",
    "players": [
      [
        "Célestin De Schrevel",
        "GOL",
        64,
        28,
        1,
        "Bélgica"
      ],
      [
        "Nicolas Closset",
        "GOL",
        62,
        19,
        16,
        "Bélgica"
      ],
      [
        "Aladin Bizimana",
        "GOL",
        64,
        21,
        30,
        "Bélgica"
      ],
      [
        "Allan Tchaptchet",
        "ZAG",
        64,
        21,
        3,
        "Bélgica"
      ],
      [
        "Ehsan Kari",
        "LAT",
        60,
        26,
        4,
        "Bélgica"
      ],
      [
        "Teddy Mezague",
        "ZAG",
        63,
        29,
        5,
        "Bélgica"
      ],
      [
        "Jean-Claude Ntenda",
        "ZAG",
        66,
        29,
        18,
        "Bélgica"
      ],
      [
        "Steeven Assengue",
        "LAT",
        66,
        22,
        22,
        "Bélgica"
      ],
      [
        "Hugo Lambotte",
        "ZAG",
        65,
        19,
        24,
        "Bélgica"
      ],
      [
        "Valentin Sanson",
        "ZAG",
        63,
        23,
        26,
        "Bélgica"
      ],
      [
        "Yassine Ben Hamed",
        "LAT",
        65,
        25,
        28,
        "Bélgica"
      ],
      [
        "Maxime Guillaume",
        "VOL",
        65,
        27,
        6,
        "Bélgica"
      ],
      [
        "Gaëtan Arib",
        "MEI",
        60,
        21,
        8,
        "Bélgica"
      ],
      [
        "Paul Wade",
        "MEI",
        64,
        31,
        10,
        "Bélgica"
      ],
      [
        "Alliou Dembélé",
        "VOL",
        64,
        24,
        13,
        "Bélgica"
      ],
      [
        "Ihab Goudani",
        "MEI",
        63,
        21,
        19,
        "Bélgica"
      ],
      [
        "Antoine Valério",
        "MEI",
        62,
        19,
        21,
        "Bélgica"
      ],
      [
        "Adama Diop",
        "VOL",
        65,
        27,
        23,
        "Bélgica"
      ],
      [
        "William Simba",
        "MEI",
        65,
        21,
        25,
        "Bélgica"
      ],
      [
        "Yanis Lentini",
        "MEI",
        65,
        24,
        27,
        "Bélgica"
      ],
      [
        "Marks Inchaud",
        "ATA",
        65,
        27,
        9,
        "Bélgica"
      ],
      [
        "Abdelsamad Hachem",
        "ATA",
        60,
        26,
        11,
        "Bélgica"
      ],
      [
        "Luca Maiorano",
        "ATA",
        61,
        28,
        14,
        "Bélgica"
      ],
      [
        "Tyrone Tormin",
        "ATA",
        60,
        30,
        17,
        "Bélgica"
      ],
      [
        "Lorenzo De Geyndt",
        "ATA",
        63,
        29,
        20,
        "Bélgica"
      ],
      [
        "Nathan Fernandes",
        "ATA",
        63,
        23,
        29,
        "Bélgica"
      ],
      [
        "Noah Bailen Cobo",
        "ATA",
        63,
        20,
        39,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_seraing",
    "name": "RFC Seraing",
    "shortName": "SER",
    "reputation": 2,
    "primaryColor": "#b91c1c",
    "stadiumName": "Stade du Pairay (Seraing)",
    "managerName": 'Kevin Caprasse',
    "players": [
      [
        "Boris Ngoua",
        "GOL",
        63,
        27,
        30,
        "Bélgica"
      ],
      [
        "Oussmane Kébé",
        "ZAG",
        67,
        30,
        3,
        "Bélgica"
      ],
      [
        "Relja Bisevac",
        "LAT",
        61,
        31,
        4,
        "Bélgica"
      ],
      [
        "Victor Corneillie",
        "ZAG",
        66,
        26,
        5,
        "Bélgica"
      ],
      [
        "Emmanuel Da Costa",
        "ZAG",
        61,
        23,
        6,
        "Bélgica"
      ],
      [
        "Thierno Gaye",
        "LAT",
        66,
        27,
        7,
        "Bélgica"
      ],
      [
        "Fostave Mabani",
        "ZAG",
        63,
        29,
        14,
        "Bélgica"
      ],
      [
        "Antoine Lommel",
        "ZAG",
        61,
        24,
        18,
        "Bélgica"
      ],
      [
        "Yannis Lawson",
        "LAT",
        64,
        20,
        23,
        "Bélgica"
      ],
      [
        "Moustapha Diop",
        "ZAG",
        62,
        24,
        38,
        "Bélgica"
      ],
      [
        "Wassim Bahri",
        "VOL",
        62,
        30,
        8,
        "Bélgica"
      ],
      [
        "Saliou Faye",
        "MEI",
        61,
        26,
        10,
        "Bélgica"
      ],
      [
        "Nabil Bouchentouf",
        "MEI",
        66,
        25,
        19,
        "Bélgica"
      ],
      [
        "Alexandre Tunkadi",
        "VOL",
        62,
        30,
        20,
        "Bélgica"
      ],
      [
        "Valerio di Crescenzo",
        "MEI",
        67,
        21,
        21,
        "Bélgica"
      ],
      [
        "Matteo Scarpinati",
        "MEI",
        62,
        31,
        22,
        "Bélgica"
      ],
      [
        "Reda Aamer",
        "VOL",
        64,
        21,
        25,
        "Bélgica"
      ],
      [
        "Loam Grégoire",
        "MEI",
        64,
        28,
        31,
        "Bélgica"
      ],
      [
        "Malek Adrar",
        "MEI",
        64,
        20,
        33,
        "Bélgica"
      ],
      [
        "Alek Bisevac",
        "VOL",
        62,
        30,
        36,
        "Bélgica"
      ],
      [
        "Anas Namri",
        "MEI",
        62,
        21,
        40,
        "Bélgica"
      ],
      [
        "Nathan Gnemagnon",
        "ATA",
        64,
        20,
        9,
        "Bélgica"
      ],
      [
        "Matthieu Muland",
        "ATA",
        66,
        24,
        11,
        "Bélgica"
      ],
      [
        "Matteo Bisarre",
        "ATA",
        62,
        21,
        17,
        "Bélgica"
      ],
      [
        "Tom Lockman",
        "ATA",
        62,
        19,
        24,
        "Bélgica"
      ],
      [
        "Harrison Ondo-Eyi",
        "ATA",
        64,
        28,
        26,
        "Bélgica"
      ],
      [
        "Nils Velleuer",
        "ATA",
        66,
        19,
        29,
        "Bélgica"
      ],
      [
        "Amine Messoussa",
        "ATA",
        62,
        21,
        36,
        "Bélgica"
      ],
      [
        "Lucas De Vos",
        "GOL",
        60,
        20,
        16,
        "Bélgica"
      ]
    ]
  },
  {
    "id": "eu_bel2_rfc_liege",
    "name": "RFC Liège",
    "shortName": "RFL",
    "reputation": 2,
    "primaryColor": "#dc2626",
    "stadiumName": "Stade de Rocourt (Liège)",
    "managerName": "Gaëtan Englebert",
    "players": [
      [
        "Alexis André",
        "GOL",
        63,
        19,
        1,
        "Bélgica"
      ],
      [
        "Oregan Ravet",
        "GOL",
        67,
        24,
        12,
        "Bélgica"
      ],
      [
        "Thomas Wauters",
        "GOL",
        66,
        21,
        21,
        "Bélgica"
      ],
      [
        "Joshua Mpenza",
        "GOL",
        68,
        28,
        22,
        "Bélgica"
      ],
      [
        "Élie Ilunga Kitoko",
        "ZAG",
        68,
        24,
        2,
        "Bélgica"
      ],
      [
        "Pierre-Yves Ngawa",
        "LAT",
        65,
        30,
        5,
        "Bélgica"
      ],
      [
        "Damien Mouchamps",
        "ZAG",
        63,
        20,
        13,
        "Bélgica"
      ],
      [
        "Eric N'Jo",
        "ZAG",
        66,
        19,
        16,
        "Bélgica"
      ],
      [
        "Naël Lawson",
        "LAT",
        66,
        30,
        20,
        "Bélgica"
      ],
      [
        "Stephen Reynaerts",
        "ZAG",
        63,
        23,
        23,
        "Bélgica"
      ],
      [
        "Jonathan D'Ostilio",
        "ZAG",
        62,
        28,
        25,
        "Bélgica"
      ],
      [
        "Birane Wane",
        "VOL",
        63,
        24,
        4,
        "Bélgica"
      ],
      [
        "Kevin Shkurti",
        "MEI",
        65,
        25,
        6,
        "Bélgica"
      ],
      [
        "Kays Ruiz-Atil",
        "MEI",
        67,
        27,
        8,
        "Bélgica"
      ],
      [
        "Valentin Guillaume",
        "VOL",
        64,
        19,
        14,
        "Bélgica"
      ],
      [
        "Afonso N'Salambi",
        "MEI",
        68,
        29,
        17,
        "Bélgica"
      ],
      [
        "Simon Paulet",
        "MEI",
        64,
        29,
        18,
        "Bélgica"
      ],
      [
        "Reno Wilmots",
        "VOL",
        62,
        30,
        28,
        "Bélgica"
      ],
      [
        "Benoit Bruggeman",
        "ATA",
        64,
        20,
        7,
        "Bélgica"
      ],
      [
        "Arnold Qevani",
        "ATA",
        67,
        27,
        9,
        "Bélgica"
      ],
      [
        "Kylian Hazard",
        "ATA",
        62,
        23,
        10,
        "Bélgica"
      ],
      [
        "Nacim Dendani",
        "ATA",
        63,
        19,
        11,
        "Bélgica"
      ],
      [
        "Ryan Ogam",
        "ATA",
        65,
        23,
        15,
        "Bélgica"
      ],
      [
        "Adham Refai",
        "ATA",
        64,
        20,
        19,
        "Bélgica"
      ],
      [
        "Ousmane Camara",
        "ATA",
        63,
        20,
        24,
        "Bélgica"
      ],
      [
        "Harrison Ondo-Ey",
        "ATA",
        63,
        30,
        26,
        "Bélgica"
      ]
    ]
  }
];
