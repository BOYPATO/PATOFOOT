import fs from 'node:fs';

const existing = JSON.parse(fs.readFileSync('/tmp/merged_crests_v4.json', 'utf8'));
const still = JSON.parse(fs.readFileSync('/tmp/still_v5.json', 'utf8'));
const found = { ...existing };

function norm(s) {
  return (s || '')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/đ/g, 'd')
    .replace(/ø/g, 'o')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP = new Set([
  'fc','sc','ac','cd','ca','cs','cf','fk','sk','nk','ks','zk','club','clube',
  'de','da','do','dos','das','la','el','al','as','the','sport','sports','sporting',
  'athletic','atletico','united','city','town','real','deportivo','municipal',
  'nacional','association','football','futbol','soccer','sd','ud','rc','sv','us',
  'ss','fa','sa','ad','csd','scc','csa','ec','afc','of','st','saint','csc','cr','js','mc','es','gd',
]);

function tokens(s) {
  const raw = norm(s).split(' ').filter(Boolean);
  const f = raw.filter(t => t.length >= 2 && !STOP.has(t));
  return f.length ? f : raw;
}

function nameScore(a, b) {
  const na = norm(a.replace(/\([^)]*\)/g, ''));
  const nb = norm(b.replace(/\([^)]*\)/g, ''));
  if (!na || !nb) return 0;
  if (na === nb) return 1.0;
  const ca = tokens(na).join(' ');
  const cb = tokens(nb).join(' ');
  if (ca && cb && ca === cb) return 0.95;
  if (ca.length >= 3 && cb.length >= 3 && (nb.includes(ca) || na.includes(cb))) {
    const ratio = Math.min(ca.length, cb.length) / Math.max(ca.length, cb.length);
    if (ratio >= 0.45) return 0.78 + ratio * 0.16;
  }
  const ta = new Set(tokens(na));
  const tb = new Set(tokens(nb));
  let inter = 0;
  for (const x of ta) if (tb.has(x)) inter++;
  if (!inter) return 0;
  const cov = inter / Math.min(ta.size, tb.size);
  const jac = inter / new Set([...ta, ...tb]).size;
  return jac * 0.65 + cov * 0.35;
}

const COUNTRY_ALIASES = {
  'estados unidos': ['united states', 'usa'],
  'servia': ['serbia'], 'sudao': ['sudan'], 'tanzania': ['tanzania'],
  'costa do marfim': ['ivory coast', 'cote d ivoire', 'cote divoire'],
  'polonia': ['poland'], 'ira': ['iran'], 'rd congo': ['dr congo', 'congo', 'democratic republic'],
  'jamaica': ['jamaica'], 'bahrein': ['bahrain'], 'angola': ['angola'],
  'honduras': ['honduras'], 'panama': ['panama'], 'egito': ['egypt'],
  'senegal': ['senegal'], 'gana': ['ghana'], 'republica tcheca': ['czech'],
  'camaroes': ['cameroon'], 'costa rica': ['costa rica'], 'tunisia': ['tunisia'],
  'nigeria': ['nigeria'], 'africa do sul': ['south africa'], 'mocambique': ['mozambique'],
  'austria': ['austria'], 'marrocos': ['morocco'], 'mali': ['mali'],
  'uzbequistao': ['uzbekistan'], 'tailandia': ['thailand'], 'iraque': ['iraq'],
  'india': ['india'], 'el salvador': ['el salvador'], 'argelia': ['algeria'],
  'guatemala': ['guatemala'], 'belize': ['belize'],
  'trinidad e tobago': ['trinidad', 'tobago'], 'suriname': ['suriname'], 'canada': ['canada'],
};

function countryOk(ptC, enC) {
  if (!enC) return true;
  const np = norm(ptC);
  const ne = norm(enC);
  const aliases = COUNTRY_ALIASES[np] || [np];
  return aliases.some(a => ne.includes(a) || a.includes(ne));
}

const WIKI_HEADERS = {
  'User-Agent': 'PatoFootCrestUpdater/3.0 (https://patofoot.app; contact@patofoot.app)',
};

// 1. Direct verified additions for known European clubs (ESPN + Wikimedia exact file lookup)
found['eu_aut_rap'] = {
  url: 'https://a.espncdn.com/i/teamlogos/soccer/500/519.png',
  source: 'espn:aut.1',
  matchedName: 'Rapid Vienna',
};
found['eu_aut2_rapid_ii'] = {
  url: 'https://a.espncdn.com/i/teamlogos/soccer/500/519.png',
  source: 'espn:aut.1',
  matchedName: 'Rapid Vienna (II)',
};
found['eu_aut_fak'] = {
  url: 'https://a.espncdn.com/i/teamlogos/soccer/500/1382.png',
  source: 'espn:aut.1',
  matchedName: 'Austria Vienna',
};
found['eu_aut2_young_violets'] = {
  url: 'https://a.espncdn.com/i/teamlogos/soccer/500/1382.png',
  source: 'espn:aut.1',
  matchedName: 'Austria Vienna (Young Violets)',
};

// Resolve exact Wikimedia URLs for specific known files
const EXACT_WIKI_FILES = [
  ['eu_srb2_tsc', 'en', 'TSC Bačka Topola'],
  ['eu_srb2_javor', 'en', 'FK Javor Ivanjica'],
  ['eu_aut2_bregenz', 'en', 'Schwarz-Weiß Bregenz'],
  ['eu_cze2_ceska_lipa', 'en', 'FK Arsenal Česká Lípa'],
  ['eu_cze2_kromeriz', 'en', 'SK Hanácká Slavia Kroměříž'],
  ['wl_bhr_man', 'en', 'Manama Club'],
  ['wl_bhr_bah', 'en', 'Bahrain SC'],
  ['wl_irn_cha', 'en', 'Chadormalu SC'],
  ['wl_uzb_bux', 'en', 'FK Buxoro'],
  ['wl_uzb_xor', 'en', 'Xorazm FK Urganch'],
  ['wl_pan_ume', 'en', 'UMECIT FC'],
  ['wl_pan_ver', 'en', 'Veraguas United FC'],
  ['wl_pan_uco', 'es', 'Unión Coclé'],
  ['wl_cesp_map', 'en', 'Maple Club'],
];

async function resolveWikiExact(clubId, lang, title) {
  const api = `https://${lang}.wikipedia.org/w/api.php`;
  try {
    const rd = await fetch(
      `${api}?action=query&titles=${encodeURIComponent(title)}&prop=revisions&rvprop=content&rvsection=0&format=json&redirects=1`,
      { headers: WIKI_HEADERS, signal: AbortSignal.timeout(10000) }
    );
    if (!rd.ok) return;
    const rj = await rd.json();
    const page = Object.values(rj?.query?.pages || {})[0];
    if (!page || page.missing !== undefined) return;
    const txt = page.revisions?.[0]?.['*'] || '';
    const m = txt.match(/^\s*\|\s*(?:image|logo|crest|escudo|blason|wappen)\s*=\s*(.+)$/im);
    if (!m) return;
    let file = m[1].replace(/<!--[\s\S]*?-->/g, '').trim();
    const wm = file.match(/\[\[\s*(?:File|Image|Arquivo|Imagem|Fichier|Archivo)\s*:\s*([^\]|]+)/i);
    if (wm) file = wm[1].trim();
    file = file.replace(/^(?:File|Image|Arquivo|Imagem|Fichier|Archivo)\s*:\s*/i, '').replace(/\|.*$/, '').trim();
    if (!/\.(svg|png|jpg|jpeg|webp)$/i.test(file)) return;
    const ii = await fetch(
      `${api}?action=query&titles=${encodeURIComponent('File:' + file)}&prop=imageinfo&iiprop=url|mime&format=json`,
      { headers: WIKI_HEADERS, signal: AbortSignal.timeout(10000) }
    );
    if (!ii.ok) return;
    const ij = await ii.json();
    const fp = Object.values(ij?.query?.pages || {})[0];
    const url = fp?.imageinfo?.[0]?.url?.split('?')[0];
    if (url && /^https:\/\//i.test(url)) {
      found[clubId] = { url, source: `wiki:${lang}:exact`, matchedName: page.title };
      console.log('EXACT:', clubId, '=>', url);
    }
  } catch (e) {
    console.log('EXACT ERR:', clubId, e.message);
  }
}

for (const [id, lang, title] of EXACT_WIKI_FILES) {
  await resolveWikiExact(id, lang, title);
  await new Promise(r => setTimeout(r, 250));
}

// 2. Polite TheSportsDB pass for all remaining clubs (key 123, 1 req at a time, 280ms delay)
const rem = still.filter(c => !found[c.id]);
console.log(`--- TheSportsDB polite pass (${rem.length} remaining) ---`);
let tsdbAdded = 0;
let consec429 = 0;

for (let i = 0; i < rem.length; i++) {
  const club = rem[i];
  const core = club.name
    .replace(/\([^)]*\)/g, '')
    .replace(/\b(F\.?C\.?|S\.?C\.?|A\.?C\.?|C\.?D\.?|C\.?A\.?|C\.?S\.?|F\.?K\.?|S\.?K\.?|N\.?K\.?|S\.?C\.?C\.?|C\.?S\.?D\.?|A\.?D\.?|F\.?A\.?)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const query = core.length >= 4 ? core : club.name;
  try {
    const r = await fetch(
      `https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=${encodeURIComponent(query)}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (r.status === 429) {
      consec429++;
      if (consec429 >= 5) {
        console.log(`TSDB hit 5 consecutive 429s at ${i}/${rem.length}, stopping TSDB early.`);
        break;
      }
      await new Promise(res => setTimeout(res, 2500));
      i--;
      continue;
    }
    consec429 = 0;
    if (r.ok) {
      const data = await r.json();
      const teams = data?.teams || [];
      let best = null;
      let bestScore = 0;
      for (const t of teams) {
        if (t.strSport !== 'Soccer' || !t.strBadge) continue;
        if (!countryOk(club.country, t.strCountry)) continue;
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
        tsdbAdded++;
      }
    }
  } catch {}
  await new Promise(res => setTimeout(res, 450));
}

console.log(`TSDB added: ${tsdbAdded}`);

// Save results
fs.writeFileSync('/tmp/merged_crests_v5.json', JSON.stringify(found, null, 2));
const allOrig = JSON.parse(fs.readFileSync('/tmp/missing_clubs.json', 'utf8'));
const stillFinal = allOrig.filter(c => !found[c.id]);
fs.writeFileSync('/tmp/still_v6.json', JSON.stringify(stillFinal, null, 2));
console.log(`TOTAL FOUND: ${Object.keys(found).length}/${allOrig.length} | STILL MISSING: ${stillFinal.length}`);
const byC = {};
for (const c of stillFinal) byC[c.country] = (byC[c.country] || 0) + 1;
console.log('Still missing by country:', Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+':'+v).join(', '));
