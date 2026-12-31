import { Club, DetailedRole, Player, Position } from '../types/game';
import { normPlayerName } from './december2026TransfersOverride';

/**
 * Target exact position from POSI_OES_455abeca.txt:
 * - 'G' | 'ZAG' | 'LD' | 'LE' | 'VOL' | 'ME' | 'MD' | 'PE' | 'PD' | 'CA' -> exact code
 * - 'MC_MEI' -> keep player's existing 'MC' or 'MEI' if already one of those; otherwise set 'MEI'
 */
export type TargetPosition2026 =
  | 'G'
  | 'ZAG'
  | 'LD'
  | 'LE'
  | 'VOL'
  | 'MC_MEI'
  | 'ME'
  | 'MD'
  | 'PE'
  | 'PD'
  | 'CA';

function mapTargetToDetailedRole(code: Exclude<TargetPosition2026, 'MC_MEI'> | 'MC' | 'MEI'): DetailedRole {
  if (code === 'G') return 'GOL';
  if (code === 'ZAG') return 'ZAG';
  if (code === 'LE' || code === 'LD') return 'LAT';
  if (code === 'VOL') return 'VOL';
  if (code === 'MC' || code === 'MEI' || code === 'ME' || code === 'MD') return 'MEI';
  return 'ATA';
}

function mapDetailedRoleToPosition(role: DetailedRole): Position {
  if (role === 'GOL') return 'GK';
  if (role === 'ZAG' || role === 'LAT') return 'DF';
  if (role === 'VOL' || role === 'MEI') return 'MF';
  return 'FW';
}

/**
 * Club-scoped position overrides for the 20 Brazilian clubs listed in POSI_OES_455abeca.txt.
 * Keys inside each club map are normalized via `normPlayerName`.
 * Strictly adjusts ONLY position/role/pitchRoleCode/foot — NEVER moves or removes players.
 */
const CLUB_SCOPED_POSITION_OVERRIDES: Record<string, Record<string, TargetPosition2026>> = {
  // 1. Athletico-PR
  cap: {
    'mycael': 'G',
    'matheus soares': 'G',
    'santos': 'G',
    'arthur dias': 'ZAG',
    'dantas': 'ZAG',
    'aguirre': 'ZAG',
    'juan felipe aguirre': 'ZAG',
    'luan candido': 'ZAG',
    'carlos teran': 'ZAG',
    'leo': 'ZAG',
    'gilberto moraes': 'LD',
    'gilberto': 'LD',
    'claudinho': 'LD',
    'gaston benavidez': 'LD',
    'leo derik': 'LE',
    'lucas esquivel': 'LE',
    'felipinho': 'VOL',
    'luiz gustavo': 'VOL',
    'jadson': 'VOL',
    'juan portilla': 'VOL',
    'joao cruz': 'MC_MEI',
    'bruno zapelli': 'MC_MEI',
    'dudu kogitzki': 'MC_MEI',
    'dudu': 'MC_MEI',
    'riquelme': 'MC_MEI',
    'diogo riquelme': 'MC_MEI',
    'alejandro garcia': 'MC_MEI',
    'steven mendoza': 'PE',
    'stiven mendoza': 'PE',
    'felipe chiqueti': 'PE',
    'chiqueti': 'PE',
    'kerwin vargas': 'PD',
    'leozinho': 'PD',
    'kevin viveros': 'CA',
    'jorge rivaldo': 'CA',
    'renan peixoto': 'CA',
  },

  // 2. Atlético-MG
  cam: {
    'gabriel delfim': 'G',
    'everson': 'G',
    'robert alves': 'G',
    'roberto': 'G',
    'pedro cobra': 'G',
    'guilherme pires': 'G',
    'leo duarte': 'ZAG',
    'ivan roman': 'ZAG',
    'ruan tressoldi': 'ZAG',
    'ruan': 'ZAG',
    'lyanco': 'ZAG',
    'vitor hugo': 'ZAG',
    'vitao': 'ZAG',
    'romulo': 'ZAG',
    'vitor reis': 'ZAG',
    'natanael': 'LD',
    'angelo preciado': 'LD',
    'renan lodi': 'LE',
    'kaua pascini': 'LE',
    'maykon jesus': 'LE',
    'alexsander': 'VOL',
    'alexandre': 'VOL',
    'fred': 'VOL',
    'maycon': 'VOL',
    'fausto vera': 'VOL',
    'kevin castano': 'VOL',
    'alan franco': 'VOL',
    'gabriel menino': 'VOL',
    'tomas perez': 'VOL',
    'patrick silva': 'VOL',
    'mamady cisse': 'VOL',
    'gustavo scarpa': 'MC_MEI',
    'bernard': 'MC_MEI',
    'igor gomes': 'MC_MEI',
    'reinier': 'MC_MEI',
    'victor hugo': 'MC_MEI',
    'robert santos': 'MC_MEI',
    'indio': 'MC_MEI',
    'daniel penha': 'MC_MEI',
    'tomas cuello': 'PE',
    'dudu': 'PE',
    'alan minda': 'PD',
    'junior santos': 'PD',
    'mateo cassierra': 'CA',
    'thiago borbas': 'CA',
    'caua soares': 'CA',
    'cadu': 'CA',
  },

  // 3. Bahia
  bah: {
    'ronaldo': 'G',
    'guido herrera': 'G',
    'leo vieira': 'G',
    'victor': 'G',
    'iuri': 'G',
    'marco moreno': 'ZAG',
    'gabriel xavier': 'ZAG',
    'kanu': 'ZAG',
    'david duarte': 'ZAG',
    'luiz gustavo': 'ZAG',
    'marcos victor': 'ZAG',
    'fredi lippert': 'ZAG',
    'wagner leonardo': 'ZAG',
    'roman gomez': 'LD',
    'iago borduchi': 'LE',
    'iago': 'LE',
    'luciano juba': 'LE',
    'ze guilherme': 'LE',
    'nicolas acevedo': 'VOL',
    'jean lucas': 'VOL',
    'caio alexandre': 'VOL',
    'erick': 'VOL',
    'lautaro lopez': 'VOL',
    'sidney': 'VOL',
    'cauly': 'MC_MEI',
    'everton ribeiro': 'MC_MEI',
    'rodrigo nestor': 'MC_MEI',
    'michel araujo': 'MC_MEI',
    'david martins': 'MC_MEI',
    'wendel passos': 'MC_MEI',
    'roger': 'MC_MEI',
    'roger gabriel': 'MC_MEI',
    'erick pulga': 'PE',
    'mateo sanabria': 'PE',
    'ruan pablo': 'PE',
    'ademir': 'PD',
    'kayky': 'PD',
    'kaue furquim': 'PD',
    'cristian olivera': 'PD',
    'alejo veliz': 'CA',
    'willian jose': 'CA',
    'everaldo': 'CA',
    'dell': 'CA',
    'caio suassuna': 'CA',
  },

  // 4. Corinthians
  cor: {
    'hugo souza': 'G',
    'matheus donelli': 'G',
    'felipe longo': 'G',
    'kaue camargo': 'G',
    'kaue': 'G',
    'felix torres': 'ZAG',
    'gabriel paulista': 'ZAG',
    'joao pedro tchoca': 'ZAG',
    'andre ramalho': 'ZAG',
    'gustavo henrique': 'ZAG',
    'caca': 'ZAG',
    'renato santos': 'ZAG',
    'iago machado': 'ZAG',
    'yago melo': 'ZAG',
    'matheuzinho': 'LD',
    'pedro milans': 'LD',
    'leo mana': 'LD',
    'diego palacios': 'LE',
    'matheus bidu': 'LE',
    'fabrizio angileri': 'LE',
    'hugo': 'LE',
    'raniele': 'VOL',
    'allan': 'VOL',
    'charles': 'VOL',
    'andre luiz': 'VOL',
    'andre': 'VOL',
    'bahia': 'VOL',
    'alex santana': 'VOL',
    'breno bidon': 'MC_MEI',
    'rodrigo garro': 'MC_MEI',
    'matheus pereira': 'MC_MEI',
    'zakaria labyad': 'MC_MEI',
    'jesse lingard': 'MC_MEI',
    'andre carrillo': 'MD',
    'vitinho': 'PE',
    'kayke ferrari': 'PE',
    'kayke': 'PE',
    'luiz fernando': 'PE',
    'kaio cesar': 'PD',
    'diego da cruz lopes': 'PD',
    'dieguinho': 'PD',
    'yuri alberto': 'CA',
    'memphis depay': 'CA',
    'pedro raul': 'CA',
    'gui negao': 'CA',
  },

  // 5. Coritiba
  cfc: {
    'pedro morisco': 'G',
    'pedro rangel': 'G',
    'benassi': 'G',
    'tiago coser': 'ZAG',
    'jacy maranhao': 'ZAG',
    'jacy': 'ZAG',
    'vinicius eduardo': 'ZAG',
    'tinga': 'LD',
    'lucas taverna': 'LD',
    'felipe guimaraes': 'LD',
    'felipe jonatan': 'LE',
    'felipe jonathan': 'LE',
    'joao almeida': 'LE',
    'bruno melo': 'LE',
    'rodrigo gelado': 'LE',
    'nicolas fonseca': 'VOL',
    'alejandro ararat': 'VOL',
    'thiago santos': 'VOL',
    'tissi': 'VOL',
    'josue': 'MC_MEI',
    'sebastian gomez': 'MC_MEI',
    'vini paulista': 'MC_MEI',
    'gustavo': 'MC_MEI',
    'jean gabriel': 'MC_MEI',
    'brian ocampo': 'PE',
    'david da hora': 'PE',
    'breno lopes': 'PE',
    'lucas ronier': 'PD',
    'fabinho': 'PD',
    'paulo roberto': 'CA',
    'pedro rocha': 'CA',
    'rodrigo rodrigues': 'CA',
    'eberth': 'CA',
  },

  // 6. Cruzeiro
  cru: {
    'cassio': 'G',
    'leo aragao': 'G',
    'otavio': 'G',
    'vitor lamonier': 'G',
    'fabricio bruno': 'ZAG',
    'joao marcelo': 'ZAG',
    'jonathan jesus': 'ZAG',
    'jonatas jesus': 'ZAG',
    'lucas villalba': 'ZAG',
    'gustavo': 'ZAG',
    'militao': 'ZAG',
    'william': 'LD',
    'fagner': 'LD',
    'cauan moraes': 'LD',
    'kaua moraes': 'LD',
    'dayvinho': 'LD',
    'gabriel rojas': 'LE',
    'matheus henrique': 'VOL',
    'ze lucas': 'VOL',
    'eduardo pape': 'VOL',
    'gerson': 'MC_MEI',
    'matheus pereira': 'MC_MEI',
    'japa': 'MC_MEI',
    'rodriguinho': 'MC_MEI',
    'alessandro': 'MC_MEI',
    'rhuan gabriel': 'MC_MEI',
    'marquinhos': 'PD',
    'kaio jorge': 'CA',
    'chico da costa': 'CA',
  },

  // 7. Flamengo
  fla: {
    'agustin rossi': 'G',
    'andrew': 'G',
    'dyogo alves': 'G',
    'leo nannetti': 'G',
    'gabriel werneck': 'G',
    'leo ortiz': 'ZAG',
    'leo pereira': 'ZAG',
    'danilo': 'ZAG',
    'vitao': 'ZAG',
    'joao victor': 'ZAG',
    'joao souza': 'ZAG',
    'johnny goes': 'ZAG',
    'guillermo varela': 'LD',
    'emerson royal': 'LD',
    'daniel sales': 'LD',
    'ayrton lucas': 'LE',
    'matias vina': 'LE',
    'alex sandro': 'LE',
    'erick pulgar': 'VOL',
    'saul niguez': 'VOL',
    'saul': 'VOL',
    'nicolas de la cruz': 'VOL',
    'jorginho': 'VOL',
    'allan': 'VOL',
    'evertton araujo': 'VOL',
    'everton araujo': 'VOL',
    'giorgian de arrascaeta': 'MC_MEI',
    'lucas paqueta': 'MC_MEI',
    'jorge carrascal': 'MC_MEI',
    'joshua': 'MC_MEI',
    'samuel lino': 'PE',
    'bruno henrique': 'PE',
    'luiz araujo': 'PD',
    'anthony valencia': 'PD',
    'gonzalo plata': 'PD',
    'pedro': 'CA',
    'carlinhos': 'CA',
    'joaquin freitas': 'CA',
    'josmar': 'CA',
  },

  // 8. Fluminense
  flu: {
    'fabio': 'G',
    'marcelo pitaluga': 'G',
    'g felix': 'G',
    'vitor eudes': 'G',
    'thiago silva': 'ZAG',
    'ignacio': 'ZAG',
    'juan freytes': 'ZAG',
    'juan pablo freytes': 'ZAG',
    'jemmes': 'ZAG',
    'kayk almeida': 'ZAG',
    'samuel xavier': 'LD',
    'guga': 'LD',
    'jhonny': 'LD',
    'rene': 'LE',
    'guilherme arana': 'LE',
    'martinelli': 'VOL',
    'nonato': 'VOL',
    'hercules': 'VOL',
    'paulo henrique ganso': 'MC_MEI',
    'ganso': 'MC_MEI',
    'yeferson soteldo': 'MC_MEI',
    'luciano acosta': 'MC_MEI',
    'agustin canobbio': 'PE',
    'kevin serna': 'PE',
    'jefferson savarino': 'PD',
    'hulk': 'CA',
    'john kennedy': 'CA',
    'german cano': 'CA',
  },

  // 9. Fortaleza
  for: {
    'joao ricardo': 'G',
    'brenno': 'G',
    'magrao': 'G',
    'benjamin kuscevic': 'ZAG',
    'emanuel britez': 'ZAG',
    'titi': 'ZAG',
    'david luiz': 'ZAG',
    'gaston avila': 'ZAG',
    'tinga': 'LD',
    'eros mancuso': 'LD',
    'bruno pacheco': 'LE',
    'diogo barbosa': 'LE',
    'ze welison': 'VOL',
    'lucas sasha': 'VOL',
    'emmanuel martinez': 'VOL',
    'pol fernandez': 'VOL',
    'matheus rossetto': 'VOL',
    'tomas pochettino': 'MC_MEI',
    'calebe': 'MC_MEI',
    'breno lopes': 'PE',
    'moises': 'PE',
    'marinho': 'PD',
    'yago pikachu': 'PD',
    'juan martin lucero': 'CA',
    'renato kayzer': 'CA',
  },

  // 10. Grêmio
  gre: {
    'tiago volpi': 'G',
    'gabriel grando': 'G',
    'jorge': 'G',
    'fabian balbuena': 'ZAG',
    'walter kannemann': 'ZAG',
    'luis eduardo': 'ZAG',
    'wallace': 'ZAG',
    'marcos rocha': 'LD',
    'joao pedro': 'LD',
    'diego caito': 'LD',
    'marlon': 'LE',
    'pedro gabriel': 'LE',
    'mathias villasanti': 'VOL',
    'dodi': 'VOL',
    'gustavo cuellar': 'VOL',
    'camilo': 'VOL',
    'mandaca': 'VOL',
    'franco cristaldo': 'MC_MEI',
    'miguel monsalve': 'MC_MEI',
    'bruno rodrigues': 'PE',
    'francis amuzu': 'PE',
    'francisco amuzu': 'PE',
    'aravena': 'PE',
    'cristian olivera': 'PD',
    'pavon': 'PD',
    'cristian pavon': 'PD',
    'martin braithwaite': 'CA',
    'joao klauss': 'CA',
    'andre henrique': 'CA',
  },

  // 11. Juventude
  juv: {
    'gustavo': 'G',
    'marcao': 'G',
    'ruan carneiro': 'G',
    'rodrigo sam': 'ZAG',
    'abner': 'ZAG',
    'wilker angel': 'ZAG',
    'cipriano': 'ZAG',
    'ewerthon': 'LD',
    'reginaldo': 'LD',
    'alan ruschel': 'LE',
    'felipinho': 'LE',
    'jadson': 'VOL',
    'caique': 'VOL',
    'daniel giraldo': 'VOL',
    'edenilson': 'VOL',
    'nene': 'MC_MEI',
    'jean carlos': 'MC_MEI',
    'vitor bueno': 'MC_MEI',
    'enio': 'PE',
    'thiaguinho': 'PE',
    'emerson batalla': 'PD',
    'petterson': 'PD',
    'gilberto': 'CA',
    'gabriel taliari': 'CA',
  },

  // 12. Mirassol
  mir: {
    'walter': 'G',
    'thomazella': 'G',
    'tomazela': 'G',
    'jemmes': 'ZAG',
    'luiz otavio': 'ZAG',
    'alan empereur': 'ZAG',
    'leo': 'ZAG',
    'lucas ramon': 'LD',
    'daniel borges': 'LD',
    'reinaldo': 'LE',
    'ph': 'LE',
    'jose aldo': 'VOL',
    'roni': 'VOL',
    'yago felipe': 'VOL',
    'danielzinho': 'MC_MEI',
    'gabriel': 'MC_MEI',
    'chico kim': 'MC_MEI',
    'negueba': 'PE',
    'clayson': 'PE',
    'iury castilho': 'PD',
    'fabricio daniel': 'PD',
    'leo gamalho': 'CA',
    'rafa silva': 'CA',
    'renato marques': 'CA',
  },

  // 13. Novorizontino
  nov: {
    'lucas': 'G',
    'j scapin': 'G',
    'joao scapin': 'G',
    'p fagundes': 'G',
    'cesar': 'G',
    'jordi': 'G',
    'carlinhos': 'ZAG',
    'patrick': 'ZAG',
    'eduardo brock': 'ZAG',
    'k alemao': 'ZAG',
    'renato': 'ZAG',
    'renato palm': 'ZAG',
    'jefferson maciel': 'ZAG',
    'lucas ribeiro': 'ZAG',
    'madson': 'LD',
    'a alvarino': 'LD',
    'alexis alvarino': 'LD',
    'sander': 'LE',
    'marcelo hermes': 'LE',
    'l oyama': 'VOL',
    'luis oyama': 'VOL',
    'leo naldi': 'VOL',
    'marlon': 'VOL',
    'neto moura': 'VOL',
    'c ortiz': 'MC_MEI',
    'christian ortiz': 'MC_MEI',
    'matheus bianqui': 'MC_MEI',
    'd galo': 'MC_MEI',
    'diego galo': 'MC_MEI',
    'eduardo': 'MC_MEI',
    'robson': 'PE',
    'ronald barcellos': 'PE',
    'vinicius': 'PE',
    'v paiva': 'PD',
    'vinicius paiva': 'PD',
    'carlos eduardo': 'PD',
    'carlao': 'CA',
    'perotti': 'CA',
  },

  // 14. Palmeiras
  pal: {
    'carlos miguel': 'G',
    'marcelo lomba': 'G',
    'bruno bertinato': 'G',
    'aranha': 'G',
    'luiz sa': 'G',
    'kaua lima': 'G',
    'alexander barboza': 'ZAG',
    'alexandre barboza': 'ZAG',
    'bruno fuchs': 'ZAG',
    'micael': 'ZAG',
    'gustavo gomez': 'ZAG',
    'murilo': 'ZAG',
    'geovanne': 'ZAG',
    'luiz benedetti': 'ZAG',
    'luis benedetti': 'ZAG',
    'kone zie mohamed': 'ZAG',
    'robson': 'ZAG',
    'andre lucas': 'ZAG',
    'agustin giay': 'LD',
    'khellven': 'LD',
    'gilberto': 'LD',
    'jefte': 'LE',
    'joaquin piquerez': 'LE',
    'arthur gabriel': 'LE',
    'marlon freitas': 'VOL',
    'lucas evangelista': 'VOL',
    'emiliano martinez': 'VOL',
    'luis pacheco': 'VOL',
    'rafael coutinho': 'VOL',
    'andreas pereira': 'MC_MEI',
    'mauricio': 'MC_MEI',
    'romulo': 'MC_MEI',
    'raphael veiga': 'MC_MEI',
    'victor gabriel': 'MC_MEI',
    'larson': 'MC_MEI',
    'jhon arias': 'MD',
    'felipe anderson': 'MD',
    'paulinho': 'PE',
    'ramon sosa': 'PE',
    'erick bele': 'PE',
    'fabiano': 'PD',
    'heittor': 'PD',
    'eduardo conceicao': 'PD',
    'joao vitor oliveira': 'PD',
    'vitor roque': 'CA',
    'miguel bilong': 'CA',
    'luighi': 'CA',
    'flaco lopez': 'CA',
    'jose manuel lopez': 'CA',
  },

  // 15. Red Bull Bragantino
  rbb: {
    'cleiton': 'G',
    'tiago volpi': 'G',
    'fabricio': 'G',
    'gustavo reis': 'G',
    'guzman rodriguez': 'ZAG',
    'eduardo santos': 'ZAG',
    'eduardo': 'ZAG',
    'alix vinicius': 'ZAG',
    'alix': 'ZAG',
    'gustavo marques': 'ZAG',
    'agustin sant anna': 'LD',
    'jose andres hurtado': 'LD',
    'ryan augusto': 'LD',
    'vanderlan': 'LE',
    'juninho capixaba': 'LE',
    'caue nascimento': 'LE',
    'fabinho': 'VOL',
    'gabriel girotto': 'VOL',
    'gabriel': 'VOL',
    'patrick': 'VOL',
    'matheus fernandes': 'VOL',
    'eric ramires': 'MC_MEI',
    'ignacio sosa': 'MC_MEI',
    'bruninho': 'MC_MEI',
    'rodriguinho': 'MC_MEI',
    'gustavo neves': 'MC_MEI',
    'yuri alves': 'MC_MEI',
    'marcelinho braz': 'MC_MEI',
    'vinicinho': 'PE',
    'davi gomes': 'PE',
    'david gomes': 'PE',
    'henry mosquera': 'PE',
    'henrique mosquera': 'PE',
    'lucas barbosa': 'PD',
    'jose herrera': 'PD',
    'eduardo sasha': 'CA',
    'isidro pitta': 'CA',
    'fernando': 'CA',
    'wallace yan': 'CA',
  },

  // 16. Santos
  san: {
    'joao paulo': 'G',
    'rodrigo falcao': 'G',
    'gabriel brazao': 'G',
    'joao pedro': 'G',
    'joao fernandes': 'G',
    'gil': 'ZAG',
    'lucas verissimo': 'ZAG',
    'luan peres': 'ZAG',
    'joao ananias': 'ZAG',
    'joao alencar': 'ZAG',
    'alexis duarte': 'ZAG',
    'mayke': 'LD',
    'igor vinicius': 'LD',
    'rodinei': 'LD',
    'vinicius lira': 'LE',
    'dodo': 'LE',
    'gonzalo escobar': 'LE',
    'joao schmidt': 'VOL',
    'arthur melo': 'VOL',
    'gabriel bontempo': 'VOL',
    'christian oliva': 'VOL',
    'neymar': 'MC_MEI',
    'philippe coutinho': 'MC_MEI',
    'alvaro barreal': 'ME',
    'benjamin rollheiser': 'MD',
    'everton': 'PE',
    'miguelito': 'PD',
    'gabriel barbosa': 'CA',
  },

  // 17. São Paulo
  sao: {
    'rafael': 'G',
    'carlos coronel': 'G',
    'joao pedro': 'G',
    'felipe preis': 'G',
    'nahuel ferraresi': 'ZAG',
    'alan franco': 'ZAG',
    'd duarte': 'ZAG',
    'domingos duarte': 'ZAG',
    'sabino': 'ZAG',
    'i felisberto': 'ZAG',
    'igor felisberto': 'ZAG',
    'luis osorio': 'ZAG',
    'n bosshardt': 'ZAG',
    'lucas ramon': 'LD',
    'aurelio buta': 'LD',
    'cedric soares': 'LD',
    'pedro lima': 'LD',
    'wendell': 'LE',
    'patryck': 'LE',
    'marcos antonio': 'VOL',
    'damian bobadilla': 'VOL',
    'pablo maia': 'VOL',
    'luan santos': 'VOL',
    'alisson': 'VOL',
    'f negrucci': 'VOL',
    'i ly': 'VOL',
    'newton': 'VOL',
    'hugo leonardo': 'VOL',
    'andre': 'MC_MEI',
    'm gomes': 'MC_MEI',
    'g santana': 'MC_MEI',
    'p ferreira': 'MC_MEI',
    'pedro ferreira': 'MC_MEI',
    'djhordney': 'MC_MEI',
    'pedro bezerra': 'MC_MEI',
    'danielzinho': 'MC_MEI',
    'lucas moura': 'MD',
    'ferreira': 'PE',
    'ferreirinha': 'PE',
    'joao victor': 'PE',
    'l marques': 'PE',
    'tete': 'PD',
    'artur guimaraes': 'PD',
    'r francisco': 'PD',
    'ryan francisco': 'PD',
    'jonathan calleri': 'CA',
    'luciano': 'CA',
    'gonzalo tapia': 'CA',
    'p sergio': 'CA',
    'd junior': 'CA',
  },

  // 18. Vasco da Gama
  vas: {
    'leo jardim': 'G',
    'daniel fuzato': 'G',
    'pablo': 'G',
    'phillipe gabriel': 'G',
    'alan saldivia': 'ZAG',
    'robert renan': 'ZAG',
    'lyncon': 'ZAG',
    'lucas freitas': 'ZAG',
    'carlos cuesta': 'ZAG',
    'gabriel pereira': 'ZAG',
    'walace fernandes': 'ZAG',
    'puma rodriguez': 'LD',
    'jose luis rodriguez': 'LD',
    'joao vitor': 'LD',
    'paulo henrique': 'LD',
    'lucas piton': 'LE',
    'paulinho': 'LE',
    'cuiabano': 'LE',
    'tche tche': 'VOL',
    'santiago sosa': 'VOL',
    'jair': 'VOL',
    'juan sforza': 'VOL',
    'thiago mendes': 'VOL',
    'ramon rique': 'VOL',
    'mateus carvalho': 'VOL',
    'cauan barros': 'VOL',
    'johan rojas': 'MC_MEI',
    'alan lescano': 'MC_MEI',
    'lukas zuccarello': 'MC_MEI',
    'guilherme estrella': 'MC_MEI',
    'david': 'PE',
    'andres gomez': 'PE',
    'nuno moreira': 'PE',
    'benjamin garre': 'PD',
    'marino hinestroza': 'PD',
    'adson': 'PD',
    'facundo colidio': 'CA',
    'bruno duarte': 'CA',
    'brenner': 'CA',
    'loide augusto': 'CA',
    'bruno lopes': 'CA',
    'claudio spinelli': 'CA',
  },

  // 19. Vila Nova
  vil: {
    'halls': 'G',
    'mauricio kozlinski': 'G',
    'victor hugo': 'G',
    'tiago pagnussat': 'ZAG',
    'bernardo schappo': 'ZAG',
    'walisson maia': 'ZAG',
    'cesar martins': 'ZAG',
    'lucas rodrigues': 'ZAG',
    'elias': 'LD',
    'igor inocencio': 'LD',
    'eduardo ribeiro': 'LD',
    'willian formiga': 'LE',
    'higor': 'LE',
    'rafael santos': 'LE',
    'ralf': 'VOL',
    'joao vieira': 'VOL',
    'arilson': 'VOL',
    'paulinho': 'VOL',
    'jean mota': 'MC_MEI',
    'diego torres': 'MC_MEI',
    'dodo': 'MC_MEI',
    'lourenco': 'MC_MEI',
    'vinicius paiva': 'PE',
    'kaka': 'PE',
    'andre luis': 'PE',
    'junior todinho': 'PD',
    'fabinho': 'PD',
    'gabriel poveda': 'CA',
    'bruno mendes': 'CA',
  },

  // 20. Vitória
  vit: {
    'lucas arcanjo': 'G',
    'gabriel': 'G',
    'alexandre fintelman': 'G',
    'fintelman': 'G',
    'lucas halter': 'ZAG',
    'neris': 'ZAG',
    'edu': 'ZAG',
    'edu ribeiro': 'ZAG',
    'ze marcos': 'ZAG',
    'raul caceres': 'LD',
    'claudinho': 'LD',
    'jamerson': 'LE',
    'hugo': 'LE',
    'willian oliveira': 'VOL',
    'ricardo ryller': 'VOL',
    'gabriel baralhas': 'VOL',
    'baralhas': 'VOL',
    'ronald': 'VOL',
    'pepe': 'VOL',
    'matheuzinho': 'MC_MEI',
    'wellington rato': 'MC_MEI',
    'gustavo mosquito': 'PE',
    'osvaldo': 'PE',
    'bruno xavier': 'PE',
    'erick': 'PD',
    'carlos eduardo': 'PD',
    'janderson': 'CA',
    'carlinhos': 'CA',
  },
};

/**
 * Unambiguous real players from POSI_OES_455abeca.txt who were recently transferred,
 * loaned out, returned, or released to Free Agents.
 * Applies ONLY position adjustments — keeps them at their current club / FA status.
 * Common/ambiguous names (e.g., Gabriel, Paulinho, Eduardo, Marlon, Hugo, Bruno Mendes,
 * Lucas Rodrigues, Eduardo Ribeiro, Gustavo, João Victor, Carlinhos, Claudinho, etc.)
 * are intentionally excluded from global matching to prevent hitting unrelated namesakes.
 */
const GLOBAL_UNIQUE_POSITION_OVERRIDES: Record<string, TargetPosition2026> = {
  // Goalkeepers
  'tiago volpi': 'G',
  'daniel fuzato': 'G',
  'mauricio kozlinski': 'G',
  // Center-backs
  'ivan roman': 'ZAG',
  'wagner leonardo': 'ZAG',
  'felix torres': 'ZAG',
  'caca': 'ZAG',
  'vinicius eduardo': 'ZAG',
  'emanuel britez': 'ZAG',
  'titi': 'ZAG',
  'david luiz': 'ZAG',
  'gaston avila': 'ZAG',
  'alan empereur': 'ZAG',
  'jemmes': 'ZAG',
  'nahuel ferraresi': 'ZAG',
  'alan franco': 'ZAG',
  'lyncon': 'ZAG',
  'bernardo schappo': 'ZAG',
  'cesar martins': 'ZAG',
  'lucas halter': 'ZAG',
  'neris': 'ZAG',
  'ze marcos': 'ZAG',
  // Fullbacks
  'diego palacios': 'LE',
  'matias vina': 'LE',
  'tinga': 'LD',
  'eros mancuso': 'LD',
  'bruno pacheco': 'LE',
  'diogo barbosa': 'LE',
  'ewerthon': 'LD',
  'lucas ramon': 'LD',
  'mayke': 'LD',
  'patryck': 'LE',
  'igor inocencio': 'LD',
  'raul caceres': 'LD',
  // Defensive midfielders
  'fausto vera': 'VOL',
  'gabriel menino': 'VOL',
  'ze welison': 'VOL',
  'pol fernandez': 'VOL',
  'gustavo cuellar': 'VOL',
  'mandaca': 'VOL',
  'daniel giraldo': 'VOL',
  'tche tche': 'VOL',
  'jair': 'VOL',
  'juan sforza': 'VOL',
  'neto moura': 'VOL',
  // Central / attacking midfielders
  'robert santos': 'MC_MEI',
  'daniel penha': 'MC_MEI',
  'cauly': 'MC_MEI',
  'everton ribeiro': 'MC_MEI',
  'jesse lingard': 'MC_MEI',
  'japa': 'MC_MEI',
  'tomas pochettino': 'MC_MEI',
  'calebe': 'MC_MEI',
  'franco cristaldo': 'MC_MEI',
  'miguel monsalve': 'MC_MEI',
  'vitor bueno': 'MC_MEI',
  'rafael veiga': 'MC_MEI',
  'matheus bianqui': 'MC_MEI',
  'andre carrillo': 'MD',
  // Wingers
  'junior santos': 'PD',
  'kayky': 'PD',
  'luiz fernando': 'PE',
  'breno lopes': 'PE',
  'marinho': 'PD',
  'yago pikachu': 'PD',
  'alexandre aravena': 'PE',
  'cristian olivera': 'PD',
  'cristian pavon': 'PD',
  'emerson batalla': 'PD',
  'petterson': 'PD',
  'clayson': 'PE',
  'fabricio daniel': 'PD',
  'benjamin garre': 'PD',
  'junior todinho': 'PD',
  'bruno xavier': 'PE',
  // Strikers
  'yuri alberto': 'CA',
  'chico da costa': 'CA',
  'juan martin lucero': 'CA',
  'renato kayzer': 'CA',
  'joao klauss': 'CA',
  'andre henrique': 'CA',
  'gabriel taliari': 'CA',
  'renato marques': 'CA',
  'perotti': 'CA',
  'luighi': 'CA',
  'gabriel poveda': 'CA',
};

function applyTargetToPlayer(
  player: Player,
  target: TargetPosition2026
): { player: Player; changed: boolean } {
  let nextCode: Exclude<TargetPosition2026, 'MC_MEI'> | 'MC' | 'MEI';
  if (target === 'MC_MEI') {
    const existingCode = (player.pitchRoleCode || '').trim().toUpperCase();
    if (existingCode === 'MC' || existingCode === 'MEI') {
      nextCode = existingCode;
    } else {
      nextCode = 'MEI';
    }
  } else {
    nextCode = target;
  }

  const nextDetailedRole = mapTargetToDetailedRole(nextCode);
  const nextPosition = mapDetailedRoleToPosition(nextDetailedRole);
  let nextFoot = player.preferredFoot;
  if (nextCode === 'LE' && player.preferredFoot !== 'Ambidestro') {
    nextFoot = 'Canhoto';
  } else if (nextCode === 'LD' && player.preferredFoot !== 'Ambidestro') {
    nextFoot = 'Destro';
  }

  const changed =
    player.detailedRole !== nextDetailedRole ||
    player.position !== nextPosition ||
    player.pitchRoleCode !== nextCode ||
    player.preferredFoot !== nextFoot;

  if (!changed) return { player, changed: false };
  return {
    player: {
      ...player,
      detailedRole: nextDetailedRole,
      position: nextPosition,
      pitchRoleCode: nextCode,
      preferredFoot: nextFoot,
    },
    changed: true,
  };
}

/**
 * Applies exact positions from POSI_OES_455abeca.txt to all clubs without moving,
 * duplicating, or removing any player (preserving all recent transfers).
 */
export function applySerieA2026PositionsOverride(clubs: Club[]): Club[] {
  let anyChanged = false;

  const nextClubs = clubs.map((club) => {
    const clubMap = CLUB_SCOPED_POSITION_OVERRIDES[club.id];
    let clubChanged = false;

    const updatedSquad = club.squad.map((player) => {
      const key = normPlayerName(player.name);
      let target: TargetPosition2026 | undefined = clubMap?.[key];

      // Guard for Mirassol's Gustavo Silva (Gustavo Mosquito -> PE) vs Rafa Silva
      if (!target && key === 'gustavo silva' && club.id === 'mir') {
        target = 'PE';
      }

      if (!target) {
        const globalTarget = GLOBAL_UNIQUE_POSITION_OVERRIDES[key];
        if (globalTarget) {
          // Guard against namesakes in non-Brazilian lower-tier clubs when age is wildly off
          if (key === 'alan franco' && Math.abs((player.age || 0) - 29) > 4) {
            return player;
          }
          target = globalTarget;
        }
      }

      if (!target) return player;
      const res = applyTargetToPlayer(player, target);
      if (res.changed) clubChanged = true;
      return res.player;
    });

    if (!clubChanged) return club;
    anyChanged = true;
    return {
      ...club,
      squad: updatedSquad,
    };
  });

  return anyChanged ? nextClubs : clubs;
}

/**
 * Applies unambiguous position overrides to free agents as well (e.g., recently
 * released players like Yuri Alberto, Jesse Lingard, André Carrillo, Tiago Volpi,
 * Franco Cristaldo, Tchê Tchê, Jair, Daniel Fuzato, Éverton Ribeiro).
 */
export function applySerieA2026PositionsToFreeAgents(freeAgents: Player[]): Player[] {
  let anyChanged = false;
  const next = freeAgents.map((player) => {
    const key = normPlayerName(player.name);
    let target = GLOBAL_UNIQUE_POSITION_OVERRIDES[key];
    // Handle released Corinthians LB Hugo (age 29) without touching other Hugos
    if (!target && key === 'hugo' && player.detailedRole === 'LAT' && Math.abs((player.age || 0) - 29) <= 2) {
      target = 'LE';
    }
    if (!target) return player;
    const res = applyTargetToPlayer(player, target);
    if (res.changed) anyChanged = true;
    return res.player;
  });
  return anyChanged ? next : freeAgents;
}
