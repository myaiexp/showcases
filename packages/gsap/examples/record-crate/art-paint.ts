// Record Crate: sleeve painters for jazz, soul and electronic, three layouts each
import { HEAVY, MONO, SANS, SERIF, f, ink, type, wrap, type Painter } from './art-kit.ts';

const bg = (c: string): string => `<rect width="200" height="200" fill="${c}"/>`;

export const jazz: Painter = (r, p, rng, _id, v) => {
  const T = r.title.toUpperCase();
  const A = r.artist.toUpperCase();
  if (v === 0) {
    const flip = rng() < 0.5;
    const bandW = 56 + rng() * 26;
    const shapes = `<rect width="${f(bandW)}" height="200" fill="${p[1]}"/><circle cx="${f(124 + rng() * 24)}" cy="${f(80 + rng() * 6)}" r="${f(26 + rng() * 6)}" fill="${p[3]}"/><rect y="124" width="200" height="5" fill="${p[2]}"/><rect y="134" width="200" height="2" fill="${p[2]}"/>`;
    const g = flip ? `<g transform="translate(200 0) scale(-1 1)">${shapes}</g>` : shapes;
    const anchor = flip ? 'end' : 'start';
    const x = flip ? 188 : 12;
    return {
      body:
        bg(p[0]) + g +
        type(wrap(T, 11), { x, y: 186, size: 25, fill: ink(p[0]), family: HEAVY, weight: 900, anchor, width: 150, cw: 0.72, lead: 0.98, up: true }) +
        type([A], { x, y: 16, size: 7, fill: ink(p[0]), family: SANS, anchor, spacing: 1.4, width: 170 }),
    };
  }
  if (v === 1) {
    return {
      body:
        bg(p[0]) + `<rect width="200" height="112" fill="${p[1]}"/><circle cx="152" cy="112" r="38" fill="${p[3]}"/><rect x="0" y="112" width="112" height="6" fill="${ink(p[0])}"/><rect x="170" y="150" width="30" height="50" fill="${p[2]}"/>` +
        type(wrap(T, 9), { x: 12, y: 40, size: 30, fill: ink(p[1]), family: HEAVY, weight: 900, width: 92, cw: 0.72, lead: 1.0 }) +
        type([A], { x: 12, y: 188, size: 7.5, fill: ink(p[0]), family: SANS, spacing: 1.6, width: 150 }),
    };
  }
  return {
    body:
      bg(p[0]) + `<polygon points="0,0 200,0 0,200" fill="${p[1]}"/><circle cx="118" cy="82" r="40" fill="none" stroke="${p[2]}" stroke-width="12"/><circle cx="118" cy="82" r="12" fill="${p[3]}"/><rect x="10" y="140" width="180" height="48" fill="${p[4]}"/>` +
      type([T], { x: 100, y: 164, size: 20, fill: ink(p[4]), family: HEAVY, weight: 900, anchor: 'middle', width: 164, cw: 0.72 }) +
      type([A], { x: 100, y: 180, size: 7, fill: ink(p[4]), family: SANS, anchor: 'middle', spacing: 1.6, width: 164 }),
  };
};

export const soul: Painter = (r, p, rng, _id, v) => {
  if (v === 0) {
    const n = 12 + Math.floor(rng() * 6) * 2;
    const rays: string[] = [];
    for (let i = 0; i < n; i += 2) {
      const a0 = (i / n) * Math.PI * 2;
      const a1 = ((i + 1) / n) * Math.PI * 2;
      rays.push(`<path d="M100 118L${f(100 + Math.cos(a0) * 260)} ${f(118 + Math.sin(a0) * 260)}L${f(100 + Math.cos(a1) * 260)} ${f(118 + Math.sin(a1) * 260)}Z" fill="${p[1]}" opacity=".9"/>`);
    }
    return {
      body:
        bg(p[0]) + rays.join('') + `<circle cx="100" cy="118" r="48" fill="${p[2]}"/><circle cx="100" cy="118" r="36" fill="${p[3]}"/><circle cx="100" cy="118" r="12" fill="${p[1]}"/><rect width="200" height="46" fill="${p[3]}" opacity=".9"/>` +
        type(wrap(r.title, 17), { x: 100, y: 22, size: 19, fill: ink(p[3]), family: SERIF, italic: true, anchor: 'middle', width: 176, cw: 0.5, lead: 1 }) +
        `<rect y="172" width="200" height="28" fill="${p[3]}" opacity=".9"/>` +
        type([r.artist.toUpperCase()], { x: 100, y: 190, size: 8, fill: ink(p[3]), family: SANS, anchor: 'middle', spacing: 2, width: 180 }),
    };
  }
  if (v === 1) {
    const arcs = [90, 72, 54, 36, 18]
      .map((R, i) => `<path d="M${100 - R} 150A${R} ${R} 0 0 1 ${100 + R} 150Z" fill="${[p[1], p[2], p[1], p[2], p[0]][i]}"/>`)
      .join('');
    return {
      body:
        bg(p[0]) + arcs + `<rect y="150" width="200" height="50" fill="${p[3]}"/>` +
        type(wrap(r.title, 20), { x: 100, y: 176, size: 16, fill: ink(p[3]), family: SERIF, italic: true, anchor: 'middle', width: 176, cw: 0.5, lead: 1.05 }) +
        type([r.artist.toUpperCase()], { x: 12, y: 18, size: 7.5, fill: ink(p[0]), family: SANS, spacing: 2, width: 176 }),
    };
  }
  const bands = [0, 1, 2, 3, 4]
    .map((i) => `<rect x="30" y="${f(98 + i * 12 - i * i * 0.6)}" width="160" height="${f(2 + i * 1.8)}" fill="${p[0]}"/>`)
    .join('');
  return {
    body:
      bg(p[0]) + `<circle cx="110" cy="86" r="70" fill="${p[1]}"/><circle cx="110" cy="86" r="46" fill="${p[2]}" opacity=".85"/>${bands}` +
      type(wrap(r.title, 10), { x: 12, y: 188, size: 26, fill: ink(p[0]), family: SERIF, italic: true, width: 170, cw: 0.5, lead: 0.95, up: true }) +
      type([r.artist.toUpperCase()], { x: 12, y: 12, size: 7, fill: ink(p[0]), family: SANS, spacing: 1.6, width: 76 }),
  };
};

export const electronic: Painter = (r, p, rng, id, v) => {
  const T = r.title.toUpperCase();
  if (v === 0) {
    const lines: string[] = [];
    for (let i = -8; i <= 8; i++) lines.push(`<line x1="100" y1="118" x2="${100 + i * 34}" y2="200" stroke="${p[3]}" stroke-width=".8" opacity=".75"/>`);
    for (let i = 0; i < 6; i++) lines.push(`<line x1="0" y1="${f(118 + Math.pow(i / 5, 1.8) * 82)}" x2="200" y2="${f(118 + Math.pow(i / 5, 1.8) * 82)}" stroke="${p[3]}" stroke-width=".8" opacity=".75"/>`);
    const slits = [0, 1, 2, 3, 4, 5].map((i) => `<rect x="40" y="${f(78 + i * 7 + i * i * 0.5)}" width="120" height="${f(1 + i * 0.9)}" fill="${p[0]}"/>`).join('');
    return {
      defs: `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[2]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient>`,
      body:
        bg(p[0]) + `<circle cx="100" cy="${f(84 - rng() * 8)}" r="50" fill="url(#${id}s)"/>${slits}${lines.join('')}<rect y="117" width="200" height="1.4" fill="${p[3]}"/>` +
        type([T], { x: 10, y: 20, size: 11, fill: p[4], family: MONO, weight: 600, spacing: 1.5, width: 180 }) +
        `<rect y="170" width="200" height="30" fill="${p[0]}" opacity=".8"/>` +
        type([r.artist.toUpperCase(), String(r.year)], { x: 10, y: 182, size: 7, fill: p[4], family: MONO, weight: 400, spacing: 2, width: 180, lead: 1.5 }),
    };
  }
  if (v === 1) {
    const rows: string[] = [];
    for (let k = 0; k < 13; k++) {
      const y = 74 + k * 8;
      const amp = 22 * Math.exp(-Math.pow(k - 6, 2) / 10);
      const ph = rng() * 6;
      let d = `M0 ${y}`;
      for (let x = 4; x <= 200; x += 4) d += `L${x} ${f(y - amp * Math.abs(Math.sin(x * 0.07 + ph)) * Math.exp(-Math.pow((x - 100) / 55, 2)))}`;
      rows.push(`<path d="${d}L200 210L0 210Z" fill="${p[0]}" stroke="${k % 4 === 0 ? p[2] : p[1]}" stroke-width="1.2"/>`);
    }
    return {
      body:
        bg(p[0]) + rows.join('') +
        type([T], { x: 12, y: 24, size: 12, fill: p[4], family: MONO, weight: 600, spacing: 1.4, width: 176 }) +
        type([r.artist.toUpperCase() + '  ' + r.year], { x: 12, y: 38, size: 6.5, fill: p[3], family: MONO, weight: 400, spacing: 1.6, width: 176 }),
    };
  }
  const dots: string[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) dots.push(`<circle cx="${16 + i * 8}" cy="${58 + j * 12}" r="1.7" fill="${p[3]}"/>`);
  return {
    body:
      bg(p[0]) + dots.join('') + `<rect x="62" y="56" width="92" height="92" fill="none" stroke="${p[1]}" stroke-width="6" transform="rotate(45 108 102)"/><circle cx="108" cy="102" r="26" fill="${p[2]}"/><circle cx="108" cy="102" r="9" fill="${p[0]}"/>` +
      type(wrap(T, 9), { x: 10, y: 22, size: 15, fill: p[4], family: MONO, weight: 700, spacing: 1, width: 84, lead: 1.15 }) +
      type([r.artist.toUpperCase()], { x: 190, y: 188, size: 7, fill: p[4], family: MONO, anchor: 'end', spacing: 2, width: 150 }),
  };
};
