// Paints the plan: floor, additive lamp light, hatched shadow, walls, hung artworks, lamps and readout
import { Circle, type CanvasForm, type Group, type UIDragger } from 'pts';
import type { Gallery } from './gallery.ts';

export const LAMPS: { name: string; rgb: [number, number, number] }[] = [
  { name: 'Amber', rgb: [255, 176, 72] },
  { name: 'Ice', rgb: [110, 200, 255] },
  { name: 'Rose', rgb: [255, 112, 160] },
];

const PAL = {
  void: '#0b0910',
  wall: '#3b3140',
  wallEdge: '#d9c7a6',
  floor: '#18141f',
  shadow: 'rgba(6,5,12,0.5)',
  hatch: 'rgba(168,150,205,0.26)',
  frameOff: '#51495c',
  text: '#eadfc8',
  dim: '#8f8499',
};

const rgba = (c: readonly number[], a: number): string => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function trace(ctx: CanvasRenderingContext2D, rings: readonly Group[]): void {
  ctx.beginPath();
  for (const ring of rings) {
    ring.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
  }
}

/** Sum of the lamp colours that see an artwork, lifted so a single lamp still reads as its own colour. */
function mix(seen: readonly number[]): [number, number, number] {
  const out: [number, number, number] = [0, 0, 0];
  for (const i of seen) LAMPS[i % LAMPS.length]!.rgb.forEach((v, k) => (out[k] = Math.min(255, out[k]! + v * 0.85)));
  return out;
}

export interface Painter {
  paint(g: Gallery, preview: boolean, size: [number, number]): void;
}

export function createPainter(form: CanvasForm): Painter {
  const ctx = form.ctx as CanvasRenderingContext2D;
  const tint: [number, number, number][] = [];

  function light(g: Gallery, i: number): void {
    const { rect } = g.scene;
    const p = g.lamps[i]!.group[0]!;
    const poly = g.polys[i];
    if (!poly || poly.length < 3) return;
    const c = LAMPS[i % LAMPS.length]!.rgb;
    const reach = Math.hypot(rect.w, rect.h) * 0.62;
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, reach);
    grad.addColorStop(0, rgba(c, 0.66));
    grad.addColorStop(0.3, rgba(c, 0.34));
    grad.addColorStop(1, rgba(c, 0.05));
    ctx.save();
    trace(ctx, [poly]);
    ctx.clip();
    ctx.fillStyle = grad;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.restore();
  }

  function hatch(g: Gallery): void {
    const { rect } = g.scene;
    if (!g.cover.shadow.length) return;
    ctx.save();
    trace(ctx, g.cover.shadow);
    ctx.fillStyle = PAL.shadow;
    ctx.fill('evenodd');
    ctx.clip('evenodd');
    const gap = 8;
    ctx.beginPath();
    for (let k = -rect.h; k < rect.w; k += gap) {
      ctx.moveTo(rect.x + k, rect.y + rect.h);
      ctx.lineTo(rect.x + k + rect.h, rect.y);
    }
    ctx.strokeStyle = PAL.hatch;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function artworks(g: Gallery, preview: boolean): void {
    const w = preview ? 4 : 5;
    g.scene.art.forEach((art, k) => {
      const seen = g.seen[k] ?? [];
      if (seen.length) tint[k] = mix(seen);
      const glow = g.glow[k] ?? 0;
      const c = tint[k] ?? [255, 255, 255];
      form.ctx.lineCap = 'butt';
      if (glow > 0.02) {
        ctx.strokeStyle = rgba(c, 0.28 * glow);
        ctx.lineWidth = w + 12 * glow;
        ctx.beginPath();
        ctx.moveTo(art.a.x + art.normal.x * 3, art.a.y + art.normal.y * 3);
        ctx.lineTo(art.b.x + art.normal.x * 3, art.b.y + art.normal.y * 3);
        ctx.stroke();
      }
      ctx.strokeStyle = glow > 0.5 ? rgba(c, 1) : PAL.frameOff;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(art.a.x + art.normal.x * 3, art.a.y + art.normal.y * 3);
      ctx.lineTo(art.b.x + art.normal.x * 3, art.b.y + art.normal.y * 3);
      ctx.stroke();
      // the picture itself, a lighter inset of the frame
      ctx.strokeStyle = glow > 0.5 ? '#fff6e6' : '#2a2433';
      ctx.lineWidth = Math.max(1.5, w - 3);
      ctx.beginPath();
      ctx.moveTo(art.a.x * 0.9 + art.b.x * 0.1 + art.normal.x * 3, art.a.y * 0.9 + art.b.y * 0.1 + art.normal.y * 3);
      ctx.lineTo(art.a.x * 0.1 + art.b.x * 0.9 + art.normal.x * 3, art.a.y * 0.1 + art.b.y * 0.9 + art.normal.y * 3);
      ctx.stroke();
    });
  }

  function lampMarks(g: Gallery, preview: boolean): void {
    const r = preview ? 5 : 8;
    g.lamps.forEach((hd: UIDragger, i) => {
      const p = hd.group[0]!;
      const c = LAMPS[i % LAMPS.length]!.rgb;
      const held = hd.state('dragging') as boolean;
      const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.4);
      halo.addColorStop(0, rgba(c, 0.55));
      halo.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 3.4, 0, Math.PI * 2);
      ctx.fill();
      form.fill(rgba(c, 1)).stroke('#fff8ea', held ? 3 : 2).circle(Circle.fromCenter(p, r * (held ? 1.25 : 1)));
      form.fillOnly('#fffaf0').point(p, r * 0.35, 'circle');
      if (!preview && g.selected === i) {
        ctx.setLineDash([3, 4]);
        form.strokeOnly(rgba(c, 0.9), 1.5).point(p, r + 8, 'circle');
        ctx.setLineDash([]);
      }
    });
  }

  function words(g: Gallery, preview: boolean): void {
    const { rect } = g.scene;
    const n = g.seen.filter((s) => s.length).length;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = PAL.text;
    ctx.font = `600 ${preview ? 10 : 12}px Inter, system-ui, sans-serif`;
    ctx.fillText('LAMPLIGHT', rect.x, rect.y - (preview ? 10 : 16) - g.scene.thickness);
    // Ready is told in the header, where the readout is: the two cross-fade in place, so nothing ever covers the plan.
    const right = rect.x + rect.w;
    const base = rect.y - (preview ? 10 : 16) - g.scene.thickness;
    const ready = g.ready > 0.02 ? Math.min(1, g.ready) : 0;
    ctx.textAlign = 'right';
    ctx.font = `500 ${preview ? 10 : 12}px Inter, system-ui, sans-serif`;
    ctx.fillStyle = PAL.dim;
    ctx.globalAlpha = 1 - ready;
    if (ready < 0.98) ctx.fillText(`floor lit ${Math.round(g.cover.lit * 100)}%  ·  hung ${n}/${g.scene.art.length}`, right, base);
    if (ready > 0) {
      ctx.font = `italic 600 ${preview ? 12 : 15}px Georgia, 'Times New Roman', serif`;
      ctx.fillStyle = '#ffe2a8';
      ctx.globalAlpha = ready;
      ctx.fillText(`Exhibition ready  ·  floor lit ${Math.round(g.cover.lit * 100)}%`, right, base);
    }
    ctx.globalAlpha = 1;
  }

  return {
    paint(g, preview, [W, H]) {
      const { rect, floor, obstacles, plinths, thickness: t } = g.scene;
      ctx.fillStyle = PAL.void;
      ctx.fillRect(0, 0, W, H);
      // the outer walls: a band around the floor
      ctx.fillStyle = PAL.wall;
      ctx.fillRect(rect.x - t, rect.y - t, rect.w + 2 * t, rect.h + 2 * t);
      form.fillOnly(PAL.floor).polygon(floor);

      form.composite('lighter');
      g.lamps.forEach((_, i) => light(g, i));
      form.composite();
      hatch(g);

      obstacles.forEach((o, i) => {
        const plinth = plinths.includes(i);
        form.fill(plinth ? '#2c2535' : PAL.wall).stroke(plinth ? '#8d7e9c' : PAL.wallEdge, plinth ? 1.5 : 1).polygon(o);
      });
      ctx.strokeStyle = PAL.wallEdge;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

      artworks(g, preview);
      lampMarks(g, preview);
      words(g, preview);
    },
  };
}
