import { Club, Player } from '../types/game';
import { getClubEconomyProfile } from '../utils/clubEconomyScale';
import { getClubSectorRatings, recalculatePlayerEconomics } from '../utils/clubRatingsEngine';
import { buildAssistantOptimalLineup } from '../utils/assistantLineupEngine';
import { normPlayerName } from './december2026TransfersOverride';

export const FRANCE_OVERALLS_VERSION = 1;

// Tuplas: [nomeExatoNoElenco, overall, potential, idadeParaDesambiguacao]
// Total: 406 jogadores da Ligue 1 (França) em 18 clubes.
export const FRANCE_PLAYER_OVERALLS_BY_CLUB: Record<
  string,
  ReadonlyArray<readonly [string, number, number, number]>
> = {
  "eu_aja_fr": [
    ["Kévin Danois",76,83,22],
    ["Romain Faivre",75,78,28],
    ["Rémy Labeau Lascary",73,80,23],
    ["Cameron Archer",73,79,25],
    ["Clément Akpa",73,79,24],
    ["Lamine Sy",73,78,24],
    ["Sinaly Diomande",73,77,25],
    ["Danny Loader",73,76,26],
    ["Axel Tuanzebe",73,74,28],
    ["Marvin Senaya",72,77,25],
    ["Fredrik Oppegard",71,79,24],
    ["Arthur Piedfort",70,80,21],
    ["Christ Makosso",70,79,22],
    ["Naouirou Ahamada",70,76,24],
    ["Mamadou Diop",70,75,26],
    ["Pierre Ekwah Elimby",70,75,24],
    ["Paul Nardi",70,73,32],
    ["Aristide Zossou",64,77,21],
    ["Rayan Kwedi Mandengue",64,75,20],
    ["Youssef Khoudda",63,75,19],
    ["Elikya Legros",62,77,18],
    ["Lamfia Dioubaté",61,74,19],
  ],
  "eu_asm": [
    ["Lamine Camara",81,87,22],
    ["Denis Zakaria",81,83,29],
    ["Folarin Balogun",80,84,25],
    ["Lukáš Hrádecký",79,84,36],
    ["Eric Dier",78,82,32],
    ["Aleksandr Golovin",78,81,30],
    ["Ansu Fati",77,82,24],
    ["Vanderson",77,82,25],
    ["Jordan Teze",77,80,27],
    ["Takumi Minamino",77,79,31],
    ["Matthis Abline",76,82,23],
    ["Mohammed Salisu",76,79,27],
    ["Christian Mawissa",75,83,21],
    ["Flávio Nazinho",75,82,23],
    ["Mika Biereth",75,80,23],
    ["Sadibou Sané",74,83,22],
    ["Mamadou Coulibaly",74,82,22],
    ["Mathys Detourbet",73,84,19],
    ["Paris Brunner",72,83,20],
    ["Edan Diop",72,81,22],
    ["Stanis Idumbo",70,81,21],
    ["Pape Cabral",67,80,19],
    ["Ilane Touré",66,78,20],
    ["Anis Soubeir",65,80,19],
    ["Safouane Benzahra",64,78,18],
  ],
  "eu_est": [
    ["Junior Diaz",74,82,23],
    ["Antoine Mille",73,73,29],
    ["Dermane Karim",72,79,22],
    ["Jérémy Le Douaron",72,75,28],
    ["Adrien Monfray",72,72,35],
    ["Ismaël Boura",71,75,26],
    ["Merwan Ifnaoui",71,71,28],
    ["Patrick Beach",70,81,23],
    ["Mouhamed Diop",70,74,26],
    ["Timothée Nkada",70,73,27],
    ["Hillel Konaté",70,70,31],
    ["Yvann Titi",69,80,20],
    ["Renaud Ripart",69,75,33],
    ["Hugo Picard",69,73,23],
    ["Kandet Diawara",69,73,26],
    ["Iron Gomis",68,73,26],
    ["Lucas Maronnier",66,69,26],
    ["Anis Ouzenadji",65,76,19],
    ["Paolo Gozzi Iweru",65,72,25],
    ["Alexandre Phliponeau",64,67,26],
    ["Noah Donkor",63,73,19],
    ["Yacouba Koné",61,75,19],
    ["Christ Batola",60,77,17],
  ],
  "eu_fcl": [
    ["Arsène Kouassi",77,82,22],
    ["Yvon Mvogo",77,78,32],
    ["Montassar Talbi",76,77,28],
    ["Arthur Avom",75,81,21],
    ["Noah Cadiou",74,75,28],
    ["Jean-Victor Makengo",74,74,28],
    ["Théo Le Bris",73,80,24],
    ["Isak Jensen",72,81,22],
    ["Nathaniel Adjei",72,80,24],
    ["Souleymane Touré",71,78,23],
    ["Panos Katseris",71,76,25],
    ["Alec Georgen",71,73,28],
    ["Tosin Aiyegun",71,73,28],
    ["Gabin Bernardeau",70,78,20],
    ["Dembo Sylla",70,77,23],
    ["Ibrahima Baldé",70,77,23],
    ["Noah Mbamba",68,82,21],
    ["Souleymane Faye",68,77,23],
    ["Srđan Kuzmić",68,77,22],
    ["Nosa Edward Obaretin",68,74,23],
    ["Mamadou Koné",66,76,19],
  ],
  "eu_hac": [
    ["Rassoul Ndiaye",74,79,24],
    ["Ayumu Seko",74,77,26],
    ["Rayan Fofana",73,82,20],
    ["Ahmed Touba",73,73,28],
    ["Lionel Mpasi",73,73,32],
    ["Amir Richardson",72,78,24],
    ["Elias Jelert",72,77,23],
    ["Junior Mwanga",72,76,23],
    ["Arnaud Bodart",72,74,28],
    ["Gauthier Gallon",72,74,33],
    ["Vincent Sasso",72,73,35],
    ["Mbwana Samatta",71,79,33],
    ["Simon Ebonog",71,79,22],
    ["Timothee Pembele",70,78,24],
    ["Josh Maja",70,73,27],
    ["Djibril Ouziad",68,77,17],
    ["Kaito Mizuta",68,71,26],
    ["Sota Nakamura",67,75,24],
    ["Enzo Koffi Vinette",66,78,20],
    ["Ismaïl Bouneb",64,76,20],
    ["Mouhamed Ndiaye",64,72,21],
    ["Daren Mosengo",63,76,20],
    ["Guy Zohouri",61,76,19],
    ["Hakim Dongopandji",60,73,19],
  ],
  "eu_lem": [
    ["Djibril Sidibé",75,80,34],
    ["Louis Mafouta",73,73,32],
    ["Adil Bourabaa",72,80,21],
    ["Lucas Calodat",72,77,24],
    ["Habib Diallo",71,78,31],
    ["Raúl Torrente",71,73,25],
    ["Bilal Brahimi",71,72,26],
    ["Samuel Yohou",71,72,35],
    ["Dame Guèye",71,71,31],
    ["Lucas Buadés",71,71,28],
    ["Rayan Bamba",70,78,22],
    ["Lucas Bretelle",70,74,24],
    ["Nicolas Kocik",70,72,28],
    ["Antoine Rabillard",70,71,31],
    ["Harold Voyer",70,70,29],
    ["Noa Boisse",69,75,20],
    ["Yasser Larouci",69,74,25],
    ["Alexandre Lauray",69,69,29],
    ["Théo Eyoum",68,74,24],
    ["Jean Vercruysse",68,72,26],
    ["Erwan Colas",67,67,29],
    ["William Harhouz",66,68,26],
    ["Daouda Traoré",65,77,20],
    ["Ewan Hatfout",65,68,26],
  ],
  "eu_los": [
    ["Berke Özer",80,82,26],
    ["Alexsandro Ribeiro",79,82,27],
    ["Benjamin André",79,81,36],
    ["Nathan Ngoy",78,84,23],
    ["Hákon Haraldsson",78,83,23],
    ["Nabil Bentaleb",78,80,31],
    ["Ayase Ueda",78,78,28],
    ["Olivier Giroud",77,83,40],
    ["Romain Perraud",77,78,29],
    ["Dilane Bakwa",76,82,24],
    ["Ethan Mbappé",75,84,19],
    ["Ngal'Ayel Mukau",75,81,21],
    ["Tiago Santos",75,79,24],
    ["Gaëtan Perrin",75,77,30],
    ["Osame Sahraoui",75,77,25],
    ["Basar Onal",74,81,22],
    ["Calvin Verdonk",74,74,29],
    ["Maurits Kjærgaard",73,82,23],
    ["Tanguy Nianzou",72,78,24],
    ["Orlando Gill",72,77,26],
    ["Soriba Diaoune",71,81,19],
    ["Isaac Cossier",70,81,19],
    ["Maxima Goffi",69,80,18],
    ["Angel Yondjo Matah",65,78,19],
  ],
  "eu_ogc": [
    ["Mohamed Amoura",79,82,26],
    ["Jonathan Clauss",78,81,34],
    ["Elye Wahi",77,82,23],
    ["Axel Witsel",76,85,37],
    ["Hicham Boudaoui",76,79,27],
    ["Yehvann Diouf",76,79,26],
    ["Sofiane Diop",76,78,26],
    ["Gauthier Hein",76,76,30],
    ["Morgan Sanson",75,81,32],
    ["Niels Nkounkou",75,77,26],
    ["Youssouf Ndayishimiye",75,77,28],
    ["Alidu Seidu",74,79,26],
    ["Ali Abdi",74,76,32],
    ["Antoine Mendy",73,80,22],
    ["Mohamed Abdelmonem",73,76,27],
    ["Nathan N'Goumou",72,73,26],
    ["Isak Jansson",71,76,24],
    ["Djibril Coulibaly",67,81,17],
    ["Hamza Koutoune",67,79,20],
    ["Xavier Mandza Tsiendi",66,82,17],
    ["Everton Pereira",66,77,19],
    ["Zoumana Diallo",66,76,21],
    ["Aboulaye Camara",63,75,18],
    ["Djelan Morana",63,75,18],
  ],
  "eu_ol": [
    ["Corentin Tolisso",82,83,32],
    ["Dominik Greif",81,83,29],
    ["Moussa Niakhaté",81,81,30],
    ["Loïs Openda",80,85,26],
    ["Tyler Morton",79,84,24],
    ["Pavel Šulc",79,82,25],
    ["Nicolás Tagliafico",77,84,34],
    ["Ernest Nuamah",76,82,23],
    ["Abner",76,79,26],
    ["Keito Nakamura",76,79,26],
    ["Ruben Kluivert",75,82,25],
    ["Felix Bacher",75,81,26],
    ["Mads Bidstrup",75,81,25],
    ["Tanner Tessmann",75,80,25],
    ["Clinton Mata",75,79,33],
    ["Rémy Descamps",75,76,30],
    ["Khalis Merah",74,83,19],
    ["Zachary Athekame",74,82,21],
    ["Julien Duranville",73,83,20],
    ["Kaïl Boudache",73,83,20],
    ["Noah Nartey",72,82,21],
    ["Mohamed Ouédraogo",71,79,23],
    ["Rémi Himbert",70,81,18],
  ],
  "eu_om": [
    ["Pierre Højbjerg",80,84,31],
    ["Amine Gouiri",80,83,26],
    ["Nayef Aguerd",79,81,30],
    ["Igor Paixão",79,80,26],
    ["Timothy Weah",78,81,26],
    ["Emerson Palmieri",76,79,32],
    ["Jeffrey De Lange",76,79,28],
    ["Geoffrey Kondogbia",75,82,33],
    ["Amine Harit",75,79,29],
    ["CJ Egan-Riley",75,78,23],
    ["Himad Abdelli",75,77,26],
    ["Angel Gomes",74,79,26],
    ["Neal Maupay",74,77,30],
    ["Derek Cornelius",74,76,28],
    ["Ulisses Garcia",74,75,30],
    ["Tochukwu Nnadi",73,81,23],
    ["Faris Pemi Moumbagna",71,75,26],
    ["Keyliane Abdallah",69,75,20],
    ["Nouhoum Kamissoko",66,76,21],
    ["Kelyann Bezahaf",65,77,20],
    ["Tadjidine Mmadi",65,75,19],
  ],
  "eu_pfc": [
    ["Lassine Sinayoko",79,82,26],
    ["Kevin Trapp",78,86,36],
    ["Pablo Pagis",77,83,23],
    ["Ilan Kebbal",77,80,28],
    ["Pierre Lees-Melou",77,79,33],
    ["Diego Coppola",76,82,22],
    ["Maxime Lopez",76,78,28],
    ["Luca Koleosho",75,82,22],
    ["Hamari Traoré",75,80,34],
    ["Jonathan Ikone",75,79,28],
    ["Moses Simon",75,77,31],
    ["Adama Camara",75,75,30],
    ["Rudy Matondo",74,84,18],
    ["Obed Nkambadio",74,79,23],
    ["Moustapha Mbow",74,77,26],
    ["Otavio Ataide",73,78,24],
    ["Samir Chergui",73,76,27],
    ["Patrick Zabi",72,83,20],
    ["Jean-Philippe Krasso",72,74,29],
    ["Thibault De Smet",71,73,28],
    ["Vincent Marchetti",70,71,29],
    ["Emmanuel Mbemba",67,81,18],
    ["Omar Sissoko",66,79,20],
  ],
  "eu_psg": [
    ["Ousmane Dembélé",90,92,29],
    ["Vitinha",90,92,26],
    ["Khvicha Kvaratskhelia",89,92,25],
    ["Nuno Mendes",89,92,24],
    ["Willian Pacho",89,91,25],
    ["João Neves",88,92,22],
    ["Achraf Hakimi",88,89,27],
    ["Désiré Doué",87,93,21],
    ["Fabián Ruiz Peña",87,88,30],
    ["Marquinhos",87,88,32],
    ["Matvei Safonov",84,88,27],
    ["Warren Zaïre-Emery",83,89,20],
    ["Ferran Torres",83,85,26],
    ["Illia Zabarnyi",81,86,24],
    ["Maghnes Akliouche",81,86,24],
    ["Lucas Hernández",81,84,30],
    ["Senny Mayulu",80,87,20],
    ["Mika Godts",79,87,21],
    ["Lucas Beraldo",79,84,22],
    ["Lucas Digne",79,84,33],
    ["Dro Fernández",73,85,18],
    ["Quentin Ndjantou",70,82,19],
    ["David Boly",64,82,17],
  ],
  "eu_rcl": [
    ["Florian Thauvin",82,84,33],
    ["Robin Risser",81,87,21],
    ["Matthieu Udol",80,81,30],
    ["Ismaëlo Ganiou",78,84,21],
    ["Samson Baidoo",77,82,22],
    ["Ruben Aguilar",77,79,33],
    ["Odsonne Édouard",77,78,28],
    ["Saud Abdulhamid",77,78,27],
    ["Jean-Clair Todibo",76,80,26],
    ["Jonathan Gradit",76,78,33],
    ["Amadou Haidara",75,80,28],
    ["Abdallah Sima",75,78,25],
    ["Mickaël Cuisance",75,78,27],
    ["Thorgan Hazard",74,83,33],
    ["Yassine Titraoui",74,82,23],
    ["Franjo Ivanović",74,81,23],
    ["Florian Sotoca",74,77,36],
    ["Andrija Bulatović",73,82,19],
    ["Kyllian Antonio",72,83,18],
    ["Junior Kadile",72,79,23],
    ["Michał Skóraś",72,73,26],
    ["Maik Nawrocki",70,76,25],
    ["Souleymane Sagnan",68,79,21],
  ],
  "eu_rcsa": [
    ["Filip Jørgensen",77,83,24],
    ["Ismaël Doukouré",77,83,23],
    ["Martial Godo",76,83,23],
    ["Gessime Yassine",75,85,20],
    ["Conrad Harder",75,83,21],
    ["Dario Essugo",75,83,21],
    ["Samir El Mourabet",75,82,21],
    ["Sebastian Nanasi",75,82,24],
    ["Mateo Del Blanco",74,84,23],
    ["Joaquín Martínez Gauna",74,83,23],
    ["Abdoul Coulibaly",73,87,19],
    ["Lucas Høgsberg",73,81,20],
    ["Gio Reyna",73,78,23],
    ["Pape Demba Diop",72,81,23],
    ["Samuel Amo-Ameyaw",72,80,20],
    ["Jeyland Mitchell",72,79,22],
    ["Diogo Lobão",71,83,20],
    ["Sekou Mara",71,78,24],
    ["Genesis Antwi",70,82,19],
    ["Jacobo Ortega",68,83,20],
    ["Fabio Baldé",68,78,21],
    ["Omari Kellyman",67,81,21],
    ["Yaya Diémé",64,76,19],
  ],
  "eu_sb29": [
    ["Ludovic Ajorque",77,79,32],
    ["Kamory Doumbia",76,82,23],
    ["Hugo Magnetti",76,77,28],
    ["Bradley Locko",75,80,24],
    ["Kenny Lala",75,79,35],
    ["Gautier Lloris",75,75,31],
    ["Lucas Tousart",74,79,29],
    ["Joris Chotard",74,77,25],
    ["Mama Samba Baldé",73,76,30],
    ["Pathé Mboup",72,81,23],
    ["Egil Selvik",72,76,29],
    ["Raphael Le Guen",71,81,20],
    ["Noah Edjouma",70,81,21],
    ["Giovani Versini",70,79,22],
    ["Luck Zogbé",70,78,21],
    ["Mamady Diambou",67,75,23],
    ["Joseph Nonge",66,79,21],
    ["Justin Bourgault",65,76,21],
    ["Djylian N'Guessan",62,81,18],
    ["Ibrahim Kanté",59,75,19],
  ],
  "eu_sco": [
    ["Anthony Lopes",76,85,36],
    ["Jordan Lefort",76,76,33],
    ["Ousmane Camara",75,79,23],
    ["Haris Belkebla",75,75,32],
    ["Branco van den Boomen",74,78,31],
    ["Lilian Raolisoa",74,77,26],
    ["Amine Sbai",74,76,25],
    ["Carlens Arcus",74,74,30],
    ["Prosper Peter",72,80,19],
    ["Louis Mouton",72,79,24],
    ["Yassin Belkhdim",72,79,24],
    ["Amine El Ouazzani",72,77,25],
    ["Emmanuel Biumla",70,77,21],
    ["Joseph Kalulu",69,80,21],
    ["Anthony Bermont",69,79,21],
    ["Jim Allevinah",69,72,31],
    ["Harouna Djibirin",68,79,19],
    ["Marius Louer",67,79,19],
    ["Usman Simbakoli",66,72,25],
    ["Bane Diatta",62,77,18],
    ["Maël Gernigon",61,76,17],
  ],
  "eu_srfc": [
    ["Esteban Lepaul",81,84,26],
    ["Brice Samba",80,82,32],
    ["Adrien Thomasson",80,81,32],
    ["Valentin Rongier",79,80,31],
    ["Charlie Cresswell",78,83,24],
    ["Boulaye Dia",78,82,29],
    ["Sebastian Szymański",77,80,27],
    ["Mahdi Camara",77,78,28],
    ["Musa Al-Taamari",77,77,29],
    ["Anthony Rouault",76,81,25],
    ["Quentin Merlin",76,81,24],
    ["Ludovic Blas",75,79,28],
    ["Przemysław Frankowski",75,79,31],
    ["Abdelhamid Ait Boudlal",74,83,20],
    ["Bryan Reynolds",74,79,25],
    ["Issa Soumaré",74,77,26],
    ["Djaoui Cissé",73,81,22],
    ["Arnaud Nordin",73,74,28],
    ["Eliezer Mayenda",72,80,21],
    ["Mahamadou Nagida",71,81,21],
    ["Nicolas Lemaître",70,71,29],
    ["Henrick Do Marcolino",62,79,20],
  ],
  "eu_tfc": [
    ["Guillaume Restes",79,84,21],
    ["Cristian Cásseres Jr.",78,83,26],
    ["Rasmus Nicolaisen",76,77,29],
    ["Aron Dønnum",76,76,28],
    ["Mark McKenzie",75,78,27],
    ["Thomas Jørgensen",74,85,21],
    ["Santiago Hidalgo",73,82,21],
    ["Niko Sigur",73,81,23],
    ["Casper Tengstedt",73,76,26],
    ["Alexis Vossah",72,85,18],
    ["Seny Koumbassa",71,86,19],
    ["Rafik Messali",71,80,23],
    ["Jacen Russell-Rowe",71,79,24],
    ["Niklas Schmidt",71,72,28],
    ["Christ Tapé",70,81,20],
    ["Ilyas Azizi",69,82,18],
    ["Mathys Niflore",69,81,19],
    ["Ismail Diallo",68,78,23],
    ["Julián Vignolo",67,79,19],
    ["Sion Oppong",66,81,19],
  ],
};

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

export interface ApplyFranceOverallsOptions {
  /** Mantém a escalação/tática manual do clube do usuário em saves existentes */
  skipLineupForClubId?: string;
}

export function applyFranceOverallsToClubs(
  clubs: Club[],
  options: ApplyFranceOverallsOptions = {}
): Club[] {
  let anyChanged = false;

  const nextClubs = clubs.map((club) => {
    const tuples = FRANCE_PLAYER_OVERALLS_BY_CLUB[club.id];
    if (!tuples || tuples.length === 0) return club;

    // Agrupa por nome normalizado para suportar homônimos no mesmo elenco
    const lookup = new Map<string, Array<readonly [number, number, number]>>();
    for (const [name, ovr, pot, age] of tuples) {
      const k = normPlayerName(name);
      const list = lookup.get(k);
      if (list) list.push([ovr, Math.max(ovr, pot), age]);
      else lookup.set(k, [[ovr, Math.max(ovr, pot), age]]);
    }

    const ctx = buildClubContext(club);
    const profile = getClubEconomyProfile(ctx);
    let squadChanged = false;

    const updatedSquad: Player[] = club.squad.map((p) => {
      const candidates = lookup.get(normPlayerName(p.name));
      if (!candidates || candidates.length === 0) return p;

      let target = candidates[0];
      if (candidates.length > 1) {
        let bestDist = Infinity;
        for (const cand of candidates) {
          const d = Math.abs((p.age || 0) - cand[2]);
          if (d < bestDist) {
            bestDist = d;
            target = cand;
          }
        }
      }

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

    if (!squadChanged) return club;
    anyChanged = true;

    let finalSquad = updatedSquad;
    if (club.id !== options.skipLineupForClubId) {
      const lineup = buildAssistantOptimalLineup(
        { ...club, squad: updatedSquad },
        undefined,
        { ...club.tactics, autoLineupMode: 'FORCA_MAXIMA' }
      );
      finalSquad = lineup.updatedSquad;
    }

    const updatedClubBase: Club = {
      ...club,
      squad: finalSquad,
      finances: club.finances
        ? {
            ...club.finances,
            weeklyExpenses: finalSquad.reduce((sum, p) => sum + (p.wage || 0), 0),
          }
        : club.finances,
    };

    const live = getClubSectorRatings(updatedClubBase);
    return {
      ...updatedClubBase,
      seasonStartSectorRatings: {
        overall: live.overall,
        defense: live.defense,
        midfield: live.midfield,
        attack: live.attack,
      },
    };
  });

  return anyChanged ? nextClubs : clubs;
}
