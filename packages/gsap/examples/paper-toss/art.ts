// Paper Toss art: SVG helpers and the office backdrop (wall, window, floorboards, rug), redrawn on resize
import { project, type Geo } from './physics.ts';

export const NS = 'http://www.w3.org/2000/svg';

export function sv<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  parent?: Element,
): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent?.append(e);
  return e;
}

const n = (v: number): string => v.toFixed(1);

/** Draws the static room into `g`: it replaces whatever was there. */
export function paintBackdrop(g: SVGGElement, geo: Geo): void {
  const { w, h, cx, hy } = geo;
  const parts: string[] = [];

  parts.push(
    `<defs>
      <linearGradient id="pt-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b4750"/><stop offset="1" stop-color="#3a5d66"/></linearGradient>
      <linearGradient id="pt-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d5f3a"/><stop offset="1" stop-color="#b98652"/></linearGradient>
      <radialGradient id="pt-vig" cx="50%" cy="55%" r="75%"><stop offset="0.6" stop-color="#0b1316" stop-opacity="0"/><stop offset="1" stop-color="#0b1316" stop-opacity="0.5"/></radialGradient>
      <linearGradient id="pt-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d2" stop-opacity="0.22"/><stop offset="1" stop-color="#fff3d2" stop-opacity="0"/></linearGradient>
    </defs>`,
  );

  // Wall, baseboard, then the things hung on it
  parts.push(`<rect x="0" y="0" width="${n(w)}" height="${n(hy)}" fill="url(#pt-wall)"/>`);
  for (let i = 1; i < 14; i++) {
    parts.push(`<line x1="${n((w / 14) * i)}" y1="0" x2="${n((w / 14) * i)}" y2="${n(hy)}" stroke="#0e1d22" stroke-opacity="0.12"/>`);
  }
  const bb = Math.max(5, h * 0.022);
  parts.push(`<rect x="0" y="${n(hy - bb)}" width="${n(w)}" height="${n(bb)}" fill="#e9dfc8"/>`);
  parts.push(`<rect x="0" y="${n(hy - 1)}" width="${n(w)}" height="2" fill="#0b1316" fill-opacity="0.35"/>`);

  const ww = Math.min(w * 0.22, 230);
  const wh = hy * 0.58;
  const wx = w * 0.64;
  const wy = hy * 0.14;
  parts.push(
    `<rect x="${n(wx - 5)}" y="${n(wy - 5)}" width="${n(ww + 10)}" height="${n(wh + 10)}" rx="3" fill="#e9dfc8"/>`,
    `<rect x="${n(wx)}" y="${n(wy)}" width="${n(ww)}" height="${n(wh)}" fill="#bfe0e6"/>`,
    `<rect x="${n(wx)}" y="${n(wy + wh * 0.55)}" width="${n(ww)}" height="${n(wh * 0.45)}" fill="#e8d9b0" fill-opacity="0.55"/>`,
    `<path d="M${n(wx + ww / 2)} ${n(wy)}V${n(wy + wh)}M${n(wx)} ${n(wy + wh / 2)}H${n(wx + ww)}" stroke="#e9dfc8" stroke-width="4"/>`,
  );
  // Light from the window across the floor
  const bx0 = wx + ww * 0.1;
  const bx1 = wx + ww * 0.9;
  parts.push(
    `<path d="M${n(bx0)} ${n(hy)}L${n(bx1)} ${n(hy)}L${n(bx1 - w * 0.34)} ${n(h)}L${n(bx0 - w * 0.5)} ${n(h)}Z" fill="url(#pt-beam)"/>`,
  );

  const cr = Math.min(hy * 0.2, 34);
  const cX = w * 0.34;
  const cY = hy * 0.4;
  parts.push(
    `<circle cx="${n(cX)}" cy="${n(cY)}" r="${n(cr + 4)}" fill="#e9dfc8"/>`,
    `<circle cx="${n(cX)}" cy="${n(cY)}" r="${n(cr)}" fill="#f6f1e3"/>`,
    `<path d="M${n(cX)} ${n(cY)}V${n(cY - cr * 0.7)}M${n(cX)} ${n(cY)}L${n(cX + cr * 0.45)} ${n(cY + cr * 0.2)}" stroke="#23333a" stroke-width="2.4" stroke-linecap="round"/>`,
    `<rect x="${n(w * 0.12)}" y="${n(hy * 0.18)}" width="${n(Math.min(w * 0.1, 90))}" height="${n(hy * 0.42)}" fill="#e9dfc8"/>`,
    `<rect x="${n(w * 0.12 + 5)}" y="${n(hy * 0.18 + 5)}" width="${n(Math.min(w * 0.1, 90) - 10)}" height="${n(hy * 0.42 - 10)}" fill="#e8765c"/>`,
    `<circle cx="${n(w * 0.12 + Math.min(w * 0.1, 90) / 2)}" cy="${n(hy * 0.34)}" r="${n(Math.min(w * 0.025, 20))}" fill="#f4efe2"/>`,
  );

  // Floor: boards converge on a vanishing point above the horizon
  parts.push(`<rect x="0" y="${n(hy)}" width="${n(w)}" height="${n(h - hy)}" fill="url(#pt-floor)"/>`);
  const vh = h * 0.5;
  const k = vh / (h - hy + vh);
  const gap = Math.max(50, w / 9);
  let boards = '';
  for (let xb = cx - Math.ceil(cx / gap + 3) * gap; xb < w + gap * 3; xb += gap) {
    boards += `M${n(xb)} ${n(h)}L${n(cx + (xb - cx) * k)} ${n(hy)}`;
  }
  parts.push(`<path d="${boards}" stroke="#4a2c14" stroke-opacity="0.28" stroke-width="1.4" fill="none"/>`);
  let seams = '';
  for (let z = 0.8; z < 14; z *= 1.28) {
    const y = project(geo, 0, 0, z).sy;
    seams += `M0 ${n(y)}H${n(w)}`;
  }
  parts.push(`<path d="${seams}" stroke="#4a2c14" stroke-opacity="0.2" stroke-width="1.2" fill="none"/>`);

  // A rug under the bin, laid out in the same perspective
  const rug = (hw: number, z0: number, z1: number): string => {
    const a = project(geo, -hw, 0, z0);
    const b = project(geo, hw, 0, z0);
    const c = project(geo, hw, 0, z1);
    const d = project(geo, -hw, 0, z1);
    return `M${n(a.sx)} ${n(a.sy)}L${n(b.sx)} ${n(b.sy)}L${n(c.sx)} ${n(c.sy)}L${n(d.sx)} ${n(d.sy)}Z`;
  };
  parts.push(
    `<path d="${rug(1.9, 1.7, 7.2)}" fill="#b4573f"/>`,
    `<path d="${rug(1.7, 1.95, 6.8)}" fill="none" stroke="#f0d9a8" stroke-width="2" stroke-opacity="0.8"/>`,
    `<path d="${rug(1.35, 2.5, 6.1)}" fill="#7a3a2c" fill-opacity="0.55"/>`,
  );
  // The line the thrower stands behind
  const lf = project(geo, 0, 0, 0.5);
  parts.push(`<path d="M${n(lf.sx - w * 0.14)} ${n(lf.sy)}H${n(lf.sx + w * 0.14)}" stroke="#f4efe2" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="6 8"/>`);
  parts.push(`<rect x="0" y="0" width="${n(w)}" height="${n(h)}" fill="url(#pt-vig)"/>`);
  g.innerHTML = parts.join('');
}
