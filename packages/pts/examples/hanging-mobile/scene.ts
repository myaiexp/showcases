// Draws the wall, its shadow and the mobile from the physics particles
import { Group, Pt, type CanvasForm } from 'pts';
import type { Mobile } from './mobile.ts';
import type { Palette } from './palettes.ts';
import { placeShape, SHAPE_HEIGHT } from './shapes.ts';

/** What one frame needs of a mobile: the placed outlines and where each shape's middle is. */
export interface Frame {
  outlines: Group[];
  centres: Pt[];
}

/** Places every shape along its string; the centres double as the grab targets. */
export function frameOf(m: Mobile): Frame {
  const outlines: Group[] = [];
  const centres: Pt[] = [];
  for (const leaf of m.rig.leaves) {
    const knot = m.ps[leaf.particle]!;
    const from = m.ps[leaf.from]!;
    const angle = Math.atan2(knot.y - from.y, knot.x - from.x);
    const size = leaf.size * m.fit.sx;
    outlines.push(placeShape(leaf.shape, knot, angle, size));
    const half = (SHAPE_HEIGHT[leaf.shape] * size) / 2;
    centres.push(new Pt(knot.x + Math.cos(angle) * half, knot.y + Math.sin(angle) * half));
  }
  return { outlines, centres };
}

const gradients = new WeakMap<object, { key: string; fill: CanvasGradient }>();

/** The wall: a soft light falling from above the middle, cached until the size or colourway changes. */
export function paintWall(form: CanvasForm, p: Palette, w: number, h: number): void {
  const ctx = form.ctx as CanvasRenderingContext2D;
  const key = `${p.id}:${w}x${h}`;
  let g = gradients.get(ctx);
  if (!g || g.key !== key) {
    const fill = ctx.createRadialGradient(w / 2, h * 0.3, 0, w / 2, h * 0.3, Math.hypot(w, h) * 0.65);
    fill.addColorStop(0, p.wall[0]);
    fill.addColorStop(1, p.wall[1]);
    g = { key, fill };
    gradients.set(ctx, g);
  }
  ctx.fillStyle = g.fill;
  ctx.fillRect(0, 0, w, h);
}

/** The ceiling plate and the hook the mobile hangs from. */
function paintHook(form: CanvasForm, m: Mobile, p: Palette): void {
  const hook = m.ps[m.rig.hook]!;
  const r = Math.max(5, m.fit.sx * 0.03);
  form.fillOnly(p.ink).rect([[hook.x - r * 2.4, hook.y - r * 1.6], [hook.x + r * 2.4, hook.y - r * 1.1]]);
  form.strokeOnly(p.ink, Math.max(1.4, r * 0.3)).line([[hook.x, hook.y - r * 1.1], [hook.x, hook.y - r * 0.2]]);
  form.fillOnly(p.ink).point(hook, r * 0.8, 'circle');
}

function wires(m: Mobile): [Pt, Pt][] {
  return m.rig.links.filter((l) => l[2] === 'string').map(([a, b]) => [m.ps[a]!, m.ps[b]!]);
}

/** Every line and outline in one colour, for the shadow passes. */
function silhouette(form: CanvasForm, m: Mobile, f: Frame, color: string, width: number): void {
  form.strokeOnly(color, width, 'round');
  for (const [a, b] of wires(m)) form.line([a, b]);
  for (const r of m.rig.rods) {
    form.line([m.ps[r.left]!, m.ps[r.right]!]);
    form.line([m.ps[r.hanger]!, m.ps[r.pivot]!]);
  }
  form.fillOnly(color);
  for (const o of f.outlines) form.polygon(o);
}

/**
 * Paints the mobile at `alpha`: two soft shadows on the wall (light from the upper left), then
 * wires, rods and shapes.
 */
export function paintMobile(form: CanvasForm, m: Mobile, f: Frame, p: Palette, alpha: number): void {
  const ctx = form.ctx as CanvasRenderingContext2D;
  const sx = m.fit.sx;
  ctx.globalAlpha = alpha;
  paintHook(form, m, p);

  for (const [k, spread] of [[1, 3], [0.55, 1]] as const) {
    ctx.save();
    ctx.translate(sx * 0.07 * k, sx * 0.045 * k);
    silhouette(form, m, f, p.shadow, Math.max(1, sx * 0.012) + spread);
    ctx.restore();
  }

  const rod = Math.max(2.4, sx * 0.014);
  form.strokeOnly(p.ink, 1, 'round');
  for (const [a, b] of wires(m)) form.line([a, b]);
  for (const r of m.rig.rods) {
    const [h, l, rt, pv] = [m.ps[r.hanger]!, m.ps[r.left]!, m.ps[r.right]!, m.ps[r.pivot]!];
    // One wire from the hanger to the pivot: the hanger's links to the rod ends only keep it rigid.
    form.strokeOnly(p.ink, 1, 'round').line([h, pv]);
    form.strokeOnly(p.ink, rod, 'round').line([l, rt]);
    form.fillOnly(p.ink).point(pv, rod * 0.9, 'circle');
  }
  m.rig.leaves.forEach((leaf, i) => {
    const s = p.shapes[leaf.tone % p.shapes.length]!;
    form.fill(s.fill).stroke(s.edge, 1.2, 'round').polygon(f.outlines[i]!);
    form.fillOnly(p.ink).point(m.ps[leaf.particle]!, 2.2, 'circle');
  });
  ctx.globalAlpha = 1;
}

/** The wall label: a gallery placard in the corner. */
export function paintLabel(form: CanvasForm, p: Palette, text: string, small: boolean): void {
  const size = small ? 11 : 13;
  form.font(size, 'normal', 'italic', 1.3, 'Georgia, "Times New Roman", serif').alignText('left', 'alphabetic');
  form.fillOnly(p.caption).text([small ? 12 : 18, small ? 20 : 28], text);
}
