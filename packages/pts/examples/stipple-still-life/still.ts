// Paints the still life in greys into a low-resolution Img.blank: wall, table, fruit, jug, cup, cast shadows
import type { Img } from 'pts';
import { TABLE, type Arrangement, type Item, type Kind, type Light } from './scene.ts';

/** Light, middle and dark grey of each object's shading ramp. */
const TONE: Record<Kind, [number, number, number]> = {
  apple: [170, 85, 14],
  pear: [190, 118, 30],
  lemon: [215, 150, 60],
  jug: [180, 105, 22],
  cup: [200, 135, 45],
};

const grey = (v: number, a = 1): string => `rgba(${Math.round(v)},${Math.round(v)},${Math.round(v)},${a})`;

/** The silhouette of an object standing on the origin, `h` tall, y up being negative. */
function silhouette(kind: Kind, h: number): Path2D {
  const p = new Path2D();
  switch (kind) {
    case 'apple':
      p.ellipse(0, -0.48 * h, 0.55 * h, 0.48 * h, 0, 0, Math.PI * 2);
      break;
    case 'lemon':
      p.ellipse(0, -0.5 * h, 0.8 * h, 0.5 * h, 0, 0, Math.PI * 2);
      break;
    case 'pear':
      p.arc(0, -0.3 * h, 0.3 * h, 0, Math.PI * 2);
      p.moveTo(0.18 * h, -0.72 * h);
      p.arc(0, -0.72 * h, 0.18 * h, 0, Math.PI * 2);
      p.moveTo(-0.27 * h, -0.4 * h);
      p.lineTo(-0.17 * h, -0.72 * h);
      p.lineTo(0.17 * h, -0.72 * h);
      p.lineTo(0.27 * h, -0.4 * h);
      p.closePath();
      break;
    case 'jug':
      p.moveTo(-0.26 * h, 0);
      p.bezierCurveTo(-0.38 * h, -0.05 * h, -0.4 * h, -0.35 * h, -0.3 * h, -0.55 * h);
      p.bezierCurveTo(-0.2 * h, -0.7 * h, -0.17 * h, -0.75 * h, -0.17 * h, -0.86 * h);
      p.lineTo(-0.28 * h, -h);
      p.lineTo(0.2 * h, -h);
      p.lineTo(0.18 * h, -0.86 * h);
      p.bezierCurveTo(0.17 * h, -0.75 * h, 0.2 * h, -0.7 * h, 0.3 * h, -0.55 * h);
      p.bezierCurveTo(0.4 * h, -0.35 * h, 0.38 * h, -0.05 * h, 0.26 * h, 0);
      p.closePath();
      break;
    case 'cup':
      p.moveTo(-0.6 * h, -h);
      p.lineTo(-0.38 * h, -0.1 * h);
      p.quadraticCurveTo(-0.34 * h, 0, -0.2 * h, 0);
      p.lineTo(0.2 * h, 0);
      p.quadraticCurveTo(0.34 * h, 0, 0.38 * h, -0.1 * h);
      p.lineTo(0.6 * h, -h);
      p.closePath();
      break;
  }
  return p;
}

/** Wall, table top and table front under the light: brightest nearest the lamp. */
function paintRoom(ctx: CanvasRenderingContext2D, w: number, h: number, lx: number, ly: number): void {
  const top = TABLE.top * h;
  const edge = (TABLE.top + TABLE.depth) * h;
  const pool = (hi: number, lo: number): CanvasGradient => {
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, w * 1.05);
    g.addColorStop(0, grey(hi));
    g.addColorStop(1, grey(lo));
    return g;
  };
  ctx.fillStyle = pool(252, 206);
  ctx.fillRect(0, 0, w, top);
  ctx.fillStyle = pool(224, 150);
  ctx.fillRect(0, top, w, edge - top);
  ctx.fillStyle = pool(92, 40);
  ctx.fillRect(0, edge, w, h - edge);
  // Grain on the table top gives the stipple something to follow.
  ctx.fillStyle = grey(0, 0.07);
  for (let i = 1; i < 7; i++) ctx.fillRect(0, top + ((edge - top) * i) / 7, w, Math.max(1, h * 0.004));
  ctx.fillStyle = grey(0, 0.45);
  ctx.fillRect(0, top - 0.5, w, Math.max(1, h * 0.006));
  ctx.fillRect(0, edge - 0.5, w, Math.max(1, h * 0.008));
}

/** Where an item stands: base point and pixel height (nearer things are a little bigger). */
export function placement(it: Item, w: number, h: number): { x: number; y: number; h: number } {
  return { x: it.x * w, y: (TABLE.top + 0.04 + (TABLE.depth - 0.05) * it.depth) * h, h: it.h * h * (0.85 + 0.3 * it.depth) };
}

function castShadow(ctx: CanvasRenderingContext2D, it: Item, w: number, h: number, lx: number, ly: number): void {
  const b = placement(it, w, h);
  const top = TABLE.top * h;
  const edge = (TABLE.top + TABLE.depth) * h;
  // The shadow leans away from the lamp, longer the lower the lamp hangs.
  const lean = Math.max(-1.7, Math.min(1.7, (b.x - lx) / Math.max(0.15 * h, b.y - ly)));
  const shape = silhouette(it.kind, b.h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, top, w, edge - top);
  ctx.clip();
  ctx.fillStyle = grey(0, 0.5);
  ctx.beginPath();
  ctx.ellipse(b.x, b.y, 0.36 * b.h, 0.07 * b.h, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.transform(1, 0, -lean, 0.3, b.x, b.y);
  ctx.fill(shape);
  ctx.restore();
  // A faint second shadow on the wall behind, thrown further the further the lamp is off to a side.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, top);
  ctx.clip();
  ctx.fillStyle = grey(0, 0.14);
  ctx.translate(b.x + (b.x - lx) * 0.14, top);
  ctx.scale(1.05, 0.92);
  ctx.fill(shape);
  ctx.restore();
}

function paintItem(ctx: CanvasRenderingContext2D, it: Item, w: number, h: number, lx: number, ly: number): void {
  const b = placement(it, w, h);
  const [hi, mid, lo] = TONE[it.kind];
  // Direction to the lamp from the middle of the object, so the highlight faces it.
  const dx = lx - b.x;
  const dy = ly - (b.y - b.h / 2);
  const len = Math.hypot(dx, dy) || 1;
  const gain = Math.max(0.55, 1 - len / (2 * w));
  const gx = (dx / len) * 0.28 * b.h;
  const gy = -0.5 * b.h + (dy / len) * 0.28 * b.h;
  const g = ctx.createRadialGradient(gx, gy, 0.04 * b.h, gx * 0.4, gy * 0.4 - 0.1 * b.h, 0.95 * b.h);
  g.addColorStop(0, grey(hi * gain));
  g.addColorStop(0.5, grey(mid * gain));
  g.addColorStop(1, grey(lo));
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.fillStyle = g;
  ctx.fill(silhouette(it.kind, b.h));
  const line = Math.max(1, b.h * 0.05);
  ctx.lineCap = 'round';
  if (it.kind === 'jug' || it.kind === 'cup') {
    // A handle on the side away from the lamp, and the dark mouth of the cup.
    const side = dx > 0 ? -1 : 1;
    ctx.strokeStyle = grey(mid * 0.6);
    ctx.lineWidth = line * 1.3;
    ctx.beginPath();
    if (it.kind === 'jug') ctx.ellipse(side * 0.36 * b.h, -0.5 * b.h, 0.14 * b.h, 0.2 * b.h, 0, 0, Math.PI * 2);
    else ctx.ellipse(side * 0.62 * b.h, -0.55 * b.h, 0.2 * b.h, 0.26 * b.h, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = grey(lo * 0.6);
    ctx.beginPath();
    if (it.kind === 'cup') ctx.ellipse(0, -b.h, 0.6 * b.h, 0.11 * b.h, 0, 0, Math.PI * 2);
    else ctx.ellipse(-0.04 * b.h, -b.h, 0.24 * b.h, 0.04 * b.h, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (it.kind === 'apple' || it.kind === 'pear') {
    ctx.strokeStyle = grey(30);
    ctx.lineWidth = line;
    ctx.beginPath();
    const top = it.kind === 'apple' ? -0.95 : -0.9;
    ctx.moveTo(0, top * b.h);
    ctx.lineTo(0.05 * b.h, (top - 0.14) * b.h);
    ctx.stroke();
  }
  ctx.restore();
}

/** Repaints the whole picture for this arrangement and lamp position (lamp in fractions). */
export function paintStill(img: Img, arrangement: Arrangement, light: Light): void {
  const ctx = img.getForm()!.ctx as CanvasRenderingContext2D;
  const w = img.canvas.width;
  const h = img.canvas.height;
  const lx = light.x * w;
  const ly = light.y * h;
  paintRoom(ctx, w, h, lx, ly);
  for (const it of arrangement.items) castShadow(ctx, it, w, h, lx, ly);
  for (const it of arrangement.items) paintItem(ctx, it, w, h, lx, ly);
}
