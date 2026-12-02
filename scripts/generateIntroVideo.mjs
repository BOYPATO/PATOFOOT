import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const ROOT = process.cwd();
const OUT_VIDEO = path.join(ROOT, 'public', 'assets', 'patofoot-como-jogar.mp4');
const OUT_POSTER = path.join(ROOT, 'public', 'assets', 'patofoot-como-jogar-poster.jpg');
const IMG_DIR = path.join(ROOT, 'src', 'assets', 'images');

const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 24;
const TOTAL_SEC = 48;

const CHAPTERS = [
  {
    id: 0,
    start: 0,
    duration: 7,
    tag: '01 / 06 · BEM-VINDO AO PATOFOOT',
    bg: path.join(IMG_DIR, 'site_v2_hero_arena_1796247945015.jpg'),
    zoomDir: 'in',
  },
  {
    id: 1,
    start: 7,
    duration: 8,
    tag: '02 / 06 · ESCOLHA OU CRIE SEU CLUBE',
    bg: path.join(IMG_DIR, 'site_spotlight_southamerica_1796222384766.jpg'),
    zoomDir: 'out',
  },
  {
    id: 2,
    start: 15,
    duration: 8,
    tag: '03 / 06 · TÁTICA, TREINOS E MERCADO',
    bg: path.join(IMG_DIR, 'site_v2_tactics_matchday_1796247945754.jpg'),
    zoomDir: 'in',
  },
  {
    id: 3,
    start: 23,
    duration: 10,
    tag: '04 / 06 · MOTOR 2D AO VIVO COM CLIMA E VAR',
    bg: path.join(IMG_DIR, 'site_match_dugout_1795960684887.jpg'),
    zoomDir: 'in',
  },
  {
    id: 4,
    start: 33,
    duration: 8,
    tag: '05 / 06 · COPAS CONTINENTAIS E SELEÇÕES',
    bg: path.join(IMG_DIR, 'site_v2_world_trophy_1796247946923.jpg'),
    zoomDir: 'out',
  },
  {
    id: 5,
    start: 41,
    duration: 7,
    tag: '06 / 06 · COMECE AGORA GRATUITAMENTE',
    bg: path.join(IMG_DIR, 'site_hero_matchnight_1795960684468.jpg'),
    zoomDir: 'in',
  },
];

// Math helpers
const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOutBack = (t) => {
  const x = clamp(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const prog = (localT, start, dur) => clamp((localT - start) / Math.max(0.001, dur));
const fmt = (n) => Number(n).toFixed(2);
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const FONT_DISPLAY = 'Liberation Sans Narrow, Liberation Sans, DejaVu Sans, sans-serif';
const FONT_BODY = 'Liberation Sans, DejaVu Sans, sans-serif';
const FONT_MONO = 'JetBrains Mono, Liberation Mono, DejaVu Sans Mono, monospace';

function renderPatoCrest(cx, cy, scale = 1, opacity = 1) {
  return `
    <g transform="translate(${fmt(cx)}, ${fmt(cy)}) scale(${fmt(scale)})" opacity="${fmt(opacity)}">
      <path d="M 0 -46 L 38 -32 L 34 14 C 30 34 12 45 0 50 C -12 45 -30 34 -34 14 L -38 -32 Z"
            fill="#071510" stroke="#34d399" stroke-width="4" />
      <path d="M 0 -38 L 30 -26 L 27 12 C 23 28 9 37 0 42 C -9 37 -23 28 -27 12 L -30 -26 Z"
            fill="url(#crestGrad)" />
      <path d="M -28 -4 L 28 -4 L 26 8 L -26 8 Z" fill="#060A10" opacity="0.55" />
      <circle cx="0" cy="-14" r="10" fill="#ffffff" />
      <polygon points="0,-20 5,-16 3,-10 -3,-10 -5,-16" fill="#064e3b" />
      <text x="0" y="25" font-family="${FONT_DISPLAY}" font-size="18" font-weight="bold" fill="#fbbf24" text-anchor="middle" letter-spacing="1.5">PF</text>
    </g>
  `;
}

function renderClubBadge(cx, cy, primary, secondary, initials, pattern = 'stripes', size = 28) {
  const s = size / 30;
  let pat = '';
  if (pattern === 'stripes') {
    pat = `
      <rect x="-12" y="-22" width="7" height="44" fill="${secondary}" opacity="0.9"/>
      <rect x="5" y="-22" width="7" height="44" fill="${secondary}" opacity="0.9"/>
    `;
  } else if (pattern === 'sash') {
    pat = `<polygon points="-24,-14 -10,-24 24,14 10,24" fill="${secondary}" opacity="0.92"/>`;
  } else {
    pat = `
      <rect x="-5" y="-24" width="10" height="48" fill="${secondary}" opacity="0.92"/>
      <rect x="-24" y="-5" width="48" height="10" fill="${secondary}" opacity="0.92"/>
    `;
  }
  const clipId = `clip_${Math.round(cx)}_${Math.round(cy)}_${initials}`;
  return `
    <g transform="translate(${fmt(cx)}, ${fmt(cy)}) scale(${fmt(s)})">
      <defs>
        <clipPath id="${clipId}">
          <path d="M 0 -24 L 20 -16 L 18 8 C 15 18 6 24 0 27 C -6 24 -15 18 -18 8 L -20 -16 Z"/>
        </clipPath>
      </defs>
      <path d="M 0 -24 L 20 -16 L 18 8 C 15 18 6 24 0 27 C -6 24 -15 18 -18 8 L -20 -16 Z" fill="${primary}" />
      <g clip-path="url(#${clipId})">${pat}</g>
      <path d="M 0 -24 L 20 -16 L 18 8 C 15 18 6 24 0 27 C -6 24 -15 18 -18 8 L -20 -16 Z" fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2" />
      <rect x="-16" y="-8" width="32" height="16" rx="4" fill="#060A10" fill-opacity="0.78" />
      <text x="0" y="4" font-family="${FONT_MONO}" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">${esc(initials)}</text>
    </g>
  `;
}

function renderChrome(globalT, chapter, localT) {
  const pct = clamp(globalT / TOTAL_SEC);
  const fadeOut = clamp((chapter.duration - localT) / 0.45);
  const fadeIn = clamp(localT / 0.4);
  const alpha = Math.min(fadeIn, fadeOut);
  const barW = WIDTH * pct;

  return `
    <!-- Top Left Broadcast Tag -->
    <g opacity="${fmt(alpha)}">
      <rect x="48" y="34" width="460" height="34" rx="8" fill="#060A10" fill-opacity="0.76" stroke="#34d399" stroke-opacity="0.4" stroke-width="1.5"/>
      <rect x="60" y="45" width="8" height="12" rx="2" fill="#34d399"/>
      <text x="78" y="56" font-family="${FONT_MONO}" font-size="14" font-weight="bold" fill="#a7f3d0" letter-spacing="1.2">${esc(chapter.tag)}</text>
    </g>

    <!-- Top Right Brand Lockup -->
    <g opacity="0.92">
      <rect x="1084" y="34" width="148" height="34" rx="8" fill="#060A10" fill-opacity="0.76" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1"/>
      <circle cx="1104" cy="51" r="6" fill="#34d399"/>
      <text x="1119" y="57" font-family="${FONT_DISPLAY}" font-size="19" font-weight="bold" fill="#ffffff" letter-spacing="1.8">PATOFOOT</text>
    </g>

    <!-- Bottom Progress Bar -->
    <rect x="0" y="${HEIGHT - 6}" width="${WIDTH}" height="6" fill="#0f172a" fill-opacity="0.75"/>
    <rect x="0" y="${HEIGHT - 6}" width="${fmt(barW)}" height="6" fill="url(#emeraldBarGrad)"/>
  `;
}

function renderScene0(localT) {
  const e1 = easeOutCubic(prog(localT, 0.25, 0.7));
  const e2 = easeOutCubic(prog(localT, 0.55, 0.7));
  const e3 = easeOutCubic(prog(localT, 0.9, 0.7));
  const fadeOut = clamp((7 - localT) / 0.5);

  const stats = [
    { val: '1.333', label: 'Clubes reais', sub: 'Com escudos oficiais' },
    { val: '72', label: 'Ligas no mundo', sub: '118 competições totais' },
    { val: '33.466', label: 'Jogadores', sub: 'Elencos + base Sub-20' },
    { val: '48', label: 'Seleções', sub: 'Datas FIFA & Copa' },
  ];

  const statCards = stats
    .map((s, idx) => {
      const p = easeOutCubic(prog(localT, 1.3 + idx * 0.25, 0.65));
      const x = 64 + idx * 292;
      const y = lerp(555, 515, p);
      return `
        <g transform="translate(${fmt(x)}, ${fmt(y)})" opacity="${fmt(p)}">
          <rect width="272" height="122" rx="14" fill="#0B121C" fill-opacity="0.88" stroke="#34d399" stroke-opacity="0.28" stroke-width="1.5"/>
          <text x="22" y="50" font-family="${FONT_MONO}" font-size="38" font-weight="bold" fill="#ffffff">${esc(s.val)}</text>
          <text x="22" y="80" font-family="${FONT_BODY}" font-size="17" font-weight="bold" fill="#34d399">${esc(s.label)}</text>
          <text x="22" y="103" font-family="${FONT_BODY}" font-size="13" fill="#94a3b8">${esc(s.sub)}</text>
        </g>
      `;
    })
    .join('');

  return `
    <g opacity="${fmt(fadeOut)}">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#darkHeroScrim)"/>

      ${renderPatoCrest(114, 198, lerp(0.7, 1.15, easeOutBack(prog(localT, 0.1, 0.8))), e1)}

      <g transform="translate(0, ${fmt(lerp(28, 0, e1))})" opacity="${fmt(e1)}">
        <text x="184" y="182" font-family="${FONT_MONO}" font-size="16" font-weight="bold" fill="#34d399" letter-spacing="2">GUIA RÁPIDO · COMO JOGAR</text>
        <text x="184" y="256" font-family="${FONT_DISPLAY}" font-size="86" font-weight="bold" fill="#ffffff" letter-spacing="1.5">PATOFOOT</text>
      </g>

      <g transform="translate(0, ${fmt(lerp(24, 0, e2))})" opacity="${fmt(e2)}">
        <text x="64" y="340" font-family="${FONT_DISPLAY}" font-size="52" font-weight="bold" fill="#f8fafc">Comande clubes reais do mundo inteiro</text>
        <text x="64" y="396" font-family="${FONT_DISPLAY}" font-size="52" font-weight="bold" fill="#34d399">ou funde o seu clube do zero ao topo.</text>
      </g>

      <g transform="translate(0, ${fmt(lerp(18, 0, e3))})" opacity="${fmt(e3)}">
        <text x="64" y="454" font-family="${FONT_BODY}" font-size="22" fill="#cbd5e1">100% gratuito · Sem cadastro obrigatório · Jogue direto no navegador, Android ou iPhone</text>
      </g>

      ${statCards}
    </g>
  `;
}

function renderScene1(localT) {
  const fadeOut = clamp((8 - localT) / 0.5);
  const eHead = easeOutCubic(prog(localT, 0.2, 0.65));

  const folders = [
    { name: 'Ligas Continentais', meta: 'Libertadores, Sul-Americana, Champions', count: '10 torneios', accent: '#fbbf24' },
    { name: 'América do Sul', meta: 'Brasil (Série A–D + Estaduais) + 9 países', count: '10 países', accent: '#34d399' },
    { name: 'Europa', meta: 'Inglaterra (1ª–4ª), Espanha, Itália, Alemanha...', count: '17 países', accent: '#38bdf8' },
    { name: 'América do Norte, Ásia & África', meta: 'MLS, Liga MX, Arábia Saudita, Japão, Egito...', count: '15 países', accent: '#a78bfa' },
  ];

  const folderRows = folders
    .map((f, idx) => {
      const p = easeOutCubic(prog(localT, 0.6 + idx * 0.35, 0.6));
      const y = 136 + idx * 82;
      const xOff = lerp(42, 0, p);
      return `
        <g transform="translate(${fmt(620 + xOff)}, ${fmt(y)})" opacity="${fmt(p)}">
          <rect width="596" height="68" rx="12" fill="#0B121C" fill-opacity="0.92" stroke="${f.accent}" stroke-opacity="0.45" stroke-width="1.5"/>
          <!-- Folder vector icon -->
          <path d="M 20 22 L 32 22 L 36 27 L 50 27 L 50 47 L 20 47 Z" fill="${f.accent}" fill-opacity="0.22" stroke="${f.accent}" stroke-width="2"/>
          <text x="66" y="31" font-family="${FONT_BODY}" font-size="18" font-weight="bold" fill="#ffffff">${esc(f.name)}</text>
          <text x="66" y="53" font-family="${FONT_BODY}" font-size="13" fill="#94a3b8">${esc(f.meta)}</text>
          <text x="576" y="39" font-family="${FONT_MONO}" font-size="14" font-weight="bold" fill="${f.accent}" text-anchor="end">${esc(f.count)}</text>
        </g>
      `;
    })
    .join('');

  // Cycling "Criar Meu Clube" preview card at bottom right
  const createP = easeOutCubic(prog(localT, 2.2, 0.7));
  const cycleIdx = Math.floor(localT / 1.9) % 3;
  const presets = [
    { name: 'Atlético Horizonte', ini: 'AHZ', c1: '#047857', c2: '#fbbf24', pat: 'stripes', div: 'Comece na Série D ou A' },
    { name: 'Real Guanabara FC', ini: 'RGF', c1: '#b91c1c', c2: '#111827', pat: 'sash', div: 'Escudo e cores próprias' },
    { name: 'Estrela do Sul EC', ini: 'ESE', c1: '#0369a1', c2: '#f8fafc', pat: 'cross', div: 'Estádio e elenco exclusivos' },
  ];
  const cp = presets[cycleIdx];

  return `
    <g opacity="${fmt(fadeOut)}">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#darkSideScrim)"/>

      <!-- Left Editorial Explanation -->
      <g transform="translate(64, ${fmt(lerp(185, 160, eHead))})" opacity="${fmt(eHead)}">
        <text x="0" y="0" font-family="${FONT_MONO}" font-size="16" font-weight="bold" fill="#34d399" letter-spacing="1.8">PASSO 1 · INÍCIO DA CARREIRA</text>
        <text x="0" y="64" font-family="${FONT_DISPLAY}" font-size="60" font-weight="bold" fill="#ffffff">Escolha seu clube</text>
        <text x="0" y="122" font-family="${FONT_DISPLAY}" font-size="60" font-weight="bold" fill="#34d399">ou funde o seu</text>

        <text x="0" y="182" font-family="${FONT_BODY}" font-size="20" fill="#cbd5e1">Navegue pelas pastas organizadas por</text>
        <text x="0" y="212" font-family="${FONT_BODY}" font-size="20" fill="#cbd5e1">continente e país — da Série D brasileira</text>
        <text x="0" y="242" font-family="${FONT_BODY}" font-size="20" fill="#cbd5e1">até a Premier League e LaLiga.</text>

        <rect x="0" y="284" width="490" height="106" rx="14" fill="#0B121C" fill-opacity="0.86" stroke="#fbbf24" stroke-opacity="0.4" stroke-width="1.5"/>
        <text x="22" y="318" font-family="${FONT_MONO}" font-size="14" font-weight="bold" fill="#fbbf24">MODO CRIAR MEU CLUBE</text>
        <text x="22" y="346" font-family="${FONT_BODY}" font-size="16" fill="#e2e8f0">Defina nome, sigla, estádio, cores e escudo</text>
        <text x="22" y="370" font-family="${FONT_BODY}" font-size="16" fill="#94a3b8">para levar seu time próprio do zero à glória.</text>
      </g>

      <!-- Right: Folders Showcase -->
      ${folderRows}

      <!-- Bottom Right: Live Custom Club Preview -->
      <g transform="translate(620, ${fmt(lerp(525, 488, createP))})" opacity="${fmt(createP)}">
        <rect width="596" height="156" rx="16" fill="#091512" fill-opacity="0.94" stroke="#34d399" stroke-opacity="0.6" stroke-width="2"/>
        <text x="24" y="34" font-family="${FONT_MONO}" font-size="13" font-weight="bold" fill="#34d399" letter-spacing="1.4">PRÉVIA · CRIAR MEU CLUBE</text>
        ${renderClubBadge(74, 96, cp.c1, cp.c2, cp.ini, cp.pat, 52)}
        <text x="134" y="84" font-family="${FONT_DISPLAY}" font-size="32" font-weight="bold" fill="#ffffff">${esc(cp.name)}</text>
        <text x="134" y="109" font-family="${FONT_BODY}" font-size="15" fill="#94a3b8">${esc(cp.div)}</text>
        <text x="134" y="131" font-family="${FONT_BODY}" font-size="14" fill="#64748b">Escudos reais dos outros clubes preservados</text>
        <rect x="446" y="64" width="126" height="40" rx="8" fill="#34d399"/>
        <text x="509" y="89" font-family="${FONT_BODY}" font-size="14" font-weight="bold" fill="#060A10" text-anchor="middle">CRIAR TIME</text>
      </g>
    </g>
  `;
}

function renderScene2(localT) {
  const fadeOut = clamp((8 - localT) / 0.5);
  const eHead = easeOutCubic(prog(localT, 0.2, 0.65));

  // Tactical formation morph: 4-3-3 -> 4-2-3-1
  const morph = easeInOutCubic(prog(localT, 2.4, 1.8));
  const formLabel = morph < 0.5 ? '4-3-3 OFENSIVO' : '4-2-3-1 PRESSÃO ALTA';

  const f433 = [
    [260, 468, '1'],
    [95, 382, '6'], [200, 396, '4'], [320, 396, '3'], [425, 382, '2'],
    [160, 278, '8'], [260, 298, '5'], [360, 278, '10'],
    [108, 152, '11'], [260, 122, '9'], [412, 152, '7'],
  ];
  const f4231 = [
    [260, 468, '1'],
    [88, 376, '6'], [200, 398, '4'], [320, 398, '3'], [432, 376, '2'],
    [195, 305, '5'], [325, 305, '8'],
    [115, 206, '11'], [260, 198, '10'], [405, 206, '7'],
    [260, 114, '9'],
  ];

  const playersSvg = f433
    .map((p1, i) => {
      const p2 = f4231[i];
      const px = lerp(p1[0], p2[0], morph);
      const py = lerp(p1[1], p2[1], morph);
      const isGk = i === 0;
      const fill = isGk ? '#fbbf24' : '#34d399';
      return `
        <g transform="translate(${fmt(px)}, ${fmt(py)})">
          <circle r="19" fill="${fill}" fill-opacity="0.22"/>
          <circle r="13" fill="${fill}" stroke="#060A10" stroke-width="2.5"/>
          <text y="5" font-family="${FONT_MONO}" font-size="12" font-weight="bold" fill="#060A10" text-anchor="middle">${p1[2]}</text>
        </g>
      `;
    })
    .join('');

  const pillars = [
    {
      num: '01',
      title: 'Tática e Bola Parada',
      line1: 'Ajuste formação, marcação, contra-ataque e',
      line2: 'defina quem ataca a área nos escanteios.',
      color: '#34d399',
    },
    {
      num: '02',
      title: 'Treinos, Base Sub-20 e Mentoria',
      line1: 'Evolua o elenco no CT e pareie veteranos com',
      line2: 'jovens promessas para acelerar o potencial.',
      color: '#38bdf8',
    },
    {
      num: '03',
      title: 'Mercado, Olheiros e Finanças',
      line1: 'Negocie reforços, renove contratos, amplie o',
      line2: 'estádio e assine grandes patrocínios.',
      color: '#fbbf24',
    },
  ];

  const pillarCards = pillars
    .map((item, idx) => {
      const p = easeOutCubic(prog(localT, 0.8 + idx * 0.45, 0.65));
      const y = 304 + idx * 116;
      return `
        <g transform="translate(${fmt(lerp(36, 64, p))}, ${fmt(y)})" opacity="${fmt(p)}">
          <rect width="560" height="98" rx="14" fill="#0B121C" fill-opacity="0.9" stroke="${item.color}" stroke-opacity="0.38" stroke-width="1.5"/>
          <text x="22" y="42" font-family="${FONT_MONO}" font-size="22" font-weight="bold" fill="${item.color}">${item.num}</text>
          <text x="70" y="40" font-family="${FONT_BODY}" font-size="20" font-weight="bold" fill="#ffffff">${esc(item.title)}</text>
          <text x="70" y="67" font-family="${FONT_BODY}" font-size="14" fill="#cbd5e1">${esc(item.line1)}</text>
          <text x="70" y="86" font-family="${FONT_BODY}" font-size="14" fill="#94a3b8">${esc(item.line2)}</text>
        </g>
      `;
    })
    .join('');

  const chemVal = Math.round(lerp(76, 95, easeOutCubic(prog(localT, 1.0, 4.5))));
  const boardP = easeOutCubic(prog(localT, 0.35, 0.75));

  return `
    <g opacity="${fmt(fadeOut)}">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#darkSideScrim)"/>

      <g transform="translate(64, ${fmt(lerp(178, 152, eHead))})" opacity="${fmt(eHead)}">
        <text x="0" y="0" font-family="${FONT_MONO}" font-size="16" font-weight="bold" fill="#34d399" letter-spacing="1.8">PASSO 2 · GESTÃO DE ELENCO</text>
        <text x="0" y="60" font-family="${FONT_DISPLAY}" font-size="58" font-weight="bold" fill="#ffffff">Tática, CT e Mercado</text>
        <text x="0" y="108" font-family="${FONT_BODY}" font-size="20" fill="#cbd5e1">Você controla cada detalhe dentro e fora de campo.</text>
      </g>

      ${pillarCards}

      <!-- Right: Live Animated Tactical Pitch -->
      <g transform="translate(682, ${fmt(lerp(142, 112, boardP))})" opacity="${fmt(boardP)}">
        <rect width="534" height="552" rx="18" fill="#07111A" fill-opacity="0.94" stroke="#34d399" stroke-opacity="0.4" stroke-width="2"/>
        <text x="24" y="34" font-family="${FONT_MONO}" font-size="14" font-weight="bold" fill="#34d399">${formLabel}</text>
        <text x="510" y="34" font-family="${FONT_MONO}" font-size="14" font-weight="bold" fill="#fbbf24" text-anchor="end">ENTROSAMENTO ${chemVal}/100</text>

        <!-- Pitch surface -->
        <g transform="translate(7, 50)">
          <rect width="520" height="486" rx="12" fill="#0d4a2f" stroke="#ffffff" stroke-opacity="0.3" stroke-width="2"/>
          <rect x="0" y="60" width="520" height="60" fill="#0a3f28"/>
          <rect x="0" y="180" width="520" height="60" fill="#0a3f28"/>
          <rect x="0" y="300" width="520" height="60" fill="#0a3f28"/>
          <rect x="0" y="420" width="520" height="60" fill="#0a3f28"/>
          <line x1="0" y1="243" x2="520" y2="243" stroke="#ffffff" stroke-opacity="0.38" stroke-width="2"/>
          <circle cx="260" cy="243" r="56" fill="none" stroke="#ffffff" stroke-opacity="0.38" stroke-width="2"/>
          <rect x="135" y="0" width="250" height="92" fill="none" stroke="#ffffff" stroke-opacity="0.38" stroke-width="2"/>
          <rect x="135" y="394" width="250" height="92" fill="none" stroke="#ffffff" stroke-opacity="0.38" stroke-width="2"/>

          <!-- Attacking tactical arrows -->
          <path d="M 110 190 Q 112 125 170 95" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.7"/>
          <path d="M 410 190 Q 408 125 350 95" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.7"/>

          ${playersSvg}
        </g>
      </g>
    </g>
  `;
}

function renderScene3(localT) {
  // 10-second LIVE 2D MATCHDAY SEQUENCE!
  const fadeOut = clamp((10 - localT) / 0.55);
  const scoreHome = localT >= 4.9 ? 2 : 1;
  const minute = Math.min(82, 77 + Math.floor(localT * 0.55));

  // Pitch box: x=100..1180 (w=1080), y=164..604 (h=440)
  const px = 100;
  const py = 164;
  const pw = 1080;
  const ph = 440;

  // Ball & Key attacking players choreography:
  // 0.0 - 2.0: Midfielder #8 advances center -> passes to Winger #7 on top right
  // 2.0 - 3.6: Winger #7 dribbles & delivers through-ball to Striker #9
  // 3.6 - 4.75: Striker #9 fires curling shot into top-right corner of goal!
  // 4.75 - 6.6: GOAL FLASH + net celebration!
  // 6.6 - 8.4: VAR Check -> GOL VALIDADO!
  // 8.4 - 10.0: Post-goal shot map & match features bar

  let bx, by;
  if (localT < 1.1) {
    const t = easeInOutCubic(localT / 1.1);
    bx = lerp(490, 610, t);
    by = lerp(385, 350, t);
  } else if (localT < 2.1) {
    const t = easeOutCubic((localT - 1.1) / 1.0);
    bx = lerp(610, 825, t);
    by = lerp(350, 248, t);
  } else if (localT < 3.4) {
    const t = easeInOutCubic((localT - 2.1) / 1.3);
    bx = lerp(825, 920, t);
    by = lerp(248, 355, t);
  } else if (localT < 4.75) {
    const t = easeOutCubic((localT - 3.4) / 1.35);
    bx = lerp(920, 1172, t);
    by = lerp(355, 344, t) - Math.sin(t * Math.PI) * 26;
  } else {
    bx = 1170;
    by = 346;
  }

  // Animated attacking players (Emerald/Red home team)
  const tRun = clamp(localT / 4.8);
  const homePlayers = [
    [142, 384, '1', true],
    [290 + tRun * 50, 235, '6'],
    [275 + tRun * 55, 340, '4'],
    [275 + tRun * 55, 435, '3'],
    [325 + tRun * 75, 535, '2'],
    [495 + tRun * 115, 390 - tRun * 35, '5'],
    [490 + clamp(localT / 1.4) * 125, 385 - clamp(localT / 1.4) * 35, '8'],
    [590 + tRun * 185, 468 - tRun * 32, '10'],
    [720 + clamp(localT / 2.6) * 115, 250 + clamp((localT - 1.8) / 2.2) * 25, '7'],
    [765 + clamp(localT / 3.4) * 155, 380 - clamp(localT / 3.4) * 25, '9'],
    [680 + tRun * 190, 512 - tRun * 40, '11'],
  ];

  // Away defenders (Sky blue)
  const awayPlayers = [
    [1138, 384 - clamp((localT - 3.6) / 0.9) * 34, '1', true],
    [955 + tRun * 40, 255 + tRun * 20, '2'],
    [935 + tRun * 30, 350 + tRun * 15, '4'],
    [940 + tRun * 35, 435 - tRun * 18, '3'],
    [910 + tRun * 40, 520 - tRun * 25, '6'],
    [755 + tRun * 65, 300 + tRun * 10, '5'],
    [735 + tRun * 55, 415 - tRun * 12, '8'],
    [625 + tRun * 45, 270, '7'],
    [605 + tRun * 35, 470, '11'],
    [470 + tRun * 30, 335, '10'],
    [440 + tRun * 25, 425, '9'],
  ];

  const drawPlayers = (list, primary, textCol) =>
    list
      .map(([x, y, num, isGk]) => {
        const fill = isGk ? '#fbbf24' : primary;
        const tc = isGk ? '#060A10' : textCol;
        return `
          <g transform="translate(${fmt(x)}, ${fmt(y)})">
            <ellipse cx="0" cy="11" rx="11" ry="4" fill="#000000" opacity="0.35"/>
            <circle r="12" fill="${fill}" stroke="#ffffff" stroke-width="2"/>
            <text y="4" font-family="${FONT_MONO}" font-size="10" font-weight="bold" fill="${tc}" text-anchor="middle">${num}</text>
          </g>
        `;
      })
      .join('');

  // Pass trail lines
  let passLine = '';
  if (localT >= 1.1 && localT < 2.2) {
    passLine = `<line x1="610" y1="350" x2="${fmt(bx)}" y2="${fmt(by)}" stroke="#fbbf24" stroke-width="3" stroke-dasharray="8 6" opacity="0.8"/>`;
  } else if (localT >= 2.2 && localT < 3.4) {
    passLine = `<line x1="825" y1="248" x2="${fmt(bx)}" y2="${fmt(by)}" stroke="#34d399" stroke-width="3" stroke-dasharray="8 6" opacity="0.85"/>`;
  } else if (localT >= 3.4 && localT < 4.9) {
    passLine = `<path d="M 920 355 Q 1046 318 ${fmt(bx)} ${fmt(by)}" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-dasharray="7 5" opacity="0.88"/>`;
  }

  // Animated rain streaks
  let rain = '';
  for (let i = 0; i < 28; i++) {
    const rx = ((i * 173 + localT * 420) % (pw - 20)) + px + 10;
    const ry = ((i * 97 + localT * 680) % (ph - 30)) + py + 10;
    rain += `<line x1="${fmt(rx)}" y1="${fmt(ry)}" x2="${fmt(rx - 9)}" y2="${fmt(ry + 18)}" stroke="#bae6fd" stroke-opacity="0.22" stroke-width="1.3"/>`;
  }

  // GOAL Banner (4.75s - 6.65s)
  let goalOverlay = '';
  if (localT >= 4.75 && localT < 6.7) {
    const gp = easeOutBack(prog(localT, 4.75, 0.45));
    const gOut = clamp((6.7 - localT) / 0.35);
    goalOverlay = `
      <g transform="translate(640, 384) scale(${fmt(lerp(0.65, 1, gp))})" opacity="${fmt(gOut)}">
        <rect x="-250" y="-66" width="500" height="132" rx="18" fill="#060A10" fill-opacity="0.92" stroke="#34d399" stroke-width="3"/>
        <text x="0" y="6" font-family="${FONT_DISPLAY}" font-size="72" font-weight="bold" fill="#34d399" text-anchor="middle" letter-spacing="4">GOOOOOL!</text>
        <text x="0" y="42" font-family="${FONT_MONO}" font-size="18" font-weight="bold" fill="#fbbf24" text-anchor="middle">FINALIZAÇÃO COLOCADA · xG 0.62</text>
      </g>
    `;
  }

  // VAR Overlay (6.65s - 8.7s)
  let varOverlay = '';
  if (localT >= 6.65 && localT < 8.8) {
    const vp = easeOutCubic(prog(localT, 6.65, 0.4));
    const vOut = clamp((8.8 - localT) / 0.35);
    const confirmed = localT >= 7.55;
    const varColor = confirmed ? '#34d399' : '#fbbf24';
    const varText = confirmed ? 'VAR · GOL VALIDADO!' : 'VAR · CHECANDO IMPEDIMENTO...';
    varOverlay = `
      <g opacity="${fmt(vp * vOut)}">
        <!-- Tactical VAR offside line -->
        <line x1="948" y1="${py}" x2="948" y2="${py + ph}" stroke="${varColor}" stroke-width="3" stroke-dasharray="10 6"/>
        <rect x="370" y="330" width="540" height="106" rx="14" fill="#060A10" fill-opacity="0.93" stroke="${varColor}" stroke-width="2.5"/>
        <text x="640" y="376" font-family="${FONT_MONO}" font-size="24" font-weight="bold" fill="${varColor}" text-anchor="middle">${varText}</text>
        <text x="640" y="408" font-family="${FONT_BODY}" font-size="16" fill="#cbd5e1" text-anchor="middle">Posição legal confirmada em campo · Placar mantido 2 - 0</text>
      </g>
    `;
  }

  // Shot map markers appear at 8.6s - 10.0s
  let shotOverlay = '';
  if (localT >= 8.5) {
    const sp = easeOutCubic(prog(localT, 8.5, 0.45));
    shotOverlay = `
      <g opacity="${fmt(sp)}">
        <circle cx="920" cy="355" r="14" fill="#34d399" fill-opacity="0.85" stroke="#ffffff" stroke-width="2"/>
        <circle cx="990" cy="410" r="11" fill="#34d399" fill-opacity="0.85" stroke="#ffffff" stroke-width="2"/>
        <circle cx="885" cy="295" r="9" fill="#fbbf24" fill-opacity="0.85" stroke="#ffffff" stroke-width="1.5"/>
        <circle cx="955" cy="455" r="8" fill="#94a3b8" fill-opacity="0.85" stroke="#ffffff" stroke-width="1.5"/>
        <rect x="370" y="334" width="540" height="98" rx="14" fill="#060A10" fill-opacity="0.92" stroke="#38bdf8" stroke-width="2"/>
        <text x="640" y="374" font-family="${FONT_MONO}" font-size="20" font-weight="bold" fill="#38bdf8" text-anchor="middle">PÓS-JOGO · MAPA DE CHUTES &amp; NOTAS 0–10</text>
        <text x="640" y="406" font-family="${FONT_BODY}" font-size="16" fill="#e2e8f0" text-anchor="middle">xG real, mapa de calor, faltas, escanteios e Craque da Partida</text>
      </g>
    `;
  }

  return `
    <g opacity="${fmt(fadeOut)}">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="#060A10" fill-opacity="0.72"/>

      <!-- Broadcast Scoreboard Bar -->
      <g transform="translate(100, 86)">
        <rect width="1080" height="62" rx="12" fill="#0B121C" fill-opacity="0.95" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1.5"/>
        <rect x="18" y="13" width="84" height="36" rx="8" fill="#10b981" fill-opacity="0.18" stroke="#34d399" stroke-opacity="0.5"/>
        <text x="60" y="37" font-family="${FONT_MONO}" font-size="18" font-weight="bold" fill="#34d399" text-anchor="middle">${minute}'</text>

        <text x="390" y="38" font-family="${FONT_DISPLAY}" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="end">RUBRO-NEGRO FC</text>
        <rect x="414" y="10" width="128" height="42" rx="8" fill="#060A10" stroke="#34d399" stroke-opacity="0.6"/>
        <text x="478" y="40" font-family="${FONT_MONO}" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle">${scoreHome}  -  0</text>
        <text x="566" y="38" font-family="${FONT_DISPLAY}" font-size="28" font-weight="bold" fill="#cbd5e1">CELESTE UNITED</text>

        <text x="1056" y="37" font-family="${FONT_MONO}" font-size="14" font-weight="bold" fill="#38bdf8" text-anchor="end">CHUVA FORTE · 16°C · VAR ATIVO</text>
      </g>

      <!-- 2D Football Pitch -->
      <g>
        <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="14" fill="#0d4a2f" stroke="#ffffff" stroke-opacity="0.4" stroke-width="2.5"/>
        <!-- Grass stripes -->
        <rect x="${px + 108}" y="${py}" width="108" height="${ph}" fill="#0a3f28"/>
        <rect x="${px + 324}" y="${py}" width="108" height="${ph}" fill="#0a3f28"/>
        <rect x="${px + 540}" y="${py}" width="108" height="${ph}" fill="#0a3f28"/>
        <rect x="${px + 756}" y="${py}" width="108" height="${ph}" fill="#0a3f28"/>
        <rect x="${px + 972}" y="${py}" width="108" height="${ph}" fill="#0a3f28"/>

        <!-- Pitch Markings -->
        <line x1="640" y1="${py}" x2="640" y2="${py + ph}" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2"/>
        <circle cx="640" cy="384" r="64" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2"/>
        <circle cx="640" cy="384" r="4" fill="#ffffff" fill-opacity="0.6"/>
        <!-- Left Penalty Area -->
        <rect x="${px}" y="254" width="142" height="260" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2"/>
        <rect x="${px}" y="314" width="54" height="140" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2"/>
        <!-- Right Penalty Area -->
        <rect x="${px + pw - 142}" y="254" width="142" height="260" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2"/>
        <rect x="${px + pw - 54}" y="314" width="54" height="140" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2"/>
        <!-- Goals -->
        <rect x="${px - 14}" y="334" width="14" height="100" fill="#ffffff" fill-opacity="0.16" stroke="#ffffff" stroke-width="2"/>
        <rect x="${px + pw}" y="334" width="14" height="100" fill="#ffffff" fill-opacity="0.22" stroke="#ffffff" stroke-width="2"/>

        ${rain}
        ${passLine}
        ${drawPlayers(homePlayers, '#dc2626', '#ffffff')}
        ${drawPlayers(awayPlayers, '#0284c7', '#ffffff')}

        <!-- Ball -->
        <circle cx="${fmt(bx)}" cy="${fmt(by)}" r="9" fill="#ffffff" stroke="#060A10" stroke-width="2"/>
        <circle cx="${fmt(bx)}" cy="${fmt(by)}" r="16" fill="#fbbf24" fill-opacity="0.22"/>
      </g>

      ${goalOverlay}
      ${varOverlay}
      ${shotOverlay}

      <!-- Bottom Feature Strip -->
      <g transform="translate(100, 624)">
        <rect width="1080" height="58" rx="12" fill="#0B121C" fill-opacity="0.92" stroke="#34d399" stroke-opacity="0.3"/>
        <text x="540" y="35" font-family="${FONT_BODY}" font-size="18" font-weight="bold" fill="#e2e8f0" text-anchor="middle">
          Substituições em tempo real  ·  Gritos da beira do campo  ·  Faltas, impedimentos e escanteios  ·  Clima dinâmico
        </text>
      </g>
    </g>
  `;
}

function renderScene4(localT) {
  const fadeOut = clamp((8 - localT) / 0.5);
  const eHead = easeOutCubic(prog(localT, 0.2, 0.65));

  const comps = [
    {
      title: 'CONMEBOL Libertadores',
      badge: '47 CLUBES',
      line1: 'Pré-Libertadores (1ª, 2ª e 3ª Fase), 8 grupos por',
      line2: 'Potes CONMEBOL e mata-mata até a Final Única.',
      color: '#fbbf24',
    },
    {
      title: 'CONMEBOL Sul-Americana',
      badge: '56 CLUBES',
      line1: '1ª Fase nacional, Grupos com bloqueio de país,',
      line2: 'Playoffs contra 3ºs da Lib e sorteio das Oitavas.',
      color: '#38bdf8',
    },
    {
      title: 'UEFA Champions, Europa & Conference',
      badge: '36 CLUBES CADA',
      line1: 'Novo formato oficial de Fase de Liga (8 rodadas),',
      line2: 'Playoffs eliminatórios e noites europeias épicas.',
      color: '#818cf8',
    },
    {
      title: '48 Seleções Nacionais & Copa do Mundo',
      badge: 'PROPOSTAS REAIS',
      line1: 'Federações avaliam sua reputação, enviam convites',
      line2: 'oficiais e alertam antes de cada Data FIFA.',
      color: '#34d399',
    },
  ];

  const cards = comps
    .map((c, idx) => {
      const p = easeOutCubic(prog(localT, 0.7 + idx * 0.4, 0.65));
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 64 + col * 586;
      const y = lerp(320, 290, p) + row * 176;
      return `
        <g transform="translate(${fmt(x)}, ${fmt(y)})" opacity="${fmt(p)}">
          <rect width="566" height="154" rx="16" fill="#0B121C" fill-opacity="0.91" stroke="${c.color}" stroke-opacity="0.45" stroke-width="1.8"/>
          <rect x="24" y="22" width="144" height="28" rx="6" fill="${c.color}" fill-opacity="0.18"/>
          <text x="96" y="41" font-family="${FONT_MONO}" font-size="13" font-weight="bold" fill="${c.color}" text-anchor="middle">${esc(c.badge)}</text>
          <text x="24" y="84" font-family="${FONT_DISPLAY}" font-size="32" font-weight="bold" fill="#ffffff">${esc(c.title)}</text>
          <text x="24" y="114" font-family="${FONT_BODY}" font-size="15" fill="#cbd5e1">${esc(c.line1)}</text>
          <text x="24" y="135" font-family="${FONT_BODY}" font-size="15" fill="#94a3b8">${esc(c.line2)}</text>
        </g>
      `;
    })
    .join('');

  return `
    <g opacity="${fmt(fadeOut)}">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#darkHeroScrim)"/>

      <g transform="translate(64, ${fmt(lerp(168, 146, eHead))})" opacity="${fmt(eHead)}">
        <text x="0" y="0" font-family="${FONT_MONO}" font-size="16" font-weight="bold" fill="#fbbf24" letter-spacing="1.8">PASSO 4 · DISPUTE TODOS OS TROFÉUS</text>
        <text x="0" y="60" font-family="${FONT_DISPLAY}" font-size="60" font-weight="bold" fill="#ffffff">Copas Continentais, Mundial e Seleções</text>
        <text x="0" y="102" font-family="${FONT_BODY}" font-size="20" fill="#cbd5e1">Calendários sincronizados no mundo todo com regulamentos oficiais atualizados.</text>
      </g>

      ${cards}
    </g>
  `;
}

function renderScene5(localT) {
  const e1 = easeOutBack(prog(localT, 0.15, 0.8));
  const e2 = easeOutCubic(prog(localT, 0.55, 0.7));
  const e3 = easeOutCubic(prog(localT, 1.15, 0.7));
  const pulse = 1 + Math.sin(localT * 5.2) * 0.025;
  const fadeOut = clamp((7 - localT) / 0.7);

  return `
    <g opacity="${fmt(fadeOut)}">
      <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#darkCenterScrim)"/>

      ${renderPatoCrest(640, 174, lerp(0.75, 1.24, e1), clamp(localT / 0.5))}

      <g transform="translate(640, ${fmt(lerp(340, 316, e2))})" opacity="${fmt(e2)}">
        <text x="0" y="0" font-family="${FONT_DISPLAY}" font-size="74" font-weight="bold" fill="#ffffff" text-anchor="middle" letter-spacing="1.5">SUA CARREIRA COMEÇA AGORA</text>
        <text x="0" y="52" font-family="${FONT_BODY}" font-size="24" fill="#cbd5e1" text-anchor="middle">100% Gratuito · Sem cadastro obrigatório · Jogue no Navegador, Android ou iPhone</text>
      </g>

      <g transform="translate(640, 460) scale(${fmt(pulse * lerp(0.85, 1, e3))})" opacity="${fmt(e3)}">
        <rect x="-240" y="-36" width="480" height="72" rx="14" fill="#34d399"/>
        <polygon points="-204,-11 -204,11 -184,0" fill="#060A10"/>
        <text x="16" y="10" font-family="${FONT_DISPLAY}" font-size="30" font-weight="bold" fill="#060A10" text-anchor="middle" letter-spacing="1.2">COMEÇAR NOVA CARREIRA</text>
      </g>

      <g opacity="${fmt(e3)}">
        <text x="640" y="576" font-family="${FONT_MONO}" font-size="16" font-weight="bold" fill="#a7f3d0" text-anchor="middle">
          1.333 CLUBES REAIS  ·  72 LIGAS  ·  MOTOR 2D COM CLIMA &amp; VAR  ·  48 SELEÇÕES
        </text>
        <text x="640" y="612" font-family="${FONT_BODY}" font-size="15" fill="#94a3b8" text-anchor="middle">
          Salve na nuvem ou no aparelho · Carreiras infinitas com novas joias Sub-20 toda temporada
        </text>
      </g>
    </g>
  `;
}

function renderOverlaySvg(chapter, localT) {
  const globalT = chapter.start + localT;
  let body = '';
  switch (chapter.id) {
    case 0:
      body = renderScene0(localT);
      break;
    case 1:
      body = renderScene1(localT);
      break;
    case 2:
      body = renderScene2(localT);
      break;
    case 3:
      body = renderScene3(localT);
      break;
    case 4:
      body = renderScene4(localT);
      break;
    default:
      body = renderScene5(localT);
      break;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="darkHeroScrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#060A10" stop-opacity="0.72"/>
      <stop offset="55%" stop-color="#060A10" stop-opacity="0.78"/>
      <stop offset="100%" stop-color="#060A10" stop-opacity="0.93"/>
    </linearGradient>
    <linearGradient id="darkSideScrim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#060A10" stop-opacity="0.94"/>
      <stop offset="52%" stop-color="#060A10" stop-opacity="0.80"/>
      <stop offset="100%" stop-color="#060A10" stop-opacity="0.62"/>
    </linearGradient>
    <radialGradient id="darkCenterScrim" cx="50%" cy="48%" r="65%">
      <stop offset="0%" stop-color="#071a13" stop-opacity="0.76"/>
      <stop offset="100%" stop-color="#060A10" stop-opacity="0.94"/>
    </radialGradient>
    <linearGradient id="crestGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#059669"/>
      <stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
    <linearGradient id="emeraldBarGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="60%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#fbbf24"/>
    </linearGradient>
  </defs>
  ${body}
  ${renderChrome(globalT, chapter, localT)}
</svg>`;
}

/**
 * Synthesizes an upbeat 48-second sports-broadcast stereo soundtrack (44.1kHz PCM WAV)
 * with chord progression, bassline, punchy drums, chapter whooshes, referee whistle & goal crowd roar!
 */
function generateSoundtrackWav(outPath) {
  const sampleRate = 44100;
  const totalSamples = sampleRate * TOTAL_SEC;
  const numChannels = 2;
  const buffer = Buffer.alloc(44 + totalSamples * numChannels * 2);

  // WAV Header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + totalSamples * numChannels * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * numChannels * 2, 28);
  buffer.writeUInt16LE(numChannels * 2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(totalSamples * numChannels * 2, 40);

  const bpm = 122;
  const beatDur = 60 / bpm;

  // Em -> C -> G -> D chord freqs
  const chords = [
    [164.81, 196.0, 246.94, 329.63], // Em
    [130.81, 164.81, 196.0, 261.63], // C
    [196.0, 246.94, 293.66, 392.0],  // G
    [146.83, 220.0, 293.66, 369.99], // D
  ];
  const bassNotes = [82.41, 65.41, 98.0, 73.42];
  const arpPattern = [0, 1, 2, 3, 2, 1, 3, 2];
  const transitions = [7, 15, 23, 33, 41];

  // Deterministic pseudo-random noise for percussion & crowd
  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };
  let crowdLP = 0;
  let crowdLP2 = 0;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const beatPos = t / beatDur;
    const barIdx = Math.floor(beatPos / 4) % 4;
    const beatInBar = beatPos % 4;
    const fracBeat = beatPos % 1;
    const step16 = Math.floor(beatPos * 4);
    const frac16 = (beatPos * 4) % 1;

    // 1. Warm stereo synth pad (chord)
    const chord = chords[barIdx];
    let padL = 0;
    let padR = 0;
    for (let c = 0; c < chord.length; c++) {
      const f = chord[c];
      const s1 = Math.sin(2 * Math.PI * f * t);
      const s2 = Math.sin(2 * Math.PI * (f * 1.003) * t);
      padL += s1 * 0.055;
      padR += s2 * 0.055;
    }
    // Sidechain pump on kick
    const duck = 0.55 + 0.45 * clamp(fracBeat / 0.35);
    padL *= duck;
    padR *= duck;

    // 2. Plucky arpeggio synth
    const arpFreq = chord[arpPattern[step16 % arpPattern.length]] * 2;
    const arpEnv = Math.exp(-frac16 * 6.5);
    const arpSig = (Math.sin(2 * Math.PI * arpFreq * t) + 0.3 * Math.sin(4 * Math.PI * arpFreq * t)) * arpEnv * 0.075;

    // 3. Punchy sub-bass
    const bassFreq = bassNotes[barIdx];
    const bassEnv = Math.exp(-((beatPos * 2) % 1) * 3.8);
    const bassSig = Math.sin(2 * Math.PI * bassFreq * t) * bassEnv * 0.22;

    // 4. Kick drum (4-on-the-floor)
    const kickT = fracBeat * beatDur;
    let kick = 0;
    if (kickT < 0.18) {
      const kFreq = 135 * Math.exp(-kickT * 26) + 46;
      kick = Math.sin(2 * Math.PI * kFreq * kickT) * Math.exp(-kickT * 18) * 0.34;
    }

    // 5. Crisp hi-hat & clap on beats 2 & 4
    const noise = nextRand();
    let perc = 0;
    if (frac16 < 0.28) {
      perc += noise * Math.exp(-frac16 * 28) * (step16 % 2 === 1 ? 0.055 : 0.025);
    }
    const isBackbeat = (beatInBar >= 1 && beatInBar < 1.18) || (beatInBar >= 3 && beatInBar < 3.18);
    if (isBackbeat) {
      const clapT = (beatInBar % 1) * beatDur;
      perc += noise * Math.exp(-clapT * 24) * 0.14;
    }

    // 6. Chapter transition whoosh
    let whoosh = 0;
    for (const tr of transitions) {
      const dt = t - tr;
      if (dt > -0.45 && dt < 0.35) {
        const wEnv = Math.exp(-Math.pow((dt + 0.05) / 0.18, 2));
        whoosh += noise * wEnv * 0.12;
      }
    }

    // 7. Referee whistle when 2D Match starts (23.25s - 23.75s)
    let whistle = 0;
    if (t >= 23.25 && t <= 23.85) {
      const wt = t - 23.25;
      const wEnv = Math.sin(Math.PI * clamp(wt / 0.6));
      const trill = 1 + 0.025 * Math.sin(2 * Math.PI * 34 * wt);
      whistle = Math.sin(2 * Math.PI * 2820 * trill * wt) * wEnv * 0.14;
    }

    // 8. Stadium crowd cheer swell on GOAL (27.75s - 30.8s)
    crowdLP = crowdLP * 0.92 + noise * 0.08;
    crowdLP2 = crowdLP2 * 0.97 + crowdLP * 0.03;
    let crowd = 0;
    if (t >= 27.7 && t <= 31.2) {
      const ct = t - 27.7;
      const cEnv = clamp(ct / 0.35) * clamp((3.5 - ct) / 1.4);
      crowd = (crowdLP - crowdLP2) * cEnv * 0.85;
    }

    // Global envelope (fade in + fade out)
    const masterEnv = clamp(t / 0.6) * clamp((TOTAL_SEC - t) / 1.8);

    const rawL = (padL + arpSig * 0.8 + bassSig + kick + perc + whoosh + whistle + crowd) * masterEnv;
    const rawR = (padR + arpSig * 1.1 + bassSig + kick + perc + whoosh + whistle + crowd) * masterEnv;

    const limL = Math.tanh(rawL * 1.15);
    const limR = Math.tanh(rawR * 1.15);

    const offset = 44 + i * 4;
    buffer.writeInt16LE(Math.round(clamp(limL, -1, 1) * 32767), offset);
    buffer.writeInt16LE(Math.round(clamp(limR, -1, 1) * 32767), offset + 2);
  }

  fs.writeFileSync(outPath, buffer);
}

async function encodeChapter(chapter, tmpRoot) {
  const chDir = path.join(tmpRoot, `ch_${chapter.id}`);
  fs.mkdirSync(chDir, { recursive: true });

  const numFrames = chapter.duration * FPS;
  for (let f = 0; f < numFrames; f++) {
    const localT = f / FPS;
    const svg = renderOverlaySvg(chapter, localT);
    const fname = path.join(chDir, `ov_${String(f + 1).padStart(4, '0')}.svg`);
    fs.writeFileSync(fname, svg);
  }

  const outSeg = path.join(tmpRoot, `seg_${chapter.id}.mp4`);
  const zoomExpr =
    chapter.zoomDir === 'in'
      ? `zoompan=z='min(1.10,1+0.0005*on)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${numFrames}:s=${WIDTH}x${HEIGHT}:fps=${FPS}`
      : `zoompan=z='max(1.0,1.10-0.0005*on)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${numFrames}:s=${WIDTH}x${HEIGHT}:fps=${FPS}`;

  const filterComplex = `[0:v]scale=1600:-1,${zoomExpr},format=rgba[bg];[1:v]format=rgba[ov];[bg][ov]overlay=0:0:shortest=1,format=yuv420p[v]`;

  await execFileAsync('ffmpeg', [
    '-y',
    '-loop', '1',
    '-i', chapter.bg,
    '-framerate', String(FPS),
    '-i', path.join(chDir, 'ov_%04d.svg'),
    '-filter_complex', filterComplex,
    '-map', '[v]',
    '-t', String(chapter.duration),
    '-c:v', 'libx264',
    '-preset', 'fast',
    '-crf', '22',
    '-pix_fmt', 'yuv420p',
    outSeg,
  ]);

  return outSeg;
}

async function main() {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'patofoot_vid_'));
  console.log(`[video] Generating 48s HD explainer video in ${tmpRoot}...`);

  try {
    const wavPath = path.join(tmpRoot, 'soundtrack.wav');
    console.log('[video] Synthesizing stereo broadcast soundtrack + SFX...');
    generateSoundtrackWav(wavPath);

    console.log('[video] Rendering and encoding 6 chapters in parallel...');
    const segPaths = await Promise.all(CHAPTERS.map((ch) => encodeChapter(ch, tmpRoot)));

    const concatListPath = path.join(tmpRoot, 'concat.txt');
    fs.writeFileSync(
      concatListPath,
      segPaths.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n')
    );

    fs.mkdirSync(path.dirname(OUT_VIDEO), { recursive: true });

    console.log('[video] Muxing final MP4 with faststart...');
    await execFileAsync('ffmpeg', [
      '-y',
      '-f', 'concat',
      '-safe', '0',
      '-i', concatListPath,
      '-i', wavPath,
      '-c:v', 'copy',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-shortest',
      '-movflags', '+faststart',
      OUT_VIDEO,
    ]);

    // Extract crisp poster frame from the live 2D match moment (28.0s -> GOAL moment!)
    console.log('[video] Extracting HD poster thumbnail...');
    await execFileAsync('ffmpeg', [
      '-y',
      '-ss', '25.5',
      '-i', OUT_VIDEO,
      '-frames:v', '1',
      '-q:v', '3',
      OUT_POSTER,
    ]);

    const stats = fs.statSync(OUT_VIDEO);
    console.log(
      `[video] Done! ${OUT_VIDEO} (${(stats.size / (1024 * 1024)).toFixed(2)} MB)`
    );
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('[video] Generation failed:', err);
  process.exit(1);
});
