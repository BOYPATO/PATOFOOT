import { Club, Division, Player } from '../types/game';
import { getClubEconomyProfile } from '../utils/clubEconomyScale';
import { recalculatePlayerEconomics } from '../utils/clubRatingsEngine';
import { buildAssistantOptimalLineup } from '../utils/assistantLineupEngine';
import { normPlayerName } from './december2026TransfersOverride';

export const BRASIL_OVERALLS_VERSION = 1;

export interface TeamRatingTarget {
  overall: number;
  defense: number;
  midfield: number;
  attack: number;
}

export const BRASIL_TEAM_RATINGS_OVERRIDE: Record<string, TeamRatingTarget> = {
  "pal": {
    "overall": 78,
    "defense": 78,
    "midfield": 78,
    "attack": 77
  },
  "fla": {
    "overall": 78,
    "defense": 76,
    "midfield": 79,
    "attack": 78
  },
  "flu": {
    "overall": 76,
    "defense": 75,
    "midfield": 76,
    "attack": 77
  },
  "cru": {
    "overall": 75,
    "defense": 75,
    "midfield": 74,
    "attack": 79
  },
  "cor": {
    "overall": 75,
    "defense": 74,
    "midfield": 76,
    "attack": 76
  },
  "san": {
    "overall": 75,
    "defense": 74,
    "midfield": 75,
    "attack": 78
  },
  "vas": {
    "overall": 74,
    "defense": 74,
    "midfield": 74,
    "attack": 74
  },
  "cam": {
    "overall": 74,
    "defense": 75,
    "midfield": 73,
    "attack": 75
  },
  "bah": {
    "overall": 74,
    "defense": 73,
    "midfield": 75,
    "attack": 74
  },
  "sao": {
    "overall": 73,
    "defense": 73,
    "midfield": 72,
    "attack": 75
  },
  "cap": {
    "overall": 73,
    "defense": 73,
    "midfield": 73,
    "attack": 75
  },
  "gre": {
    "overall": 72,
    "defense": 72,
    "midfield": 73,
    "attack": 74
  },
  "vit": {
    "overall": 72,
    "defense": 72,
    "midfield": 72,
    "attack": 73
  },
  "cfc": {
    "overall": 72,
    "defense": 72,
    "midfield": 71,
    "attack": 72
  },
  "mir": {
    "overall": 72,
    "defense": 73,
    "midfield": 71,
    "attack": 70
  },
  "rbb": {
    "overall": 72,
    "defense": 71,
    "midfield": 72,
    "attack": 73
  },
  "for": {
    "overall": 68,
    "defense": 67,
    "midfield": 67,
    "attack": 69
  },
  "nov": {
    "overall": 67,
    "defense": 65,
    "midfield": 67,
    "attack": 71
  },
  "juv": {
    "overall": 66,
    "defense": 66,
    "midfield": 66,
    "attack": 67
  },
  "vil": {
    "overall": 66,
    "defense": 65,
    "midfield": 66,
    "attack": 69
  }
};

// Tuplas: [nomeExatoNoElenco, overall, potential]
export const BRASIL_PLAYER_OVERALLS_BY_CLUB: Record<string, ReadonlyArray<readonly [string, number, number]>> = {
  "fla": [
    ["Giorgian de Arrascaeta",82,83],
    ["Samuel Lino",82,83],
    ["Jorginho",80,80],
    ["Pedro",80,80],
    ["Lucas Paquetá",79,82],
    ["Agustín Rossi",78,78],
    ["Bruno Henrique",78,78],
    ["Erick Pulgar",78,78],
    ["Jorge Carrascal",78,78],
    ["Léo Ortiz",78,78],
    ["Léo Pereira",78,78],
    ["Danilo",77,77],
    ["Guillermo Varela",77,77],
    ["Luiz Araújo",77,79],
    ["Alex Sandro",76,86],
    ["Gonzalo Plata",76,80],
    ["Saúl Ñíguez",76,77],
    ["Vitão",76,80],
    ["Emerson Royal",75,78],
    ["Andrew",74,82],
    ["Ayrton Lucas",74,77],
    ["Nicolás de la Cruz",74,78],
    ["Everton Araújo",72,77],
    ["Anthony Valencia",66,76],
    ["Joaquín Freitas",66,78],
    ["Dyogo Alves",65,74],
  ],
  "san": [
    ["Neymar",81,82],
    ["Gabriel Barbosa",78,78],
    ["Arthur Melo",76,76],
    ["Everton",76,77],
    ["Philippe Coutinho",76,78],
    ["Gabriel Bontempo",75,84],
    ["Luan Peres",75,75],
    ["Rodinei",75,76],
    ["Willian Arão",75,75],
    ["Benjamin Rollheiser",74,81],
    ["Christian Oliva",74,74],
    ["Gabriel Brazão",74,81],
    ["Gabriel Menino",74,78],
    ["Lucas Veríssimo",74,77],
    ["Álvaro Barreal",73,77],
    ["Gonzalo Escobar",73,74],
    ["João Paulo",73,75],
    ["João Schmidt",73,73],
    ["Lima",73,73],
    ["Moisés",73,76],
    ["Rony",73,76],
    ["Diógenes",72,75],
    ["Gustavinho",72,72],
    ["Miguelito",72,78],
    ["Thaciano",72,72],
    ["Alexis Duarte",71,73],
    ["Igor Vinícius",71,72],
    ["Gustavo Caballero",67,73],
    ["João Ananias",67,74],
    ["Vinicius Lira",66,76],
    ["Mateus Xavier",65,74],
    ["Rodrigo Falcão",64,74],
    ["Nadson",63,77],
    ["Pepê Fermino",61,76],
  ],
  "flu": [
    ["Thiago Silva",81,81],
    ["Fábio",79,80],
    ["Hulk",78,79],
    ["Luciano Acosta",78,79],
    ["Jefferson Savarino",77,77],
    ["Martinelli",77,84],
    ["Agustín Canobbio",76,76],
    ["Hércules",76,78],
    ["John Kennedy",76,76],
    ["Ignácio",75,76],
    ["Kevin Serna",75,76],
    ["Nonato",75,75],
    ["Renê",75,75],
    ["Guga",74,75],
    ["Yeferson Soteldo",74,77],
    ["Alisson",73,75],
    ["Germán Cano",73,74],
    ["Guilherme Arana",73,76],
    ["Julián Millán",73,76],
    ["Igor Rabello",72,72],
    ["Juan Pablo Freytes",72,75],
    ["Rodrigo Castillo",72,74],
    ["Jemmes",71,75],
    ["Samuel Xavier",71,74],
    ["Otávio",69,73],
    ["Riquelme",69,78],
    ["Vítor Eudes",68,73],
    ["Júlio Fidelis",67,74],
    ["Marcelo Pitaluga",66,75],
    ["Wesley Natã",65,74],
    ["Léo Jance",64,69],
  ],
  "cru": [
    ["Matheus Pereira",80,83],
    ["Gerson",79,81],
    ["Kaio Jorge",79,82],
    ["Fabrício Bruno",78,78],
    ["Keny Arroyo",77,81],
    ["Lucas Romero",77,77],
    ["Gabriel Rojas",76,77],
    ["João Marcelo",76,77],
    ["Jônatas Jesus",76,78],
    ["Otávio",76,80],
    ["William",76,76],
    ["Gabriel Pec",75,78],
    ["Luís Sinisterra",75,76],
    ["Matheus Henrique",75,76],
    ["Cássio",74,77],
    ["Lucas Silva",74,74],
    ["Lucas Villalba",74,75],
    ["Luciano Rodríguez",74,83],
    ["Marquinhos",74,81],
    ["Matías Viña",74,76],
    ["Wanderson",74,75],
    ["Bruno Rodrigues",73,74],
    ["Wesley",73,80],
    ["Zé Lucas",73,77],
    ["João Costa",71,86],
    ["Néiser Villarreal",70,78],
    ["Kaique Kenji",69,75],
    ["Felipe Morais",68,80],
    ["Kauã Moraes",68,74],
    ["Fabrizio Peralta",67,73],
    ["Léo Aragão",66,71],
  ],
  "pal": [
    ["Andreas Pereira",79,79],
    ["Carlos Miguel",79,79],
    ["Gustavo Gómez",79,79],
    ["Jhon Arias",79,82],
    ["José Manuel López",79,82],
    ["Vítor Roque",79,85],
    ["Alexandre Barboza",78,78],
    ["Joaquín Piquérez",78,80],
    ["Marlon Freitas",78,79],
    ["Murilo",77,78],
    ["Paulinho",77,79],
    ["Felipe Anderson",76,76],
    ["Maurício",76,79],
    ["Bruno Fuchs",74,79],
    ["Emiliano Martínez",74,79],
    ["Lucas Evangelista",74,74],
    ["Ramón Sosa",74,75],
    ["Khellven",73,76],
    ["Jefté",72,79],
    ["Agustín Giay",71,82],
    ["Arthur Gabriel",69,74],
    ["Marcelo Lomba",69,70],
    ["Luís Benedetti",68,76],
    ["Bruno Bertinato",65,70],
    ["Larson",65,71],
    ["Luís Pacheco",65,72],
    ["Erick Belé",61,73],
  ],
  "bah": [
    ["Luciano Juba",78,82],
    ["Erick Pulga",76,78],
    ["Jean Lucas",76,78],
    ["Nicolás Acevedo",75,78],
    ["Cristian Olivera",74,78],
    ["David Duarte",74,76],
    ["Guido Herrera",74,78],
    ["Ronaldo",74,76],
    ["Willian José",74,83],
    ["Alejo Veliz",73,80],
    ["Erick",73,73],
    ["Rodrigo Nestor",73,78],
    ["Ademir",72,73],
    ["Caio Alexandre",72,75],
    ["Everaldo",72,74],
    ["Léo Vieira",71,71],
    ["Kanu",70,73],
    ["Michel Araújo",70,71],
    ["Román Gómez",70,75],
    ["Marco Moreno",69,74],
    ["Marcos Victor",68,73],
    ["Mateo Sanabria",68,79],
    ["Zé Guilherme",65,75],
    ["Kauê Furquim",64,82],
    ["Luiz Gustavo",64,79],
    ["Dell",63,82],
    ["Ruan Pablo",63,84],
    ["Fredi Gomes",60,76],
  ],
  "cor": [
    ["Hugo Souza",78,81],
    ["André Carrillo",77,80],
    ["Rodrigo Garro",77,80],
    ["Breno Bidon",75,83],
    ["Kaio César",75,83],
    ["Memphis Depay",75,85],
    ["Gabriel Paulista",74,77],
    ["Gustavo Henrique",74,76],
    ["Matheus Bidu",74,75],
    ["Matheuzinho",74,78],
    ["André",73,83],
    ["André Ramalho",73,75],
    ["João Pedro Tchoca",73,79],
    ["Raniele",73,74],
    ["Alex Santana",72,73],
    ["Allan",72,74],
    ["Fabrizio Angileri",72,72],
    ["Charles",71,72],
    ["Gui Negão",71,75],
    ["Matheus Pereira",71,75],
    ["Pedro Raúl",71,74],
    ["Vitinho",70,73],
    ["Zakaria Labyad",70,71],
    ["Dieguinho",69,75],
    ["Pedro Milans",69,76],
    ["Kauê",68,73],
    ["Kayke",68,75],
    ["Leo Mana",68,73],
    ["Bahia",67,68],
    ["Felipe Longo",66,75],
    ["Iago Machado",63,75],
    ["Renato Santos",61,64],
  ],
  "cap": [
    ["Kevin Viveros",78,79],
    ["Gastón Benavídez",76,76],
    ["Lucas Esquivel",76,77],
    ["Luiz Gustavo",76,76],
    ["Stiven Mendoza",76,76],
    ["Arthur Dias",75,87],
    ["Leozinho",75,75],
    ["Gilberto",73,77],
    ["João Cruz",73,81],
    ["Juan Portilla",73,76],
    ["Kerwin Vargas",73,75],
    ["Santos",73,73],
    ["Jadson",72,73],
    ["Juan Felipe Aguirre",72,73],
    ["Mycael",72,79],
    ["Bruno Zapelli",71,78],
    ["Dantas",71,76],
    ["Felipe",70,77],
    ["Dudu",69,76],
    ["Léo",69,72],
    ["Leo Derik",69,73],
    ["Alejandro García",68,74],
    ["Chiqueti",68,68],
    ["Jorge Rivaldo",68,73],
    ["Matheus Soares",68,74],
    ["Gilberto Júnior",67,72],
    ["Renan Viana",67,69],
    ["Renan Peixoto",66,67],
    ["Claudinho",65,74],
    ["Diogo Riquelme",65,65],
  ],
  "cam": [
    ["Everson",77,78],
    ["Leo Duarte",77,79],
    ["Fred",76,78],
    ["Renan Lodi",76,79],
    ["Tomás Cuello",76,79],
    ["Bernard",75,77],
    ["Gustavo Scarpa",75,77],
    ["Kevin Castaño",75,77],
    ["Lyanco",75,77],
    ["Victor Hugo",75,77],
    ["Angelo Preciado",74,75],
    ["Dudu",74,75],
    ["Mateo Cassierra",74,77],
    ["Maycon",74,74],
    ["Ruan",74,76],
    ["Vitor Hugo",74,74],
    ["Alan Franco",73,75],
    ["Igor Gomes",73,76],
    ["Reinier",73,77],
    ["Alan Minda",72,80],
    ["Alexandre",72,80],
    ["Gabriel Delfim",72,75],
    ["Natanael",72,76],
    ["Thiago Borbas",71,76],
    ["Tomás Pérez",71,79],
    ["Vitão",71,77],
    ["Kauã Pascini",69,78],
    ["Mamady Cissé",69,72],
    ["Cauã Soares",66,76],
    ["Índio",65,74],
    ["Pedro Cobra",65,76],
    ["Roberto",65,72],
    ["Luís Gustavo",64,69],
  ],
  "rbb": [
    ["Tiago Volpi",77,77],
    ["Juninho Capixaba",75,76],
    ["Lucas Barbosa",75,78],
    ["Alix",74,74],
    ["Fernando",74,78],
    ["Gustavo Marques",74,74],
    ["Henrique Mosquera",74,75],
    ["Vanderlan",74,76],
    ["Agustín Sant'Anna",73,73],
    ["Gabriel",73,75],
    ["Isidro Pitta",73,73],
    ["Wallace Yan",73,80],
    ["Cleiton",72,75],
    ["Eduardo Sasha",72,73],
    ["Eric Ramires",72,74],
    ["José Andrés Hurtado",72,77],
    ["Matheus Fernandes",72,76],
    ["Eduardo",71,72],
    ["Guzmán Rodríguez",71,76],
    ["Vinicinho",71,75],
    ["Fabinho",70,75],
    ["Gustavo Neves",70,76],
    ["Ignacio Sosa",70,77],
    ["José Herrera",70,75],
    ["Bruninho",68,78],
    ["Rodriguinho",68,77],
    ["David Gomes",67,76],
    ["Fabrício",67,70],
    ["Patrick",67,74],
    ["Ryan Augusto",67,73],
    ["Marcelinho Braz",66,66],
    ["Cauê Nascimento",64,68],
  ],
  "cfc": [
    ["Josué",76,76],
    ["Pedro Morisco",76,85],
    ["Breno Lopes",74,74],
    ["Jacy",74,74],
    ["Pedro Rocha",73,74],
    ["Joaquín Lavega",72,76],
    ["Lucas Ronier",72,76],
    ["Nicolás Fonseca",72,72],
    ["Sebastián Gómez",72,73],
    ["Tinga",72,72],
    ["Bruno Melo",71,71],
    ["Felipe Jonathan",71,75],
    ["Keiller",71,73],
    ["Keno",71,72],
    ["Thiago Santos",71,72],
    ["Tiago Cóser",71,71],
    ["Maicon",70,70],
    ["Renato Marques",70,75],
    ["Brian Ocampo",69,70],
    ["Pedro Rangel",69,72],
    ["Ricardo",69,72],
    ["Vini Paulista",68,68],
    ["Fabinho",67,67],
    ["Gustavo",67,75],
    ["Rodrigo Moledo",67,68],
    ["Benassi",65,65],
    ["Paulo Roberto",65,67],
    ["Rodrigo Gelado",65,65],
    ["Rodrigo Rodrigues",65,66],
    ["Tissi",64,67],
    ["Lucas Taverna",63,67],
    ["Eberth",57,66],
  ],
  "sao": [
    ["Arthur",76,77],
    ["Lucas Moura",76,79],
    ["Luciano",76,76],
    ["Marcos Antônio",76,80],
    ["Jonathan Calleri",75,77],
    ["Rafael",75,77],
    ["Roberto Arboleda",75,76],
    ["Cauly",74,76],
    ["Danielzinho",74,75],
    ["Domingos Duarte",74,74],
    ["Ferreirinha",74,77],
    ["Sabino",74,74],
    ["Victor Sá",74,75],
    ["Wendell",74,77],
    ["André Silva",73,75],
    ["Enzo Diaz",73,74],
    ["Iago",73,76],
    ["Carlos Coronel",72,74],
    ["Cédric Soares",72,72],
    ["Damián Bobadilla",72,77],
    ["Pablo Maia",72,81],
    ["Pedro Lima",72,83],
    ["Aurélio Buta",71,71],
    ["Lucas Ramon",71,72],
    ["Newton",71,73],
    ["Ryan Francisco",69,81],
    ["Djhordney",68,76],
    ["Lucca",68,76],
    ["Luís Osório",68,81],
    ["Gustavo Santana",67,74],
    ["Matheus Belém",65,69],
    ["Nicolas",65,73],
    ["Pedro Ferreira",65,72],
    ["Igor Felisberto",64,74],
    ["Isaac",64,71],
    ["Tetê",64,76],
    ["João Pedro",63,71],
    ["Felipe Preis",61,68],
  ],
  "vas": [
    ["Santiago Sosa",76,79],
    ["Thiago Mendes",76,76],
    ["Alan Lescano",75,80],
    ["Cuiabano",75,80],
    ["Léo Jardim",75,79],
    ["Andrés Gómez",74,82],
    ["Cauan Barros",74,76],
    ["Facundo Colídio",74,75],
    ["Nuno Moreira",74,77],
    ["Robert Renan",74,76],
    ["Carlos Cuesta",73,74],
    ["Gabriel Pereira",73,79],
    ["Marino Hinestroza",73,81],
    ["Paulo Henrique",73,77],
    ["Adson",72,76],
    ["Brenner",72,75],
    ["Bruno Duarte",72,72],
    ["José Luis Rodríguez",72,73],
    ["Lucas Freitas",72,74],
    ["Mateus Carvalho",72,79],
    ["Claudio Spinelli",71,72],
    ["David",71,73],
    ["Johan Rojas",71,75],
    ["Lucas Piton",71,76],
    ["Alan Saldivia",70,78],
    ["Loide Augusto",66,67],
    ["Ramon Rique",66,72],
    ["Guilherme Estrella",65,73],
    ["Pablo",65,72],
    ["Walace Falcão",64,70],
    ["Paulinho",63,67],
  ],
  "gre": [
    ["Weverton",76,76],
    ["Carlos Vinícius",74,77],
    ["Danilo Barbosa",73,77],
    ["Francisco Amuzu",73,75],
    ["Gustavo Martins",73,78],
    ["Juan Nardoni",73,80],
    ["Marlon",73,74],
    ["Wagner Leonardo",73,75],
    ["Walter Kannemann",73,74],
    ["Dodi",72,72],
    ["Fabián Balbuena",72,80],
    ["Filip Krovinovic",72,72],
    ["Gabriel Grando",72,78],
    ["João Pedro",72,76],
    ["Marcos Rocha",72,73],
    ["Martin Braithwaite",72,77],
    ["Tetê",72,79],
    ["Caio Paulista",71,75],
    ["José Enamorado",71,75],
    ["Mathias Villasanti",71,71],
    ["Wallace",71,71],
    ["Erick Noriega",70,77],
    ["Jovane Cabral",70,70],
    ["Pedro Gabriel",68,74],
    ["Riquelme",67,76],
    ["Diego Caito",66,66],
    ["Luís Eduardo",66,73],
    ["Roger",66,76],
    ["Matheus Nascimento",65,75],
    ["Thiago Beltrame",65,74],
    ["Tiago Augusto",65,78],
    ["Gabriel Menegon",64,73],
  ],
  "mir": [
    ["Reinaldo",75,76],
    ["Igor Formiga",73,73],
    ["João Victor",73,73],
    ["Walter",73,74],
    ["William Machado",73,73],
    ["Carlos Eduardo",72,72],
    ["Denilson",72,76],
    ["Lucas Oliveira",72,74],
    ["Negueba",72,72],
    ["Aldo Filho",71,73],
    ["Alesson",71,75],
    ["Shaylon",71,75],
    ["Alex Muralha",70,71],
    ["Chico Kim",70,70],
    ["Edson Carioca",70,70],
    ["Gustavo Silva",70,72],
    ["Daniel Borges",69,72],
    ["Gabriel",69,75],
    ["Tomazela",69,69],
    ["Vítor Luís",69,72],
    ["Bruno Santos",68,69],
    ["Gustavo Cazonatti",68,68],
    ["Japa",68,76],
    ["Zé Roberto",68,69],
    ["Wallisson",67,69],
    ["Elias",64,68],
  ],
  "vit": [
    ["Erick",75,75],
    ["Lucas Arcanjo",75,75],
    ["Baralhas",74,74],
    ["Matheuzinho",74,75],
    ["Walace",74,74],
    ["Caíque Gonçalves",73,74],
    ["Emmanuel Martínez",73,73],
    ["Jamerson",73,73],
    ["Marinho",73,75],
    ["Tomás Pochettino",73,75],
    ["Cacá",72,74],
    ["Emanuel Brítez",72,73],
    ["Luan Cândido",72,74],
    ["Renato Kayzer",72,72],
    ["Riccieli",72,74],
    ["Camutanga",71,71],
    ["Diego Tarzia",71,73],
    ["Fabri",71,73],
    ["Mateus Silva",71,72],
    ["Nathan Mendes",71,75],
    ["Renê",71,73],
    ["Zé Vitor",71,72],
    ["Dudu",70,74],
    ["Fabiano",70,73],
    ["Ignacio Laquintana",70,70],
    ["Ramon",70,74],
    ["Rúben Ismael",70,75],
    ["Edu Ribeiro",69,73],
    ["Fintelman",68,71],
    ["Edenilson",66,76],
    ["Yuri Sena",65,70],
    ["Alex Bruno",64,68],
    ["Anderson Pato",64,69],
  ],
  "tal": [
    ["Cristian Pavón",74,75],
  ],
  "nov": [
    ["Eduardo",72,74],
    ["Neto Moura",71,71],
    ["Robson",71,71],
    ["Rômulo",70,76],
    ["Christian Ortiz",69,72],
    ["Luís Oyama",69,71],
    ["Madson",69,74],
    ["Jordi",68,70],
    ["Leo Naldi",68,71],
    ["Marcelo Hermes",68,70],
    ["Matheus Bianqui",67,73],
    ["Carlinhos",66,68],
    ["Eduardo Brock",66,66],
    ["Jhilmar Lora",66,72],
    ["Marlon",66,68],
    ["Nicolas Careca",66,67],
    ["Sander",66,68],
    ["Carlão",65,66],
    ["Gabriel Bahia",65,67],
    ["Juninho",65,65],
    ["Lucas Ribeiro",65,68],
    ["César",63,66],
    ["Diego Mathias",63,66],
    ["Hector Bianchi",63,82],
    ["Lucas",63,67],
    ["Luiz Gabriel",63,82],
    ["Maykon Jesus",63,68],
    ["Patrick",63,66],
    ["Reidiney",63,73],
    ["Tavinho",63,69],
    ["Diego Galo",62,69],
    ["Paulo Henrique",62,62],
    ["Renato Palm",62,64],
    ["Ronald Barcellos",62,66],
    ["Vinícius Paiva",62,69],
    ["Hélio Borges",60,60],
    ["Jardiel",60,71],
    ["João Scapin",60,67],
  ],
  "vil": [
    ["André Luis",71,72],
    ["Everton Galdino",69,69],
    ["Helton Leite",69,71],
    ["Janderson",69,71],
    ["Rafa Silva",69,72],
    ["Hayner",68,70],
    ["Higor Meritão",68,71],
    ["Igor Cariús",68,71],
    ["Bruno Xavier",67,72],
    ["Dellatorre",67,68],
    ["Marquinhos Gabriel",67,69],
    ["Tiago Pagnussat",67,68],
    ["Dodô",66,70],
    ["Gabriel Átila",66,66],
    ["Nathan Camargo",66,73],
    ["Anderson",65,66],
    ["Breno Bora",65,68],
    ["Douglas Mendes",65,68],
    ["João Vieira",65,66],
    ["Willian Formiga",65,67],
    ["Willian Maranhão",65,65],
    ["Dalberson",63,66],
    ["Dudu",62,71],
    ["Enzo",62,68],
    ["Gustavo Cabral",62,74],
    ["Higor",62,65],
    ["Jonathan Costa",62,66],
    ["Gustavo Puskas",60,66],
    ["Ryan",60,64],
  ],
  "for": [
    ["Bastos",70,75],
    ["Chico da Costa",70,74],
    ["Gabriel Fuentes",69,75],
    ["João Ricardo",69,72],
    ["Lucas Sasha",69,73],
    ["Luiz Fernando",69,73],
    ["Pedro Henrique",69,73],
    ["Tomás Cardona",69,73],
    ["Vitinho",69,73],
    ["Lucas Crispim",68,72],
    ["Mailton",68,73],
    ["Rodriguinho",68,75],
    ["Neris",67,72],
    ["Ryan",67,76],
    ["Vinícius",67,72],
    ["Juan Miritello",66,69],
    ["Nathan Fogaça",66,68],
    ["Pierre",66,72],
    ["Luan Freitas",65,70],
    ["Lucas Gazal",65,69],
    ["Lucca Prior",65,70],
    ["Paulo Baya",65,74],
    ["Ronald",65,75],
    ["Kaio Henrique",64,70],
    ["Paulinho",64,72],
    ["Lucas Emanoel",63,69],
    ["Maurício Mucuri",63,68],
    ["Kauã Rocha",62,68],
    ["Rodrigo Santos",62,65],
    ["Wellington",62,65],
  ],
  "sp_juv": [
    ["Zé Marcos",70,72],
  ],
  "juv": [
    ["Jandrei",69,70],
    ["Alan Kardec",68,70],
    ["Alan Ruschel",68,70],
    ["Diogo Barbosa",68,70],
    ["Mandaca",68,73],
    ["Manuel Castro",68,70],
    ["Rodrigo Sam",68,69],
    ["Alisson Safira",67,69],
    ["Fábio Lima",67,74],
    ["Lucas Mineiro",67,69],
    ["Nathan",67,74],
    ["Patryck",67,75],
    ["Davi Góes",66,74],
    ["Luís Amarilla",66,66],
    ["Marcos Paulo",66,73],
    ["Messias",66,68],
    ["Pablo Roberto",66,72],
    ["Titi",66,68],
    ["Aderlan",65,67],
    ["Allanzinho",65,69],
    ["Gabriel Pires",65,66],
    ["Raí Ramos",65,65],
    ["Zé Henrique",64,76],
    ["Gabriel Pinheiro",63,65],
    ["Luan Martins",63,73],
    ["Ruan Carneiro",63,67],
    ["Lucas Alves",62,65],
    ["Pedro Rocha",62,65],
    ["Raí",62,62],
    ["Wadson",62,66],
    ["Iba Ly",60,67],
    ["Juan Christian",60,66],
    ["Ray Breno",60,67],
  ],
  "crb": [
    ["Riquelme",65,71],
  ],
};

// Jogadores do Brasileirão recém-liberados para agentes livres em dezembro/2026
export const BRASIL_FREE_AGENT_OVERALLS: ReadonlyArray<readonly [string, number, number]> = [
  ["Yuri Alberto",74,83],
  ["Everton Ribeiro",74,81],
  ["Rafael Tolói",74,75],
  ["Fabricio Bustos",73,77],
  ["Tchê Tchê",73,74],
  ["Jesse Lingard",72,76],
  ["Carlos Terán",72,73],
  ["Jair",72,73],
  ["Hugo",70,74],
  ["Daniel Fuzato",70,74],
  ["Fernandinho",70,72],
  ["Ari Moura",66,67],
];

const SERIE_A_CLUB_IDS = new Set(Object.keys(BRASIL_TEAM_RATINGS_OVERRIDE));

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

export interface ApplyBrasilOverallsOptions {
  /** Mantém a escalação/tática manual do clube do usuário em saves existentes */
  skipLineupForClubId?: string;
}

export function applyBrasilOverallsToClubs(
  clubs: Club[],
  options: ApplyBrasilOverallsOptions = {}
): Club[] {
  let anyChanged = false;
  const nextClubs = clubs.map((club) => {
    const playerTuples = BRASIL_PLAYER_OVERALLS_BY_CLUB[club.id];
    const teamTarget = BRASIL_TEAM_RATINGS_OVERRIDE[club.id];
    if (!playerTuples && !teamTarget) return club;

    const lookup = new Map<string, readonly [number, number]>();
    if (playerTuples) {
      for (const [name, ovr, pot] of playerTuples) {
        lookup.set(normPlayerName(name), [ovr, Math.max(ovr, pot)]);
      }
    }

    const ctx = buildClubContext(club);
    const profile = getClubEconomyProfile(ctx);
    let squadChanged = false;
    const updatedSquad: Player[] = club.squad.map((p) => {
      const target = lookup.get(normPlayerName(p.name));
      if (!target) return p;
      const [nextOvr, nextPot] = target;
      const safeOvr = Math.max(48, Math.min(96, Math.round(nextOvr)));
      const safePot = Math.max(safeOvr, Math.min(97, Math.round(nextPot)));
      if (
        p.overall === safeOvr &&
        p.potential === safePot &&
        p.seasonStartOverall === safeOvr
      ) {
        return p;
      }
      squadChanged = true;
      const { marketValue, wage } = recalculatePlayerEconomics(
        safeOvr,
        p.age,
        club.division,
        ctx
      );
      const releaseClause = Math.max(
        profile.clauseFloor,
        Math.round((marketValue * (safeOvr >= 80 ? 2.4 : 1.9)) / 10_000) * 10_000
      );
      return {
        ...p,
        overall: safeOvr,
        seasonStartOverall: safeOvr,
        potential: safePot,
        wage,
        marketValue,
        releaseClause,
      };
    });

    const currentSSR = club.seasonStartSectorRatings;
    const sectorChanged =
      Boolean(teamTarget) &&
      (!currentSSR ||
        currentSSR.overall !== teamTarget.overall ||
        currentSSR.defense !== teamTarget.defense ||
        currentSSR.midfield !== teamTarget.midfield ||
        currentSSR.attack !== teamTarget.attack);

    if (!squadChanged && !sectorChanged) return club;
    anyChanged = true;

    let finalSquad = updatedSquad;
    if (
      squadChanged &&
      SERIE_A_CLUB_IDS.has(club.id) &&
      club.id !== options.skipLineupForClubId
    ) {
      const lineup = buildAssistantOptimalLineup(
        { ...club, squad: updatedSquad },
        undefined,
        { ...club.tactics, autoLineupMode: 'FORCA_MAXIMA' }
      );
      finalSquad = lineup.updatedSquad;
    }

    const weeklyExpenses = finalSquad.reduce((sum, p) => sum + (p.wage || 0), 0);
    return {
      ...club,
      squad: finalSquad,
      finances: club.finances
        ? {
            ...club.finances,
            weeklyExpenses,
          }
        : club.finances,
      ...(teamTarget
        ? {
            seasonStartSectorRatings: {
              overall: teamTarget.overall,
              defense: teamTarget.defense,
              midfield: teamTarget.midfield,
              attack: teamTarget.attack,
            },
          }
        : {}),
    };
  });

  return anyChanged ? nextClubs : clubs;
}

export function applyBrasilOverallsToFreeAgents(freeAgents: Player[]): Player[] {
  if (BRASIL_FREE_AGENT_OVERALLS.length === 0) return freeAgents;
  const lookup = new Map<string, readonly [number, number]>();
  for (const [name, ovr, pot] of BRASIL_FREE_AGENT_OVERALLS) {
    lookup.set(normPlayerName(name), [ovr, Math.max(ovr, pot)]);
  }
  let changed = false;
  const next = freeAgents.map((p) => {
    const target = lookup.get(normPlayerName(p.name));
    if (!target) return p;
    const [nextOvr, nextPot] = target;
    const safeOvr = Math.max(48, Math.min(96, Math.round(nextOvr)));
    const safePot = Math.max(safeOvr, Math.min(97, Math.round(nextPot)));
    if (p.overall === safeOvr && p.potential === safePot && p.seasonStartOverall === safeOvr) {
      return p;
    }
    changed = true;
    const targetDiv: Division =
      safeOvr >= 76 ? 'A' : safeOvr >= 70 ? 'B' : safeOvr >= 62 ? 'C' : 'EST';
    const nat = p.nationality || 'Brasil';
    const { marketValue, wage } = recalculatePlayerEconomics(safeOvr, p.age, targetDiv, {
      division: targetDiv,
      country: nat,
    });
    return {
      ...p,
      overall: safeOvr,
      seasonStartOverall: safeOvr,
      potential: safePot,
      marketValue,
      wage,
    };
  });
  return changed ? next : freeAgents;
}

