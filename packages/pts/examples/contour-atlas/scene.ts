// Draws the map itself: tint, batched contour paths, labels and spot heights, under a clip to the neatline
import type { CanvasForm } from 'pts';
import type { Atlas } from './atlas.ts';
import type { Kind } from './contours.ts';
import type { Tint } from './tint.ts';

export const INK = '#3a2a1a';
export const PAPER = '#f0e8d2';
export const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif';

interface LineStyle {
  color: string;
  width: number;
}

/** Line weights are the map's hierarchy: coast heaviest, index next, minors hairline, seabed paler and thinner. */
function styleOf(kind: Kind, preview: boolean): LineStyle {
  const k = preview ? 0.85 : 1;
  switch (kind) {
    case 'coast': return { color: '#12506f', width: 1.8 * k };
    case 'index': return { color: '#5a3a1c', width: 1.25 * k };
    case 'minor': return { color: 'rgba(110, 76, 40, 0.78)', width: 0.65 * k };
    case 'bathyIndex': return { color: '#2f6b92', width: 0.95 * k };
    default: return { color: 'rgba(60, 120, 160, 0.7)', width: 0.55 * k };
  }
}

/** Label text size in px, shared with the width estimate that sizes the gaps. */
export const labelSize = (preview: boolean): number => (preview ? 9 : 10.5);

const ORDER: Kind[] = ['bathy', 'bathyIndex', 'minor', 'index', 'coast'];

export class MapLayer {
  private paths = new Map<Kind, Path2D>();
  private built = -1;

  /** Rebuilds the Path2D batches when the atlas has a new contour set: one stroke per weight, not per line. */
  private sync(a: Atlas): void {
    if (this.built === a.version) return;
    this.built = a.version;
    this.paths.clear();
    for (const s of a.set.strokes) {
      let p = this.paths.get(s.kind);
      if (!p) this.paths.set(s.kind, (p = new Path2D()));
      p.moveTo(s.pts[0]![0]!, s.pts[0]![1]!);
      for (let i = 1; i < s.pts.length; i++) p.lineTo(s.pts[i]![0]!, s.pts[i]![1]!);
    }
  }

  draw(form: CanvasForm, a: Atlas, tint: Tint, preview: boolean): void {
    this.sync(a);
    const ctx = form.ctx;
    const m = a.sheet.map;
    ctx.save();
    ctx.beginPath();
    ctx.rect(m.x, m.y, m.w, m.h);
    ctx.clip();
    tint.draw(form, a);

    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const kind of ORDER) {
      const p = this.paths.get(kind);
      if (!p) continue;
      const st = styleOf(kind, preview);
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.width;
      ctx.stroke(p);
    }

    // Labels sit in the gaps cut for them, rotated to the line's heading.
    const size = labelSize(preview);
    form.font(size, '500', 'italic', 1.2, SERIF).alignText('center', 'middle');
    for (const l of a.set.labels) {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle);
      ctx.fillStyle = l.kind === 'bathyIndex' ? '#2a5f84' : '#4a2f16';
      ctx.fillText(l.text, 0, 0.5);
      ctx.restore();
    }

    // Spot heights: a dot and the height beside it, in roman figures.
    form.font(size - 0.5, '600', 'normal', 1.2, SERIF).alignText('left', 'alphabetic');
    for (const pk of a.peaks) {
      const x = a.sheet.ox + pk.x * a.field.cell;
      const y = a.sheet.oy + pk.y * a.field.cell;
      form.fillOnly(INK).point([x, y], preview ? 1.5 : 2, 'circle');
      ctx.fillStyle = INK;
      ctx.fillText(String(a.metres(pk.h)), x + 4, y - 3);
    }
    ctx.restore();
  }
}
