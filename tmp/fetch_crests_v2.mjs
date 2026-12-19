import fs from 'node:fs';

const missing = JSON.parse(fs.readFileSync('/tmp/missing_clubs.json', 'utf8'));

function norm(s) {
  return (s || '')
    .toLowerCase()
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
  'esporte', 'uniao', 'union', 'independiente', 'futebol', 'association', 'desportivo',
  'ofk', 'pfk', 'gfk', 'mfk', 'tfk', 'hsk', 'ask', 'tsk', 'usv', 'fsv', 'tsv',
  'esc', 'bsc', 'kfc', 'bfc', 'cfc', 'dfc', 'rfc', 'wfc', 'sfc', 'ufc', 'ifk',
  'as', 'oc', 'js', 'cr', 'us', 'rc', 'mc', 'es', 'cs', 'ca', 'gd', 'cd',
]);

function tokens(s) {
  const raw = norm(s).split(' ').filter(Boolean);
  const filtered = raw.filter(t => t.length >= 2 && !STOP_WORDS.has(t));
  return filtered.length ? filtered : raw;
}

function coreName(s) {
  return tokens(s).join(' ');
}

function nameScore(target, candidate) {
  const nt = norm(target);
  const nc = norm(candidate);
  if (!nt || !nc) return 0;
  if (nt === nc) return 1.0;

  const ct = coreName(target);
  const cc = coreName(candidate);
  if (ct && cc && ct === cc) return 0.96;

  // Strip parenthetical disambiguators from candidate (e.g., "Al-Ahli SC (Doha)")
  const cleanCand = norm(candidate.replace(/\([^)]*\)/g, ''));
  const cleanTarg = norm(target.replace(/\([^)]*\)/g, ''));
  if (cleanCand && cleanTarg && cleanCand === cleanTarg) return 0.95;

  const cCore = coreName(cleanCand);
  const tCore = coreName(cleanTarg);
  if (cCore && tCore && cCore === tCore) return 0.94;

  if (tCore.length >= 4 && cCore.length >= 4) {
    if (cleanCand.includes(tCore) || cleanTarg.includes(cCore)) {
      const ratio = Math.min(tCore.length, cCore.length) / Math.max(tCore.length, cCore.length);
      if (ratio >= 0.55) return 0.78 + ratio * 0.15;
    }
  }

  const ta = new Set(tokens(cleanTarg));
  const tb = new Set(tokens(cleanCand));
  let inter = 0;
  for (const x of ta) if (tb.has(x)) inter++;
  if (inter === 0) return 0;
  const union = new Set([...ta, ...tb]).size;
  const jaccard = inter / union;
  const coverage = inter / Math.min(ta.size, tb.size);
  if (coverage === 1 && ta.size <= 2 && tb.size <= 3) return 0.82;
  return jaccard * 0.7 + coverage * 0.3;
}

const COUNTRY_EN = {
  'estados unidos': 'United States',
  'honduras': 'Honduras',
  'servia': 'Serbia',
  'jamaica': 'Jamaica',
  'sudao': 'Sudan',
  'polonia': 'Poland',
  'costa do marfim': 'Ivory Coast',
  'tanzania': 'Tanzania',
  'republica tcheca': 'Czech Republic',
  'rd congo': 'DR Congo',
  'senegal': 'Senegal',
  'austria': 'Austria',
  'angola': 'Angola',
  'gana': 'Ghana',
  'ira': 'Iran',
  'iraque': 'Iraq',
  'nigeria': 'Nigeria',
  'costa rica': 'Costa Rica',
  'el salvador': 'El Salvador',
  'uzbequistao': 'Uzbekistan',
  'tailandia': 'Thailand',
  'india': 'India',
  'bahrein': 'Bahrain',
  'panama': 'Panama',
  'guatemala': 'Guatemala',
  'emirados arabes unidos': 'United Arab Emirates',
  'mexico': 'Mexico',
  'catar': 'Qatar',
  'egito': 'Egypt',
  'argelia': 'Algeria',
  'tunisia': 'Tunisia',
  'africa do sul': 'South Africa',
  'mocambique': 'Mozambique',
  'mali': 'Mali',
  'camaroes': 'Cameroon',
  'marrocos': 'Morocco',
  'canada': 'Canada',
  'nicaragua': 'Nicaragua',
  'haiti': 'Haiti',
  'belize': 'Belize',
  'republica dominicana': 'Dominican Republic',
  'trinidad e tobago': 'Trinidad and Tobago',
  'suriname': 'Suriname',
  'romenia': 'Romania',
  'chipre': 'Cyprus',
  'moldavia': 'Moldova',
  'azerbaijao': 'Azerbaijan',
  'letonia': 'Latvia',
  'lituania': 'Lithuania',
  'eslovenia': 'Slovenia',
  'pais de gales': 'Wales',
};

const COUNTRY_CHECK_TOKENS = {
  'estados unidos': ['united states', 'american', 'usa', 'usl', 'mls', 'nwsl'],
  'honduras': ['honduras', 'honduran'],
  'servia': ['serbia', 'serbian'],
  'jamaica': ['jamaica', 'jamaican'],
  'sudao': ['sudan', 'sudanese'],
  'polonia': ['poland', 'polish'],
  'costa do marfim': ['ivory coast', 'ivorian', 'cote d'],
  'tanzania': ['tanzania', 'tanzanian'],
  'republica tcheca': ['czech', 'czechia', 'bohemia', 'moravia'],
  'rd congo': ['congo', 'congolese', 'kinshasa', 'lubumbashi'],
  'senegal': ['senegal', 'senegalese'],
  'austria': ['austria', 'austrian'],
  'angola': ['angola', 'angolan'],
  'gana': ['ghana', 'ghanaian'],
  'ira': ['iran', 'iranian', 'persian'],
  'iraque': ['iraq', 'iraqi'],
  'nigeria': ['nigeria', 'nigerian'],
  'costa rica': ['costa rica', 'costa rican'],
  'el salvador': ['el salvador', 'salvadoran'],
  'uzbequistao': ['uzbekistan', 'uzbek'],
  'tailandia': ['thailand', 'thai'],
  'india': ['india', 'indian'],
  'bahrein': ['bahrain', 'bahraini'],
  'panama': ['panama', 'panamanian'],
  'guatemala': ['guatemala', 'guatemalan'],
  'emirados arabes unidos': ['arab emirates', 'emirati', 'dubai', 'abu dhabi', 'uae'],
  'mexico': ['mexico', 'mexican'],
  'catar': ['qatar', 'qatari', 'doha'],
  'egito': ['egypt', 'egyptian', 'cairo', 'alexandria'],
  'argelia': ['algeria', 'algerian', 'algiers'],
  'tunisia': ['tunisia', 'tunisian', 'tunis'],
  'africa do sul': ['south africa', 'south african'],
  'mocambique': ['mozambique', 'mozambican', 'maputo'],
  'mali': ['mali', 'malian', 'bamako'],
  'camaroes': ['cameroon', 'cameroonian'],
  'marrocos': ['morocco', 'moroccan', 'casablanca', 'rabat'],
  'canada': ['canada', 'canadian'],
  'nicaragua': ['nicaragua', 'nicaraguan'],
  'haiti': ['haiti', 'haitian'],
  'belize': ['belize', 'belizean'],
  'republica dominicana': ['dominican'],
  'trinidad e tobago': ['trinidad', 'tobago'],
  'suriname': ['suriname', 'surinamese'],
  'romenia': ['romania', 'romanian'],
  'chipre': ['cyprus', 'cypriot'],
  'moldavia': ['moldova', 'moldovan', 'transnistria'],
  'azerbaijao': ['azerbaijan', 'azerbaijani'],
  'letonia': ['latvia', 'latvian', 'riga'],
  'lituania': ['lithuania', 'lithuanian', 'vilnius'],
  'eslovenia': ['slovenia', 'slovenian'],
  'pais de gales': ['wales', 'welsh', 'cymru'],
};

const BAD_FILE_RE = /(flag_of_|_flag\.|soccer_ball|football_ball|placeholder|no_image|default_logo|silhouette|blank_|ambox|commons-logo|wikipedia-logo|disambig|map_of_|location_map|stadium|arena|ground|kit_|jersey|shirt|uniform|trophy|cup_icon|replace_this_image|question_mark|no_logo|image_needed|pending|missing)/i;
const BAD_URL_RE = /(flag_of_|_flag\.|soccer_ball|football_ball|placeholder|no_image|default_logo|silhouette|blank_|ambox|commons-logo|wikipedia-logo|disambig|map_of_|location_map|stadium|arena|kit_|jersey|shirt|uniform|trophy|cup_icon|default-team-logo)/i;

function isValidLogoUrl(u) {
  if (!u || typeof u !== 'string') return false;
  if (!/^https:\/\//i.test(u)) return false;
  if (BAD_URL_RE.test(u)) return false;
  if (!/\.(png|svg|jpg|jpeg|webp)(\?|$)/i.test(u)) return false;
  return true;
}

function cleanWikiUrl(u) {
  return u ? u.split('?')[0] : u;
}

const HEADERS = {
  'User-Agent': 'PatoFootCrestUpdater/1.0 (https://patofoot.app; contact@patofoot.app)',
};

async function fetchJsonWithRetry(url, retries = 3) {
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(10000) });
      if (r.status === 429 || r.status >= 500) {
        await new Promise(res => setTimeout(res, 600 * (i + 1)));
        continue;
      }
      if (!r.ok) return null;
      return await r.json();
    } catch {
      if (i === retries) return null;
      await new Promise(res => setTimeout(res, 400 * (i + 1)));
    }
  }
  return null;
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= items.length) return;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

const found = {}; // clubId -> { url, source, matchedName }

// ============ PASS 1: ESPN BULK (?limit=500) ============
console.log('--- PASS 1: ESPN Bulk (?limit=500) ---');
const ESPN_LEAGUES = [
  ['crc.1', 'Costa Rica'], ['hon.1', 'Honduras'], ['pan.1', 'Panamá'],
  ['slv.1', 'El Salvador'], ['gua.1', 'Guatemala'], ['jam.1', 'Jamaica'],
  ['nic.1', 'Nicarágua'], ['dom.1', 'República Dominicana'],
  ['usa.1', 'Estados Unidos'], ['usa.open', 'Estados Unidos'],
  ['usa.usl.1', 'Estados Unidos'], ['usa.usl.c', 'Estados Unidos'],
  ['usa.usl.l1', 'Estados Unidos'], ['usa.nwsl', 'Estados Unidos'],
  ['usa.usl.super', 'Estados Unidos'],
  ['mex.1', 'México'], ['mex.2', 'México'], ['can.1', 'Canadá'],
  ['pol.1', 'Polônia'], ['pol.2', 'Polônia'], ['cze.1', 'República Tcheca'],
  ['aut.1', 'Áustria'], ['aut.2', 'Áustria'], ['srb.1', 'Sérvia'],
  ['rou.1', 'Romênia'], ['cyp.1', 'Chipre'], ['mda.1', 'Moldávia'],
  ['aze.1', 'Azerbaijão'], ['lva.1', 'Letônia'], ['ltu.1', 'Lituânia'],
  ['svn.1', 'Eslovênia'], ['wal.1', 'País de Gales'],
  ['uae.1', 'Emirados Árabes Unidos'], ['qat.1', 'Catar'], ['irn.1', 'Irã'],
  ['irq.1', 'Iraque'], ['uzb.1', 'Uzbequistão'], ['tha.1', 'Tailândia'],
  ['ind.1', 'Índia'], ['ind.2', 'Índia'], ['bhr.1', 'Bahrein'],
  ['egy.1', 'Egito'], ['mar.1', 'Marrocos'], ['rsa.1', 'África do Sul'],
  ['alg.1', 'Argélia'], ['tun.1', 'Tunísia'], ['nga.1', 'Nigéria'],
  ['gha.1', 'Gana'], ['tan.1', 'Tanzânia'], ['sen.1', 'Senegal'],
  ['civ.1', 'Costa do Marfim'], ['ang.1', 'Angola'], ['cmr.1', 'Camarões'],
  ['cod.1', 'RD Congo'], ['mli.1', 'Mali'], ['moz.1', 'Moçambique'], ['sdn.1', 'Sudão'],
  ['uefa.champions', ''], ['uefa.europa', ''], ['uefa.europa.conf', ''],
  ['concacaf.champions', ''], ['concacaf.leagues.cup', ''],
  ['concacaf.central.american.cup', ''], ['concacaf.caribbean.cup', ''],
  ['afc.champions', ''], ['afc.cup', ''], ['afc.champions.two', ''],
  ['caf.champions', ''], ['caf.confed', ''],
  ['fifa.cwc', ''], ['fifa.intercontinental', ''],
];

const espnTeams = [];
let activeLeagues = 0;
await runPool(ESPN_LEAGUES, 10, async ([slug, country]) => {
  const data = await fetchJsonWithRetry(
    `https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/teams?limit=500`,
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
console.log(`ESPN active leagues: ${activeLeagues}, teams: ${espnTeams.length}`);

for (const club of missing) {
  let best = null;
  let bestScore = 0;
  for (const t of espnTeams) {
    if (t.country && club.country && norm(t.country) !== norm(club.country)) continue;
    const s = Math.max(
      nameScore(club.name, t.displayName),
      nameScore(club.name, t.shortName),
      club.shortName ? nameScore(club.shortName, t.displayName) : 0
    );
    const minReq = t.country ? 0.78 : 0.90;
    if (s >= minReq && s > bestScore) {
      bestScore = s;
      best = t;
    }
  }
  if (best) {
    found[club.id] = { url: best.logo, source: `espn:${best.slug}`, matchedName: best.displayName };
  }
}
console.log(`After PASS 1 (ESPN): ${Object.keys(found).length}/${missing.length}`);

// ============ PASS 2: WIKIPEDIA (EN, then FR/PT/ES/DE/PL/CS fallback) ============
function extractInfoboxImage(wikitext) {
  if (!wikitext) return null;
  // Must be a football/soccer/sports club article
  const hasClubInfobox = /\{\{\s*infobox\s+(?:football|soccer|futebol|fútbol|club\s+de\s+football|sport|sports|fußball)/i.test(wikitext);
  if (!hasClubInfobox) return null;

  const patterns = [
    /\|\s*image\s*=\s*([^\n|{}<>]+)/i,
    /\|\s*logo\s*=\s*([^\n|{}<>]+)/i,
    /\|\s*crest\s*=\s*([^\n|{}<>]+)/i,
    /\|\s*escudo\s*=\s*([^\n|{}<>]+)/i,
    /\|\s*blason\s*=\s*([^\n|{}<>]+)/i,
    /\|\s*wappen\s*=\s*([^\n|{}<>]+)/i,
  ];
  for (const re of patterns) {
    const m = wikitext.match(re);
    if (!m) continue;
    let file = m[1].trim();
    // Strip [[File:...|...]] wrappers or comments
    file = file.replace(/<!--[\s\S]*?-->/g, '').trim();
    const wikiFileMatch = file.match(/\[\[\s*(?:File|Image|Arquivo|Imagem|Fichier|Archivo|Datei)\s*:\s*([^\]|]+)/i);
    if (wikiFileMatch) file = wikiFileMatch[1].trim();
    file = file.replace(/^(?:File|Image|Arquivo|Imagem|Fichier|Archivo|Datei)\s*:\s*/i, '').trim();
    // Strip size suffix if any
    file = file.replace(/\|.*$/, '').trim();
    if (!file) continue;
    if (!/\.(svg|png|jpg|jpeg|webp)$/i.test(file)) continue;
    if (BAD_FILE_RE.test(file)) continue;
    return file;
  }
  return null;
}

async function resolveWikiLang(lang, clubsToSearch) {
  const apiBase = `https://${lang}.wikipedia.org/w/api.php`;
  const titleByClubId = new Map();

  // Step A: Search Wikipedia for each club
  await runPool(clubsToSearch, 5, async (club) => {
    const enCountry = COUNTRY_EN[norm(club.country)] || club.country;
    const clubCore = club.name.replace(/\([^)]*\)/g, '').trim();
    const q =
      lang === 'en'
        ? `${clubCore} ${enCountry}`
        : `${clubCore} ${club.country}`;
    const url = `${apiBase}?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&srlimit=5`;
    const data = await fetchJsonWithRetry(url, 2);
    const hits = data?.query?.search || [];
    if (hits.length === 0) return;

    const cTokens = COUNTRY_CHECK_TOKENS[norm(club.country)] || [];
    let best = null;
    let bestScore = 0;

    for (const h of hits) {
      const title = h.title || '';
      const titleLower = title.toLowerCase();
      if (/\b(season|derby|stadium|arena|cup final|league table|list of|women's|feminino|féminin|frauen|u19|u20|u21|u23|reserve|reserves)\b/i.test(titleLower)) {
        if (!/(women|fem|ii\b|b\b)/i.test(club.name)) continue;
      }
      // Exclude obvious youth/women/second-team pages unless club itself matches
      if (/\s(B|II|W|Women|Féminin|Feminino)$/.test(title) && !/\s(B|II|W|Women|Féminin|Feminino)$/.test(club.name)) {
        continue;
      }
      const snippetNorm = norm((h.snippet || '').replace(/<[^>]+>/g, ' ') + ' ' + title);
      const s = nameScore(club.name, title);
      if (s < 0.62) continue;

      const isFootball = /(football|soccer|futebol|futbol|fußball|fc|sc|club|clube|league|liga|premier|division|champions|ekstraklasa|bundesliga|superliga)/i.test(snippetNorm);
      if (!isFootball) continue;

      const hasCountryHint = cTokens.length === 0 || cTokens.some(tk => snippetNorm.includes(tk));
      const score = s + (hasCountryHint ? 0.12 : -0.18);
      if (score >= 0.68 && score > bestScore) {
        bestScore = score;
        best = title;
      }
    }
    if (best) titleByClubId.set(club.id, best);
  });

  if (titleByClubId.size === 0) return 0;

  // Step B: Batch fetch infobox wikitext (40 titles per request)
  const entries = Array.from(titleByClubId.entries());
  const fileByClubId = new Map();
  const titleChunks = [];
  for (let i = 0; i < entries.length; i += 40) {
    titleChunks.push(entries.slice(i, i + 40));
  }

  for (const chunk of titleChunks) {
    const uniqueTitles = Array.from(new Set(chunk.map(([, t]) => t)));
    const url = `${apiBase}?action=query&titles=${encodeURIComponent(uniqueTitles.join('|'))}&prop=revisions&rvprop=content&rvsection=0&format=json&redirects=1`;
    const data = await fetchJsonWithRetry(url, 2);
    if (!data?.query?.pages) continue;

    // Build redirect + normalize map
    const normMap = new Map();
    for (const n of data.query.normalized || []) normMap.set(n.from, n.to);
    const redirMap = new Map();
    for (const r of data.query.redirects || []) redirMap.set(r.from, r.to);

    const fileByTitle = new Map();
    for (const p of Object.values(data.query.pages)) {
      const txt = p?.revisions?.[0]?.['*'] || '';
      const f = extractInfoboxImage(txt);
      if (f) fileByTitle.set(p.title, f);
    }

    for (const [clubId, origTitle] of chunk) {
      let cur = normMap.get(origTitle) || origTitle;
      cur = redirMap.get(cur) || cur;
      const f = fileByTitle.get(cur) || fileByTitle.get(origTitle);
      if (f) fileByClubId.set(clubId, f);
    }
  }

  if (fileByClubId.size === 0) return 0;

  // Step C: Batch fetch actual upload.wikimedia.org URLs (45 files per request)
  const fileEntries = Array.from(fileByClubId.entries());
  const fileUrlMap = new Map();
  const uniqueFiles = Array.from(new Set(fileEntries.map(([, f]) => f)));

  for (let i = 0; i < uniqueFiles.length; i += 45) {
    const batch = uniqueFiles.slice(i, i + 45).map(f => `File:${f}`);
    const url = `${apiBase}?action=query&titles=${encodeURIComponent(batch.join('|'))}&prop=imageinfo&iiprop=url|mime|size&format=json`;
    const data = await fetchJsonWithRetry(url, 2);
    if (!data?.query?.pages) continue;

    const normMap = new Map();
    for (const n of data.query.normalized || []) normMap.set(n.from, n.to);

    for (const p of Object.values(data.query.pages)) {
      const ii = p?.imageinfo?.[0];
      if (!ii?.url) continue;
      if (ii.mime && !/^image\/(svg\+xml|png|jpeg|webp)$/i.test(ii.mime)) continue;
      const cleaned = cleanWikiUrl(ii.url);
      if (!isValidLogoUrl(cleaned)) continue;
      fileUrlMap.set(p.title, cleaned);
    }
    // Map normalized titles back
    for (const [from, to] of normMap.entries()) {
      if (fileUrlMap.has(to)) fileUrlMap.set(from, fileUrlMap.get(to));
    }
  }

  let added = 0;
  for (const [clubId, file] of fileEntries) {
    const imgUrl = fileUrlMap.get(`File:${file}`) || fileUrlMap.get(`File:${file.replace(/_/g, ' ')}`);
    if (imgUrl && !found[clubId]) {
      found[clubId] = {
        url: imgUrl,
        source: `wiki:${lang}`,
        matchedName: titleByClubId.get(clubId),
      };
      added++;
    }
  }
  return added;
}

console.log('--- PASS 2: English Wikipedia Infobox ---');
const remEn = missing.filter(c => !found[c.id]);
const addedEn = await resolveWikiLang('en', remEn);
console.log(`Wiki EN added: ${addedEn} -> Total: ${Object.keys(found).length}/${missing.length}`);

// Secondary Wikipedia languages for remaining clubs
const langPasses = [
  ['fr', (c) => ['Costa do Marfim', 'Senegal', 'Mali', 'Camarões', 'RD Congo', 'Argélia', 'Tunísia', 'Marrocos', 'Haiti'].includes(c.country)],
  ['pt', (c) => ['Angola', 'Moçambique', 'Estados Unidos', 'México'].includes(c.country)],
  ['es', (c) => ['Costa Rica', 'Honduras', 'Panamá', 'El Salvador', 'Guatemala', 'Nicarágua', 'República Dominicana', 'México'].includes(c.country)],
  ['pl', (c) => c.country === 'Polônia'],
  ['cs', (c) => c.country === 'República Tcheca'],
  ['de', (c) => c.country === 'Áustria'],
  ['sr', (c) => c.country === 'Sérvia'],
];

for (const [lang, pred] of langPasses) {
  const pool = missing.filter(c => !found[c.id] && pred(c));
  if (pool.length === 0) continue;
  const added = await resolveWikiLang(lang, pool);
  console.log(`Wiki ${lang.toUpperCase()} (${pool.length} candidates) added: ${added} -> Total: ${Object.keys(found).length}/${missing.length}`);
}

fs.writeFileSync('/tmp/found_crests_v2.json', JSON.stringify(found, null, 2));
const stillMissing = missing.filter(c => !found[c.id]);
fs.writeFileSync('/tmp/still_missing_v2.json', JSON.stringify(stillMissing, null, 2));
console.log(`DONE! Found: ${Object.keys(found).length}/${missing.length} | Still missing: ${stillMissing.length}`);
console.log('By source:', Object.values(found).reduce((acc, v) => {
  const k = v.source.split(':')[0];
  acc[k] = (acc[k] || 0) + 1;
  return acc;
}, {}));
