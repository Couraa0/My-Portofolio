import { readFile, writeFile, mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const CARDS_DIR = path.join(__dirname, 'cards');
const ASSETS_PATH = path.join(__dirname, 'assets.json');

const GUTTER = 8;
const GUTTER_Y = 8;
const R = { card: 32, pad: 20, tile: 16, chip: 8 };

const PAL = {
  midnight: '#071B36',     
  obsidian: '#060D1A',     
  navyCard: '#0C172D',    
  navyGlass: '#10244A',    
  royal: '#2563EB',        
  royalBright: '#1A75FF',  
  royalDeep: '#1D4ED8',    
  sky: '#0EA5E9',          
  skyBio: '#17ADF2',       
  cyan: '#00B7FF',         
  skyGlow: '#38BDF8',      
  skyTint: '#BAE6FD',     
  indigo: '#4F46E5',      
  emerald: '#10B981',      
  white: '#FFFFFF',
  snow: '#F8FAFC',
};

const THEMES = {
  light: {
    name: 'light',
    surface: '#FFFFFF',
    surfaceAlt: '#F8FAFC',
    stroke: '#DCE7F7',
    tile: '#F8FAFC',
    tileStroke: '#E2E8F0',
    grid: '#DBEAFE',
    gridOpacity: 0.55,
    text: '#0F172A',
    muted: '#475569',
    faint: '#64748B',
    accentText: PAL.royal,
    accentAlt: '#0284C7',
    pillBg: '#EFF6FF',
    pillStroke: '#BFDBFE',
  },
  dark: {
    name: 'dark',
    surface: '#0C172D',
    surfaceAlt: '#071B36',
    stroke: '#1E3A5F',
    tile: '#10244A',
    tileStroke: '#1E406D',
    grid: '#38BDF8',
    gridOpacity: 0.08,
    text: '#F8FAFC',
    muted: '#CBD5E1',
    faint: '#94A3B8',
    accentText: PAL.skyGlow,
    accentAlt: '#22D3EE',
    pillBg: '#112B54',
    pillStroke: '#2563EB',
  },
};

const CYCLE = [PAL.royal, PAL.sky, PAL.indigo, '#0284C7', PAL.emerald, PAL.royalBright];

const KEYFRAMES = `
.rise{animation:rise .7s cubic-bezier(.2,.8,.2,1) both}
.fade{animation:fade .8s ease-out both}
.pop{transform-box:fill-box;transform-origin:center;animation:pop .7s cubic-bezier(.3,1.35,.5,1) both}
.spin{transform-box:fill-box;transform-origin:center;animation:spin .9s cubic-bezier(.2,.8,.2,1) both}
.drift{animation:drift .9s cubic-bezier(.2,.8,.2,1) both}
.float{animation:float 7s ease-in-out infinite alternate}
.pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.4s ease-out infinite}
.shine{animation:shine 1.2s cubic-bezier(.4,0,.2,1) both}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes pop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
@keyframes spin{from{opacity:0;transform:rotate(-40deg) scale(.6)}to{opacity:1;transform:none}}
@keyframes drift{from{opacity:0;transform:translate(24px,-16px)}to{opacity:1;transform:none}}
@keyframes float{from{transform:translate(0,0)}to{transform:translate(6px,-8px)}}
@keyframes pulse{0%{opacity:.6;transform:scale(1)}70%,100%{opacity:0;transform:scale(2.6)}}
@keyframes shine{from{transform:translateX(0)}to{transform:translateX(var(--to))}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

const FONT_DISPLAY = '"Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const FONT_BODY = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const FONT_MONO = '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const n2 = (v) => +Number(v).toFixed(2);

let clipUid = 0;
const nextId = (prefix) => `${prefix}${++clipUid}`;

function approxWidth(str, size, mono = false) {
  const factor = mono ? 0.61 : 0.54;
  return Math.ceil(String(str).length * size * factor);
}

function truncateText(str, max) {
  const s = String(str || '');
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
}

function wrapLines(str, maxChars, maxLines = 2) {
  const words = String(str || '').trim().split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const candidate = cur ? `${cur} ${w}` : w;
    if (candidate.length <= maxChars) {
      cur = candidate;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/[.,;:\s]*$/, '') + '…';
  }
  return lines;
}

function sqPath(x, y, w, h, r) {
  if (r >= Math.min(w, h) / 2 - 0.01) {
    const c = Math.min(w, h) / 2;
    return w >= h
      ? `M${n2(x + c)} ${n2(y)}H${n2(x + w - c)}A${n2(c)} ${n2(c)} 0 0 1 ${n2(x + w - c)} ${n2(y + h)}H${n2(x + c)}A${n2(c)} ${n2(c)} 0 0 1 ${n2(x + c)} ${n2(y)}Z`
      : `M${n2(x)} ${n2(y + c)}A${n2(c)} ${n2(c)} 0 0 1 ${n2(x + w)} ${n2(y + c)}V${n2(y + h - c)}A${n2(c)} ${n2(c)} 0 0 1 ${n2(x)} ${n2(y + h - c)}Z`;
  }
  const a = Math.min(r * 1.25, w / 2, h / 2);
  const k = a * 0.09;
  const X = x + w;
  const Y = y + h;
  return (
    `M${n2(x + a)} ${n2(y)}H${n2(X - a)}C${n2(X - k)} ${n2(y)} ${n2(X)} ${n2(y + k)} ${n2(X)} ${n2(y + a)}` +
    `V${n2(Y - a)}C${n2(X)} ${n2(Y - k)} ${n2(X - k)} ${n2(Y)} ${n2(X - a)} ${n2(Y)}` +
    `H${n2(x + a)}C${n2(x + k)} ${n2(Y)} ${n2(x)} ${n2(Y - k)} ${n2(x)} ${n2(Y - a)}` +
    `V${n2(y + a)}C${n2(x)} ${n2(y + k)} ${n2(x + k)} ${n2(y)} ${n2(x + a)} ${n2(y)}Z`
  );
}

function sq(x, y, w, h, { r = R.tile, fill = 'none', stroke, sw = 1, opacity, cls = '', style = '' } = {}) {
  const rr = r === 'pill' ? h / 2 : r;
  return `<path d="${sqPath(x, y, w, h, rr)}" fill="${fill}"${
    stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''
  }${opacity != null ? ` fill-opacity="${opacity}"` : ''}${cls ? ` class="${cls}"` : ''}${style ? ` style="${style}"` : ''}/>`;
}

function txt(x, y, str, { mono = false, display = false, size = 14, weight = 500, fill, anchor = 'start', opacity = 1, cls = '', delay, ls } = {}) {
  const fam = mono ? FONT_MONO : display ? FONT_DISPLAY : FONT_BODY;
  const style = delay != null ? ` style="animation-delay:${delay.toFixed(2)}s"` : '';
  const tracking = ls != null ? ls : display ? -0.025 * size : mono ? 0.04 * size : 0;
  return `<text x="${n2(x)}" y="${n2(y)}" font-family="${esc(fam)}" font-size="${size}" font-weight="${weight}" letter-spacing="${n2(tracking)}" fill="${fill}"${
    anchor !== 'start' ? ` text-anchor="${anchor}"` : ''
  }${opacity !== 1 ? ` fill-opacity="${opacity}"` : ''}${cls ? ` class="${cls}"` : ''}${style}>${esc(str)}</text>`;
}

function pill(x, y, str, { fill, color, stroke, size = 10.5, h = 24, mono = true, padX = 11, cls = '', delay } = {}) {
  const s = String(str);
  const w = approxWidth(s, size, mono) + padX * 2;
  const style = delay != null ? ` style="animation-delay:${delay.toFixed(2)}s"` : '';
  const inner =
    sq(x, y, w, h, { r: 'pill', fill, stroke }) +
    txt(x + padX, y + h / 2 + size * 0.35, s, { mono, size, weight: 700, fill: color });
  return { w, markup: cls ? `<g class="${cls}"${style}>${inner}</g>` : inner };
}

function sparkle(cx, cy, r, fill, cls = 'spin', delay = 0.4) {
  const k = n2(r * 0.22);
  const d = `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
  return `<path d="${d}" fill="${fill}" class="${cls}" style="animation-delay:${delay.toFixed(2)}s"/>`;
}

function arrowBadge(x, y, { fill, color, stroke, s = 26, cls = 'pop', delay = 0.2 } = {}) {
  const cx = n2(x + s / 2);
  const cy = n2(y + s / 2);
  const d = `M${n2(cx - 4)} ${n2(cy + 4)}L${n2(cx + 4)} ${n2(cy - 4)}M${n2(cx - 2)} ${n2(cy - 4)}H${n2(cx + 4)}V${n2(cy + 2)}`;
  return `<g class="${cls}" style="animation-delay:${delay.toFixed(2)}s">${sq(x, y, s, s, { r: 'pill', fill, stroke })}<path d="${d}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}

function rings(cx, cy, r0, stroke, count = 3, step = 14, sw = 1.2, opacity = 0.2) {
  let out = '';
  for (let i = 0; i < count; i++) {
    out += `<circle cx="${cx}" cy="${cy}" r="${r0 + i * step}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-opacity="${opacity}"/>`;
  }
  return out;
}

// Portfolio ".bg-graph-paper" motif
function graphGrid(w, h, color, opacity = 0.25, step = 28) {
  const pid = nextId('gp');
  return `<defs><pattern id="${pid}" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><path d="M ${step} 0 L 0 0 0 ${step}" fill="none" stroke="${color}" stroke-width="1" stroke-opacity="${opacity}"/></pattern></defs><rect width="${w}" height="${h}" fill="url(#${pid})"/>`;
}

// Bio Hub halftone dot-matrix motif
function halftoneDots(w, h, color = '#FFFFFF', opacity = 0.16, step = 14) {
  const pid = nextId('ht');
  return `<defs><pattern id="${pid}" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><circle cx="${step / 2}" cy="${step / 2}" r="2.1" fill="${color}" fill-opacity="${opacity}"/></pattern></defs><rect width="${w}" height="${h}" fill="url(#${pid})"/>`;
}

function dots(x, y, cols = 4, rows = 3, gap = 10, r = 2, fill = '#FFFFFF', opacity = 0.25) {
  let out = '';
  for (let r0 = 0; r0 < rows; r0++) {
    for (let c0 = 0; c0 < cols; c0++) {
      out += `<circle cx="${x + c0 * gap}" cy="${y + r0 * gap}" r="${r}" fill="${fill}" fill-opacity="${opacity}"/>`;
    }
  }
  return out;
}

const SOCIAL_PATHS = {
  github: 'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1-.02-1.96-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.27-1.68-1.27-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.75 1.18 1.75 1.18 1.02 1.75 2.68 1.24 3.33.95.1-.74.4-1.24.72-1.53-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z',
  linkedin: 'M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z',
  instagram: 'M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z',
  portfolio: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.93 6h-3.17a14.4 14.4 0 0 0-1.48-3.64A8.03 8.03 0 0 1 18.93 8ZM12 4.04c.93 1.2 1.68 2.52 2.13 3.96H9.87c.45-1.44 1.2-2.76 2.13-3.96ZM4.26 14a7.8 7.8 0 0 1 0-4h3.58a15.3 15.3 0 0 0-.14 2c0 .68.05 1.35.14 2H4.26Zm.81 2h3.17c.36 1.32.86 2.54 1.48 3.64A8.03 8.03 0 0 1 5.07 16Zm3.17-8H5.07a8.03 8.03 0 0 1 4.65-3.64A14.4 14.4 0 0 0 8.24 8ZM12 19.96c-.93-1.2-1.68-2.52-2.13-3.96h4.26c-.45 1.44-1.2 2.76-2.13 3.96ZM14.48 14H9.52a13.4 13.4 0 0 1-.17-2c0-.68.06-1.35.17-2h4.96c.11.65.17 1.32.17 2s-.06 1.35-.17 2Zm-.2 5.64c.62-1.1 1.12-2.32 1.48-3.64h3.17a8.03 8.03 0 0 1-4.65 3.64ZM16.16 14c.09-.65.14-1.32.14-2s-.05-1.35-.14-2h3.58a7.8 7.8 0 0 1 0 4h-3.58Z',
  email: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 2v.51l8 5 8-5V6H4Zm0 12h16V8.86l-7.47 4.67a1 1 0 0 1-1.06 0L4 8.86V18Z',
  whatsapp: 'M12 2a10 10 0 0 0-8.66 15l-1.3 4.74 4.86-1.28A10 10 0 1 0 12 2Zm5.43 14.12c-.23.64-1.34 1.22-1.84 1.3-.49.08-.95.36-3.19-.52-2.7-1.06-4.42-3.79-4.55-3.97-.13-.18-1.09-1.45-1.09-2.77s.69-1.97.94-2.23c.24-.27.53-.34.71-.34h.51c.17 0 .39-.06.61.47.23.54.77 1.88.84 2.02.07.13.11.29.02.47-.09.18-.13.29-.27.45-.13.15-.28.34-.4.46-.13.13-.27.27-.12.53.16.27.69 1.14 1.48 1.84 1.02.91 1.88 1.19 2.15 1.33.27.13.43.11.58-.07.16-.18.67-.78.85-1.05.18-.27.36-.22.6-.13.25.09 1.56.74 1.83.87.27.13.45.2.51.31.07.11.07.64-.16 1.28Z',
  bio: 'M10.59 13.41a2 2 0 0 1 0-2.82l3.18-3.18a4 4 0 0 1 5.66 5.66l-1.41 1.41a1 1 0 1 1-1.42-1.41l1.42-1.42a2 2 0 1 0-2.83-2.82l-3.18 3.18a2 2 0 0 1-2.82 0h.4Zm2.82-2.82a2 2 0 0 1 0 2.82l-3.18 3.18a4 4 0 0 1-5.66-5.66l1.41-1.41a1 1 0 0 1 1.42 1.41l-1.42 1.42a2 2 0 0 0 2.83 2.82l3.18-3.18a2 2 0 0 1 2.82 0h-.4Z',
};

function brandIcon(key, x, y, size, fill) {
  const d = SOCIAL_PATHS[key] || SOCIAL_PATHS.portfolio;
  const s = n2(size / 24);
  return `<g transform="translate(${n2(x)} ${n2(y)}) scale(${s})"><path d="${d}" fill="${fill}"/></g>`;
}

function svgCard(w, h, body, title, { bg, stroke, decor = '' }) {
  clipUid = 0;
  const W = w + GUTTER * 2;
  const H = h + GUTTER_Y * 2;
  const card = sqPath(0, 0, w, h, R.card);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${KEYFRAMES}</style>
<defs><clipPath id="card"><path d="${card}"/></clipPath></defs>
<g transform="translate(${GUTTER} ${GUTTER_Y})">
<path d="${card}" fill="${bg}"${stroke ? ` stroke="${stroke}" stroke-width="1"` : ''}/>
<g clip-path="url(#card)">${decor}</g>
${body}
</g>
</svg>`;
}

const readJson = async (filePath) => {
  const raw = await readFile(filePath, 'utf8');
  return JSON.parse(raw.replace(/^\uFEFF/, ''));
};

// ============================================================================
// SIGNATURE CARDS (WEB PORTFOLIO BLUE / SKY / DEEP NAVY DESIGN)
// ============================================================================

function drawHero(assets) {
  const w = 884;
  const h = 420;
  const P = 40;
  const cx = 716;
  const cy = 236;
  const avatarDataUri = assets?.avatar?.dataUri || '';
  const couraHaloUri = assets?.orgLogos?.couraHalo || '';
  const portClipId = nextId('portrait');
  const couraClipId = nextId('herocoura');
  const bgGradId = nextId('herobg');
  const orbBlueId = nextId('orbblue');
  const orbCyanId = nextId('orbcyan');
  const shineClipId = nextId('shineclip');
  const shineGradId = nextId('shinegrad');
  const textGradId = nextId('textgrad');

  const decor = [
    `<defs>
      <linearGradient id="${bgGradId}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#071B36"/>
        <stop offset="55%" stop-color="#0B2247"/>
        <stop offset="100%" stop-color="#0F2D5E"/>
      </linearGradient>
      <radialGradient id="${orbBlueId}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${PAL.royalBright}" stop-opacity="0.48"/>
        <stop offset="100%" stop-color="${PAL.royalBright}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${orbCyanId}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${PAL.cyan}" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="${PAL.cyan}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${textGradId}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#60A5FA"/>
        <stop offset="50%" stop-color="#38BDF8"/>
        <stop offset="100%" stop-color="#00B7FF"/>
      </linearGradient>
      <clipPath id="${portClipId}"><circle cx="${cx}" cy="${cy}" r="110"/></clipPath>
    </defs>`,
    // Portfolio Graph-Paper grid + V3 Abstract Connected Ribbons + Blue/Cyan ambient glow orbs
    graphGrid(w, h, PAL.skyGlow, 0.08, 32),
    `<path d="M -20 356 C 140 310, 260 392, 410 342 C 510 308, 560 358, 630 330" fill="none" stroke="${PAL.skyGlow}" stroke-width="1.8" stroke-opacity="0.24" stroke-linecap="round"/>`,
    `<path d="M 380 -10 C 440 72, 540 26, 610 88" fill="none" stroke="${PAL.cyan}" stroke-width="1.5" stroke-opacity="0.22" stroke-dasharray="4 5" stroke-linecap="round"/>`,
    `<circle cx="745" cy="140" r="210" fill="url(#${orbBlueId})" class="float"/>`,
    `<circle cx="620" cy="340" r="175" fill="url(#${orbCyanId})"/>`,
    // Sky-blue circular halo & concentric rings around Rakha's portrait
    `<circle cx="${cx}" cy="${cy}" r="116" fill="${PAL.royal}" fill-opacity="0.35" class="pop"/>`,
    rings(cx, cy, 130, PAL.skyGlow, 3, 15, 1.2, 0.22),
    sparkle(832, 314, 18, PAL.skyGlow, 'spin', 0.4),
    avatarDataUri
      ? `<g clip-path="url(#${portClipId})" class="fade" style="animation-delay:0.15s">
           <rect x="${cx - 114}" y="${cy - 114}" width="228" height="228" fill="#0D2854"/>
           <image href="${avatarDataUri}" x="${cx - 114}" y="${cy - 112}" width="228" height="228" preserveAspectRatio="xMidYMin slice"/>
         </g>
         <circle cx="${cx}" cy="${cy}" r="112" fill="none" stroke="${PAL.skyGlow}" stroke-width="2.5" stroke-opacity="0.85"/>`
      : '',
    // Floating Coura Mascot Sticker next to portrait (matching Hero section!)
    couraHaloUri
      ? `<defs><clipPath id="${couraClipId}"><circle cx="598" cy="320" r="28"/></clipPath></defs>
         <g class="pop" style="animation-delay:0.35s">
           <circle cx="598" cy="320" r="30" fill="${PAL.white}" stroke="${PAL.skyGlow}" stroke-width="2"/>
           <g clip-path="url(#${couraClipId})">
             <image href="${couraHaloUri}" x="572" y="294" width="52" height="52" preserveAspectRatio="xMidYMid meet"/>
           </g>
         </g>`
      : '',
  ].join('');

  const y1 = 122;
  const y2 = 186;
  const secondText = txt(P - 2, y2, 'Portfolio', {
    display: true,
    size: 60,
    weight: 800,
    fill: `url(#${textGradId})`,
  });

  // Top-right pulsing Emerald badge matching Portfolio Navbar & Hero "Available for Work"
  const avText = 'LIVE · MRAKHA.MY.ID';
  const avW = approxWidth(avText, 10.2, true) + 38;
  const avX = w - P - avW;
  const avMarkup =
    `<g class="pop" style="animation-delay:0.25s">` +
    sq(avX, P - 6, avW, 28, { r: 'pill', fill: '#0C2D3A', stroke: PAL.emerald }) +
    `<circle cx="${avX + 16}" cy="${P + 8}" r="4" fill="${PAL.emerald}"/>` +
    `<circle class="pulse" style="animation-delay:1.1s" cx="${avX + 16}" cy="${P + 8}" r="4" fill="${PAL.emerald}"/>` +
    txt(avX + 27, P + 12, avText, { mono: true, size: 10.2, weight: 700, fill: '#6EE7B7' }) +
    `</g>`;

  const tags = ['Portfolio Web V3.0', 'bio.mrakha.my.id', 'Coura AI & Admin CMS V3'];
  let px = P;
  const tagPills = tags
    .map((label, idx) => {
      const p = pill(px, 288, label, {
        fill: '#102A54',
        color: '#E0F2FE',
        stroke: '#2563EB',
        size: 11.2,
        h: 28,
        mono: false,
        padX: 13,
        cls: 'rise',
        delay: 0.3 + idx * 0.06,
      });
      px += p.w + 8;
      return p.markup;
    })
    .join('');

  const metaY = h - P + 4;
  const metaItems = ['React 18 + Vite 5', 'TypeScript + Tailwind', 'Supabase SWR + Cloudflare Edge'];
  let mx = P;
  const metaMarkup = metaItems
    .map((item, i) => {
      let s = '';
      if (i > 0) {
        s += `<circle cx="${mx + 6}" cy="${metaY - 4}" r="2" fill="${PAL.skyGlow}"/>`;
        mx += 18;
      }
      s += txt(mx, metaY, item, { mono: true, size: 11, weight: 600, fill: '#BAE6FD', cls: 'fade', delay: 0.45 });
      mx += approxWidth(item, 11, true) + 6;
      return s;
    })
    .join('');

  const body = [
    txt(P, P + 12, 'GITHUB.COM/COURAA0/MY-PORTOFOLIO', { mono: true, size: 11, weight: 700, fill: PAL.skyGlow, cls: 'rise' }),
    avMarkup,
    txt(P - 2, y1, "Rakha's Web", { display: true, size: 58, weight: 800, fill: PAL.white, cls: 'rise', delay: 0.08 }),
    `<defs>
      <linearGradient id="${shineGradId}" x1="0" x2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0"/>
        <stop offset="0.5" stop-color="#fff" stop-opacity="0.85"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="${shineClipId}">${secondText}</clipPath>
    </defs>
    <g class="rise" style="animation-delay:0.14s">
      ${secondText}
      <g clip-path="url(#${shineClipId})">
        <rect class="shine" style="--to:520px;animation-delay:0.85s" x="-140" y="${y2 - 62}" width="120" height="76" fill="url(#${shineGradId})" transform="skewX(-18)"/>
      </g>
    </g>`,
    txt(P, 228, 'Executive Studio Bento, Bio Hub & CMS V3', { display: true, size: 21, weight: 700, fill: PAL.white, cls: 'rise', delay: 0.2 }),
    txt(P, 254, 'Finexy × Monetra Studio UI, abstract scroll ribbons, Coura AI & Edge/DB telemetry.', { size: 13.2, weight: 500, fill: '#CBD5E1', cls: 'rise', delay: 0.25 }),
    tagPills,
    metaMarkup,
  ].join('');

  return svgCard(w, h, body, "Rakha's Web Portfolio V3.0 — Executive Studio Bento, Bio Hub & CMS Platform", {
    bg: `url(#${bgGradId})`,
    stroke: '#1E406D',
    decor,
  });
}

function drawOverviewCard() {
  const w = 434;
  const h = 396;
  const P = 28;
  const gId = nextId('ovbg');

  const decor = [
    `<defs>
      <linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1D4ED8"/>
        <stop offset="55%" stop-color="#2563EB"/>
        <stop offset="100%" stop-color="#0284C7"/>
      </linearGradient>
    </defs>`,
    graphGrid(w, h, '#FFFFFF', 0.08, 28),
    `<circle cx="388" cy="54" r="108" fill="#38BDF8" fill-opacity="0.22" class="float"/>`,
    rings(378, 58, 32, '#FFFFFF', 3, 13, 1.1, 0.16),
    sparkle(386, 44, 12, '#FFFFFF', 'spin', 0.35),
  ].join('');

  const liveBadge = pill(w - P - 116, 24, 'PORTFOLIO V3', {
    fill: '#1E40AF',
    color: '#FFFFFF',
    stroke: '#60A5FA',
    size: 9.2,
    h: 22,
    padX: 10,
  });

  const tiles = [
    { val: '6', lbl: 'PUBLIC PAGES' },
    { val: '16', lbl: 'ADMIN MODULES' },
    { val: '24+', lbl: 'PROJECTS DATA' },
    { val: '31+', lbl: 'HONORS & HAKI' },
    { val: '3', lbl: 'ACCENT THEMES' },
    { val: '2', lbl: 'LANGUAGES (ID/EN)' },
  ];

  const tileGrid = tiles
    .map((c, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const tx = P + col * 129;
      const ty = 198 + row * 86;
      const accentVal = idx === 1 || idx === 5 ? '#BAE6FD' : '#FFFFFF';
      return [
        sq(tx, ty, 120, 76, { r: 16, fill: '#1E3A8A', stroke: '#60A5FA', opacity: 0.72, cls: 'rise', delay: 0.18 + idx * 0.04 }),
        txt(tx + 14, ty + 39, c.val, { display: true, size: 24, weight: 800, fill: accentVal }),
        txt(tx + 14, ty + 59, c.lbl, { mono: true, size: 8, weight: 700, fill: '#E0F2FE' }),
      ].join('');
    })
    .join('');

  const body = [
    txt(P, 38, '01 // ABOUT THIS PROJECT', { mono: true, size: 11, weight: 700, fill: '#BAE6FD' }),
    liveBadge.markup,
    txt(P, 102, 'Portfolio', { display: true, size: 46, weight: 800, fill: '#FFFFFF', cls: 'rise', delay: 0.06 }),
    txt(P, 132, 'Executive Bento React web app powered by', { size: 13, weight: 500, fill: '#E0F2FE' }),
    txt(P, 150, 'Supabase 2-Tier SWR, Cloudflare Edge & i18n.', { size: 13, weight: 500, fill: '#E0F2FE' }),
    txt(P, 180, 'PLATFORM SCOPE', { mono: true, size: 9.5, weight: 700, fill: '#BAE6FD' }),
    txt(w - P, 180, 'OCEAN · CORAL · LIME', { mono: true, size: 9.5, weight: 700, fill: '#FFFFFF', anchor: 'end' }),
    tileGrid,
  ].join('');

  return svgCard(w, h, body, 'About This Portfolio Web Application', {
    bg: `url(#${gId})`,
    stroke: '#3B82F6',
    decor,
  });
}

function drawBioHubCard(assets) {
  const w = 434;
  const h = 396;
  const P = 28;
  const couraUri = assets?.orgLogos?.couraHalo || assets?.orgLogos?.coura || '';
  const cid = nextId('biocoura');

  // Exact Sky-Blue (#17adf2) + Halftone Dot-Matrix + Crisp White Frosted Glass aesthetic of BioPage!
  const decor = [
    halftoneDots(w, h, '#FFFFFF', 0.22, 14),
    `<circle cx="388" cy="48" r="88" fill="#FFFFFF" fill-opacity="0.16"/>`,
    sparkle(312, 40, 11, '#FFFFFF', 'spin', 0.38),
  ].join('');

  const badge = pill(P, 52, 'BIO.MRAKHA.MY.ID', {
    fill: '#FFFFFF',
    color: PAL.royalDeep,
    stroke: '#FFFFFF',
    size: 9.5,
    h: 22,
    padX: 11,
    cls: 'pop',
    delay: 0.12,
  });

  const couraBadge = couraUri
    ? `<clipPath id="${cid}"><circle cx="378" cy="58" r="24"/></clipPath>
       <circle cx="378" cy="58" r="26" fill="#FFFFFF" stroke="#BAE6FD" stroke-width="2"/>
       <g clip-path="url(#${cid})"><image href="${couraUri}" x="354" y="34" width="48" height="48" preserveAspectRatio="xMidYMid meet"/></g>`
    : '';

  const features = [
    { tag: 'HERO', title: '3D Flip & Swipe QR Pass', sub: 'Multi-QR Switcher (LinkedIn · GitHub · IG · Bio)' },
    { tag: 'BENTO', title: '1×1 Executive Studio Cards', sub: 'Full-width readable link tiles + Elemental Theme' },
    { tag: 'STRIP', title: 'Featured Highlights Strip', sub: 'Swipeable Embla carousel synced with Supabase' },
    { tag: 'MASCOT', title: 'Royal Coura & vCard 3.0', sub: 'Interactive mascot reactions + 1-tap .vcf save' },
  ];

  const rows = features
    .map((f, idx) => {
      const fy = 176 + idx * 50;
      const tagCol = idx % 2 === 0 ? PAL.royal : PAL.sky;
      return [
        sq(P, fy, w - P * 2, 42, { r: 13, fill: '#FFFFFF', stroke: '#E0F2FE', cls: 'rise', delay: 0.15 + idx * 0.05 }),
        sq(P + 10, fy + 10, 52, 22, { r: 'pill', fill: tagCol }),
        txt(P + 36, fy + 24, f.tag, { mono: true, size: 8.3, weight: 800, fill: '#FFFFFF', anchor: 'middle' }),
        txt(P + 72, fy + 20, f.title, { display: true, size: 12.2, weight: 800, fill: '#0F172A' }),
        txt(P + 72, fy + 34, f.sub, { size: 10, weight: 500, fill: '#475569' }),
      ].join('');
    })
    .join('');

  const body = [
    txt(P, 38, '02 // BUILT-IN LINKTREE', { mono: true, size: 11, weight: 700, fill: '#FFFFFF' }),
    badge.markup,
    couraBadge,
    txt(P, 124, 'Bio Hub', { display: true, size: 38, weight: 800, fill: '#FFFFFF', cls: 'rise', delay: 0.06 }),
    txt(P, 150, 'Hostname-routed at bio.* & /bio in one app', { size: 12.5, weight: 600, fill: '#F0F9FF' }),
    rows,
  ].join('');

  return svgCard(w, h, body, 'Built-in Bio Links Hub Feature (bio.mrakha.my.id)', {
    bg: PAL.skyBio,
    stroke: '#38BDF8',
    decor,
  });
}

function drawInteractiveCard(assets) {
  const w = 884;
  const h = 216;
  const P = 30;
  const couraUri = assets?.orgLogos?.coura || '';
  const cid = nextId('aicoura');
  const gId = nextId('intbg');

  const decor = [
    `<defs>
      <linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0B1936"/>
        <stop offset="100%" stop-color="#172E59"/>
      </linearGradient>
    </defs>`,
    graphGrid(w, h, PAL.skyGlow, 0.07, 28),
    `<circle cx="792" cy="48" r="126" fill="${PAL.royal}" fill-opacity="0.22" class="float"/>`,
    dots(772, 146, 5, 3, 12, 2.1, PAL.skyGlow, 0.25),
    sparkle(826, 42, 13, PAL.skyGlow, 'spin', 0.35),
  ].join('');

  const couraChip = couraUri
    ? `<clipPath id="${cid}"><circle cx="62" cy="130" r="24"/></clipPath>
       <circle cx="62" cy="130" r="25" fill="#FFFFFF" stroke="${PAL.skyGlow}" stroke-width="2"/>
       <g clip-path="url(#${cid})"><image href="${couraUri}" x="38" y="106" width="48" height="48" preserveAspectRatio="xMidYMid meet"/></g>`
    : '';

  const leftBox = [
    sq(P, 68, 404, 124, { r: 20, fill: '#10244A', stroke: '#1E40AF', cls: 'rise', delay: 0.1 }),
    couraChip,
    txt(100, 102, 'COURA AI CHATBOT', { mono: true, size: 10.5, weight: 800, fill: PAL.skyGlow }),
    txt(100, 126, 'Multi-LLM · Points & Sub-Points', { display: true, size: 16.2, weight: 800, fill: '#FFFFFF' }),
    txt(100, 148, 'Hierarchical point & sub-point answers, live DB', { size: 11.4, fill: '#CBD5E1' }),
    txt(100, 165, 'knowledge sync, ID/EN auto-match & guardrails.', { size: 11.4, fill: '#CBD5E1' }),
  ].join('');

  const rightBox = [
    sq(450, 68, 404, 124, { r: 20, fill: '#10244A', stroke: '#1E40AF', cls: 'rise', delay: 0.16 }),
    sq(468, 96, 48, 48, { r: 14, fill: '#062825', stroke: PAL.emerald }),
    txt(492, 125, '>_', { mono: true, size: 18, weight: 800, fill: '#34D399', anchor: 'middle' }),
    txt(530, 102, 'WELCOME + RIBBONS + SANDBOX', { mono: true, size: 10.2, weight: 800, fill: '#34D399' }),
    txt(530, 126, 'Cursive Intro & Scroll Network', { display: true, size: 16.2, weight: 800, fill: '#FFFFFF' }),
    txt(530, 148, 'MacBook cursive welcome, scroll-drawn abstract', { size: 11.4, fill: '#CBD5E1' }),
    txt(530, 165, 'card ribbons & retro Termlink CV decryptor.', { size: 11.4, fill: '#CBD5E1' }),
  ].join('');

  const body = [
    sparkle(34, 34, 10, PAL.skyGlow, 'spin', 0.2),
    txt(52, 39, 'SIGNATURE INTERACTIVE FEATURES', { mono: true, size: 11, weight: 700, fill: PAL.skyGlow }),
    txt(w - P, 39, 'BUILT INTO PORTFOLIO', { mono: true, size: 10, weight: 700, fill: '#94A3B8', anchor: 'end' }),
    leftBox,
    rightBox,
  ].join('');

  return svgCard(w, h, body, 'Coura AI Chatbot and Cyber Decryptor Mini-Game', {
    bg: `url(#${gId})`,
    stroke: '#1E3A8A',
    decor,
  });
}

// ============================================================================
// ADAPTIVE CARDS (PORTFOLIO LIGHT WHITE/BLUE & DARK NAVY/SKY)
// ============================================================================

function drawSectionHeader(num, title, subtitle, theme, shapeColor) {
  const w = 884;
  const h = 88;
  const decor = [
    graphGrid(w, h, theme.grid, theme.gridOpacity * 0.65, 24),
    `<circle cx="848" cy="44" r="54" fill="${shapeColor}" fill-opacity="0.1"/>`,
    rings(848, 44, 24, shapeColor, 2, 13, 1.2, 0.22),
    dots(738, 30, 4, 3, 10, 1.8, theme.faint, 0.25),
  ].join('');

  const numPill = pill(858 - approxWidth(`${num} · ${subtitle}`, 10, true) - 24, 31, `${num} · ${subtitle}`, {
    fill: theme.pillBg,
    color: theme.accentText,
    stroke: theme.pillStroke,
    size: 10,
    h: 26,
    padX: 12,
    cls: 'fade',
    delay: 0.15,
  });

  const body = [
    sparkle(36, 44, 12, shapeColor, 'spin', 0.15),
    txt(62, 54, title, { display: true, size: 28, weight: 800, fill: theme.text, cls: 'rise' }),
    numPill.markup,
  ].join('');

  return svgCard(w, h, body, `${title} — ${subtitle}`, {
    bg: theme.surface,
    stroke: theme.stroke,
    decor,
  });
}

function drawFeatureCard(item, idx, theme) {
  const w = 284;
  const h = 158;
  const P = 18;
  const accent = CYCLE[idx % CYCLE.length];
  const descLines = wrapLines(item.desc, 34, 2);

  const decor = [
    `<circle cx="268" cy="18" r="46" fill="${accent}" fill-opacity="0.12"/>`,
  ].join('');

  const tagPill = pill(P, 16, item.route, {
    fill: accent,
    color: '#FFFFFF',
    size: 8.8,
    h: 21,
    padX: 9,
  });

  const body = [
    tagPill.markup,
    arrowBadge(w - 42, 15, { fill: theme.tile, stroke: theme.tileStroke, color: theme.accentText, s: 24 }),
    txt(P, 66, truncateText(item.title, 22), { display: true, size: 17.5, weight: 800, fill: theme.text, cls: 'rise' }),
    txt(P, 89, descLines[0] || '', { size: 11.5, fill: theme.muted }),
    descLines[1] ? txt(P, 106, descLines[1], { size: 11.5, fill: theme.muted }) : '',
    `<line x1="${P}" y1="124" x2="${w - P}" y2="124" stroke="${theme.stroke}" stroke-width="1"/>`,
    txt(P, 142, item.footerLeft, { mono: true, size: 9, weight: 700, fill: theme.accentText }),
    txt(w - P, 142, item.footerRight, { mono: true, size: 9, weight: 600, fill: theme.faint, anchor: 'end' }),
  ].join('');

  return svgCard(w, h, body, `${item.title} (${item.route})`, {
    bg: theme.surface,
    stroke: theme.stroke,
    decor,
  });
}

// Tech Stack Card with 100% real graphical SVG icons (zero text-only pills)
function drawStack(theme, assets) {
  const w = 884;
  const h = 342;
  const themeIcons = assets?.techIcons?.[theme.name] || assets?.techIcons?.dark || {};
  const decor = [
    graphGrid(w, h, theme.grid, theme.gridOpacity * 0.5, 28),
    `<circle cx="848" cy="316" r="108" fill="${PAL.sky}" fill-opacity="0.14"/>`,
    rings(848, 316, 122, PAL.royal, 3, 18, 1.4, 0.2),
    sparkle(816, 42, 12, PAL.sky, 'spin', 0.25),
  ].join('');

  const customV3Icons = {
    pwa: {
      viewBox: '0 0 64 64',
      inner: `<rect width="64" height="64" rx="14" fill="#5A0FC8"/><text x="32" y="39" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="19" fill="#FFFFFF">PWA</text>`,
    },
    markdown: {
      viewBox: '0 0 64 64',
      inner: `<rect width="64" height="64" rx="14" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5"/><path d="M13 42V22h6l7 9 7-9h6v20h-6V31l-7 8-7-8v11h-6Zm33 0-7-9h5V22h4v11h5l-7 9Z" fill="#38BDF8"/>`,
    },
    seo: {
      viewBox: '0 0 64 64',
      inner: `<rect width="64" height="64" rx="14" fill="#059669"/><circle cx="29" cy="28" r="11" stroke="#FFFFFF" stroke-width="4" fill="none"/><path d="M37 36l11 11" stroke="#A7F3D0" stroke-width="4.5" stroke-linecap="round"/>`,
    },
  };

  const groups = [
    {
      label: 'FRONTEND & STUDIO UI',
      sub: 'Bento, Ribbons & Motion',
      color: PAL.royal,
      items: [
        { key: 'ts', name: 'TS' },
        { key: 'js', name: 'JS' },
        { key: 'react', name: 'React 18' },
        { key: 'vite', name: 'Vite 5' },
        { key: 'tailwind', name: 'Tailwind' },
        { key: 'framer', name: 'Motion' },
        { key: 'radixui', name: 'Radix' },
        { key: 'pwa', name: 'PWA SW' },
      ],
    },
    {
      label: 'DATA, SWR CACHE & CHARTS',
      sub: '2-Tier SWR & Telemetry',
      color: PAL.sky,
      items: [
        { key: 'supabase', name: 'Supabase' },
        { key: 'postgres', name: 'Postgres' },
        { key: 'nodejs', name: 'Node.js' },
        { key: 'reactquery', name: 'Query' },
        { key: 'recharts', name: 'Recharts' },
        { key: 'html', name: 'HTML5' },
        { key: 'css', name: 'CSS3' },
      ],
    },
    {
      label: 'AI, SEO, COMMS & I18N',
      sub: 'Multi-LLM, Mail & QR',
      color: PAL.emerald,
      items: [
        { key: 'groq', name: 'Groq AI' },
        { key: 'markdown', name: 'Markdown' },
        { key: 'emailjs', name: 'EmailJS' },
        { key: 'i18next', name: 'i18next' },
        { key: 'qrcode', name: 'QR Pass' },
        { key: 'seo', name: 'JSON-LD' },
      ],
    },
    {
      label: 'EDGE, WORKERS & QA',
      sub: 'Cloudflare Edge & Tests',
      color: PAL.indigo,
      items: [
        { key: 'cloudflare', name: 'CF Pages' },
        { key: 'wrangler', name: 'Workers' },
        { key: 'vitest', name: 'Vitest' },
        { key: 'git', name: 'Git' },
        { key: 'github', name: 'GitHub' },
        { key: 'vscode', name: 'VS Code' },
      ],
    },
  ];

  const coords = [
    { x: 24, y: 66 },
    { x: 450, y: 66 },
    { x: 24, y: 198 },
    { x: 450, y: 198 },
  ];

  const blocks = groups
    .map((group, idx) => {
      const { x, y } = coords[idx];
      const iconSize = 35;
      const cellStep = 47;
      const startX = x + 16;
      const iy = y + 48;

      const iconNodes = group.items
        .map((it, iIdx) => {
          const ic = themeIcons[it.key] || customV3Icons[it.key];
          const ix = startX + iIdx * cellStep;
          const delay = 0.06 + idx * 0.05 + iIdx * 0.02;
          const svgNode = ic && ic.inner
            ? `<g class="pop" style="animation-delay:${delay.toFixed(2)}s"><svg x="${ix}" y="${iy}" width="${iconSize}" height="${iconSize}" viewBox="${esc(ic.viewBox || '0 0 256 256')}">${ic.inner}</svg></g>`
            : sq(ix, iy, iconSize, iconSize, { r: 10, fill: theme.surface, stroke: theme.tileStroke });
          const cap = txt(ix + iconSize / 2, iy + iconSize + 13, it.name, {
            mono: true,
            size: 7.6,
            weight: 700,
            fill: theme.faint,
            anchor: 'middle',
          });
          return svgNode + cap;
        })
        .join('');

      return [
        sq(x, y, 410, 118, { r: 18, fill: theme.tile, stroke: theme.tileStroke, cls: 'rise', delay: idx * 0.05 }),
        `<rect x="${x + 16}" y="${y + 16}" width="4" height="20" rx="2" fill="${group.color}"/>`,
        txt(x + 28, y + 28, group.label, { mono: true, size: 10.2, weight: 800, fill: theme.text }),
        txt(x + 394, y + 28, group.sub, { size: 10, fill: theme.faint, anchor: 'end' }),
        iconNodes,
      ].join('');
    })
    .join('');

  const body = [
    sparkle(34, 34, 10, PAL.sky, 'spin', 0.2),
    txt(52, 38, '03 // PORTFOLIO TECH STACK', { mono: true, size: 11, weight: 700, fill: theme.accentText }),
    txt(854, 38, '27 VERIFIED TECHNOLOGIES', { mono: true, size: 9.8, weight: 700, fill: theme.faint, anchor: 'end' }),
    blocks,
  ].join('');

  return svgCard(w, h, body, 'Portfolio Architecture and Verified Tech Stack Icons', {
    bg: theme.surface,
    stroke: theme.stroke,
    decor,
  });
}

function drawQuickStart(theme) {
  const w = 884;
  const h = 192;
  const decor = [
    graphGrid(w, h, theme.grid, theme.gridOpacity * 0.5, 28),
    rings(854, 34, 24, theme.accentText, 3, 14, 1.1, 0.14),
    sparkle(838, 34, 9, PAL.sky, 'spin', 0.25),
  ].join('');

  const steps = [
    {
      tag: '01 · SETUP ENV',
      title: 'Install & Environment',
      cmd: 'npm install',
      detail: 'VITE_SUPABASE_*, VITE_GROQ_API_KEY, VITE_ADMIN_PATH',
      col: PAL.royal,
    },
    {
      tag: '02 · DEV & TEST',
      title: 'Local Dev & Typecheck',
      cmd: 'npm run dev · npm test',
      detail: 'Vite HMR, 39+ Vitest tests & tsconfig.app',
      col: PAL.sky,
    },
    {
      tag: '03 · DEPLOY EDGE',
      title: 'Cloudflare Pages + Edge',
      cmd: 'npm run deploy:cf',
      detail: 'vite build + CF Functions + PWA SW v3',
      col: PAL.emerald,
    },
  ];

  const tiles = steps
    .map((item, idx) => {
      const tx = 44 + idx * 276;
      return [
        sq(tx, 64, 264, 104, { r: 16, fill: theme.tile, stroke: theme.tileStroke, cls: 'rise', delay: idx * 0.06 }),
        `<circle cx="${tx + 18}" cy="86" r="4.5" fill="${item.col}"/>`,
        txt(tx + 30, 90, item.tag, { mono: true, size: 9.2, weight: 700, fill: theme.accentText }),
        txt(tx + 16, 110, item.title, { display: true, size: 14, weight: 800, fill: theme.text }),
        txt(tx + 16, 133, item.cmd, { mono: true, size: 11, weight: 700, fill: theme.accentAlt }),
        txt(tx + 16, 152, truncateText(item.detail, 38), { size: 9.6, fill: theme.muted }),
      ].join('');
    })
    .join('');

  const body = [
    sq(22, 26, 6, 140, { r: 3, fill: theme.accentText }),
    txt(44, 44, '04 // QUICK START & SCRIPTS', { mono: true, size: 11, weight: 700, fill: theme.accentText }),
    txt(854, 44, 'VITE · WRANGLER · SUPABASE', { mono: true, size: 9.8, weight: 700, fill: theme.faint, anchor: 'end' }),
    tiles,
  ].join('');

  return svgCard(w, h, body, 'Quick Start & Deployment Commands for My-Portofolio', {
    bg: theme.surface,
    stroke: theme.stroke,
    decor,
  });
}

function drawSocialCard(item, theme, assets) {
  const w = 209;
  const h = 72;
  const couraUri = item.key === 'coura' ? (assets?.orgLogos?.couraHalo || assets?.orgLogos?.coura) : null;
  const cid = nextId('coura');
  const iconMarkup = couraUri
    ? [
        `<clipPath id="${cid}"><circle cx="36" cy="36" r="21"/></clipPath>`,
        `<circle cx="36" cy="36" r="22" fill="#E0F2FE" stroke="${item.color}" stroke-width="1.5"/>`,
        `<g clip-path="url(#${cid})"><image href="${couraUri}" x="16" y="16" width="40" height="40" preserveAspectRatio="xMidYMid meet"/></g>`,
      ].join('')
    : `<circle cx="36" cy="36" r="22" fill="${item.color}"/>` + brandIcon(item.key, 26, 26, 20, '#FFFFFF');

  const body = [
    iconMarkup,
    txt(68, 33, item.label, { display: true, size: 15, weight: 800, fill: theme.text }),
    txt(68, 50, truncateText(item.handle, 17), { mono: true, size: 9.8, fill: theme.muted }),
    txt(w - 20, 41, '↗', { display: true, size: 14, weight: 800, fill: theme.faint, anchor: 'end' }),
  ].join('');

  return svgCard(w, h, body, `${item.label} — ${item.handle}`, {
    bg: theme.surface,
    stroke: theme.stroke,
  });
}

function drawFooter() {
  const w = 884;
  const h = 232;
  const P = 42;
  const gId = nextId('footbg');

  const decor = [
    `<defs>
      <linearGradient id="${gId}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#071B36"/>
        <stop offset="65%" stop-color="#0F2C5C"/>
        <stop offset="100%" stop-color="#1D4ED8"/>
      </linearGradient>
    </defs>`,
    graphGrid(w, h, PAL.skyGlow, 0.08, 28),
    `<circle cx="792" cy="48" r="142" fill="${PAL.cyan}" fill-opacity="0.16" class="float"/>`,
    rings(792, 48, 36, PAL.skyGlow, 3, 18, 1.2, 0.18),
    dots(738, 34, 5, 3, 12, 2.2, '#FFFFFF', 0.3),
    sparkle(826, 62, 18, PAL.skyGlow, 'spin', 0.35),
  ].join('');

  const body = [
    txt(P, 46, 'CRAFTED FOR CLARITY, SPEED & UX', { mono: true, size: 11, weight: 700, fill: PAL.skyGlow }),
    txt(P, 106, 'Explore the live', { display: true, size: 44, weight: 800, fill: '#FFFFFF', cls: 'rise', delay: 0.06 }),
    txt(P, 158, 'mrakha.my.id', { display: true, size: 50, weight: 800, fill: PAL.skyGlow, cls: 'rise', delay: 0.12 }),
    txt(P, 198, 'Muhammad Rakha Syamputra · Built with React, Supabase, Groq AI & Cloudflare', {
      size: 13,
      weight: 500,
      fill: '#CBD5E1',
    }),
  ].join('');

  return svgCard(w, h, body, 'Explore Live Portfolio at mrakha.my.id', {
    bg: `url(#${gId})`,
    stroke: '#1E40AF',
    decor,
  });
}

function drawCta(iconKey, label, sub, bg, fg, strokeCol) {
  const w = 284;
  const h = 60;
  const isNavy = bg === PAL.midnight;
  const badgeBg = isNavy ? PAL.sky : '#FFFFFF';
  const badgeFg = isNavy ? '#FFFFFF' : PAL.royalDeep;
  const body = [
    `<circle cx="32" cy="30" r="18" fill="${fg}" fill-opacity="0.16"/>`,
    brandIcon(iconKey, 23, 21, 18, fg),
    txt(60, 29, label, { display: true, size: 15.5, weight: 800, fill: fg }),
    txt(60, 46, sub, { mono: true, size: 9.8, weight: 600, fill: fg, opacity: 0.9 }),
    arrowBadge(w - 46, 15, { fill: badgeBg, color: badgeFg, s: 30 }),
  ].join('');
  return svgCard(w, h, body, `${label} — ${sub}`, { bg, stroke: strokeCol });
}

// ============================================================================
// MAIN GENERATOR
// ============================================================================

async function run() {
  const assets = await readJson(ASSETS_PATH);
  await mkdir(CARDS_DIR, { recursive: true });
  const written = new Set();

  const writeTile = async (file, svg) => {
    await writeFile(path.join(CARDS_DIR, file), svg, 'utf8');
    written.add(file);
  };

  const surfaces = [
    {
      slug: 'home',
      route: '/ · HOME',
      title: 'Home & Welcome',
      desc: 'Cursive Welcome, 3D Flip Hero, 56+ Skills, Projects & Honors.',
      footerLeft: 'RIBBON NETWORK',
      footerRight: 'SWR CACHED',
      url: 'https://mrakha.my.id/',
    },
    {
      slug: 'about',
      route: '/about',
      title: 'About & Telemetry',
      desc: '3D QR Flip Portrait, Career Snapshot, Education & GitHub Stats.',
      footerLeft: '3D FLIP + GITHUB',
      footerRight: 'SEO JSON-LD',
      url: 'https://mrakha.my.id/about',
    },
    {
      slug: 'experience',
      route: '/experience',
      title: 'Experience & Comp',
      desc: 'Symmetrical split-bento Career & National Competition dossier.',
      footerLeft: 'METLAND + CITIASIA',
      footerRight: 'SPLIT BENTO',
      url: 'https://mrakha.my.id/experience',
    },
    {
      slug: 'projects',
      route: '/projects',
      title: 'Projects Catalog',
      desc: '24+ works with 2-col Bento detail modal & fullscreen zoom.',
      footerLeft: '24+ PROJECTS',
      footerRight: 'CASE MODAL',
      url: 'https://mrakha.my.id/projects',
    },
    {
      slug: 'achievements',
      route: '/achievements',
      title: 'Awards & HAKI',
      desc: '31+ honors, speaker talks & HAKI with 120fps mobile sheet.',
      footerLeft: '31+ HONORS',
      footerRight: '120FPS SHEET',
      url: 'https://mrakha.my.id/achievements',
    },
    {
      slug: 'contact',
      route: '/contact',
      title: 'Contact & Guestbook',
      desc: 'Direct channels, EmailJS + DB inbox & Royal Coura 3D Guestbook.',
      footerLeft: 'EMAILJS + DB',
      footerRight: '3D AVATARS',
      url: 'https://mrakha.my.id/contact',
    },
  ];

  const adminModules = [
    {
      slug: 'cms',
      route: 'CMS CRUD',
      title: 'Dynamic Content',
      desc: 'Manage Projects, Categories, Career, Competitions, Edu & Honors.',
      footerLeft: 'SUPABASE CRUD',
      footerRight: 'CACHE SYNC',
    },
    {
      slug: 'analytics',
      route: 'EDGE + DB',
      title: 'Performance & Analytics',
      desc: 'Cloudflare GraphQL Edge metrics, Web Vitals, DB usage & logs.',
      footerLeft: 'CF EDGE + RPC',
      footerRight: 'LIVE TELEMETRY',
    },
    {
      slug: 'maintenance',
      route: 'GATEKEEPER',
      title: 'Maintenance & System',
      desc: 'Realtime On/Off gate, countdown timer, Bio scope & error pages.',
      footerLeft: 'LIVE CONTROL',
      footerRight: 'FAIL-OPEN',
    },
    {
      slug: 'security',
      route: 'PIN + ALERTS',
      title: 'Security & Watchdog',
      desc: 'SHA-256 PIN Gate, JWT + RLS, 24h lockdown & intrusion alerts.',
      footerLeft: 'SHA-256 + RLS',
      footerRight: 'PROTECTED',
    },
    {
      slug: 'cv',
      route: 'DOCS + FIN',
      title: 'CV & Finance Report',
      desc: 'Dual-lang EN/ID resume PDF storage & Finance analytics report.',
      footerLeft: 'EN/ID + FINANCE',
      footerRight: 'STORAGE + KPI',
    },
    {
      slug: 'social',
      route: 'MODERATION',
      title: 'Inbox & Guestbook',
      desc: 'Contact message replies, LinkedIn/IG embeds & Royal Coura crown.',
      footerLeft: 'INBOX + EMBEDS',
      footerRight: 'MODERATION',
    },
  ];

  const socials = [
    { key: 'portfolio', label: 'Portfolio', handle: 'mrakha.my.id', url: 'https://mrakha.my.id', color: PAL.royal },
    { key: 'bio', label: 'Bio Hub', handle: 'bio.mrakha.my.id', url: 'https://bio.mrakha.my.id', color: PAL.skyBio },
    { key: 'linkedin', label: 'LinkedIn', handle: '/in/rakha05', url: 'https://www.linkedin.com/in/rakha05/', color: '#0A66C2' },
    { key: 'github', label: 'GitHub', handle: '@Couraa0', url: 'https://github.com/Couraa0', color: '#1E293B' },
    { key: 'email', label: 'Email', handle: 'Gmail Direct', url: 'mailto:muhammadrakhasyamputra@gmail.com', color: PAL.royalDeep },
    { key: 'whatsapp', label: 'WhatsApp', handle: '+62 878-7131-0560', url: 'https://wa.me/6287871310560', color: '#059669' },
    { key: 'instagram', label: 'Instagram', handle: '@couraa0', url: 'https://www.instagram.com/couraa0', color: '#E11D48' },
    { key: 'coura', label: 'Coura AI', handle: 'AI Assistant', url: 'https://mrakha.my.id', color: PAL.sky },
  ];

  // Signature cards (Web Portfolio Blue/Sky/Midnight Navy design)
  await writeTile('hero.svg', drawHero(assets));
  await writeTile('overview.svg', drawOverviewCard());
  await writeTile('biohub.svg', drawBioHubCard(assets));
  await writeTile('interactive.svg', drawInteractiveCard(assets));
  await writeTile('footer.svg', drawFooter());
  await writeTile('cta-portfolio.svg', drawCta('portfolio', 'Portfolio', 'mrakha.my.id', PAL.royal, '#FFFFFF', '#3B82F6'));
  await writeTile('cta-bio.svg', drawCta('bio', 'Bio Hub', 'bio.mrakha.my.id', PAL.skyBio, '#FFFFFF', '#38BDF8'));
  await writeTile('cta-linkedin.svg', drawCta('linkedin', 'LinkedIn', '/in/rakha05', PAL.midnight, '#FFFFFF', '#1E3A5F'));

  // Adaptive Light / Dark Bento cards
  for (const theme of Object.values(THEMES)) {
    const s = theme.name;
    await writeTile(
      `h-surfaces-${s}.svg`,
      drawSectionHeader('01 // WEBSITE PAGES', 'Public Routes & Pages', 'MRAKHA.MY.ID', theme, PAL.royal)
    );
    for (let i = 0; i < surfaces.length; i++) {
      await writeTile(`surface-${surfaces[i].slug}-${s}.svg`, drawFeatureCard(surfaces[i], i, theme));
    }
    await writeTile(
      `h-admin-${s}.svg`,
      drawSectionHeader('02 // ADMIN PORTAL V3', 'CMS, Edge & Security Control', '16 PROTECTED MODULES', theme, PAL.sky)
    );
    for (let i = 0; i < adminModules.length; i++) {
      await writeTile(`admin-${adminModules[i].slug}-${s}.svg`, drawFeatureCard(adminModules[i], i + 1, theme));
    }
    await writeTile(`stack-${s}.svg`, drawStack(theme, assets));
    await writeTile(`quickstart-${s}.svg`, drawQuickStart(theme));
    await writeTile(
      `h-connect-${s}.svg`,
      drawSectionHeader('05 // ECOSYSTEM LINKS', 'Connect & Live Links', 'PORTFOLIO & BIO HUB', theme, PAL.emerald)
    );
    for (const soc of socials) {
      await writeTile(`social-${soc.key}-${s}.svg`, drawSocialCard(soc, theme, assets));
    }
  }

  for (const file of await readdir(CARDS_DIR)) {
    if (!written.has(file)) {
      await rm(path.join(CARDS_DIR, file));
    }
  }

  const adaptiveImg = (base, width, alt) =>
    `<picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/cards/${base}-dark.svg"><img src=".github/readme/cards/${base}-light.svg" width="${width}" alt="${esc(alt)}"></picture>`;

  const linkedAdaptive = (href, base, width, alt) =>
    `<a href="${esc(href)}">${adaptiveImg(base, width, alt)}</a>`;

  const topBento = [
    `<a href="https://mrakha.my.id"><img src=".github/readme/cards/overview.svg" width="50%" alt="About This Portfolio Web App"></a>`,
    `<a href="https://bio.mrakha.my.id"><img src=".github/readme/cards/biohub.svg" width="50%" alt="Built-in Bio Links Hub at bio.mrakha.my.id"></a>`,
    `<a href="https://mrakha.my.id"><img src=".github/readme/cards/interactive.svg" width="100%" alt="Coura AI Chatbot and Cyber Decryptor Mini-Game"></a>`,
    adaptiveImg('h-surfaces', '100%', 'Public Portfolio Routes & Pages'),
    ...surfaces.map((item) => linkedAdaptive(item.url, `surface-${item.slug}`, '33.33%', `${item.title} — ${item.desc}`)),
    adaptiveImg('h-admin', '100%', 'Admin CMS & Security Control'),
    ...adminModules.map((item) => adaptiveImg(`admin-${item.slug}`, '33.33%', `${item.title} — ${item.desc}`)),
    adaptiveImg('stack', '100%', 'Portfolio Tech Stack'),
    adaptiveImg('quickstart', '100%', 'Quick Start & Deployment Commands'),
    adaptiveImg('h-connect', '100%', 'Ecosystem Links & Social Channels'),
    ...socials.map((soc) => linkedAdaptive(soc.url, `social-${soc.key}`, '25%', `${soc.label} — ${soc.handle}`)),
  ].join('');

  const readme = `<!-- GENERATED by .github/readme/generate.mjs — run: node .github/readme/generate.mjs -->

<div align="center"><a href="https://mrakha.my.id"><img src=".github/readme/cards/hero.svg" width="100%" alt="Rakha's Web Portfolio V3.0"></a></div>

<p align="center"><a href="https://github.com/Couraa0/My-Portofolio"><img src="https://img.shields.io/badge/RELEASE-Portfolio_V3.0-0EA5E9?style=flat-square&labelColor=071B36" alt="Portfolio V3.0"></a> <a href="https://mrakha.my.id"><img src="https://img.shields.io/badge/WEB_APP-mrakha.my.id-2563EB?style=flat-square&labelColor=071B36" alt="Live Portfolio"></a> <a href="https://bio.mrakha.my.id"><img src="https://img.shields.io/badge/BIO_HUB-bio.mrakha.my.id-17ADF2?style=flat-square&labelColor=071B36" alt="Bio Hub"></a> <a href="https://github.com/Couraa0/My-Portofolio"><img src="https://img.shields.io/badge/STACK-React_18_%C2%B7_TS_%C2%B7_Supabase_%C2%B7_CF_Edge-10B981?style=flat-square&labelColor=071B36" alt="Tech Stack"></a></p>

<div align="center">${topBento}</div>

<div align="center"><a href="https://mrakha.my.id"><img src=".github/readme/cards/footer.svg" width="100%" alt="Explore mrakha.my.id"></a><a href="https://mrakha.my.id"><img src=".github/readme/cards/cta-portfolio.svg" width="33.33%" alt="Launch Portfolio"></a><a href="https://bio.mrakha.my.id"><img src=".github/readme/cards/cta-bio.svg" width="33.33%" alt="Open Bio Hub"></a><a href="https://www.linkedin.com/in/rakha05/"><img src=".github/readme/cards/cta-linkedin.svg" width="33.33%" alt="Connect on LinkedIn"></a></div>
`;

  await writeFile(path.join(ROOT, 'README.md'), readme, 'utf8');
  console.log(`Generated ${written.size} Web-Portfolio-styled Bento SVG cards + README.md cleanly!`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
