import { DetailedRole } from '../types/game';

export interface Netherlands2ClubData {
  id: string;
  name: string;
  shortName: string;
  reputation: number;
  primaryColor: string;
  stadiumName: string;
  managerName: string;
  isJongTeam?: boolean;
  players: Array<[string, DetailedRole, number, number, number, string]>;
}

/**
 * Equipes reservas (Jong) da Eerste Divisie 2026/27:
 * Não podem subir à Eredivisie, não vencem períodos, não jogam Nacompetitie nem KNVB Beker.
 */
export const NETHERLANDS_JONG_TEAM_IDS = new Set<string>([
  'eu_ned2_jong_ajax',
  'eu_ned2_jong_psv',
  'eu_ned2_jong_az',
  'eu_ned2_jong_utr',
]);

export function isNetherlandsJongTeam(clubId?: string | null): boolean {
  if (!clubId) return false;
  return NETHERLANDS_JONG_TEAM_IDS.has(clubId);
}

export const NETHERLANDS_LEAGUE_2_2026: Netherlands2ClubData[] = [
  {
    "id": "eu_ned2_jong_ajax",
    "name": "Jong Ajax",
    "shortName": "Jong Ajax",
    "reputation": 3,
    "primaryColor": "#dc2626",
    "stadiumName": "Sportpark De Toekomst (Amsterdam)",
    "managerName": "Frank Peereboom",
    "isJongTeam": true,
    "players": [
      [
        "Charlie Setford",
        "GOL",
        65,
        18,
        1,
        "Holanda"
      ],
      [
        "Aymean El Hani",
        "GOL",
        66,
        19,
        2,
        "Holanda"
      ],
      [
        "Joeri Heerkens",
        "GOL",
        65,
        19,
        3,
        "Holanda"
      ],
      [
        "Valentijn van der Velde",
        "GOL",
        65,
        18,
        4,
        "Holanda"
      ],
      [
        "Paul Reverson",
        "GOL",
        63,
        19,
        5,
        "Holanda"
      ],
      [
        "Dies Janse",
        "ZAG",
        66,
        21,
        6,
        "Holanda"
      ],
      [
        "Avery Appiah",
        "LAT",
        64,
        19,
        7,
        "Holanda"
      ],
      [
        "Fouad Zahouani",
        "ZAG",
        64,
        21,
        8,
        "Holanda"
      ],
      [
        "Gerónimo Spina",
        "LAT",
        62,
        19,
        9,
        "Holanda"
      ],
      [
        "Jinairo Johnson",
        "ZAG",
        64,
        20,
        10,
        "Holanda"
      ],
      [
        "Mylo van der Lans",
        "LAT",
        64,
        18,
        11,
        "Holanda"
      ],
      [
        "Luuk Beekman",
        "ZAG",
        66,
        20,
        12,
        "Holanda"
      ],
      [
        "Marvyn Muzungu",
        "LAT",
        66,
        21,
        13,
        "Holanda"
      ],
      [
        "Leroy Fränkel",
        "ZAG",
        66,
        20,
        14,
        "Holanda"
      ],
      [
        "Sinclair de Falco",
        "LAT",
        63,
        22,
        15,
        "Holanda"
      ],
      [
        "Kennynho Kasanwirjo",
        "ZAG",
        63,
        19,
        16,
        "Holanda"
      ],
      [
        "Jahyendrow Amour",
        "LAT",
        66,
        21,
        17,
        "Holanda"
      ],
      [
        "Luca Messori",
        "VOL",
        66,
        20,
        18,
        "Holanda"
      ],
      [
        "Jano Monserrate",
        "MEI",
        66,
        21,
        19,
        "Holanda"
      ],
      [
        "Mark Verkuijl",
        "VOL",
        66,
        21,
        20,
        "Holanda"
      ],
      [
        "Ryan van de Pavert",
        "MEI",
        66,
        21,
        21,
        "Holanda"
      ],
      [
        "Abdoulaye Camara",
        "VOL",
        62,
        18,
        22,
        "Holanda"
      ],
      [
        "Abdellah Ouazane",
        "MEI",
        63,
        22,
        23,
        "Holanda"
      ],
      [
        "Damián van der Vaart",
        "VOL",
        65,
        22,
        24,
        "Holanda"
      ],
      [
        "Tijn Peters",
        "MEI",
        62,
        18,
        25,
        "Holanda"
      ],
      [
        "Thijmen Romers",
        "VOL",
        63,
        20,
        26,
        "Holanda"
      ],
      [
        "Mohamed Abdalla",
        "MEI",
        65,
        20,
        27,
        "Holanda"
      ],
      [
        "Levi Acheampong",
        "VOL",
        64,
        21,
        28,
        "Holanda"
      ],
      [
        "Leo Salazar Hinojosa",
        "MEI",
        63,
        18,
        29,
        "Holanda"
      ],
      [
        "David Kalokoh",
        "ATA",
        66,
        22,
        30,
        "Holanda"
      ],
      [
        "Emre Ünüvar",
        "ATA",
        63,
        20,
        31,
        "Holanda"
      ],
      [
        "Jan Faberski",
        "ATA",
        65,
        18,
        32,
        "Holanda"
      ],
      [
        "Diego Pugno",
        "ATA",
        62,
        18,
        33,
        "Holanda"
      ],
      [
        "Rayane Bounida",
        "ATA",
        66,
        21,
        34,
        "Holanda"
      ],
      [
        "Pharell Nash",
        "ATA",
        64,
        19,
        35,
        "Holanda"
      ],
      [
        "Paulo Silva",
        "ATA",
        63,
        21,
        36,
        "Holanda"
      ],
      [
        "Younes Elias Mechrouch",
        "ATA",
        66,
        21,
        37,
        "Holanda"
      ],
      [
        "Jeshurun Simeon",
        "ATA",
        64,
        21,
        38,
        "Holanda"
      ],
      [
        "Nafairon Landvreugd",
        "ATA",
        66,
        22,
        39,
        "Holanda"
      ],
      [
        "Anass Moumane",
        "ATA",
        63,
        22,
        40,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_heracles",
    "name": "Heracles Almelo",
    "shortName": "Heracles",
    "reputation": 3,
    "primaryColor": "#18181b",
    "stadiumName": "Asito Stadion (Almelo)",
    "managerName": "Erwin van de Looi",
    "isJongTeam": false,
    "players": [
      [
        "Timo Jansink",
        "GOL",
        66,
        27,
        16,
        "Holanda"
      ],
      [
        "Leco Zeevalkink",
        "GOL",
        69,
        24,
        33,
        "Holanda"
      ],
      [
        "Damon Mirani",
        "ZAG",
        71,
        22,
        4,
        "Holanda"
      ],
      [
        "Mario Borac",
        "LAT",
        71,
        29,
        3,
        "Holanda"
      ],
      [
        "Maurice Wrusch",
        "ZAG",
        66,
        24,
        14,
        "Holanda"
      ],
      [
        "Stijn Bultman",
        "LAT",
        70,
        27,
        35,
        "Holanda"
      ],
      [
        "Mike te Wierik",
        "ZAG",
        66,
        30,
        23,
        "Holanda"
      ],
      [
        "Manny Rodríguez",
        "LAT",
        67,
        31,
        25,
        "Holanda"
      ],
      [
        "David Vicente",
        "ZAG",
        70,
        26,
        15,
        "Holanda"
      ],
      [
        "Mimeirhel Benita",
        "LAT",
        70,
        23,
        2,
        "Holanda"
      ],
      [
        "Sem Scheperman",
        "VOL",
        69,
        20,
        32,
        "Holanda"
      ],
      [
        "Rhys Bozinovski",
        "MEI",
        69,
        24,
        20,
        "Holanda"
      ],
      [
        "Daniël van Kaam",
        "VOL",
        67,
        24,
        26,
        "Holanda"
      ],
      [
        "Djevencio van der Kust",
        "MEI",
        71,
        24,
        5,
        "Holanda"
      ],
      [
        "Tristan van Gilst",
        "VOL",
        70,
        24,
        17,
        "Holanda"
      ],
      [
        "Jeff Reine-Adélaïde",
        "MEI",
        72,
        25,
        11,
        "Holanda"
      ],
      [
        "Thomas Bruns",
        "VOL",
        71,
        21,
        10,
        "Holanda"
      ],
      [
        "Max Hauswirth",
        "ATA",
        69,
        32,
        18,
        "Holanda"
      ],
      [
        "David Tomić",
        "ATA",
        71,
        31,
        6,
        "Holanda"
      ],
      [
        "Yvandro Borges Sanches",
        "ATA",
        69,
        28,
        21,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_nac",
    "name": "NAC Breda",
    "shortName": "NAC Breda",
    "reputation": 3,
    "primaryColor": "#eab308",
    "stadiumName": "Rat Verlegh Stadion (Breda)",
    "managerName": "Carl Hoefkens",
    "isJongTeam": false,
    "players": [
      [
        "Michael Verrips",
        "GOL",
        68,
        30,
        1,
        "Holanda"
      ],
      [
        "Roy Kortsmit",
        "GOL",
        67,
        25,
        23,
        "Holanda"
      ],
      [
        "Kostas Lamprou",
        "GOL",
        68,
        21,
        31,
        "Holanda"
      ],
      [
        "Boyd Lucassen",
        "ZAG",
        69,
        25,
        2,
        "Holanda"
      ],
      [
        "Leo Greiml",
        "LAT",
        70,
        31,
        4,
        "Holanda"
      ],
      [
        "Jayden Candelaria",
        "ZAG",
        70,
        25,
        5,
        "Holanda"
      ],
      [
        "Jan Van den Bergh",
        "LAT",
        69,
        31,
        12,
        "Holanda"
      ],
      [
        "Mohamed Bouchouari",
        "ZAG",
        69,
        22,
        17,
        "Holanda"
      ],
      [
        "Rio Hillen",
        "LAT",
        66,
        24,
        22,
        "Holanda"
      ],
      [
        "Maximilien Balard",
        "VOL",
        71,
        24,
        6,
        "Holanda"
      ],
      [
        "Fredrik Jensen",
        "MEI",
        68,
        29,
        8,
        "Holanda"
      ],
      [
        "Mohamed Nassoh",
        "VOL",
        69,
        24,
        10,
        "Holanda"
      ],
      [
        "Gabriel Osei Misehouy",
        "MEI",
        71,
        23,
        11,
        "Holanda"
      ],
      [
        "Imran Nazih",
        "VOL",
        67,
        30,
        34,
        "Holanda"
      ],
      [
        "Jannes Van Hecke",
        "MEI",
        69,
        27,
        78,
        "Holanda"
      ],
      [
        "Moussa Soumano",
        "ATA",
        71,
        19,
        9,
        "Holanda"
      ],
      [
        "Kamal Sowah",
        "ATA",
        68,
        30,
        14,
        "Holanda"
      ],
      [
        "Paul Gladon",
        "ATA",
        68,
        26,
        19,
        "Holanda"
      ],
      [
        "Mats Seuntjens",
        "ATA",
        68,
        30,
        20,
        "Holanda"
      ],
      [
        "Charles-Andreas Brym",
        "ATA",
        66,
        32,
        28,
        "Holanda"
      ],
      [
        "Brahim Ghalidi",
        "ATA",
        66,
        25,
        55,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_roda",
    "name": "Roda JC Kerkrade",
    "shortName": "Roda JC",
    "reputation": 2,
    "primaryColor": "#ca8a04",
    "stadiumName": "Parkstad Limburg Stadion (Kerkrade)",
    "managerName": "Bas Sibum",
    "isJongTeam": false,
    "players": [
      [
        "Justin Treichel",
        "GOL",
        69,
        31,
        1,
        "Holanda"
      ],
      [
        "Martin Stojcevic",
        "GOL",
        68,
        29,
        21,
        "Holanda"
      ],
      [
        "Jay-Jay Van Damme",
        "GOL",
        64,
        20,
        28,
        "Holanda"
      ],
      [
        "Beer Bouvy",
        "GOL",
        65,
        32,
        34,
        "Holanda"
      ],
      [
        "Marco Tol",
        "ZAG",
        70,
        31,
        3,
        "Holanda"
      ],
      [
        "Koen Jansen",
        "LAT",
        70,
        28,
        5,
        "Holanda"
      ],
      [
        "Xander Van Den Berg",
        "ZAG",
        67,
        25,
        14,
        "Holanda"
      ],
      [
        "Guilherme Peixoto",
        "LAT",
        67,
        26,
        17,
        "Holanda"
      ],
      [
        "Bram Marsman",
        "ZAG",
        68,
        26,
        25,
        "Holanda"
      ],
      [
        "Yaya Stevelmans",
        "LAT",
        66,
        29,
        30,
        "Holanda"
      ],
      [
        "Dario van den Buijs",
        "ZAG",
        66,
        20,
        33,
        "Holanda"
      ],
      [
        "Luuk Verheij",
        "VOL",
        67,
        19,
        2,
        "Holanda"
      ],
      [
        "Joshua Nisbet",
        "MEI",
        69,
        21,
        4,
        "Holanda"
      ],
      [
        "Mitchell Paulissen",
        "VOL",
        68,
        30,
        6,
        "Holanda"
      ],
      [
        "Jeremiah Mensah",
        "MEI",
        68,
        26,
        8,
        "Holanda"
      ],
      [
        "Dyon Dorenbosch",
        "VOL",
        70,
        32,
        11,
        "Holanda"
      ],
      [
        "Lucas Beerten",
        "MEI",
        65,
        20,
        15,
        "Holanda"
      ],
      [
        "Noah Crabu",
        "VOL",
        68,
        23,
        19,
        "Holanda"
      ],
      [
        "Mokrane Bentoumi",
        "MEI",
        64,
        27,
        20,
        "Holanda"
      ],
      [
        "Rayan Khoums",
        "VOL",
        64,
        23,
        22,
        "Holanda"
      ],
      [
        "Jérôme Deom",
        "MEI",
        66,
        30,
        24,
        "Holanda"
      ],
      [
        "Keanu Van Mieghem",
        "VOL",
        64,
        22,
        27,
        "Holanda"
      ],
      [
        "Nadir Maoujoudi",
        "MEI",
        64,
        29,
        32,
        "Holanda"
      ],
      [
        "Cain Seedorf",
        "ATA",
        66,
        22,
        7,
        "Holanda"
      ],
      [
        "Anthony van den Hurk",
        "ATA",
        69,
        24,
        9,
        "Holanda"
      ],
      [
        "Fynn Schenten",
        "ATA",
        69,
        28,
        10,
        "Holanda"
      ],
      [
        "Joey Sleegers",
        "ATA",
        67,
        19,
        26,
        "Holanda"
      ],
      [
        "Zakarya Khaldi",
        "ATA",
        67,
        23,
        29,
        "Holanda"
      ],
      [
        "Larson Ferati",
        "ATA",
        66,
        25,
        31,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_emmen",
    "name": "FC Emmen",
    "shortName": "FC Emmen",
    "reputation": 2,
    "primaryColor": "#dc2626",
    "stadiumName": "De Oude Meerdijk (Emmen)",
    "managerName": "Alfons Arts",
    "isJongTeam": false,
    "players": [
      [
        "Kelle Roos",
        "GOL",
        66,
        26,
        1,
        "Holanda"
      ],
      [
        "Jack Cooper Love",
        "ZAG",
        64,
        24,
        2,
        "Holanda"
      ],
      [
        "Freddy Quispel",
        "LAT",
        64,
        31,
        3,
        "Holanda"
      ],
      [
        "Michael Breij",
        "VOL",
        64,
        29,
        4,
        "Holanda"
      ],
      [
        "Sybrand Veldhuis",
        "MEI",
        64,
        27,
        5,
        "Holanda"
      ],
      [
        "Nelson Amadin",
        "ATA",
        64,
        32,
        6,
        "Holanda"
      ],
      [
        "Bryan Van Hove",
        "ZAG",
        67,
        21,
        7,
        "Holanda"
      ],
      [
        "Mustafa Abdullatif",
        "LAT",
        63,
        29,
        8,
        "Holanda"
      ],
      [
        "Chiel Sunder",
        "VOL",
        63,
        25,
        9,
        "Holanda"
      ],
      [
        "Sam Karssies",
        "MEI",
        64,
        21,
        10,
        "Holanda"
      ],
      [
        "Yanis Dedelhomme",
        "ATA",
        63,
        22,
        11,
        "Holanda"
      ],
      [
        "Alessandro Hojabrpour",
        "ZAG",
        63,
        28,
        12,
        "Holanda"
      ],
      [
        "Daan Lambers",
        "LAT",
        66,
        32,
        13,
        "Holanda"
      ],
      [
        "Luca Everink",
        "VOL",
        65,
        24,
        14,
        "Holanda"
      ],
      [
        "Torben Rhein",
        "MEI",
        65,
        19,
        15,
        "Holanda"
      ],
      [
        "Joshua Mukeh",
        "ATA",
        65,
        19,
        16,
        "Holanda"
      ],
      [
        "Rodney Kongolo",
        "ZAG",
        66,
        26,
        17,
        "Holanda"
      ],
      [
        "Luca Denk",
        "LAT",
        67,
        31,
        18,
        "Holanda"
      ],
      [
        "Casper Staring",
        "VOL",
        67,
        28,
        19,
        "Holanda"
      ],
      [
        "Stan Van Manen",
        "MEI",
        67,
        32,
        20,
        "Holanda"
      ],
      [
        "Christian Østergaard",
        "ATA",
        65,
        25,
        21,
        "Holanda"
      ],
      [
        "Vincent Carus",
        "ZAG",
        64,
        21,
        22,
        "Holanda"
      ],
      [
        "Antonie Huijzer",
        "LAT",
        66,
        20,
        23,
        "Holanda"
      ],
      [
        "David Voute",
        "VOL",
        66,
        20,
        24,
        "Holanda"
      ],
      [
        "David Timmerman",
        "MEI",
        67,
        31,
        25,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_jong_utr",
    "name": "Jong FC Utrecht",
    "shortName": "Jong Utrecht",
    "reputation": 2,
    "primaryColor": "#dc2626",
    "stadiumName": "Sportcomplex Zoudenbalch (Utrecht)",
    "managerName": "Ivar van Dinteren",
    "isJongTeam": true,
    "players": [
      [
        "Kevin Gadellaa",
        "GOL",
        61,
        21,
        1,
        "Holanda"
      ],
      [
        "Mees Eppink",
        "GOL",
        59,
        19,
        12,
        "Holanda"
      ],
      [
        "Wessel Kooy",
        "ZAG",
        62,
        19,
        2,
        "Holanda"
      ],
      [
        "Viggo Plantinga",
        "LAT",
        60,
        22,
        3,
        "Holanda"
      ],
      [
        "Oualid Agougil",
        "VOL",
        61,
        18,
        4,
        "Holanda"
      ],
      [
        "Abdullah Aslani",
        "MEI",
        61,
        22,
        5,
        "Holanda"
      ],
      [
        "Nour Bouhilal",
        "VOL",
        60,
        21,
        6,
        "Holanda"
      ],
      [
        "Noa Dundas",
        "MEI",
        62,
        20,
        7,
        "Holanda"
      ],
      [
        "Massien Ghaddari",
        "VOL",
        63,
        19,
        8,
        "Holanda"
      ],
      [
        "Kenji Goes",
        "MEI",
        63,
        21,
        9,
        "Holanda"
      ],
      [
        "Matyáš Havelka",
        "VOL",
        60,
        19,
        10,
        "Holanda"
      ],
      [
        "Jaygo van Ommeren",
        "MEI",
        61,
        18,
        11,
        "Holanda"
      ],
      [
        "Jessey Sneijder",
        "VOL",
        63,
        21,
        13,
        "Holanda"
      ],
      [
        "Nick de Vos",
        "MEI",
        59,
        18,
        14,
        "Holanda"
      ],
      [
        "Tijn den Boggende",
        "ATA",
        61,
        20,
        15,
        "Holanda"
      ],
      [
        "Emmanuel Chigozie Owen",
        "ATA",
        61,
        21,
        16,
        "Holanda"
      ],
      [
        "Jesper Eujen",
        "ATA",
        59,
        19,
        17,
        "Holanda"
      ],
      [
        "Nana Gyamfi-Amoah",
        "ATA",
        60,
        22,
        18,
        "Holanda"
      ],
      [
        "Jerayno Hunte",
        "ATA",
        63,
        18,
        19,
        "Holanda"
      ],
      [
        "Björn Menzo",
        "ATA",
        62,
        21,
        20,
        "Holanda"
      ],
      [
        "Richie Omorowa",
        "ATA",
        60,
        21,
        21,
        "Holanda"
      ],
      [
        "Levi Rietveld",
        "ATA",
        61,
        19,
        22,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_rkc",
    "name": "RKC Waalwijk",
    "shortName": "RKC Waalwijk",
    "reputation": 3,
    "primaryColor": "#eab308",
    "stadiumName": "Mandemakers Stadion (Waalwijk)",
    "managerName": "Sander Duits",
    "isJongTeam": false,
    "players": [
      [
        "Niek Schiks",
        "GOL",
        71,
        27,
        1,
        "Holanda"
      ],
      [
        "Xander Mulder",
        "GOL",
        66,
        23,
        13,
        "Holanda"
      ],
      [
        "Mark Spenkelink",
        "GOL",
        66,
        24,
        16,
        "Holanda"
      ],
      [
        "Luuk Vogels",
        "GOL",
        65,
        22,
        31,
        "Holanda"
      ],
      [
        "Bart Tinus",
        "GOL",
        66,
        29,
        99,
        "Holanda"
      ],
      [
        "Bjarn Zorgdrager",
        "ZAG",
        71,
        25,
        2,
        "Holanda"
      ],
      [
        "Sven van der Plas",
        "LAT",
        70,
        26,
        3,
        "Holanda"
      ],
      [
        "Liam van Gelderen",
        "ZAG",
        67,
        23,
        4,
        "Holanda"
      ],
      [
        "Juan Familia-Castillo",
        "LAT",
        70,
        28,
        5,
        "Holanda"
      ],
      [
        "Loek Postma",
        "ZAG",
        67,
        30,
        6,
        "Holanda"
      ],
      [
        "Navajo Bakboord",
        "LAT",
        68,
        22,
        25,
        "Holanda"
      ],
      [
        "Jordy de Wijs",
        "ZAG",
        66,
        25,
        30,
        "Holanda"
      ],
      [
        "Faissal Al Mazyani",
        "LAT",
        67,
        25,
        33,
        "Holanda"
      ],
      [
        "Bart Kemmeren",
        "ZAG",
        67,
        32,
        42,
        "Holanda"
      ],
      [
        "Nazjir Held",
        "LAT",
        69,
        20,
        55,
        "Holanda"
      ],
      [
        "Ryan Fage",
        "VOL",
        68,
        29,
        7,
        "Holanda"
      ],
      [
        "Jochem Nap",
        "MEI",
        71,
        30,
        8,
        "Holanda"
      ],
      [
        "Richard van der Venne",
        "VOL",
        70,
        32,
        10,
        "Holanda"
      ],
      [
        "Thijs van Leeuwen",
        "MEI",
        71,
        19,
        9,
        "Holanda"
      ],
      [
        "Jean-Paul Boëtius",
        "VOL",
        65,
        20,
        14,
        "Holanda"
      ],
      [
        "Marcel Schaapman",
        "MEI",
        65,
        24,
        21,
        "Holanda"
      ],
      [
        "Tim van de Loo",
        "VOL",
        68,
        27,
        22,
        "Holanda"
      ],
      [
        "Azzedine Dkidak",
        "MEI",
        67,
        20,
        24,
        "Holanda"
      ],
      [
        "Melle Witteveen",
        "VOL",
        68,
        28,
        11,
        "Holanda"
      ],
      [
        "Amin el Harchaoui",
        "MEI",
        69,
        31,
        45,
        "Holanda"
      ],
      [
        "Jesse van de Haar",
        "ATA",
        69,
        22,
        12,
        "Holanda"
      ],
      [
        "Yoram van der Veen",
        "ATA",
        69,
        21,
        15,
        "Holanda"
      ],
      [
        "Roy Kuijpers",
        "ATA",
        69,
        20,
        17,
        "Holanda"
      ],
      [
        "Rein van Hedel",
        "ATA",
        66,
        30,
        18,
        "Holanda"
      ],
      [
        "Haye van Gemert",
        "ATA",
        65,
        22,
        19,
        "Holanda"
      ],
      [
        "Keyan Varela",
        "ATA",
        69,
        28,
        20,
        "Holanda"
      ],
      [
        "Finn Stokkers",
        "ATA",
        66,
        21,
        27,
        "Holanda"
      ],
      [
        "Virgil Misidjan",
        "ATA",
        67,
        21,
        23,
        "Holanda"
      ],
      [
        "Quentin van Beekveld",
        "MEI",
        66,
        31,
        28,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_almere",
    "name": "Almere City FC",
    "shortName": "Almere City",
    "reputation": 2,
    "primaryColor": "#dc2626",
    "stadiumName": "Yanmar Stadion (Almere)",
    "managerName": "Hedwiges Maduro",
    "isJongTeam": false,
    "players": [
      [
        "Wessel Speel",
        "GOL",
        66,
        24,
        1,
        "Holanda"
      ],
      [
        "Tristan Kuijsten",
        "GOL",
        65,
        27,
        12,
        "Holanda"
      ],
      [
        "Malcolm Mateyo",
        "GOL",
        64,
        30,
        24,
        "Holanda"
      ],
      [
        "Joël van der Wilt",
        "GOL",
        67,
        20,
        30,
        "Holanda"
      ],
      [
        "Martin Wasinski",
        "ZAG",
        67,
        32,
        2,
        "Holanda"
      ],
      [
        "Joey Jacobs",
        "LAT",
        66,
        32,
        3,
        "Holanda"
      ],
      [
        "James Lawrence",
        "ZAG",
        69,
        21,
        4,
        "Holanda"
      ],
      [
        "Teun Bijleveld",
        "LAT",
        68,
        21,
        5,
        "Holanda"
      ],
      [
        "Misha Engel",
        "ZAG",
        68,
        19,
        15,
        "Holanda"
      ],
      [
        "Tiziano Vianello",
        "LAT",
        68,
        30,
        16,
        "Holanda"
      ],
      [
        "Emmanuel van de Blaak",
        "ZAG",
        65,
        24,
        22,
        "Holanda"
      ],
      [
        "Twan van der Zeeuw",
        "LAT",
        65,
        23,
        26,
        "Holanda"
      ],
      [
        "Jereno van Gom",
        "ZAG",
        68,
        26,
        33,
        "Holanda"
      ],
      [
        "Damian van Bruggen",
        "LAT",
        68,
        20,
        44,
        "Holanda"
      ],
      [
        "Enzo Cornelisse",
        "VOL",
        66,
        21,
        6,
        "Holanda"
      ],
      [
        "Milan de Haan",
        "MEI",
        66,
        26,
        8,
        "Holanda"
      ],
      [
        "Jamie Jacobs",
        "VOL",
        69,
        26,
        10,
        "Holanda"
      ],
      [
        "Mees Hoedemakers",
        "MEI",
        64,
        31,
        14,
        "Holanda"
      ],
      [
        "Olivier de Nijs",
        "VOL",
        67,
        22,
        19,
        "Holanda"
      ],
      [
        "Job Kalisvaart",
        "MEI",
        64,
        20,
        20,
        "Holanda"
      ],
      [
        "Hamza el Dahri",
        "VOL",
        65,
        30,
        21,
        "Holanda"
      ],
      [
        "Jochem Ritmeester van de Kamp",
        "MEI",
        64,
        31,
        23,
        "Holanda"
      ],
      [
        "Byron Burgering",
        "ATA",
        68,
        20,
        7,
        "Holanda"
      ],
      [
        "Ferdy Druijf",
        "ATA",
        67,
        23,
        9,
        "Holanda"
      ],
      [
        "Marley Dors",
        "ATA",
        68,
        31,
        11,
        "Holanda"
      ],
      [
        "Emmanuel Poku",
        "ATA",
        68,
        30,
        17,
        "Holanda"
      ],
      [
        "Bas Huisman",
        "ATA",
        64,
        27,
        18,
        "Holanda"
      ],
      [
        "Immanuel Ghogli",
        "ATA",
        66,
        26,
        25,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_graafschap",
    "name": "De Graafschap",
    "shortName": "De Graafschap",
    "reputation": 2,
    "primaryColor": "#1d4ed8",
    "stadiumName": "Stadion De Vijverberg (Doetinchem)",
    "managerName": "Marinus Dijkhuizen",
    "isJongTeam": false,
    "players": [
      [
        "Ties Wieggers",
        "GOL",
        67,
        24,
        1,
        "Holanda"
      ],
      [
        "Paul Reverson",
        "GOL",
        68,
        24,
        22,
        "Holanda"
      ],
      [
        "Sam Bouwman",
        "GOL",
        67,
        25,
        31,
        "Holanda"
      ],
      [
        "Kaj Altenburg",
        "GOL",
        66,
        29,
        2,
        "Holanda"
      ],
      [
        "Rick Jonkers",
        "GOL",
        65,
        30,
        33,
        "Holanda"
      ],
      [
        "Jannes Wieckhoff",
        "ZAG",
        70,
        30,
        3,
        "Holanda"
      ],
      [
        "Rowan Besselink",
        "LAT",
        70,
        28,
        4,
        "Holanda"
      ],
      [
        "Joran Hardeman",
        "ZAG",
        67,
        23,
        5,
        "Holanda"
      ],
      [
        "Levi Schoppema",
        "LAT",
        68,
        23,
        6,
        "Holanda"
      ],
      [
        "Gijs Bolk",
        "ZAG",
        65,
        27,
        14,
        "Holanda"
      ],
      [
        "Thomas Kok",
        "LAT",
        65,
        22,
        15,
        "Holanda"
      ],
      [
        "Nolan Martens",
        "ZAG",
        67,
        24,
        16,
        "Holanda"
      ],
      [
        "Kaya Symons",
        "LAT",
        67,
        31,
        21,
        "Holanda"
      ],
      [
        "Jason Meerstadt",
        "ZAG",
        65,
        32,
        24,
        "Holanda"
      ],
      [
        "Mark Pabai",
        "LAT",
        67,
        24,
        25,
        "Holanda"
      ],
      [
        "Clint Leemans",
        "VOL",
        68,
        30,
        7,
        "Holanda"
      ],
      [
        "Donny Warmerdam",
        "MEI",
        70,
        29,
        8,
        "Holanda"
      ],
      [
        "Fedde de Jong",
        "VOL",
        67,
        26,
        10,
        "Holanda"
      ],
      [
        "Denzel Eijken",
        "MEI",
        64,
        28,
        18,
        "Holanda"
      ],
      [
        "Gabriele Finocchiaro",
        "VOL",
        66,
        32,
        20,
        "Holanda"
      ],
      [
        "Mark Diemers",
        "MEI",
        66,
        22,
        23,
        "Holanda"
      ],
      [
        "Nart Ahmeti",
        "VOL",
        68,
        32,
        27,
        "Holanda"
      ],
      [
        "Jorn Triep",
        "MEI",
        65,
        19,
        28,
        "Holanda"
      ],
      [
        "Benjamin Mambo",
        "VOL",
        66,
        31,
        30,
        "Holanda"
      ],
      [
        "Tygo Grotenhuis",
        "MEI",
        68,
        30,
        32,
        "Holanda"
      ],
      [
        "Nic Hartgers",
        "VOL",
        66,
        20,
        34,
        "Holanda"
      ],
      [
        "Tim Braem",
        "MEI",
        64,
        28,
        36,
        "Holanda"
      ],
      [
        "Cem Eroglu",
        "VOL",
        68,
        29,
        37,
        "Holanda"
      ],
      [
        "Timo Meijles",
        "MEI",
        67,
        28,
        9,
        "Holanda"
      ],
      [
        "Milan Smits",
        "VOL",
        65,
        19,
        38,
        "Holanda"
      ],
      [
        "Bjorn Van Zijl",
        "ATA",
        70,
        32,
        11,
        "Holanda"
      ],
      [
        "Julian Kania",
        "ATA",
        66,
        32,
        12,
        "Holanda"
      ],
      [
        "Toivo Mero",
        "ATA",
        67,
        23,
        13,
        "Holanda"
      ],
      [
        "Nathan Kaninda",
        "ATA",
        65,
        30,
        17,
        "Holanda"
      ],
      [
        "Kyano Kwint",
        "ATA",
        64,
        24,
        40,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_jong_psv",
    "name": "Jong PSV",
    "shortName": "Jong PSV",
    "reputation": 3,
    "primaryColor": "#dc2626",
    "stadiumName": "PSV Campus De Herdgang (Eindhoven)",
    "managerName": "Alfons Groenendijk",
    "isJongTeam": true,
    "players": [
      [
        "Daan Hulleman",
        "GOL",
        64,
        20,
        1,
        "Holanda"
      ],
      [
        "Stijn Kuijsten",
        "GOL",
        62,
        19,
        2,
        "Holanda"
      ],
      [
        "Eskil Moedt",
        "GOL",
        64,
        18,
        3,
        "Holanda"
      ],
      [
        "Khadim Ngom",
        "GOL",
        63,
        21,
        4,
        "Holanda"
      ],
      [
        "Nick Olij",
        "GOL",
        64,
        18,
        5,
        "Holanda"
      ],
      [
        "Tijn Smolenaars",
        "GOL",
        63,
        21,
        6,
        "Holanda"
      ],
      [
        "Floris Bos",
        "ZAG",
        66,
        22,
        7,
        "Holanda"
      ],
      [
        "Michael Bresser",
        "LAT",
        64,
        18,
        8,
        "Holanda"
      ],
      [
        "Sébas Ditmer",
        "ZAG",
        65,
        18,
        9,
        "Holanda"
      ],
      [
        "King Duah",
        "LAT",
        64,
        19,
        10,
        "Holanda"
      ],
      [
        "Emre Can Duran",
        "ZAG",
        66,
        18,
        11,
        "Holanda"
      ],
      [
        "Brent Jonkers",
        "LAT",
        62,
        19,
        12,
        "Holanda"
      ],
      [
        "Rivas Manuhutu",
        "ZAG",
        64,
        20,
        13,
        "Holanda"
      ],
      [
        "Fabian Merién",
        "LAT",
        66,
        19,
        14,
        "Holanda"
      ],
      [
        "Madi Monamay",
        "ZAG",
        66,
        21,
        15,
        "Holanda"
      ],
      [
        "Kyano Penso",
        "LAT",
        64,
        21,
        16,
        "Holanda"
      ],
      [
        "Loek Schakenraad",
        "ZAG",
        64,
        21,
        17,
        "Holanda"
      ],
      [
        "Dyran Stam",
        "LAT",
        63,
        21,
        18,
        "Holanda"
      ],
      [
        "Mathieu Buyens",
        "VOL",
        63,
        18,
        19,
        "Holanda"
      ],
      [
        "Jonas Colaes",
        "MEI",
        64,
        22,
        20,
        "Holanda"
      ],
      [
        "Shuryjano Cornecion",
        "VOL",
        65,
        20,
        21,
        "Holanda"
      ],
      [
        "Jaden de Guzmán",
        "MEI",
        65,
        19,
        22,
        "Holanda"
      ],
      [
        "Noah Fernandez",
        "VOL",
        62,
        19,
        23,
        "Holanda"
      ],
      [
        "Philip Holseter-Karlsen",
        "MEI",
        64,
        21,
        24,
        "Holanda"
      ],
      [
        "Jim Koller",
        "VOL",
        66,
        20,
        25,
        "Holanda"
      ],
      [
        "Wessel Kuhn",
        "MEI",
        64,
        18,
        26,
        "Holanda"
      ],
      [
        "Boet Mulders",
        "VOL",
        65,
        19,
        27,
        "Holanda"
      ],
      [
        "Givenciyo Sabajo",
        "MEI",
        63,
        22,
        28,
        "Holanda"
      ],
      [
        "Souleymane Sidibe",
        "VOL",
        62,
        21,
        29,
        "Holanda"
      ],
      [
        "Manuel Bahaty",
        "ATA",
        62,
        21,
        30,
        "Holanda"
      ],
      [
        "Jaïro Beerens",
        "ATA",
        66,
        18,
        31,
        "Holanda"
      ],
      [
        "Amir Bouhamdi",
        "ATA",
        63,
        19,
        32,
        "Holanda"
      ],
      [
        "Samuel Dumbili",
        "ATA",
        66,
        20,
        33,
        "Holanda"
      ],
      [
        "Mikkel Hansen",
        "ATA",
        63,
        18,
        34,
        "Holanda"
      ],
      [
        "Austyn Jones",
        "ATA",
        64,
        20,
        35,
        "Holanda"
      ],
      [
        "Fabio Kluit",
        "ATA",
        62,
        21,
        36,
        "Holanda"
      ],
      [
        "Jorvimar Martina",
        "ATA",
        66,
        20,
        37,
        "Holanda"
      ],
      [
        "Lyfe Oldenstam",
        "ATA",
        65,
        19,
        38,
        "Holanda"
      ],
      [
        "Will Ostrander",
        "ATA",
        64,
        22,
        39,
        "Holanda"
      ],
      [
        "Keziah Oteng-Mensah",
        "ATA",
        66,
        21,
        40,
        "Holanda"
      ],
      [
        "Liam van Nistelrooy",
        "ATA",
        64,
        19,
        41,
        "Holanda"
      ],
      [
        "Gino Verhulst",
        "ATA",
        63,
        18,
        42,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_den_bosch",
    "name": "FC Den Bosch",
    "shortName": "Den Bosch",
    "reputation": 2,
    "primaryColor": "#2563eb",
    "stadiumName": "Stadion De Vliert ('s-Hertogenbosch)",
    "managerName": "Ulrich Landvreugd",
    "isJongTeam": false,
    "players": [
      [
        "Pepijn Van De Merbel",
        "GOL",
        64,
        28,
        1,
        "Holanda"
      ],
      [
        "Finn Murre",
        "GOL",
        66,
        31,
        21,
        "Holanda"
      ],
      [
        "Tjemme Bijlsma",
        "GOL",
        62,
        24,
        31,
        "Holanda"
      ],
      [
        "Roel Van Balsfoort",
        "GOL",
        63,
        27,
        66,
        "Holanda"
      ],
      [
        "Sheddy Barglan",
        "ZAG",
        64,
        28,
        2,
        "Holanda"
      ],
      [
        "Stan Maas",
        "LAT",
        66,
        22,
        3,
        "Holanda"
      ],
      [
        "Jasper van Heertum",
        "ZAG",
        66,
        24,
        4,
        "Holanda"
      ],
      [
        "Reda Akmum",
        "LAT",
        64,
        20,
        15,
        "Holanda"
      ],
      [
        "Jeffry Fortes",
        "ZAG",
        64,
        21,
        22,
        "Holanda"
      ],
      [
        "Silvan Bröker",
        "LAT",
        66,
        24,
        25,
        "Holanda"
      ],
      [
        "Mees Laros",
        "ZAG",
        65,
        25,
        33,
        "Holanda"
      ],
      [
        "Kai de Rooij",
        "LAT",
        63,
        27,
        41,
        "Holanda"
      ],
      [
        "Jayden Ettienne",
        "ZAG",
        62,
        32,
        53,
        "Holanda"
      ],
      [
        "Devon De Corte",
        "VOL",
        64,
        21,
        10,
        "Holanda"
      ],
      [
        "Jack de Vries",
        "MEI",
        66,
        29,
        11,
        "Holanda"
      ],
      [
        "Bohao Wang",
        "VOL",
        63,
        23,
        16,
        "Holanda"
      ],
      [
        "Hessel Eikelboom",
        "MEI",
        66,
        27,
        18,
        "Holanda"
      ],
      [
        "Boris van Schuppen",
        "VOL",
        62,
        19,
        35,
        "Holanda"
      ],
      [
        "Hamza Ouzinebe",
        "MEI",
        65,
        32,
        37,
        "Holanda"
      ],
      [
        "Sufyan Van Daalen",
        "VOL",
        64,
        32,
        39,
        "Holanda"
      ],
      [
        "Jari De Kruijff",
        "MEI",
        64,
        29,
        54,
        "Holanda"
      ],
      [
        "Giovanni Hessels",
        "VOL",
        66,
        21,
        55,
        "Holanda"
      ],
      [
        "Levi Moniharapon",
        "MEI",
        62,
        28,
        56,
        "Holanda"
      ],
      [
        "Genrich Sillé",
        "ATA",
        65,
        21,
        7,
        "Holanda"
      ],
      [
        "Kévin Monzialo",
        "ATA",
        68,
        22,
        8,
        "Holanda"
      ],
      [
        "Sebastian Karlsson Grach",
        "ATA",
        65,
        32,
        9,
        "Holanda"
      ],
      [
        "Emian-Johar Semedo",
        "ATA",
        64,
        29,
        17,
        "Holanda"
      ],
      [
        "Rafi Wolters",
        "ATA",
        63,
        25,
        19,
        "Holanda"
      ],
      [
        "Lorenzo Hoffman",
        "ATA",
        62,
        23,
        27,
        "Holanda"
      ],
      [
        "Ilias Boumassaoudi",
        "ATA",
        65,
        29,
        40,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_eindhoven",
    "name": "FC Eindhoven",
    "shortName": "FC Eindhoven",
    "reputation": 2,
    "primaryColor": "#1e40af",
    "stadiumName": "Jan Louwers Stadion (Eindhoven)",
    "managerName": "Maurice Verberne",
    "isJongTeam": false,
    "players": [
      [
        "Jort Borgmans",
        "GOL",
        67,
        27,
        1,
        "Holanda"
      ],
      [
        "Nino Fancito",
        "GOL",
        63,
        23,
        30,
        "Holanda"
      ],
      [
        "Niek Janssen",
        "GOL",
        63,
        32,
        31,
        "Holanda"
      ],
      [
        "Tyrese Simons",
        "ZAG",
        64,
        21,
        2,
        "Holanda"
      ],
      [
        "Junior Poortvliet",
        "LAT",
        67,
        22,
        4,
        "Holanda"
      ],
      [
        "Rens Boon",
        "ZAG",
        67,
        28,
        5,
        "Holanda"
      ],
      [
        "Bram Rovers",
        "LAT",
        63,
        21,
        16,
        "Holanda"
      ],
      [
        "Luc Netten",
        "ZAG",
        64,
        29,
        17,
        "Holanda"
      ],
      [
        "Raf van de Riet",
        "LAT",
        62,
        27,
        20,
        "Holanda"
      ],
      [
        "Clint Essers",
        "ZAG",
        66,
        32,
        22,
        "Holanda"
      ],
      [
        "Gedion Constancia",
        "LAT",
        64,
        19,
        23,
        "Holanda"
      ],
      [
        "Hyman Ali",
        "ZAG",
        62,
        22,
        29,
        "Holanda"
      ],
      [
        "Jens Elbers",
        "LAT",
        66,
        30,
        35,
        "Holanda"
      ],
      [
        "Owen Renfrum",
        "ZAG",
        65,
        27,
        44,
        "Holanda"
      ],
      [
        "Guus Beaumont",
        "VOL",
        67,
        31,
        6,
        "Holanda"
      ],
      [
        "Xander Blomme",
        "MEI",
        67,
        20,
        8,
        "Holanda"
      ],
      [
        "Mika de Jonge",
        "VOL",
        66,
        29,
        11,
        "Holanda"
      ],
      [
        "Niek Munsters",
        "MEI",
        64,
        31,
        14,
        "Holanda"
      ],
      [
        "Zakaria Haddaoui",
        "VOL",
        66,
        21,
        15,
        "Holanda"
      ],
      [
        "Antonio Baždarić",
        "MEI",
        63,
        29,
        18,
        "Holanda"
      ],
      [
        "Ryan Meijer",
        "VOL",
        65,
        25,
        3,
        "Holanda"
      ],
      [
        "Lennon Smulders",
        "MEI",
        64,
        23,
        25,
        "Holanda"
      ],
      [
        "Hugo Deenen",
        "ATA",
        66,
        32,
        7,
        "Holanda"
      ],
      [
        "Kevin van Veen",
        "ATA",
        67,
        20,
        9,
        "Holanda"
      ],
      [
        "Lasse Abildgaard",
        "ATA",
        64,
        32,
        10,
        "Holanda"
      ],
      [
        "Amir Bryson",
        "ATA",
        64,
        28,
        13,
        "Holanda"
      ],
      [
        "Siegert Baartmans",
        "ATA",
        65,
        19,
        19,
        "Holanda"
      ],
      [
        "Akin Ozcan",
        "ATA",
        66,
        23,
        21,
        "Holanda"
      ],
      [
        "Emre Ekşi",
        "ATA",
        63,
        23,
        27,
        "Holanda"
      ],
      [
        "Rayan Buifrahi",
        "ATA",
        63,
        27,
        28,
        "Holanda"
      ],
      [
        "Milan Hoek",
        "ATA",
        63,
        30,
        32,
        "Holanda"
      ],
      [
        "Vicente Besuijen",
        "ATA",
        64,
        21,
        77,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_volendam",
    "name": "FC Volendam",
    "shortName": "FC Volendam",
    "reputation": 3,
    "primaryColor": "#f97316",
    "stadiumName": "Kras Stadion (Volendam)",
    "managerName": "Rick Kruys",
    "isJongTeam": false,
    "players": [
      [
        "Hidde Jurjus",
        "GOL",
        70,
        24,
        1,
        "Holanda"
      ],
      [
        "Roy Steur",
        "GOL",
        68,
        19,
        16,
        "Holanda"
      ],
      [
        "Dion Vlak",
        "GOL",
        65,
        26,
        22,
        "Holanda"
      ],
      [
        "Yaell Samson",
        "GOL",
        65,
        32,
        2,
        "Holanda"
      ],
      [
        "Lex Koning",
        "GOL",
        67,
        22,
        3,
        "Holanda"
      ],
      [
        "Precious Ugwu",
        "ZAG",
        68,
        22,
        4,
        "Holanda"
      ],
      [
        "Mawouna Amevor",
        "LAT",
        71,
        29,
        5,
        "Holanda"
      ],
      [
        "Erik Schouten",
        "ZAG",
        67,
        24,
        6,
        "Holanda"
      ],
      [
        "Daan Bisschops",
        "LAT",
        69,
        25,
        7,
        "Holanda"
      ],
      [
        "Déron Payne",
        "ZAG",
        66,
        19,
        12,
        "Holanda"
      ],
      [
        "Luca Blondeau",
        "LAT",
        68,
        31,
        25,
        "Holanda"
      ],
      [
        "Nash Bijnoe",
        "ZAG",
        69,
        24,
        28,
        "Holanda"
      ],
      [
        "Jaïr Haakmat",
        "LAT",
        68,
        22,
        63,
        "Holanda"
      ],
      [
        "Mike Kleijn",
        "ZAG",
        69,
        20,
        8,
        "Holanda"
      ],
      [
        "Pestana",
        "LAT",
        68,
        25,
        9,
        "Holanda"
      ],
      [
        "Alex Plat",
        "MEI",
        69,
        28,
        10,
        "Holanda"
      ],
      [
        "Nick Doodeman",
        "ATA",
        70,
        22,
        11,
        "Holanda"
      ],
      [
        "Daan Huisman",
        "MEI",
        69,
        32,
        13,
        "Holanda"
      ],
      [
        "Henk Veerman",
        "ATA",
        71,
        28,
        14,
        "Holanda"
      ],
      [
        "Reuven Niemeijer",
        "MEI",
        70,
        29,
        15,
        "Holanda"
      ],
      [
        "Kayden Wolff",
        "ATA",
        69,
        22,
        17,
        "Holanda"
      ],
      [
        "Serigne Deme",
        "MEI",
        66,
        26,
        18,
        "Holanda"
      ],
      [
        "Nordin Bukala",
        "ATA",
        65,
        31,
        19,
        "Holanda"
      ],
      [
        "Jesper Tielemans",
        "MEI",
        65,
        27,
        29,
        "Holanda"
      ],
      [
        "Mohammed Belfqih",
        "ATA",
        69,
        27,
        34,
        "Holanda"
      ],
      [
        "Mika van der Horst",
        "MEI",
        66,
        19,
        46,
        "Holanda"
      ],
      [
        "Frederik Ihler",
        "ATA",
        67,
        24,
        67,
        "Holanda"
      ],
      [
        "Younes Jaber",
        "MEI",
        66,
        21,
        20,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_mvv",
    "name": "MVV Maastricht",
    "shortName": "MVV",
    "reputation": 2,
    "primaryColor": "#dc2626",
    "stadiumName": "Stadion De Geusselt (Maastricht)",
    "managerName": "Edwin Hermans",
    "isJongTeam": false,
    "players": [
      [
        "Hugo Wentges",
        "GOL",
        65,
        23,
        1,
        "Holanda"
      ],
      [
        "Sep van der Heijden",
        "GOL",
        61,
        28,
        12,
        "Holanda"
      ],
      [
        "Sebastiaan Timmers",
        "GOL",
        64,
        28,
        23,
        "Holanda"
      ],
      [
        "Victor Goffings",
        "GOL",
        61,
        20,
        2,
        "Holanda"
      ],
      [
        "Milan Hofland",
        "ZAG",
        64,
        32,
        3,
        "Holanda"
      ],
      [
        "Wout Coomans",
        "LAT",
        64,
        25,
        4,
        "Holanda"
      ],
      [
        "Dylan Timber",
        "ZAG",
        67,
        28,
        5,
        "Holanda"
      ],
      [
        "Lars Schenk",
        "LAT",
        65,
        20,
        6,
        "Holanda"
      ],
      [
        "Finn Dicke",
        "ZAG",
        65,
        31,
        7,
        "Holanda"
      ],
      [
        "Djairo Tehubijuluw",
        "LAT",
        61,
        23,
        15,
        "Holanda"
      ],
      [
        "Sven Bouland",
        "ZAG",
        61,
        25,
        22,
        "Holanda"
      ],
      [
        "Yaël Liesdek",
        "LAT",
        63,
        23,
        25,
        "Holanda"
      ],
      [
        "Tristan Bomble",
        "ZAG",
        62,
        25,
        33,
        "Holanda"
      ],
      [
        "Stan Van Dessel",
        "VOL",
        63,
        23,
        8,
        "Holanda"
      ],
      [
        "Olivier Dumont",
        "MEI",
        65,
        19,
        10,
        "Holanda"
      ],
      [
        "Robert Klaasen",
        "VOL",
        64,
        23,
        16,
        "Holanda"
      ],
      [
        "Sil van der Wegen",
        "MEI",
        62,
        20,
        17,
        "Holanda"
      ],
      [
        "Elias Sierra",
        "VOL",
        61,
        25,
        18,
        "Holanda"
      ],
      [
        "Mika Luijendijk",
        "MEI",
        64,
        22,
        19,
        "Holanda"
      ],
      [
        "Amine Amgar",
        "VOL",
        65,
        20,
        20,
        "Holanda"
      ],
      [
        "Adriano Mansala-Mpudi",
        "MEI",
        62,
        31,
        26,
        "Holanda"
      ],
      [
        "Naïm Matoug",
        "VOL",
        64,
        28,
        27,
        "Holanda"
      ],
      [
        "Lennerd Daneels",
        "ATA",
        67,
        28,
        9,
        "Holanda"
      ],
      [
        "Toni Vinogradac",
        "ATA",
        66,
        27,
        11,
        "Holanda"
      ],
      [
        "Thijme Verheijen",
        "ATA",
        66,
        30,
        13,
        "Holanda"
      ],
      [
        "Mats Kuipers",
        "ATA",
        61,
        19,
        14,
        "Holanda"
      ],
      [
        "Delano Asante",
        "ATA",
        63,
        32,
        21,
        "Holanda"
      ],
      [
        "Noa El Hamdaoui",
        "ATA",
        62,
        20,
        24,
        "Holanda"
      ],
      [
        "Onesime Zimuangana",
        "ATA",
        63,
        28,
        29,
        "Holanda"
      ],
      [
        "Yanis Bourard",
        "ATA",
        61,
        23,
        31,
        "Holanda"
      ],
      [
        "Samy Moumni",
        "ATA",
        64,
        29,
        34,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_vitesse",
    "name": "SBV Vitesse",
    "shortName": "Vitesse",
    "reputation": 3,
    "primaryColor": "#eab308",
    "stadiumName": "GelreDome (Arnhem)",
    "managerName": "John van den Brom",
    "isJongTeam": false,
    "players": [
      [
        "Connor van den Berg",
        "GOL",
        68,
        20,
        1,
        "Holanda"
      ],
      [
        "Jayden Siecker",
        "GOL",
        67,
        26,
        23,
        "Holanda"
      ],
      [
        "Tyrick Bodak",
        "GOL",
        67,
        19,
        25,
        "Holanda"
      ],
      [
        "Maximilian Brüll",
        "GOL",
        67,
        28,
        31,
        "Holanda"
      ],
      [
        "Solomon Bonnah",
        "ZAG",
        66,
        22,
        2,
        "Holanda"
      ],
      [
        "Omar Achouitar",
        "LAT",
        67,
        21,
        14,
        "Holanda"
      ],
      [
        "Luuk Wouters",
        "ZAG",
        68,
        20,
        15,
        "Holanda"
      ],
      [
        "Valon Zumberi",
        "LAT",
        68,
        28,
        17,
        "Holanda"
      ],
      [
        "Xiamaro Thenu",
        "ZAG",
        65,
        25,
        22,
        "Holanda"
      ],
      [
        "Nathan Markelo",
        "LAT",
        65,
        29,
        24,
        "Holanda"
      ],
      [
        "Alexander Büttner",
        "ZAG",
        66,
        19,
        28,
        "Holanda"
      ],
      [
        "Chiel Olde Keizer",
        "LAT",
        67,
        20,
        43,
        "Holanda"
      ],
      [
        "Marcus Steffen",
        "ZAG",
        65,
        31,
        55,
        "Holanda"
      ],
      [
        "Marco Schikora",
        "VOL",
        66,
        29,
        6,
        "Holanda"
      ],
      [
        "Ricardo-Felipe Schwarz",
        "MEI",
        68,
        27,
        8,
        "Holanda"
      ],
      [
        "Yuval Ranon",
        "VOL",
        68,
        32,
        11,
        "Holanda"
      ],
      [
        "Pontus Dahbo",
        "MEI",
        64,
        20,
        16,
        "Holanda"
      ],
      [
        "Mathijs Marschalk",
        "VOL",
        67,
        21,
        33,
        "Holanda"
      ],
      [
        "Youssef Ouallil",
        "MEI",
        68,
        22,
        34,
        "Holanda"
      ],
      [
        "Koen te Veluwe",
        "VOL",
        64,
        24,
        38,
        "Holanda"
      ],
      [
        "Teun Bosch",
        "MEI",
        68,
        21,
        42,
        "Holanda"
      ],
      [
        "Nino Zonneveld",
        "ATA",
        66,
        19,
        7,
        "Holanda"
      ],
      [
        "Naoufal Bannis",
        "ATA",
        66,
        20,
        9,
        "Holanda"
      ],
      [
        "João Pinto",
        "ATA",
        65,
        32,
        13,
        "Holanda"
      ],
      [
        "Jeredy Hilterman",
        "ATA",
        64,
        29,
        19,
        "Holanda"
      ],
      [
        "Filipe de Carvalho",
        "ATA",
        66,
        24,
        20,
        "Holanda"
      ],
      [
        "Ayman Sellouf",
        "ATA",
        64,
        30,
        21,
        "Holanda"
      ],
      [
        "Eduard Probst",
        "ATA",
        66,
        28,
        27,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_vvv",
    "name": "VVV-Venlo",
    "shortName": "VVV-Venlo",
    "reputation": 2,
    "primaryColor": "#facc15",
    "stadiumName": "Covebo Stadion - De Koel (Venlo)",
    "managerName": "John Lammers",
    "isJongTeam": false,
    "players": [
      [
        "Trevor Doornbusch",
        "GOL",
        68,
        20,
        1,
        "Holanda"
      ],
      [
        "Youri Schoonderwaldt",
        "GOL",
        62,
        28,
        13,
        "Holanda"
      ],
      [
        "Zidane Taylan",
        "GOL",
        66,
        24,
        22,
        "Holanda"
      ],
      [
        "Éanna Clancy",
        "ZAG",
        65,
        20,
        4,
        "Holanda"
      ],
      [
        "Lars de Blok",
        "LAT",
        64,
        21,
        5,
        "Holanda"
      ],
      [
        "Raf Vullers",
        "ZAG",
        66,
        28,
        14,
        "Holanda"
      ],
      [
        "Tijn Joosten",
        "LAT",
        65,
        32,
        15,
        "Holanda"
      ],
      [
        "Philip Heise",
        "ZAG",
        64,
        23,
        16,
        "Holanda"
      ],
      [
        "Luis Görlich",
        "LAT",
        64,
        19,
        21,
        "Holanda"
      ],
      [
        "Michael Davis",
        "ZAG",
        64,
        19,
        31,
        "Holanda"
      ],
      [
        "Gabin Blancquart",
        "LAT",
        65,
        25,
        33,
        "Holanda"
      ],
      [
        "Yousri el Anbri",
        "ZAG",
        66,
        30,
        35,
        "Holanda"
      ],
      [
        "Finn van der Sterren",
        "LAT",
        66,
        27,
        44,
        "Holanda"
      ],
      [
        "Jay de Graef",
        "ZAG",
        66,
        31,
        46,
        "Holanda"
      ],
      [
        "Andreas Verstraeten",
        "VOL",
        66,
        24,
        6,
        "Holanda"
      ],
      [
        "Ismaïl Oulad M'hand",
        "MEI",
        64,
        20,
        8,
        "Holanda"
      ],
      [
        "Alex Schalk",
        "VOL",
        67,
        19,
        10,
        "Holanda"
      ],
      [
        "Mohammed Odriss",
        "MEI",
        65,
        19,
        24,
        "Holanda"
      ],
      [
        "Tristan Schenkhuizen",
        "VOL",
        66,
        30,
        38,
        "Holanda"
      ],
      [
        "Jari Horsten",
        "MEI",
        62,
        20,
        45,
        "Holanda"
      ],
      [
        "Edhy Zuliani",
        "ATA",
        67,
        21,
        7,
        "Holanda"
      ],
      [
        "Matheos Tsigkas",
        "ATA",
        65,
        19,
        9,
        "Holanda"
      ],
      [
        "Nassim Ait Mouhou",
        "ATA",
        67,
        26,
        11,
        "Holanda"
      ],
      [
        "Leon Schmidt",
        "ATA",
        62,
        19,
        17,
        "Holanda"
      ],
      [
        "Thomas Janssen",
        "ATA",
        64,
        21,
        19,
        "Holanda"
      ],
      [
        "Amir Rais",
        "ATA",
        65,
        28,
        34,
        "Holanda"
      ],
      [
        "Devy Hendrikx",
        "ATA",
        66,
        32,
        43,
        "Holanda"
      ],
      [
        "Maarten van Grootel",
        "ATA",
        63,
        26,
        47,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_jong_az",
    "name": "Jong AZ",
    "shortName": "Jong AZ",
    "reputation": 3,
    "primaryColor": "#dc2626",
    "stadiumName": "AFAS Trainingscomplex (Wijdewormer)",
    "managerName": "Lee-Roy Echteld",
    "isJongTeam": true,
    "players": [
      [
        "Kiyani Zeggen",
        "GOL",
        64,
        21,
        1,
        "Holanda"
      ],
      [
        "Ismail Ka",
        "GOL",
        62,
        18,
        2,
        "Holanda"
      ],
      [
        "Koen Schilder",
        "GOL",
        62,
        20,
        3,
        "Holanda"
      ],
      [
        "Jur Schipper",
        "GOL",
        65,
        19,
        4,
        "Holanda"
      ],
      [
        "Nick Homan",
        "GOL",
        63,
        21,
        5,
        "Holanda"
      ],
      [
        "Andrea Natali",
        "ZAG",
        66,
        21,
        6,
        "Holanda"
      ],
      [
        "Rion Ichihara",
        "LAT",
        63,
        21,
        7,
        "Holanda"
      ],
      [
        "Frej Elkjær",
        "ZAG",
        62,
        19,
        8,
        "Holanda"
      ],
      [
        "Mathijs Menu",
        "LAT",
        65,
        22,
        9,
        "Holanda"
      ],
      [
        "Rayan Atikallah",
        "ZAG",
        65,
        18,
        10,
        "Holanda"
      ],
      [
        "Iain de Jongh",
        "LAT",
        65,
        19,
        11,
        "Holanda"
      ],
      [
        "Kevin van Ouytsel",
        "ZAG",
        64,
        22,
        12,
        "Holanda"
      ],
      [
        "Jeremiah Esajas",
        "LAT",
        63,
        22,
        13,
        "Holanda"
      ],
      [
        "Saviola Simons",
        "ZAG",
        65,
        18,
        14,
        "Holanda"
      ],
      [
        "Kiani Inge",
        "LAT",
        62,
        20,
        15,
        "Holanda"
      ],
      [
        "Jesper Zwart",
        "ZAG",
        63,
        19,
        16,
        "Holanda"
      ],
      [
        "Rio Robbemond",
        "VOL",
        62,
        18,
        17,
        "Holanda"
      ],
      [
        "Julian Sijbrands",
        "MEI",
        66,
        20,
        18,
        "Holanda"
      ],
      [
        "Enoch Mastoras",
        "VOL",
        66,
        21,
        19,
        "Holanda"
      ],
      [
        "Julian Oerip",
        "MEI",
        63,
        19,
        20,
        "Holanda"
      ],
      [
        "Bogdan Budko",
        "VOL",
        64,
        18,
        21,
        "Holanda"
      ],
      [
        "Rick Luijer",
        "MEI",
        65,
        19,
        22,
        "Holanda"
      ],
      [
        "Hessel de Wit",
        "VOL",
        66,
        20,
        23,
        "Holanda"
      ],
      [
        "Melle Roede",
        "MEI",
        62,
        20,
        24,
        "Holanda"
      ],
      [
        "Tómas Johannessen",
        "VOL",
        62,
        21,
        25,
        "Holanda"
      ],
      [
        "Tycho de Wit",
        "ATA",
        66,
        21,
        26,
        "Holanda"
      ],
      [
        "Maximilian Ibrahimović",
        "ATA",
        62,
        18,
        27,
        "Holanda"
      ],
      [
        "Kevin Toppenberg",
        "ATA",
        62,
        22,
        28,
        "Holanda"
      ],
      [
        "Jasper Hartog",
        "ATA",
        66,
        19,
        29,
        "Holanda"
      ],
      [
        "Jerolldino Bergraaf",
        "ATA",
        65,
        18,
        30,
        "Holanda"
      ],
      [
        "Bendegúz Kovács",
        "ATA",
        62,
        21,
        31,
        "Holanda"
      ],
      [
        "Yoël van den Ban",
        "ATA",
        62,
        22,
        32,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_dordrecht",
    "name": "FC Dordrecht",
    "shortName": "FC Dordrecht",
    "reputation": 2,
    "primaryColor": "#15803d",
    "stadiumName": "M-Scores Stadion (Dordrecht)",
    "managerName": "Melvin Boel",
    "isJongTeam": false,
    "players": [
      [
        "Calvin Raatsie",
        "GOL",
        65,
        27,
        1,
        "Holanda"
      ],
      [
        "Yanick van Osch",
        "GOL",
        62,
        19,
        2,
        "Holanda"
      ],
      [
        "Tim Coremans",
        "GOL",
        66,
        23,
        28,
        "Holanda"
      ],
      [
        "Thomas Artic",
        "GOL",
        65,
        24,
        13,
        "Holanda"
      ],
      [
        "Finn Oldenstam",
        "GOL",
        62,
        29,
        3,
        "Holanda"
      ],
      [
        "Dean Hogervorst",
        "GOL",
        65,
        32,
        4,
        "Holanda"
      ],
      [
        "Adil Lechkar",
        "ZAG",
        66,
        23,
        5,
        "Holanda"
      ],
      [
        "Stan Henderikx",
        "LAT",
        64,
        25,
        6,
        "Holanda"
      ],
      [
        "Jaden Pinas",
        "ZAG",
        66,
        32,
        7,
        "Holanda"
      ],
      [
        "Beni Mpanzu",
        "LAT",
        68,
        31,
        8,
        "Holanda"
      ],
      [
        "Yannis M'Bemba",
        "ZAG",
        62,
        25,
        15,
        "Holanda"
      ],
      [
        "Jurre van Aken",
        "LAT",
        65,
        29,
        22,
        "Holanda"
      ],
      [
        "Lucas Woudenberg",
        "ZAG",
        63,
        22,
        23,
        "Holanda"
      ],
      [
        "Björn Hardley",
        "LAT",
        64,
        21,
        44,
        "Holanda"
      ],
      [
        "Lucas Gardenier",
        "ZAG",
        62,
        28,
        51,
        "Holanda"
      ],
      [
        "Lorenzo Riccio",
        "VOL",
        64,
        31,
        9,
        "Holanda"
      ],
      [
        "Senne Vugts",
        "MEI",
        67,
        30,
        10,
        "Holanda"
      ],
      [
        "Ayoub Ouarghi",
        "VOL",
        67,
        19,
        11,
        "Holanda"
      ],
      [
        "Seung-gyun Bae",
        "MEI",
        64,
        19,
        14,
        "Holanda"
      ],
      [
        "Rochanio Lenz",
        "VOL",
        62,
        30,
        17,
        "Holanda"
      ],
      [
        "Robin van Asten",
        "MEI",
        63,
        20,
        18,
        "Holanda"
      ],
      [
        "Martin Vetkal",
        "VOL",
        66,
        19,
        21,
        "Holanda"
      ],
      [
        "Dion van Zanten",
        "MEI",
        65,
        25,
        27,
        "Holanda"
      ],
      [
        "Sidali Bouraba",
        "VOL",
        64,
        23,
        45,
        "Holanda"
      ],
      [
        "Nick Venema",
        "ATA",
        67,
        23,
        12,
        "Holanda"
      ],
      [
        "Joey de Bie",
        "ATA",
        65,
        20,
        16,
        "Holanda"
      ],
      [
        "Nicolás Rossi",
        "ATA",
        67,
        32,
        19,
        "Holanda"
      ],
      [
        "Lucas Román",
        "ATA",
        62,
        20,
        20,
        "Holanda"
      ],
      [
        "Ninho Felicia",
        "ATA",
        66,
        20,
        29,
        "Holanda"
      ],
      [
        "Mohamed Kessrioui",
        "ATA",
        66,
        24,
        34,
        "Holanda"
      ],
      [
        "Dario Sits",
        "ATA",
        64,
        29,
        77,
        "Holanda"
      ],
      [
        "Noah Bischof",
        "ATA",
        66,
        29,
        98,
        "Holanda"
      ],
      [
        "Yunus Younous",
        "ATA",
        66,
        31,
        24,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_helmond",
    "name": "Helmond Sport",
    "shortName": "Helmond Sport",
    "reputation": 2,
    "primaryColor": "#b91c1c",
    "stadiumName": "GS Staalwerken Stadion (Helmond)",
    "managerName": "Kevin Hofland",
    "isJongTeam": false,
    "players": [
      [
        "Menno Bergsen",
        "GOL",
        65,
        30,
        1,
        "Holanda"
      ],
      [
        "Wessel van der Heijden",
        "GOL",
        65,
        22,
        21,
        "Holanda"
      ],
      [
        "Adam El Maach",
        "GOL",
        64,
        25,
        23,
        "Holanda"
      ],
      [
        "Rayen van Bree",
        "ZAG",
        65,
        21,
        2,
        "Holanda"
      ],
      [
        "Flor Van den Eynden",
        "LAT",
        65,
        26,
        3,
        "Holanda"
      ],
      [
        "Brian Koglin",
        "ZAG",
        66,
        24,
        4,
        "Holanda"
      ],
      [
        "Thomas Poll",
        "LAT",
        67,
        28,
        5,
        "Holanda"
      ],
      [
        "Lovro Golič",
        "ZAG",
        63,
        19,
        14,
        "Holanda"
      ],
      [
        "Wassim Lantaki",
        "LAT",
        63,
        22,
        17,
        "Holanda"
      ],
      [
        "Sem Dekkers",
        "ZAG",
        62,
        26,
        20,
        "Holanda"
      ],
      [
        "Tijn Landheer",
        "LAT",
        61,
        19,
        43,
        "Holanda"
      ],
      [
        "Michel Ludwig",
        "VOL",
        64,
        26,
        6,
        "Holanda"
      ],
      [
        "Pol Llonch",
        "MEI",
        67,
        22,
        8,
        "Holanda"
      ],
      [
        "Dean Huiberts",
        "VOL",
        66,
        32,
        10,
        "Holanda"
      ],
      [
        "Alen Dizdarević",
        "MEI",
        64,
        24,
        22,
        "Holanda"
      ],
      [
        "Nicolas Meissner",
        "VOL",
        65,
        32,
        35,
        "Holanda"
      ],
      [
        "Xander van der Velde",
        "MEI",
        64,
        20,
        44,
        "Holanda"
      ],
      [
        "Dayen Geerts",
        "VOL",
        64,
        22,
        47,
        "Holanda"
      ],
      [
        "Joep van der Sluijs",
        "ATA",
        67,
        21,
        7,
        "Holanda"
      ],
      [
        "Labinot Bajrami",
        "ATA",
        64,
        30,
        9,
        "Holanda"
      ],
      [
        "Livio Cicero",
        "ATA",
        67,
        25,
        11,
        "Holanda"
      ],
      [
        "Helgi Fródi Ingason",
        "ATA",
        61,
        21,
        19,
        "Holanda"
      ],
      [
        "Kiton Ekoli",
        "ATA",
        65,
        23,
        30,
        "Holanda"
      ],
      [
        "Tarik Essakkati",
        "ATA",
        63,
        23,
        34,
        "Holanda"
      ],
      [
        "Julian Geerts",
        "ATA",
        65,
        22,
        41,
        "Holanda"
      ],
      [
        "Mauro Lenaerts",
        "ATA",
        65,
        20,
        94,
        "Holanda"
      ]
    ]
  },
  {
    "id": "eu_ned2_top",
    "name": "TOP Oss",
    "shortName": "TOP Oss",
    "reputation": 2,
    "primaryColor": "#dc2626",
    "stadiumName": "Frans Heesen Stadion (Oss)",
    "managerName": "Sjors Ultee",
    "isJongTeam": false,
    "players": [
      [
        "Mike Havekotte",
        "GOL",
        63,
        19,
        1,
        "Holanda"
      ],
      [
        "Devin Remie",
        "GOL",
        62,
        30,
        16,
        "Holanda"
      ],
      [
        "Sven Jansen",
        "GOL",
        64,
        27,
        30,
        "Holanda"
      ],
      [
        "Ilounga Pata",
        "ZAG",
        65,
        23,
        2,
        "Holanda"
      ],
      [
        "Leonel Miguel",
        "LAT",
        64,
        21,
        3,
        "Holanda"
      ],
      [
        "Quint Jansen",
        "ZAG",
        66,
        27,
        4,
        "Holanda"
      ],
      [
        "Alvaro Henry",
        "LAT",
        63,
        20,
        12,
        "Holanda"
      ],
      [
        "Maxim Mariani",
        "ZAG",
        62,
        30,
        14,
        "Holanda"
      ],
      [
        "Thomas Cox",
        "LAT",
        61,
        24,
        21,
        "Holanda"
      ],
      [
        "Delano Vianello",
        "ZAG",
        64,
        30,
        23,
        "Holanda"
      ],
      [
        "Jay Kuiper",
        "LAT",
        64,
        21,
        24,
        "Holanda"
      ],
      [
        "Julian Kuijpers",
        "ZAG",
        60,
        22,
        26,
        "Holanda"
      ],
      [
        "Lars Zonneveld",
        "LAT",
        61,
        29,
        33,
        "Holanda"
      ],
      [
        "Jafar Bynoe",
        "VOL",
        62,
        25,
        5,
        "Holanda"
      ],
      [
        "Milo Horemans",
        "MEI",
        66,
        26,
        6,
        "Holanda"
      ],
      [
        "Marcelencio Esajas",
        "VOL",
        63,
        21,
        8,
        "Holanda"
      ],
      [
        "Richard van der Venne",
        "MEI",
        63,
        20,
        10,
        "Holanda"
      ],
      [
        "Justin Mathieu",
        "VOL",
        66,
        27,
        11,
        "Holanda"
      ],
      [
        "Lars Mol",
        "MEI",
        61,
        26,
        28,
        "Holanda"
      ],
      [
        "Andy Visser",
        "ATA",
        62,
        24,
        9,
        "Holanda"
      ],
      [
        "Mauresmo Hinoke",
        "ATA",
        62,
        30,
        17,
        "Holanda"
      ],
      [
        "Kyanno Silva",
        "ATA",
        63,
        20,
        18,
        "Holanda"
      ],
      [
        "Franslyn Nsingi",
        "ATA",
        62,
        28,
        19,
        "Holanda"
      ],
      [
        "Mert Erkan",
        "ATA",
        64,
        25,
        22,
        "Holanda"
      ],
      [
        "Jacey Pansa",
        "ATA",
        63,
        21,
        25,
        "Holanda"
      ],
      [
        "Maurilio de Lannoy",
        "ATA",
        60,
        23,
        27,
        "Holanda"
      ],
      [
        "Siriné Doucouré",
        "ATA",
        62,
        30,
        99,
        "Holanda"
      ]
    ]
  }
];
