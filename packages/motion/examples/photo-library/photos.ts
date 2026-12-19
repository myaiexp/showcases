// Photo art drawn from a seed: a graded sky, a sun or moon, layered ridges and water, as inline SVG
import type { Mood, Photo, Scene } from './data.ts';

interface Palette {
  sky: [string, string, string];
  sun: string;
  far: string;
  near: string;
}

const PALETTES: Record<Mood, Palette> = {
  dawn: { sky: ['#2b2f6b', '#c36a7a', '#ffc48a'], sun: '#fff0c9', far: '#a0617f', near: '#1d1a38' },
  day: { sky: ['#3f86d6', '#86bff0', '#e4f3fb'], sun: '#fffbe0', far: '#86aec6', near: '#1f4a52' },
  dusk: { sky: ['#2a1f4d', '#a8456b', '#ff9a5a'], sun: '#ffd9a0', far: '#a2506b', near: '#1a1230' },
  night: { sky: ['#050a1c', '#12234a', '#2b4a7a'], sun: '#f4f1de', far: '#2b4468', near: '#060b16' },
  mist: { sky: ['#8aa0ac', '#b8c6cc', '#e7eceb'], sun: '#ffffff', far: '#a9b9bf', near: '#3c5058' },
};

/** Deterministic random numbers in [0, 1) from a seed. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const channels = (hex: string): number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** `a` blended towards `b` by `t`, as a hex colour. */
export function mix(a: string, b: string, t: number): string {
  const [ca, cb] = [channels(a), channels(b)];
  return '#' + ca.map((v, i) => Math.round(v + (cb[i]! - v) * t).toString(16).padStart(2, '0')).join('');
}

const f = (n: number): string => n.toFixed(1);

/** A closed ridge from edge to edge, jagged for peaks and smooth otherwise. */
function ridge(r: () => number, vw: number, base: number, amp: number, jagged: boolean): string {
  const steps = jagged ? 12 : 7;
  const phase = r() * 6;
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const wave = Math.sin(t * 5 + phase) * 0.5 + Math.sin(t * 11 + phase * 2) * 0.25;
    return [t * vw, base - amp * (0.5 + wave + (jagged ? r() * 0.6 : r() * 0.15))] as const;
  });
  if (jagged) return `M0,100 L${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' L')} L${vw},100 Z`;
  let d = `M0,100 L${f(pts[0]![0])},${f(pts[0]![1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1]!;
    const [x, y] = pts[i]!;
    d += ` Q${f(px)},${f(py)} ${f((px + x) / 2)},${f((py + y) / 2)}`;
  }
  return `${d} L${vw},100 Z`;
}

const HORIZON: Record<Scene, number> = { peaks: 74, hills: 72, dunes: 70, sea: 62, lake: 60 };

const cache = new Map<number, string>();

/** The photo's picture: a sky-gradient box holding an SVG sized to the photo's aspect ratio. */
export function artHtml(p: Photo): string {
  const hit = cache.get(p.n);
  if (hit) return hit;
  const pal = PALETTES[p.mood];
  const r = rng(p.seed);
  const vw = Math.round(p.aspect * 100);
  const horizon = HORIZON[p.scene];
  const water = p.scene === 'sea' || p.scene === 'lake';
  const sx = vw * (0.2 + r() * 0.6);
  const night = p.mood === 'night';
  const sy = night ? 14 + r() * 14 : p.mood === 'day' ? 14 + r() * 16 : horizon - 4 - r() * 14;
  const sr = night ? 4 : 5 + r() * 3;
  let svg = '';
  if (night) {
    for (let i = 0; i < 16; i++) svg += `<circle cx="${f(r() * vw)}" cy="${f(r() * horizon * 0.7)}" r="${f(0.3 + r() * 0.5)}" fill="#fff" opacity="${f(0.4 + r() * 0.5)}"/>`;
  } else {
    for (let i = 0; i < 3; i++) svg += `<rect x="${f(r() * vw)}" y="${f(8 + r() * 28)}" width="${f(18 + r() * 30)}" height="2.2" rx="1.1" fill="#fff" opacity="${f(0.1 + r() * 0.14)}"/>`;
  }
  svg += `<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(sr * 3.4)}" fill="${pal.sun}" opacity="0.16"/><circle cx="${f(sx)}" cy="${f(sy)}" r="${f(sr * 1.9)}" fill="${pal.sun}" opacity="0.28"/><circle cx="${f(sx)}" cy="${f(sy)}" r="${f(sr)}" fill="${pal.sun}"/>`;
  const layers = p.scene === 'dunes' || p.scene === 'sea' ? 3 : 4;
  const surface = water ? mix(pal.sky[2], pal.near, 0.55) : pal.near;
  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1);
    const colour = mix(pal.far, pal.near, t * 0.92);
    const base = horizon + (water ? 1 : 0) + t * (water ? 2 : 14);
    const amp = (p.scene === 'peaks' ? 30 : p.scene === 'dunes' ? 14 : 12) * (0.6 + t * 0.7);
    svg += `<path d="${ridge(r, vw, base, amp * (water ? 0.5 : 1), p.scene === 'peaks')}" fill="${colour}"/>`;
  }
  if (water) {
    svg += `<rect x="0" y="${horizon + 2}" width="${vw}" height="${100 - horizon}" fill="${surface}"/>`;
    for (let i = 0; i < 6; i++) {
      const w = (sr * 3) / (1 + i * 0.35);
      svg += `<rect x="${f(sx - w / 2)}" y="${f(horizon + 4 + i * 5.5)}" width="${f(w)}" height="1.3" rx="0.65" fill="${pal.sun}" opacity="${f(0.55 - i * 0.07)}"/>`;
    }
  }
  const [top, mid, low] = pal.sky;
  const html = `<span class="art" style="background:linear-gradient(180deg,${top} 0%,${mid} 52%,${low} ${horizon + 6}%)"><svg viewBox="0 0 ${vw} 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${svg}</svg></span>`;
  cache.set(p.n, html);
  return html;
}
