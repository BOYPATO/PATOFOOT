import fs from 'node:fs';

const missing = JSON.parse(fs.readFileSync('/tmp/missing_clubs.json', 'utf8'));

// Normalize strings for reliable matching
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
  'rc', 'sv', 'us', 'as', 'ss', 'bk', 'if', 'ok', 'bsc', 'wsc', 'lask', 'gks',
  'mks', 'rks', 'lks', 'zks', 'kks', 'mzks', 'ts', 'cwks', 'rts', 'sp', 'ssc',
  'fa', 'sa', 'ad', 'csd', 'scc', 'csa', 'ec', 'afc', 'of', 'st', 'saint', 'santo',
  'esporte', 'uniao', 'union', 'independiente', 'america', 'racing', 'inter',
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
  if (ct.length >= 4 && cc.length >= 4) {
    if (ct === cc) return 0.96;
    if (nc.includes(ct) || nt.includes(cc)) {
      const ratio = Math.min(ct.length, cc.length) / Math.max(ct.length, cc.length);
      if (ratio >= 0.55) return 0.8 + ratio * 0.14;
    }
  }

  const ta = new Set(tokens(target));
  const tb = new Set(tokens(candidate));
  let inter = 0;
  for (const x of ta) if (tb.has(x)) inter++;
  if (inter === 0) return 0;
  const union = new Set([...ta, ...tb]).size;
  const jaccard = inter / union;
  const coverage = inter / Math.min(ta.size, tb.size);
  if (coverage === 1 && ta.size <= 2 && tb.size <= 3) return 0.84;
  return jaccard * 0.7 + coverage * 0.3;
}

const COUNTRY_ALIASES = {
  'estados unidos': ['united states', 'usa', 'us'],
  'honduras': ['honduras'],
  'servia': ['serbia', 'servia'],
  'jamaica': ['jamaica'],
  'sudao': ['sudan'],
  'polonia': ['poland'],
  'costa do marfim': ['ivory coast', 'cote d ivoire', 'cote divoire'],
  'tanzania': ['tanzania'],
  'republica tcheca': ['czech republic', 'czechia'],
  'rd congo': ['dr congo', 'democratic republic of the congo', 'congo dr', 'congo'],
  'senegal': ['senegal'],
  'austria': ['austria'],
  'angola': ['angola'],
  'gana': ['ghana'],
  'ira': ['iran'],
  'iraque': ['iraq'],
  'nigeria': ['nigeria'],
  'costa rica': ['costa rica'],
  'el salvador': ['el salvador'],
  'uzbequistao': ['uzbekistan'],
  'tailandia': ['thailand'],
  'india': ['india'],
  'bahrein': ['bahrain'],
  'panama': ['panama'],
  'guatemala': ['guatemala'],
  'emirados arabes unidos': ['united arab emirates', 'uae'],
  'mexico': ['mexico'],
  'catar': ['qatar'],
  'egito': ['egypt'],
  'argelia': ['algeria'],
  'tunisia': ['tunisia'],
  'africa do sul': ['south africa'],
  'mocambique': ['mozambique'],
  'mali': ['mali'],
  'camaroes': ['cameroon'],
  'marrocos': ['morocco'],
  'canada': ['canada'],
  'nicaragua': ['nicaragua'],
  'haiti': ['haiti'],
  'belize': ['belize'],
  'republica dominicana': ['dominican republic'],
  'trinidad e tobago': ['trinidad and tobago', 'trinidad'],
  'suriname': ['suriname'],
  'romenia': ['romania'],
  'chipre': ['cyprus'],
  'moldavia': ['moldova'],
  'azerbaijao': ['azerbaijan'],
  'letonia': ['latvia'],
  'lituania': ['lithuania'],
  'eslovenia': ['slovenia'],
  'pais de gales': ['wales', 'united kingdom'],
};

function countryMatches(ptCountry, enCountry) {
  if (!enCountry) return true;
  const np = norm(ptCountry);
  const ne = norm(enCountry);
  if (!np) return true;
  const aliases = COUNTRY_ALIASES[np] || [np];
  return aliases.some(a => ne.includes(a) || a.includes(ne));
}

// Known bad image substrings (flags, balls, placeholders, icons)
const BAD_URL_RE = /(flag_of_|_flag\.|soccer_ball|football_ball|placeholder|no_image|default_logo|silhouette|blank_|ambox|commons-logo|wikipedia-logo|disambig|map_of_|stadium|arena|kit_|jersey|shirt|uniform|trophy|cup_icon|location_map|coat_of_arms_of_(?!.*fc|.*club))/i;

function isValidLogoUrl(u) {
  if (!u || typeof u !== 'string') return false;
  if (!/^https:\/\//i.test(u)) return false;
  if (BAD_URL_RE.test(u)) return false;
  if (!/\.(png|svg|jpg|jpeg|webp)(\?|$)/i.test(u)) return false;
  return true;
}

function cleanWikiUrl(u) {
  if (!u) return u;
  return u.split('?')[0];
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

const ESPN_LEAGUES = [
  'crc.1', 'hon.1', 'pan.1', 'slv.1', 'gua.1', 'jam.1', 'nic.1', 'dom.1',
  'usa.1', 'usa.open', 'usa.nwsl', 'usa.usl.1', 'usa.usl.c', 'usa.usl.l1',
  'mex.1', 'mex.2', 'can.1', 'concacaf.champions', 'concacaf.leagues.cup',
  'concacaf.central.american.cup', 'concacaf.caribbean.cup',
  'pol.1', 'pol.2', 'cze.1', 'aut.1', 'aut.2', 'srb.1', 'rou.1', 'cyp.1',
  'mda.1', 'aze.1', 'lva.1', 'ltu.1', 'svn.1', 'wal.1',
  'uefa.champions', 'uefa.europa', 'uefa.europa.conf',
  'afc.champions', 'afc.cup', 'ksa.1', 'uae.1', 'qat.1', 'irn.1', 'irq.1',
  'uzb.1', 'tha.1', 'ind.1', 'ind.2', 'bhr.1', 'jpn.1', 'chn.1', 'kor.1',
  'aus.1', 'sgp.1', 'idn.1', 'mys.1', 'vnm.1',
  'caf.champions', 'caf.confed', 'egy.1', 'mar.1', 'rsa.1', 'alg.1', 'tun.1',
  'nga.1', 'gha.1', 'tan.1', 'sen.1', 'civ.1', 'ang.1', 'cmr.1', 'cod.1',
  'mli.1', 'moz.1', 'sdn.1', 'ken.1', 'uga.1', 'zmb.1', 'eth.1',
];

const found = {}; // clubId -> { url, source, matchedName }

// ============ PASS 1: ESPN ============
console.log('--- PASS 1: ESPN Bulk League Fetch ---');
const espnTeamsByLeague = [];
const espnCountryMap = {
  'crc.1': 'Costa Rica', 'hon.1': 'Honduras', 'pan.1': 'Panamá', 'slv.1': 'El Salvador',
  'gua.1': 'Guatemala', 'jam.1': 'Jamaica', 'nic.1': 'Nicarágua', 'dom.1': 'República Dominicana',
  'usa.1': 'Estados Unidos', 'usa.open': 'Estados Unidos', 'usa.usl.1': 'Estados Unidos',
  'usa.usl.c': 'Estados Unidos', 'usa.usl.l1': 'Estados Unidos', 'usa.nwsl': 'Estados Unidos',
  'mex.1': 'México', 'mex.2': 'México', 'can.1': 'Canadá',
  'pol.1': 'Polônia', 'pol.2': 'Polônia', 'cze.1': 'República Tcheca',
  'aut.1': 'Áustria', 'aut.2': 'Áustria', 'srb.1': 'Sérvia',
  'rou.1': 'Romênia', 'cyp.1': 'Chipre', 'mda.1': 'Moldávia',
  'aze.1': 'Azerbaijão', 'lva.1': 'Letônia', 'ltu.1': 'Lituânia',
  'svn.1': 'Eslovênia', 'wal.1': 'País de Gales',
  'uae.1': 'Emirados Árabes Unidos', 'qat.1': 'Catar', 'irn.1': 'Irã',
  'irq.1': 'Iraque', 'uzb.1': 'Uzbequistão', 'tha.1': 'Tailândia',
  'ind.1': 'Índia', 'ind.2': 'Índia', 'bhr.1': 'Bahrein',
  'egy.1': 'Egito', 'mar.1': 'Marrocos', 'rsa.1': 'África do Sul',
  'alg.1': 'Argélia', 'tun.1': 'Tunísia', 'nga.1': 'Nigéria',
  'gha.1': 'Gana', 'tan.1': 'Tanzânia', 'sen.1': 'Senegal',
  'civ.1': 'Costa do Marfim', 'ang.1': 'Angola', 'cmr.1': 'Camarões',
  'cod.1': 'RD Congo', 'mli.1': 'Mali', 'moz.1': 'Moçambique', 'sdn.1': 'Sudão',
};

let activeEspnLeagues = 0;
await runPool(ESPN_LEAGUES, 10, async (slug) => {
  try {
    const r = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/teams`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) return;
    const data = await r.json();
    const list = data?.sports?.[0]?.leagues?.[0]?.teams || [];
    if (list.length === 0) return;
    activeEspnLeagues++;
    for (const item of list) {
      const t = item.team;
      const logo = t?.logos?.[0]?.href;
      if (!logo || !isValidLogoUrl(logo)) continue;
      espnTeamsByLeague.push({
        slug,
        country: espnCountryMap[slug] || '',
        displayName: t.displayName || t.name || '',
        shortName: t.shortDisplayName || '',
        logo,
      });
    }
  } catch {}
});
console.log(`ESPN active leagues: ${activeEspnLeagues}, teams indexed: ${espnTeamsByLeague.length}`);

// Match missing clubs against ESPN pool
for (const club of missing) {
  let best = null;
  let bestScore = 0;
  for (const t of espnTeamsByLeague) {
    // Require matching country when ESPN league is country-specific
    if (t.country && club.country && norm(t.country) !== norm(club.country)) continue;
    const s1 = nameScore(club.name, t.displayName);
    const s2 = nameScore(club.name, t.shortName);
    const s3 = club.shortName ? nameScore(club.shortName, t.displayName) : 0;
    const s = Math.max(s1, s2, s3);
    // Slightly higher threshold if league is international (mixed countries)
    const minReq = t.country ? 0.78 : 0.88;
    if (s >= minReq && s > bestScore) {
      bestScore = s;
      best = t;
    }
  }
  if (best) {
    found[club.id] = { url: best.logo, source: `espn:${best.slug}`, matchedName: best.displayName };
  }
}
console.log(`After PASS 1 (ESPN): ${Object.keys(found).length}/${missing.length} found`);

// ============ PASS 2: TheSportsDB ============
console.log('--- PASS 2: TheSportsDB ---');
const remAfterEspn = missing.filter(c => !found[c.id]);

function searchQueriesForClub(club) {
  const qs = [club.name];
  // Strip common suffixes like "SC", "FC", "SCC", "(Doha)"
  const cleaned = club.name
    .replace(/\([^)]*\)/g, '')
    .replace(/\b(F\.?C\.?|S\.?C\.?|A\.?C\.?|C\.?D\.?|C\.?A\.?|C\.?S\.?|F\.?K\.?|S\.?K\.?|N\.?K\.?|S\.?C\.?C\.?|C\.?S\.?D\.?|A\.?D\.?|F\.?A\.?)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned && cleaned.length >= 4 && norm(cleaned) !== norm(club.name)) {
    qs.push(cleaned);
  }
  return qs;
}

await runPool(remAfterEspn, 4, async (club) => {
  for (const q of searchQueriesForClub(club)) {
    try {
      const r = await fetch(
        `https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=${encodeURIComponent(q)}`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (!r.ok) continue;
      const data = await r.json();
      const teams = data?.teams || [];
      let best = null;
      let bestScore = 0;
      for (const t of teams) {
        if (t.strSport !== 'Soccer') continue;
        if (!t.strBadge || !isValidLogoUrl(t.strBadge)) continue;
        if (!countryMatches(club.country, t.strCountry)) continue;
        const s = Math.max(
          nameScore(club.name, t.strTeam || ''),
          nameScore(club.name, t.strTeamAlternate || '')
        );
        if (s >= 0.72 && s > bestScore) {
          bestScore = s;
          best = t;
        }
      }
      if (best) {
        found[club.id] = { url: best.strBadge, source: 'tsdb', matchedName: best.strTeam };
        break;
      }
    } catch {}
  }
});
console.log(`After PASS 2 (TSDB): ${Object.keys(found).length}/${missing.length} found`);

// ============ PASS 3: English Wikipedia API ============
console.log('--- PASS 3: Wikipedia API ---');
const remAfterTsdb = missing.filter(c => !found[c.id]);

async function wikiLookup(club) {
  const countryAliases = COUNTRY_ALIASES[norm(club.country)] || [club.country];
  const enCountry = countryAliases[0] || '';
  const query = `${club.name} ${enCountry} football`.trim();
  const headers = { 'User-Agent': 'PatoFootCrestUpdater/1.0 (https://patofoot.app)' };

  try {
    const sr = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=4`,
      { headers, signal: AbortSignal.timeout(8000) }
    );
    if (!sr.ok) return null;
    const sdata = await sr.json();
    const hits = sdata?.query?.search || [];
    if (hits.length === 0) return null;

    // Pick best matching hit (must be plausible football club article)
    let bestHit = null;
    let bestScore = 0;
    for (const h of hits) {
      const titleLower = (h.title || '').toLowerCase();
      if (/(season|derby|stadium|arena|championship|league|cup|women|f\.c\.?\s+b\b|\bii\b|u19|u20|u21|u23|women's)/i.test(titleLower)) {
        if (!/(women|b\b|ii\b)/i.test(club.name)) continue;
      }
      const snippet = (h.snippet || '').toLowerCase();
      const s = nameScore(club.name, h.title);
      const isSoccer = /football|soccer|club|f\.c\.|s\.c\.|league|division|premier|liga|champions/i.test(snippet + ' ' + h.title);
      const score = s + (isSoccer ? 0.08 : -0.35);
      if (s >= 0.62 && score > bestScore && isSoccer) {
        bestScore = score;
        bestHit = h;
      }
    }
    if (!bestHit) return null;

    const pr = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&pageids=${bestHit.pageid}&prop=pageimages&format=json&piprop=original`,
      { headers, signal: AbortSignal.timeout(8000) }
    );
    if (!pr.ok) return null;
    const pdata = await pr.json();
    const page = pdata?.query?.pages?.[String(bestHit.pageid)];
    const orig = cleanWikiUrl(page?.original?.source);
    if (orig && isValidLogoUrl(orig)) {
      return { url: orig, source: 'wiki', matchedName: bestHit.title };
    }
  } catch {}
  return null;
}

await runPool(remAfterTsdb, 8, async (club) => {
  const res = await wikiLookup(club);
  if (res) found[club.id] = res;
});
console.log(`After PASS 3 (Wiki): ${Object.keys(found).length}/${missing.length} found`);

fs.writeFileSync('/tmp/found_crests_raw.json', JSON.stringify(found, null, 2));
const stillMissing = missing.filter(c => !found[c.id]);
fs.writeFileSync('/tmp/still_missing.json', JSON.stringify(stillMissing, null, 2));
console.log(`Still missing: ${stillMissing.length}`);
console.log('By source:', Object.values(found).reduce((acc, v) => {
  const k = v.source.split(':')[0];
  acc[k] = (acc[k] || 0) + 1;
  return acc;
}, {}));
