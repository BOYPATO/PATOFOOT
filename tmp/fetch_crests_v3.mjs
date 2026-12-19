import fs from 'node:fs';

const missing = JSON.parse(fs.readFileSync('/tmp/still_v3.json', 'utf8'));
const existingMerged = JSON.parse(fs.readFileSync('/tmp/merged_crests.json', 'utf8'));

function norm(s) {
  return (s || '')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/đ/g, 'd')
    .replace(/ø/g, 'o')
    .replace(/ß/g, 'ss')
    .replace(/æ/g, 'ae')
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP_WORDS = new Set([
  'fc', 'sc', 'ac', 'cd', 'ca', 'cs', 'cf', 'fk', 'sk', 'nk', 'ks', 'zk', 'tsg',
  'club', 'clube', 'de', 'da', 'do', 'dos', 'das', 'la', 'el', 'al', 'as', 'the',
  'sport', 'sports', 'sporting', 'athletic', 'atletico', 'atletica', 'united',
  'city', 'town', 'real', 'deportivo', 'deportiva', 'municipal', 'nacional',
  'sociedad', 'association', 'football', 'futbol', 'soccer', 'calcio', 'sd', 'ud',
  'rc', 'sv', 'us', 'ss', 'bk', 'if', 'ok', 'bsc', 'wsc', 'gks', 'mks', 'rks',
  'lks', 'zks', 'kks', 'mzks', 'ts', 'cwks', 'rts', 'sp', 'ssc', 'fa', 'sa',
  'ad', 'csd', 'scc', 'csa', 'ec', 'afc', 'of', 'st', 'saint', 'santo',
  'esporte', 'uniao', 'union', 'independiente', 'futebol', 'desportivo',
  'ofk', 'pfk', 'gfk', 'mfk', 'tfk', 'hsk', 'ask', 'tsk', 'usv', 'fsv', 'tsv',
  'kfc', 'bfc', 'cfc', 'dfc', 'rfc', 'wfc', 'sfc', 'ufc', 'ifk', 'oc', 'js',
  'cr', 'mc', 'es', 'gd', 'asc', 'usc', 'usm', 'jsm', 'csf', 'aso', 'csc', 'crb',
]);

// Common city/name transliterations
function expandAliases(s) {
  return norm(s)
    .replace(/\bwarszawa\b/g, 'warsaw')
    .replace(/\bkrakow\b/g, 'cracow')
    .replace(/\bwien\b/g, 'vienna')
    .replace(/\bpraha\b/g, 'prague')
    .replace(/\bbeograd\b/g, 'belgrade')
    .replace(/\bplzen\b/g, 'pilsen')
    .replace(/\bnis\b/g, 'nis')
    .replace(/\blodz\b/g, 'lodz');
}

function tokens(s) {
  const raw = expandAliases(s).split(' ').filter(Boolean);
  const filtered = raw.filter(t => t.length >= 2 && !STOP_WORDS.has(t));
  return filtered.length ? filtered : raw;
}

function nameScore(target, candidate) {
  const nt = expandAliases(target);
  const nc = expandAliases(candidate.replace(/\([^)]*\)/g, ''));
  if (!nt || !nc) return 0;
  if (nt === nc) return 1.0;
  const ct = tokens(nt).join(' ');
  const cc = tokens(nc).join(' ');
  if (ct && cc && ct === cc) return 0.96;
  if (ct.length >= 4 && cc.length >= 4) {
    if (nc.includes(ct) || nt.includes(cc)) {
      const ratio = Math.min(ct.length, cc.length) / Math.max(ct.length, cc.length);
      if (ratio >= 0.45) return 0.78 + ratio * 0.16;
    }
  }
  const ta = new Set(tokens(nt));
  const tb = new Set(tokens(nc));
  let inter = 0;
  for (const x of ta) if (tb.has(x)) inter++;
  if (inter === 0) return 0;
  const union = new Set([...ta, ...tb]).size;
  const coverage = inter / Math.min(ta.size, tb.size);
  return (inter / union) * 0.65 + coverage * 0.35;
}

const COUNTRY_EN = {
  'servia': 'Serbia', 'sudao': 'Sudan', 'tanzania': 'Tanzania',
  'costa do marfim': 'Ivory Coast', 'polonia': 'Poland', 'ira': 'Iran',
  'rd congo': 'DR Congo', 'jamaica': 'Jamaica', 'bahrein': 'Bahrain',
  'angola': 'Angola', 'honduras': 'Honduras', 'panama': 'Panama',
  'egito': 'Egypt', 'senegal': 'Senegal', 'gana': 'Ghana',
  'republica tcheca': 'Czech Republic', 'camaroes': 'Cameroon',
  'costa rica': 'Costa Rica', 'tunisia': 'Tunisia', 'nigeria': 'Nigeria',
  'africa do sul': 'South Africa', 'mocambique': 'Mozambique',
  'austria': 'Austria', 'marrocos': 'Morocco', 'mali': 'Mali',
  'uzbequistao': 'Uzbekistan', 'tailandia': 'Thailand', 'iraque': 'Iraq',
  'india': 'India', 'el salvador': 'El Salvador', 'argelia': 'Algeria',
  'guatemala': 'Guatemala', 'belize': 'Belize',
  'trinidad e tobago': 'Trinidad and Tobago', 'suriname': 'Suriname',
  'canada': 'Canada',
};

const COUNTRY_CHECK = {
  'servia': ['serbia', 'serbian', 'srbija', 'belgrade', 'beograd', 'novi sad', 'vojvodina', 'superliga'],
  'sudao': ['sudan', 'sudanese', 'khartoum', 'omdurman', 'kassala', 'port sudan'],
  'tanzania': ['tanzania', 'tanzanian', 'dar es salaam', 'zanzibar'],
  'costa do marfim': ['ivory coast', 'ivorian', 'cote d', 'ivoire', 'abidjan', 'bouake'],
  'polonia': ['poland', 'polish', 'polska', 'ekstraklasa', 'i liga', 'warsaw', 'krakow', 'wroclaw', 'poznan'],
  'ira': ['iran', 'iranian', 'tehran', 'tabriz', 'isfahan', 'ahvaz', 'persian gulf'],
  'rd congo': ['congo', 'congolese', 'kinshasa', 'lubumbashi', 'linafoot'],
  'jamaica': ['jamaica', 'jamaican', 'kingston', 'montego bay'],
  'bahrein': ['bahrain', 'bahraini', 'manama', 'muharraq', 'riffa'],
  'angola': ['angola', 'angolan', 'luanda', 'girabola'],
  'honduras': ['honduras', 'honduran', 'tegucigalpa', 'san pedro sula'],
  'panama': ['panama', 'panamanian', 'lpf'],
  'egito': ['egypt', 'egyptian', 'cairo', 'alexandria'],
  'senegal': ['senegal', 'senegalese', 'dakar', 'thies'],
  'gana': ['ghana', 'ghanaian', 'accra', 'kumasi'],
  'republica tcheca': ['czech', 'czechia', 'bohemia', 'moravia', 'prague', 'praha', 'brno', 'plzen', 'ostrava'],
  'camaroes': ['cameroon', 'cameroonian', 'yaounde', 'douala', 'garoua'],
  'costa rica': ['costa rica', 'costa rican', 'san jose'],
  'tunisia': ['tunisia', 'tunisian', 'tunis', 'sfax', 'sousse'],
  'nigeria': ['nigeria', 'nigerian', 'lagos', 'abuja', 'kano', 'enugu', 'npfl'],
  'africa do sul': ['south africa', 'south african', 'psl', 'johannesburg', 'cape town', 'durban', 'pretoria'],
  'mocambique': ['mozambique', 'mozambican', 'mocambique', 'maputo', 'beira', 'mocambola'],
  'austria': ['austria', 'austrian', 'osterreich', 'vienna', 'wien', 'graz', 'salzburg', 'linz', 'innsbruck'],
  'marrocos': ['morocco', 'moroccan', 'maroc', 'casablanca', 'rabat', 'tangier', 'marrakech', 'botola'],
  'mali': ['mali', 'malian', 'bamako'],
  'uzbequistao': ['uzbekistan', 'uzbek', 'tashkent'],
  'tailandia': ['thailand', 'thai', 'bangkok'],
  'iraque': ['iraq', 'iraqi', 'baghdad', 'basra'],
  'india': ['india', 'indian', 'isl', 'kolkata', 'mumbai', 'bengaluru', 'goa', 'kerala'],
  'el salvador': ['el salvador', 'salvadoran', 'san salvador'],
  'argelia': ['algeria', 'algerian', 'algerie', 'algiers', 'oran', 'constantine'],
  'guatemala': ['guatemala', 'guatemalan'],
  'belize': ['belize', 'belizean'],
  'trinidad e tobago': ['trinidad', 'tobago'],
  'suriname': ['suriname', 'surinamese'],
  'canada': ['canada', 'canadian'],
};

const BAD_FILE_RE = /(flag_of_|_flag\.|soccer_ball|football_ball|placeholder|no_image|default_logo|silhouette|blank_|ambox|commons-logo|wikipedia-logo|disambig|map_of_|location_map|stadium|arena|ground|kit_|jersey|shirt|uniform|trophy|cup_icon|replace_this_image|question_mark|no_logo|image_needed|pending|missing|pictogram|edit-clear|symbol_|star_full|gold_medal|silver_medal|bronze_medal|increase|decrease|steady|up_arrow|down_arrow|red_card|yellow_card|goal\.svg|pen\.svg|sub_|injury|icon|banner|photo|manager|coach|squad|team_photo|panorama)/i;

function isValidLogoUrl(u) {
  if (!u || typeof u !== 'string') return false;
  if (!/^https:\/\//i.test(u)) return false;
  if (BAD_FILE_RE.test(u)) return false;
  if (!/\.(png|svg|jpg|jpeg|webp)(\?|$)/i.test(u)) return false;
  return true;
}

const WIKI_HEADERS = {
  'User-Agent': 'PatoFootCrestUpdater/2.0 (https://patofoot.app; contact@patofoot.app)',
};

async function fetchJson(url, headers = undefined, retries = 3) {
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await fetch(url, {
        ...(headers ? { headers } : {}),
        signal: AbortSignal.timeout(10000),
      });
      if (r.status === 429 || r.status >= 500) {
        await new Promise(res => setTimeout(res, 900 * (i + 1)));
        continue;
      }
      if (!r.ok) return null;
      return await r.json();
    } catch {
      if (i === retries) return null;
      await new Promise(res => setTimeout(res, 500 * (i + 1)));
    }
  }
  return null;
}

async function runPool(items, concurrency, fn) {
  let idx = 0;
  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= items.length) return;
      await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
}

const found = { ...existingMerged };

// ============ PASS 1: ESPN Bulk (?limit=500) WITHOUT custom UA ============
console.log('--- PASS 1: ESPN Bulk (?limit=500, default UA) ---');
const ESPN_LEAGUES = [
  ['crc.1', 'Costa Rica'], ['hon.1', 'Honduras'], ['pan.1', 'Panamá'],
  ['slv.1', 'El Salvador'], ['gua.1', 'Guatemala'], ['jam.1', 'Jamaica'],
  ['usa.1', 'Estados Unidos'], ['usa.open', 'Estados Unidos'],
  ['usa.usl.1', 'Estados Unidos'], ['usa.usl.c', 'Estados Unidos'],
  ['usa.usl.l1', 'Estados Unidos'], ['can.1', 'Canadá'],
  ['pol.1', 'Polônia'], ['pol.2', 'Polônia'], ['cze.1', 'República Tcheca'],
  ['aut.1', 'Áustria'], ['aut.2', 'Áustria'], ['srb.1', 'Sérvia'],
  ['uae.1', 'Emirados Árabes Unidos'], ['qat.1', 'Catar'], ['irn.1', 'Irã'],
  ['irq.1', 'Iraque'], ['uzb.1', 'Uzbequistão'], ['tha.1', 'Tailândia'],
  ['ind.1', 'Índia'], ['bhr.1', 'Bahrein'],
  ['egy.1', 'Egito'], ['mar.1', 'Marrocos'], ['rsa.1', 'África do Sul'],
  ['alg.1', 'Argélia'], ['tun.1', 'Tunísia'], ['nga.1', 'Nigéria'],
  ['gha.1', 'Gana'], ['tan.1', 'Tanzânia'], ['sen.1', 'Senegal'],
  ['civ.1', 'Costa do Marfim'], ['ang.1', 'Angola'], ['cmr.1', 'Camarões'],
  ['cod.1', 'RD Congo'], ['mli.1', 'Mali'], ['moz.1', 'Moçambique'], ['sdn.1', 'Sudão'],
  ['caf.champions', ''], ['caf.confed', ''],
  ['afc.champions', ''], ['afc.cup', ''], ['afc.champions.two', ''],
  ['concacaf.champions', ''], ['concacaf.central.american.cup', ''], ['concacaf.caribbean.cup', ''],
  ['uefa.champions', ''], ['uefa.europa', ''], ['uefa.europa.conf', ''],
  ['fifa.cwc', ''], ['fifa.intercontinental', ''],
];

const espnTeams = [];
let activeLeagues = 0;
await runPool(ESPN_LEAGUES, 8, async ([slug, country]) => {
  const data = await fetchJson(
    `https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/teams?limit=500`,
    undefined,
    1
  );
  const list = data?.sports?.[0]?.leagues?.[0]?.teams || [];
  if (list.length === 0) return;
  activeLeagues++;
  for (const item of list) {
    const t = item.team;
    const logo = t?.logos?.[0]?.href;
    if (!logo || !isValidLogoUrl(logo)) continue;
    espnTeams.push({
      slug,
      country,
      displayName: t.displayName || t.name || '',
      shortName: t.shortDisplayName || '',
      logo,
    });
  }
});
console.log(`ESPN active leagues: ${activeLeagues}, teams indexed: ${espnTeams.length}`);

let espnAdded = 0;
for (const club of missing) {
  if (found[club.id] && found[club.id].source.startsWith('espn:')) continue;
  let best = null;
  let bestScore = 0;
  for (const t of espnTeams) {
    if (t.country && club.country && norm(t.country) !== norm(club.country)) continue;
    const s = Math.max(
      nameScore(club.name, t.displayName),
      nameScore(club.name, t.shortName),
      club.shortName ? nameScore(club.shortName, t.displayName) : 0
    );
    const minReq = t.country ? 0.78 : 0.88;
    if (s >= minReq && s > bestScore) {
      bestScore = s;
      best = t;
    }
  }
  if (best) {
    if (!found[club.id]) espnAdded++;
    found[club.id] = { url: best.logo, source: `espn:${best.slug}`, matchedName: best.displayName };
  }
}
console.log(`ESPN added: ${espnAdded} -> Remaining: ${missing.filter(c => !found[c.id]).length}`);

// ============ PASS 2: Wikipedia EN/FR/PT/ES/SR/PL/CS/DE (search + infobox + images fallback) ============
function extractInfoboxImage(wikitext) {
  if (!wikitext) return null;
  const patterns = [
    /\|\s*(?:image|logo|crest|escudo|blason|wappen|herb|znak|grb|badge|image_name|club_logo|logo_image)\s*=\s*([^\n|{}<>]+)/i,
  ];
  for (const re of patterns) {
    const m = wikitext.match(re);
    if (!m) continue;
    let file = m[1].replace(/<!--[\s\S]*?-->/g, '').trim();
    const wm = file.match(/\[\[\s*(?:File|Image|Arquivo|Imagem|Fichier|Archivo|Datei|Plik|Soubor|Датотека|Slika)\s*:\s*([^\]|]+)/i);
    if (wm) file = wm[1].trim();
    file = file.replace(/^(?:File|Image|Arquivo|Imagem|Fichier|Archivo|Datei|Plik|Soubor|Датотека|Slika)\s*:\s*/i, '').trim();
    file = file.replace(/\|.*$/, '').trim();
    if (file && /\.(svg|png|jpg|jpeg|webp)$/i.test(file) && !BAD_FILE_RE.test(file)) {
      return file;
    }
  }
  return null;
}

function pickLogoFromImagesList(images, clubName) {
  if (!images || images.length === 0) return null;
  const logoWordRe = /(logo|crest|badge|emblem|escudo|blason|wappen|herb|grb|znak|seal|shield|ecusson)/i;
  const candidates = [];
  for (const im of images) {
    const title = im.title || '';
    const file = title.replace(/^[^:]+:/, '');
    if (!/\.(svg|png|jpg|jpeg|webp)$/i.test(file)) continue;
    if (BAD_FILE_RE.test(file)) continue;
    const score =
      (logoWordRe.test(file) ? 2 : 0) +
      (/\.svg$/i.test(file) ? 1.2 : /\.png$/i.test(file) ? 0.6 : 0) +
      nameScore(clubName, file.replace(/\.(svg|png|jpg|jpeg|webp)$/i, '').replace(/[_-]/g, ' ')) * 2;
    if (logoWordRe.test(file) && score >= 2.2) {
      candidates.push({ file, score });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.file || null;
}

async function resolveWiki(lang, clubs) {
  const api = `https://${lang}.wikipedia.org/w/api.php`;
  const titleByClub = new Map();

  await runPool(clubs, 3, async (club) => {
    await new Promise(r => setTimeout(r, 80));
    const core = club.name.replace(/\([^)]*\)/g, '').trim();
    const enC = COUNTRY_EN[norm(club.country)] || '';
    const queries = [core];
    if (lang === 'en' && enC && !norm(core).includes(norm(enC))) {
      queries.push(`${core} ${enC}`);
    }
    const cChecks = COUNTRY_CHECK[norm(club.country)] || [];

    for (const q of queries) {
      const data = await fetchJson(
        `${api}?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&srlimit=5`,
        WIKI_HEADERS,
        2
      );
      const hits = data?.query?.search || [];
      let bestTitle = null;
      let bestScore = 0;
      for (const h of hits) {
        const title = h.title || '';
        if (/\b(season|derby|stadium|arena|cup final|league table|list of|women's|womens|feminino|féminin|frauen|u19|u20|u21|u23|reserve|reserves|youth|academy|basketball|volleyball|handball|rugby|futsal|cricket|hockey)\b/i.test(title)) {
          continue;
        }
        if (/\s(B|II|W|Women|Féminin|Feminino)$/.test(title) && !/\s(B|II|W|Women|Féminin|Feminino)$/.test(club.name)) {
          continue;
        }
        const snippetNorm = norm((h.snippet || '').replace(/<[^>]+>/g, ' ') + ' ' + title);
        const isClub = /(football|soccer|futebol|futbol|fußball|nogomet|fudbal|pilka nozna|fotbal|fc|sc|fk|nk|sk|club|clube|league|liga|premier|division|superliga|ekstraklasa|girabola|botola|mocambola|npfl|linafoot)/i.test(snippetNorm);
        if (!isClub) continue;
        const s = nameScore(club.name, title);
        const cHit = cChecks.length === 0 || cChecks.some(tk => snippetNorm.includes(tk));
        // Exact club name match even without snippet country word is still accepted if s >= 0.90
        if (s < 0.52 && !(s >= 0.4 && cHit)) continue;
        const total = s + (cHit ? 0.18 : -0.15);
        if (total >= 0.62 && total > bestScore) {
          bestScore = total;
          bestTitle = title;
        }
      }
      if (bestTitle) {
        titleByClub.set(club.id, { title: bestTitle, clubName: club.name });
        break;
      }
    }
  });

  if (titleByClub.size === 0) return 0;

  // Batch fetch infobox + images list (25 titles per request)
  const fileByClub = new Map();
  const entries = Array.from(titleByClub.entries());

  for (let i = 0; i < entries.length; i += 25) {
    const chunk = entries.slice(i, i + 25);
    const titles = Array.from(new Set(chunk.map(([, v]) => v.title)));
    const data = await fetchJson(
      `${api}?action=query&titles=${encodeURIComponent(titles.join('|'))}&prop=revisions|images&rvprop=content&rvsection=0&imlimit=25&format=json&redirects=1`,
      WIKI_HEADERS,
      2
    );
    if (!data?.query?.pages) continue;

    const normMap = new Map();
    for (const n of data.query.normalized || []) normMap.set(n.from, n.to);
    const redirMap = new Map();
    for (const r of data.query.redirects || []) redirMap.set(r.from, r.to);

    const pageByTitle = new Map();
    for (const p of Object.values(data.query.pages)) {
      if (p.title) pageByTitle.set(p.title, p);
    }

    for (const [clubId, info] of chunk) {
      let cur = normMap.get(info.title) || info.title;
      cur = redirMap.get(cur) || cur;
      const p = pageByTitle.get(cur) || pageByTitle.get(info.title);
      if (!p) continue;
      const txt = p.revisions?.[0]?.['*'] || '';
      const isValidArticle = !txt || /infobox|football|soccer|futebol|futbol|club|clube|fk|sk|fc|sc|liga|league/i.test(txt.slice(0, 1500));
      if (!isValidArticle) continue;
      let file = extractInfoboxImage(txt);
      if (!file) file = pickLogoFromImagesList(p.images, info.clubName);
      if (file) fileByClub.set(clubId, file);
    }
  }

  if (fileByClub.size === 0) return 0;

  // Resolve exact image URLs in batches of 35
  const fileEntries = Array.from(fileByClub.entries());
  const uniqueFiles = Array.from(new Set(fileEntries.map(([, f]) => f)));
  const urlByFile = new Map();

  for (let i = 0; i < uniqueFiles.length; i += 35) {
    const batch = uniqueFiles.slice(i, i + 35).map(f => `File:${f}`);
    const data = await fetchJson(
      `${api}?action=query&titles=${encodeURIComponent(batch.join('|'))}&prop=imageinfo&iiprop=url|mime&format=json`,
      WIKI_HEADERS,
      2
    );
    if (!data?.query?.pages) continue;
    const normMap = new Map();
    for (const n of data.query.normalized || []) normMap.set(n.from, n.to);
    for (const p of Object.values(data.query.pages)) {
      const ii = p?.imageinfo?.[0];
      if (!ii?.url) continue;
      if (ii.mime && !/^image\/(svg\+xml|png|jpeg|webp)$/i.test(ii.mime)) continue;
      const clean = ii.url.split('?')[0];
      if (!isValidLogoUrl(clean)) continue;
      urlByFile.set(p.title, clean);
    }
    for (const [from, to] of normMap.entries()) {
      if (urlByFile.has(to)) urlByFile.set(from, urlByFile.get(to));
    }
  }

  let added = 0;
  for (const [clubId, file] of fileEntries) {
    const imgUrl = urlByFile.get(`File:${file}`) || urlByFile.get(`File:${file.replace(/_/g, ' ')}`);
    if (imgUrl && !found[clubId]) {
      found[clubId] = {
        url: imgUrl,
        source: `wiki:${lang}`,
        matchedName: titleByClub.get(clubId)?.title || '',
      };
      added++;
    }
  }
  return added;
}

const stillAfterEspn = missing.filter(c => !found[c.id]);
console.log(`--- PASS 2: Wiki EN (${stillAfterEspn.length}) ---`);
const addedEn = await resolveWiki('en', stillAfterEspn);
console.log(`Wiki EN added: ${addedEn} -> Remaining: ${missing.filter(c => !found[c.id]).length}`);

const extraLangs = [
  ['fr', (c) => ['Costa do Marfim', 'Senegal', 'Mali', 'Camarões', 'RD Congo', 'Argélia', 'Tunísia', 'Marrocos'].includes(c.country)],
  ['pt', (c) => ['Angola', 'Moçambique'].includes(c.country)],
  ['es', (c) => ['Costa Rica', 'Honduras', 'Panamá', 'El Salvador', 'Guatemala'].includes(c.country)],
  ['pl', (c) => c.country === 'Polônia'],
  ['cs', (c) => c.country === 'República Tcheca'],
  ['de', (c) => c.country === 'Áustria'],
  ['sr', (c) => c.country === 'Sérvia'],
  ['fa', (c) => c.country === 'Irã'],
  ['ar', (c) => ['Sudão', 'Egito', 'Bahrein', 'Iraque', 'Tunísia', 'Argélia', 'Marrocos'].includes(c.country)],
];

for (const [lang, pred] of extraLangs) {
  const pool = missing.filter(c => !found[c.id] && pred(c));
  if (pool.length === 0) continue;
  const added = await resolveWiki(lang, pool);
  console.log(`Wiki ${lang.toUpperCase()} (${pool.length}) added: ${added} -> Remaining: ${missing.filter(c => !found[c.id]).length}`);
}

fs.writeFileSync('/tmp/merged_crests_v3.json', JSON.stringify(found, null, 2));
const allMissingOrig = JSON.parse(fs.readFileSync('/tmp/missing_clubs.json', 'utf8'));
const still = allMissingOrig.filter(c => !found[c.id]);
fs.writeFileSync('/tmp/still_v4.json', JSON.stringify(still, null, 2));
console.log(`TOTAL FOUND: ${Object.keys(found).length}/${allMissingOrig.length} | STILL MISSING: ${still.length}`);
const byC = {};
for (const c of still) byC[c.country] = (byC[c.country] || 0) + 1;
console.log('Still missing by country:', Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+':'+v).join(', '));
