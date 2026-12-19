import fs from 'node:fs';

const missing = JSON.parse(fs.readFileSync('/tmp/still_v4.json', 'utf8'));
const existing = JSON.parse(fs.readFileSync('/tmp/merged_crests_v3.json', 'utf8'));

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

const STOP = new Set([
  'fc','sc','ac','cd','ca','cs','cf','fk','sk','nk','ks','zk','tsg','club','clube',
  'de','da','do','dos','das','la','el','al','as','the','sport','sports','sporting',
  'athletic','atletico','atletica','united','city','town','real','deportivo',
  'deportiva','municipal','nacional','sociedad','association','football','futbol',
  'soccer','calcio','sd','ud','rc','sv','us','ss','bk','if','ok','bsc','wsc','gks',
  'mks','rks','lks','zks','kks','mzks','ts','cwks','rts','sp','ssc','fa','sa','ad',
  'csd','scc','csa','ec','afc','of','st','saint','santo','esporte','uniao','union',
  'futebol','desportivo','ofk','pfk','gfk','mfk','tfk','hsk','ask','tsk','usv','fsv',
  'tsv','kfc','bfc','cfc','dfc','rfc','wfc','sfc','ufc','ifk','oc','js','cr','mc','es',
  'gd','asc','usc','usm','jsm','csf','aso','csc','crb',
]);

function expandAliases(s) {
  return norm(s)
    .replace(/\bwarszawa\b/g, 'warsaw')
    .replace(/\bkrakow\b/g, 'cracow')
    .replace(/\bwien\b/g, 'vienna')
    .replace(/\bpraha\b/g, 'prague')
    .replace(/\bbeograd\b/g, 'belgrade')
    .replace(/\bplzen\b/g, 'pilsen')
    .replace(/\bzvezda\b/g, 'star');
}

function tokens(s) {
  const raw = expandAliases(s).split(' ').filter(Boolean);
  const f = raw.filter(t => t.length >= 2 && !STOP.has(t));
  return f.length ? f : raw;
}

function nameScore(target, candidate) {
  const nt = expandAliases(target);
  const nc = expandAliases(candidate.replace(/\([^)]*\)/g, ''));
  if (!nt || !nc) return 0;
  if (nt === nc) return 1.0;
  const ct = tokens(nt).join(' ');
  const cc = tokens(nc).join(' ');
  if (ct && cc && ct === cc) return 0.96;
  if (ct.length >= 3 && cc.length >= 3) {
    if (nc.includes(ct) || nt.includes(cc)) {
      const ratio = Math.min(ct.length, cc.length) / Math.max(ct.length, cc.length);
      if (ratio >= 0.40) return 0.78 + ratio * 0.16;
    }
  }
  const ta = new Set(tokens(nt));
  const tb = new Set(tokens(nc));
  let inter = 0;
  for (const x of ta) if (tb.has(x)) inter++;
  if (inter === 0) return 0;
  const union = new Set([...ta, ...tb]).size;
  const cov = inter / Math.min(ta.size, tb.size);
  return (inter / union) * 0.65 + cov * 0.35;
}

const COUNTRY_EN = {
  'servia':'Serbia','sudao':'Sudan','tanzania':'Tanzania','costa do marfim':'Ivory Coast',
  'polonia':'Poland','ira':'Iran','rd congo':'DR Congo','jamaica':'Jamaica',
  'bahrein':'Bahrain','angola':'Angola','honduras':'Honduras','panama':'Panama',
  'egito':'Egypt','senegal':'Senegal','gana':'Ghana','republica tcheca':'Czech Republic',
  'camaroes':'Cameroon','costa rica':'Costa Rica','tunisia':'Tunisia','nigeria':'Nigeria',
  'africa do sul':'South Africa','mocambique':'Mozambique','austria':'Austria',
  'marrocos':'Morocco','mali':'Mali','uzbequistao':'Uzbekistan','tailandia':'Thailand',
  'iraque':'Iraq','india':'India','el salvador':'El Salvador','argelia':'Algeria',
  'guatemala':'Guatemala','belize':'Belize','trinidad e tobago':'Trinidad and Tobago',
  'suriname':'Suriname','canada':'Canada',
};

const BAD_FILE_RE = /(flag_of_|_flag\.|soccer_ball|football_ball|placeholder|no_image|default_logo|silhouette|blank_|ambox|commons-logo|wikipedia-logo|disambig|map_of_|location_map|stadium|arena|ground|kit_|jersey|shirt|uniform|trophy|cup_icon|replace_this_image|question_mark|no_logo|image_needed|pending|missing|pictogram|edit-clear|symbol_|star_full|gold_medal|silver_medal|bronze_medal|increase|decrease|steady|up_arrow|down_arrow|red_card|yellow_card|goal\.svg|pen\.svg|sub_|injury|banner|team_photo|panorama|coat_of_arms_of_)/i;

const WIKI_HEADERS = {
  'User-Agent': 'PatoFootCrestUpdater/3.0 (https://patofoot.app; contact@patofoot.app)',
};

async function fetchJson(url, retries = 3) {
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await fetch(url, { headers: WIKI_HEADERS, signal: AbortSignal.timeout(12000) });
      if (r.status === 429 || r.status >= 500) {
        await new Promise(res => setTimeout(res, 1200 * (i + 1)));
        continue;
      }
      if (!r.ok) return null;
      return await r.json();
    } catch {
      if (i === retries) return null;
      await new Promise(res => setTimeout(res, 600 * (i + 1)));
    }
  }
  return null;
}

function extractInfoboxImage(wikitext) {
  if (!wikitext) return null;
  // Require club/team infobox or explicit logo field
  const lines = wikitext.split('\n');
  for (const line of lines) {
    const m = line.match(/^\s*\|\s*(?:image|logo|crest|escudo|blason|wappen|herb|znak|grb|badge|image_name|club_logo|logo_image)\s*=\s*(.+)$/i);
    if (!m) continue;
    let file = m[1].replace(/<!--[\s\S]*?-->/g, '').trim();
    const wm = file.match(/\[\[\s*(?:File|Image|Arquivo|Imagem|Fichier|Archivo|Datei|Plik|Soubor|Датотека|Slika)\s*:\s*([^\]|]+)/i);
    if (wm) file = wm[1].trim();
    file = file.replace(/^(?:File|Image|Arquivo|Imagem|Fichier|Archivo|Datei|Plik|Soubor|Датотека|Slika)\s*:\s*/i, '').trim();
    file = file.replace(/\|.*$/, '').trim();
    file = file.replace(/\}\}.*$/, '').trim();
    if (!file || file.length < 5) continue;
    if (!/\.(svg|png|jpg|jpeg|webp)$/i.test(file)) continue;
    if (BAD_FILE_RE.test(file)) continue;
    return file;
  }
  return null;
}

function pickLogoFromImagesList(images, clubName) {
  if (!images || images.length === 0) return null;
  const logoWordRe = /(logo|crest|badge|emblem|escudo|blason|wappen|herb|grb|znak|seal|shield|ecusson)/i;
  const candidates = [];
  for (const im of images) {
    const file = (im.title || '').replace(/^[^:]+:/, '');
    if (!/\.(svg|png|jpg|jpeg|webp)$/i.test(file)) continue;
    if (BAD_FILE_RE.test(file)) continue;
    const ns = nameScore(clubName, file.replace(/\.(svg|png|jpg|jpeg|webp)$/i, '').replace(/[_-]/g, ' '));
    const hasLogoWord = logoWordRe.test(file);
    if (!hasLogoWord && ns < 0.72) continue;
    const score = (hasLogoWord ? 2.5 : 0) + (/\.svg$/i.test(file) ? 1.0 : /\.png$/i.test(file) ? 0.5 : 0) + ns * 2;
    candidates.push({ file, score });
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.file || null;
}

async function resolveWikiSinglePass(lang, clubs) {
  const api = `https://${lang}.wikipedia.org/w/api.php`;
  const foundHere = {};

  let done = 0;
  async function processClub(club) {
    const core = club.name.replace(/\([^)]*\)/g, '').trim();
    const enC = COUNTRY_EN[norm(club.country)] || '';
    const queries = [core];
    if (lang === 'en' && enC) queries.push(`${core} ${enC} football`);

    let chosenTitle = null;
    for (const q of queries) {
      const sd = await fetchJson(
        `${api}?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&srlimit=4`
      );
      const hits = sd?.query?.search || [];
      for (const h of hits) {
        const title = h.title || '';
        if (/\b(season|derby|stadium|arena|cup final|league table|list of|women's|womens|feminino|féminin|frauen|u19|u20|u21|u23|reserve|reserves|basketball|volleyball|handball|rugby|futsal|cricket|hockey)\b/i.test(title)) {
          continue;
        }
        const s = nameScore(club.name, title);
        const sn = norm((h.snippet || '').replace(/<[^>]+>/g, ' ') + ' ' + title);
        const isSport = /(football|soccer|futebol|futbol|fußball|nogomet|fudbal|pilka|fotbal|fc|sc|fk|nk|sk|club|clube|league|liga|premier|division|superliga|ekstraklasa|girabola|botola|mocambola|npfl|linafoot)/i.test(sn);
        if (!isSport) continue;
        if (s >= 0.60) {
          chosenTitle = title;
          break;
        }
      }
      if (chosenTitle) break;
    }
    if (!chosenTitle) return;

    // Fetch single page section 0 wikitext (never truncated!)
    const rd = await fetchJson(
      `${api}?action=query&titles=${encodeURIComponent(chosenTitle)}&prop=revisions&rvprop=content&rvsection=0&format=json&redirects=1`
    );
    const page = rd?.query?.pages ? Object.values(rd.query.pages)[0] : null;
    if (!page || page.missing !== undefined) return;
    const txt = page.revisions?.[0]?.['*'] || '';
    const isClubPage = /infobox\s+(?:football|soccer|futebol|fútbol|club\s+de\s+football|sport|sports|fußball|klub)/i.test(txt) ||
      /\{\{\s*(?:Infobox football|Infobox soccer|Infobox klub|Infobox Verein|Info\/Clube)/i.test(txt) ||
      /\|\s*(?:ground|stadium|arena|league|manager|head coach|capacity|estadio|stade|stadion)\s*=/i.test(txt);
    if (!isClubPage) return;

    let file = extractInfoboxImage(txt);
    if (!file) {
      const id = await fetchJson(
        `${api}?action=query&titles=${encodeURIComponent(page.title)}&prop=images&imlimit=50&format=json`
      );
      const ip = id?.query?.pages ? Object.values(id.query.pages)[0] : null;
      file = pickLogoFromImagesList(ip?.images, club.name);
    }
    if (!file) return;

    const iinfo = await fetchJson(
      `${api}?action=query&titles=${encodeURIComponent('File:' + file)}&prop=imageinfo&iiprop=url|mime&format=json`
    );
    const fp = iinfo?.query?.pages ? Object.values(iinfo.query.pages)[0] : null;
    const ii = fp?.imageinfo?.[0];
    if (!ii?.url) return;
    if (ii.mime && !/^image\/(svg\+xml|png|jpeg|webp)$/i.test(ii.mime)) return;
    const cleanUrl = ii.url.split('?')[0];
    if (BAD_FILE_RE.test(cleanUrl)) return;

    foundHere[club.id] = { url: cleanUrl, source: `wiki:${lang}`, matchedName: page.title };
    done++;
  }

  let idx = 0;
  async function worker() {
    while (true) {
      const i = idx++;
      if (i >= clubs.length) return;
      await processClub(clubs[i]);
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return foundHere;
}

const found = { ...existing };

console.log(`--- v4 EN Wikipedia single-page pass (${missing.length} clubs) ---`);
const enRes = await resolveWikiSinglePass('en', missing);
Object.assign(found, enRes);
console.log(`EN added: ${Object.keys(enRes).length} | Remaining: ${missing.filter(c => !found[c.id]).length}`);

const langs = [
  ['fr', (c) => ['Costa do Marfim','Senegal','Mali','Camarões','RD Congo','Argélia','Tunísia','Marrocos'].includes(c.country)],
  ['pt', (c) => ['Angola','Moçambique'].includes(c.country)],
  ['es', (c) => ['Costa Rica','Honduras','Panamá','El Salvador','Guatemala'].includes(c.country)],
  ['pl', (c) => c.country === 'Polônia'],
  ['cs', (c) => c.country === 'República Tcheca'],
  ['de', (c) => c.country === 'Áustria'],
  ['sr', (c) => c.country === 'Sérvia'],
];

for (const [lang, pred] of langs) {
  const pool = missing.filter(c => !found[c.id] && pred(c));
  if (pool.length === 0) continue;
  const res = await resolveWikiSinglePass(lang, pool);
  Object.assign(found, res);
  console.log(`${lang.toUpperCase()} (${pool.length}) added: ${Object.keys(res).length} | Remaining: ${missing.filter(c => !found[c.id]).length}`);
}

fs.writeFileSync('/tmp/merged_crests_v4.json', JSON.stringify(found, null, 2));
const allOrig = JSON.parse(fs.readFileSync('/tmp/missing_clubs.json', 'utf8'));
const still = allOrig.filter(c => !found[c.id]);
fs.writeFileSync('/tmp/still_v5.json', JSON.stringify(still, null, 2));
console.log(`TOTAL FOUND: ${Object.keys(found).length}/${allOrig.length} | STILL MISSING: ${still.length}`);
const byC = {};
for (const c of still) byC[c.country] = (byC[c.country] || 0) + 1;
console.log('Still missing by country:', Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+':'+v).join(', '));
