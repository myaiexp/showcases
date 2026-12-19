// Record Crate: sleeve painters for rock, folk and ambient, three layouts each
import { HEAVY, SANS, SERIF, f, ink, type, wrap, type Painter } from './art-kit.ts';

const bg = (c: string): string => `<rect width="200" height="200" fill="${c}"/>`;

export const rock: Painter = (r, p, rng, _id, v) => {
  const T = r.title.toUpperCase();
  const A = r.artist.toUpperCase();
  if (v === 0) {
    const tilt = (rng() < 0.5 ? -1 : 1) * (6 + rng() * 6);
    const stripes = [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${i * 44 - 30}" y="-40" width="18" height="300" fill="${p[1]}" transform="rotate(${f(tilt * 2)} 100 100)"/>`).join('');
    return {
      body:
        bg(p[0]) + stripes + `<polygon points="100,52 178,176 22,176" fill="${p[3]}" stroke="${p[4]}" stroke-width="5"/><circle cx="100" cy="126" r="20" fill="${p[0]}" stroke="${p[4]}" stroke-width="5"/>` +
        `<rect x="8" y="8" width="184" height="184" fill="none" stroke="${p[4]}" stroke-width="3"/><rect x="14" y="14" width="172" height="34" fill="${p[2]}" stroke="${p[4]}" stroke-width="3"/>` +
        type([T], { x: 100, y: 38, size: 22, fill: ink(p[2]), family: HEAVY, weight: 900, anchor: 'middle', width: 160, cw: 0.74 }) +
        `<rect x="40" y="168" width="120" height="16" fill="${p[4]}"/>` +
        type([A], { x: 100, y: 180, size: 9, fill: ink(p[4]), family: HEAVY, weight: 900, anchor: 'middle', spacing: 1, width: 112, cw: 0.74 }),
    };
  }
  if (v === 1) {
    const rings = [70, 52, 34, 16].map((R, i) => `<circle cx="124" cy="84" r="${R}" fill="${[p[1], p[2], p[3], p[0]][i]}"/>`).join('');
    return {
      body:
        bg(p[0]) + rings + `<rect x="-10" y="146" width="220" height="42" fill="${p[4]}" transform="rotate(-4 100 166)"/>` +
        `<g transform="rotate(-4 100 166)">${type([T], { x: 100, y: 176, size: 26, fill: ink(p[4]), family: HEAVY, weight: 900, anchor: 'middle', width: 176, cw: 0.74 })}</g>` +
        type(wrap(A, 9), { x: 12, y: 20, size: 10, fill: ink(p[0]), family: HEAVY, weight: 900, spacing: 1, width: 56, cw: 0.74, lead: 1.1 }),
    };
  }
  return {
    body:
      bg(p[0]) + `<rect x="100" width="100" height="200" fill="${p[1]}"/>` +
      `<text x="100" y="150" font-family="${HEAVY}" font-size="170" font-weight="900" text-anchor="middle" fill="${p[3]}" stroke="${p[4]}" stroke-width="4">${r.title.charAt(0).toUpperCase()}</text>` +
      `<rect y="156" width="200" height="30" fill="${p[4]}"/><rect y="0" width="200" height="22" fill="${p[4]}"/>` +
      type([T], { x: 100, y: 177, size: 19, fill: ink(p[4]), family: HEAVY, weight: 900, anchor: 'middle', width: 180, cw: 0.74 }) +
      type([A], { x: 100, y: 15, size: 9, fill: ink(p[4]), family: HEAVY, weight: 900, anchor: 'middle', spacing: 2, width: 180, cw: 0.74 }),
  };
};

export const folk: Painter = (r, p, rng, _id, v) => {
  if (v === 0) {
    const cols = [p[2], p[3], p[1]];
    const hills = cols.map((c, k) => {
      const base = 104 + k * 22;
      const amp = 10 + rng() * 10;
      const fr = 0.025 + rng() * 0.03;
      const ph = rng() * 6;
      let d = `M0 200L0 ${f(base)}`;
      for (let x = 0; x <= 200; x += 8) d += `L${x} ${f(base + Math.sin(x * fr * 2 + ph) * amp)}`;
      return `<path d="${d}L200 200Z" fill="${c}"/>`;
    });
    return {
      body:
        bg(p[0]) + `<circle cx="${f(60 + rng() * 80)}" cy="${f(76 + rng() * 8)}" r="${f(24 + rng() * 8)}" fill="${p[1]}"/>${hills.join('')}<rect x="10" y="10" width="180" height="180" fill="none" stroke="${p[4]}" stroke-width="1.2"/>` +
        `<rect x="26" y="18" width="148" height="46" fill="${p[0]}" opacity=".94"/>` +
        type(wrap(r.title, 16), { x: 100, y: 38, size: 17, fill: p[4], family: SERIF, italic: true, anchor: 'middle', width: 130, cw: 0.5, lead: 1.1 }) +
        `<rect x="40" y="168" width="120" height="16" fill="${p[0]}" opacity=".94"/>` +
        type([r.artist], { x: 100, y: 180, size: 9, fill: p[4], family: SERIF, anchor: 'middle', weight: 600, width: 110, cw: 0.5 }),
    };
  }
  if (v === 1) {
    const pines: string[] = [];
    for (let x = -6; x < 210; x += 24) {
      const h = 52 + ((x * 7 + r.seed) % 34);
      const c = x % 48 === 0 ? p[3] : p[2];
      pines.push(`<polygon points="${x},200 ${x + 12},${200 - h} ${x + 24},200" fill="${c}"/><polygon points="${x + 3},${200 - h * 0.45} ${x + 12},${200 - h * 1.05} ${x + 21},${200 - h * 0.45}" fill="${c}"/>`);
    }
    return {
      body:
        bg(p[0]) + `<circle cx="146" cy="110" r="22" fill="${p[1]}"/>${pines.join('')}<rect y="186" width="200" height="14" fill="${p[3]}"/>` +
        type([r.artist.toUpperCase()], { x: 100, y: 22, size: 8, fill: p[4], family: SERIF, anchor: 'middle', spacing: 3, width: 170, cw: 0.55 }) +
        type(wrap(r.title, 14), { x: 100, y: 48, size: 22, fill: p[4], family: SERIF, italic: true, anchor: 'middle', width: 170, cw: 0.5, lead: 1.05 }),
    };
  }
  const petals = Array.from({ length: 8 }, (_, i) => `<ellipse cx="100" cy="${f(88 - 34)}" rx="14" ry="30" fill="${i % 2 ? p[2] : p[1]}" opacity=".85" transform="rotate(${i * 45} 100 88)"/>`).join('');
  return {
    body:
      bg(p[0]) + petals + `<circle cx="100" cy="88" r="16" fill="${p[3]}"/><circle cx="100" cy="88" r="6" fill="${p[0]}"/><rect x="10" y="10" width="180" height="180" fill="none" stroke="${p[4]}" stroke-width="1.2"/>` +
      type([r.artist], { x: 100, y: 25, size: 8, fill: p[4], family: SERIF, anchor: 'middle', spacing: 1.5, width: 120, cw: 0.5 }) +
      type(wrap(r.title, 16), { x: 100, y: 180, size: 17, fill: p[4], family: SERIF, italic: true, anchor: 'middle', width: 160, cw: 0.5, lead: 1.1, up: true }),
  };
};

export const ambient: Painter = (r, p, rng, id, v) => {
  const grad = (c: string, i: number): string => `<radialGradient id="${id}r${i}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const T = r.title.toLowerCase();
  if (v === 0) {
    const defs = [`<linearGradient id="${id}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[2]}" stop-opacity=".55"/></linearGradient>`];
    const blobs: string[] = [];
    for (let i = 0; i < 4; i++) {
      defs.push(grad(p[1 + (i % 3)]!, i));
      blobs.push(`<circle cx="${f(30 + rng() * 140)}" cy="${f(30 + rng() * 90)}" r="${f(40 + rng() * 50)}" fill="url(#${id}r${i})"/>`);
    }
    return {
      defs: defs.join(''),
      body:
        bg(p[0]) + `<rect width="200" height="200" fill="url(#${id}bg)"/>${blobs.join('')}<rect y="150" width="200" height="50" fill="${p[0]}" opacity=".6"/><line x1="14" y1="160" x2="186" y2="160" stroke="${p[4]}" stroke-width=".6" opacity=".7"/>` +
        type([T], { x: 14, y: 176, size: 13, fill: p[4], family: SANS, weight: 300, spacing: 3, width: 172, cw: 0.55 }) +
        type([r.artist.toLowerCase()], { x: 14, y: 189, size: 6.5, fill: p[4], family: SANS, weight: 400, spacing: 2, width: 172, cw: 0.55 }),
    };
  }
  if (v === 1) {
    const defs = [1, 2, 3].map((c, i) => `<linearGradient id="${id}b${i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${p[c]}" stop-opacity=".05"/><stop offset=".5" stop-color="${p[c]}" stop-opacity=".8"/><stop offset="1" stop-color="${p[c]}" stop-opacity=".05"/></linearGradient>`);
    let y = 24;
    const bands: string[] = [];
    for (let i = 0; i < 7; i++) {
      const h = 8 + rng() * 22;
      bands.push(`<rect x="${f(rng() * 40 - 20)}" y="${f(y)}" width="${f(150 + rng() * 80)}" height="${f(h)}" fill="url(#${id}b${i % 3})"/>`);
      y += h + 4 + rng() * 6;
    }
    return {
      defs: defs.join(''),
      body:
        bg(p[0]) + bands.join('') + `<circle cx="${f(120 + rng() * 40)}" cy="40" r="9" fill="none" stroke="${p[4]}" stroke-width=".8"/>` +
        type([T], { x: 14, y: 20, size: 11, fill: p[4], family: SANS, weight: 300, spacing: 3.5, width: 120, cw: 0.55 }) +
        type([r.artist.toLowerCase() + ' · ' + r.year], { x: 14, y: 190, size: 6.5, fill: p[4], family: SANS, spacing: 2, width: 172, cw: 0.55 }),
    };
  }
  const defs = [grad(p[1], 0), grad(p[3], 1)];
  const cx = 118 + rng() * 30;
  const cy = 66 + rng() * 10;
  const rings = [14, 26, 38, 50, 62, 74].map((R, i) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${R}" fill="none" stroke="${p[4]}" stroke-width=".6" opacity="${f(0.8 - i * 0.12)}"/>`).join('');
  return {
    defs: defs.join(''),
    body:
      bg(p[0]) + `<circle cx="${f(cx)}" cy="${f(cy)}" r="64" fill="url(#${id}r1)"/><circle cx="${f(cx - 24)}" cy="${f(cy + 18)}" r="46" fill="url(#${id}r0)"/>${rings}<circle cx="${f(cx)}" cy="${f(cy)}" r="5" fill="${p[4]}"/>` +
      type(wrap(T, 13), { x: 14, y: 186, size: 14, fill: p[4], family: SANS, weight: 300, spacing: 2.5, width: 150, cw: 0.55, lead: 1.3, up: true }) +
      type([r.artist.toLowerCase()], { x: 14, y: 196, size: 6, fill: p[4], family: SANS, spacing: 2, width: 150, cw: 0.55 }),
  };
};
