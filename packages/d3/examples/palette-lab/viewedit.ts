// Palette Lab: the HCL hue-chroma disc and the lightness rail, both draggable
import * as d3 from 'd3';
import { discPixels, MAX_SIDE } from './disc.ts';
import { CMAX, hexOf, inGamut, type Hcl } from './scale.ts';
import { surface, type Sized } from './viewutil.ts';

export interface EditorHooks {
  onMove(i: number, patch: Partial<Hcl>): void;
}

/** What each key does to the selected colour. */
const KEYS: Record<string, (p: Hcl) => Partial<Hcl>> = {
  ArrowLeft: (p) => ({ h: (p.h + 357) % 360 }),
  ArrowRight: (p) => ({ h: (p.h + 3) % 360 }),
  ArrowUp: (p) => ({ c: Math.min(CMAX, p.c + 3) }),
  ArrowDown: (p) => ({ c: Math.max(0, p.c - 3) }),
  '+': (p) => ({ l: Math.min(100, p.l + 2) }),
  '=': (p) => ({ l: Math.min(100, p.l + 2) }),
  '-': (p) => ({ l: Math.max(0, p.l - 2) }),
};

interface Hit {
  i: number;
  zone: 'disc' | 'rail';
  x: number;
  y: number;
}

export interface Editor extends Sized {
  draw(points: Hcl[], sel: number): void;
}

const LANE = 20;
const WARN = '#ffb454';
const SEL = '#e8f1ff';

/** `hooks` is null in a card, which gets no pointer input. */
export function createEditor(host: HTMLElement, hooks: EditorHooks | null, bg: readonly [number, number, number]): Editor {
  const s = surface(host);
  const bitmap = document.createElement('canvas');
  const bctx = bitmap.getContext('2d');
  let cachedL = NaN;
  let cachedSide = 0;
  let points: Hcl[] = [];
  let sel = 0;

  function geom() {
    const pad = 12;
    const railW = LANE * Math.max(points.length, 1);
    const labelW = 22;
    const discW = s.w - railW - labelW - pad * 3;
    const d = Math.max(40, Math.min(s.h - pad * 2, discW));
    const railX = s.w - pad - railW;
    return {
      R: d / 2,
      cx: pad + Math.max(0, discW - d) / 2 + d / 2,
      cy: s.h / 2,
      railX,
      railW,
      top: pad + 6,
      bottom: s.h - pad - 6,
    };
  }
  const railY = (g: ReturnType<typeof geom>, l: number): number => g.bottom - (l / 100) * (g.bottom - g.top);
  const discXY = (g: ReturnType<typeof geom>, p: Hcl): [number, number] => {
    const r = (Math.min(p.c, CMAX) / CMAX) * g.R;
    const a = (p.h * Math.PI) / 180;
    return [g.cx + Math.cos(a) * r, g.cy - Math.sin(a) * r];
  };

  function marker(x: number, y: number, p: Hcl, i: number): void {
    const { ctx } = s;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = hexOf(p);
    ctx.fill();
    ctx.lineWidth = i === sel ? 3 : 1.5;
    ctx.strokeStyle = i === sel ? SEL : 'rgba(10,12,16,0.85)';
    ctx.stroke();
    if (!inGamut(p)) {
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, Math.PI * 2);
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = WARN;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = d3.lab(hexOf(p)).l > 58 ? '#10131a' : '#ffffff';
    ctx.font = '600 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), x, y + 0.5);
  }

  function draw(pts: Hcl[], selected: number): void {
    points = pts;
    sel = selected;
    const { ctx } = s;
    if (s.w < 80 || s.h < 80) return;
    const g = geom();
    ctx.clearRect(0, 0, s.w, s.h);
    const l = Math.round(pts[sel]?.l ?? 50);
    // One bitmap pixel per device pixel across the disc, rebuilt only when the lightness or the size changes.
    const side = Math.max(32, Math.min(MAX_SIDE, Math.round(g.R * 2 * (s.canvas.width / s.w))));
    if ((l !== cachedL || side !== cachedSide) && bctx) {
      cachedL = l;
      cachedSide = side;
      bitmap.width = bitmap.height = side;
      bctx.putImageData(new ImageData(discPixels(l, side, bg), side, side), 0, 0);
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(g.cx, g.cy, g.R, 0, Math.PI * 2);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(bitmap, g.cx - g.R, g.cy - g.R, g.R * 2, g.R * 2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1;
    for (const c of [40, 80, 120, CMAX]) {
      ctx.beginPath();
      ctx.arc(g.cx, g.cy, (c / CMAX) * g.R, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](...discXY(g, p)));
    ctx.stroke();
    ctx.setLineDash([]);

    // Rail: the selected point's hue and chroma at every lightness.
    const h = pts[sel]?.h ?? 0;
    const c = pts[sel]?.c ?? 0;
    const step = (g.bottom - g.top) / 50;
    for (let k = 0; k < 50; k++) {
      const col = d3.hcl(h, c, 100 - k * 2 - 1);
      ctx.globalAlpha = col.displayable() ? 1 : 0.28;
      ctx.fillStyle = col.formatHex();
      ctx.fillRect(g.railX, g.top + k * step, g.railW, step + 0.6);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const t of [0, 50, 100]) ctx.fillText(String(t), g.railX - 5, railY(g, t));
    pts.forEach((p, i) => {
      if (i !== sel) marker(...discXY(g, p), p, i);
    });
    pts.forEach((p, i) => {
      if (i !== sel) marker(g.railX + LANE * (i + 0.5), railY(g, p.l), p, i);
    });
    const p = pts[sel];
    if (p) {
      marker(...discXY(g, p), p, sel);
      marker(g.railX + LANE * (sel + 0.5), railY(g, p.l), p, sel);
    }
  }

  function hit(x: number, y: number): Hit | undefined {
    const g = geom();
    let best: Hit | undefined;
    let bestD = 24;
    points.forEach((p, i) => {
      const [dx, dy] = discXY(g, p);
      const rx = g.railX + LANE * (i + 0.5);
      const ry = railY(g, p.l);
      for (const cand of [
        { i, zone: 'disc' as const, x: dx, y: dy },
        { i, zone: 'rail' as const, x: rx, y: ry },
      ]) {
        const d = Math.hypot(x - cand.x, y - cand.y) - (i === sel ? 3 : 0);
        if (d < bestD) [best, bestD] = [cand, d];
      }
    });
    return best;
  }

  if (hooks) {
    const canvas = s.canvas;
    canvas.tabIndex = 0;
    canvas.setAttribute('aria-label', 'Colour editor: arrow keys change hue and chroma, plus and minus change lightness');
    const drag = d3
      .drag<HTMLCanvasElement, unknown, Hit | undefined>()
      .container(canvas)
      .subject((event: { x: number; y: number }) => hit(event.x, event.y))
      .on('start drag', (event: d3.D3DragEvent<HTMLCanvasElement, unknown, Hit>) => {
        const sub = event.subject;
        const g = geom();
        if (sub.zone === 'disc') {
          const a = (Math.atan2(g.cy - event.y, event.x - g.cx) * 180) / Math.PI;
          const r = Math.hypot(event.x - g.cx, event.y - g.cy);
          hooks.onMove(sub.i, { h: (a + 360) % 360, c: Math.min(CMAX, (r / g.R) * CMAX) });
        } else {
          hooks.onMove(sub.i, { l: Math.max(0, Math.min(100, ((g.bottom - event.y) / (g.bottom - g.top)) * 100)) });
        }
      });
    d3.select(canvas).call(drag);
    canvas.addEventListener('keydown', (e) => {
      const p = points[sel];
      if (!p) return;
      const patch = KEYS[e.key]?.(p);
      if (!patch) return;
      e.preventDefault();
      hooks.onMove(sel, patch);
    });
  }

  return { resize: s.resize, draw };
}
