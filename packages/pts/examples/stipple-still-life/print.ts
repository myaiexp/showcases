// Draws the print: stipples (or Voronoi cells) cached on a plate Img, then lamp and captions on the paper
import { Create, Group, type CanvasForm, type Img, type Pt } from 'pts';
import { Density } from './relax.ts';

export const PAPER = '#f1e6cf';
export const INK = '#2a2017';

/** Dot radii fall into a few buckets so each is one Pts `points` call. */
const BUCKETS = 5;

/** Redraws the cached plate: a dot per site, sized by the darkness where it sits. */
export function paintPlate(plate: Img, sites: Pt[], density: Density, cells: boolean): void {
  const form = plate.getForm()!;
  const ctx = plate.ctx as CanvasRenderingContext2D;
  // Img.blank sizes its canvas by the pixel ratio but its form draws in canvas pixels; sites are in CSS pixels.
  const scale = plate.canvas.width / density.width;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, plate.canvas.width, plate.canvas.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const unit = Math.sqrt((density.width * density.height) / sites.length);
  const base = Math.max(0.7, unit * 0.075);
  if (cells) {
    const del = Create.delaunay(sites);
    del.delaunay();
    const bound = Group.fromArray([[0, 0], [density.width, density.height]]);
    form.strokeOnly('rgba(42,32,23,0.32)', 0.8).compound(del.voronoi(bound));
  }
  const groups: Group[] = Array.from({ length: BUCKETS }, () => new Group());
  for (const s of sites) {
    const d = Math.min(1, density.at(s.x, s.y) * 1.25);
    groups[Math.min(BUCKETS - 1, Math.floor(d * BUCKETS))]!.push(s);
  }
  form.fillOnly(INK);
  groups.forEach((g, i) => {
    form.points(g, base * (0.62 + (0.95 * (i + 0.5)) / BUCKETS), 'circle');
  });
}

/** The lamp: a small ring with ticks, so the reader sees what they are moving. */
export function paintLamp(form: CanvasForm, x: number, y: number, r: number): void {
  form.fillOnly(PAPER).strokeOnly(INK, 1.6).point([x, y], r, 'circle');
  form.strokeOnly(INK, 1.4);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    form.line([[x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3)], [x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)]]);
  }
}

/** Title top-left and the edition line top-right, set like a print's margin notes. */
export function paintCaptions(form: CanvasForm, w: number, title: string, count: number, small: boolean): void {
  const size = small ? 12 : 15;
  form.fillOnly(INK).font(size + 2, 'normal', 'italic', 1, 'Georgia, "Times New Roman", serif').text([10, size + 8], title);
  form.font(small ? 10 : 11, 'normal', 'normal', 1, 'Georgia, "Times New Roman", serif');
  const note = `${count} dots, ink on paper`;
  form.text([Math.max(10, w - 10 - note.length * (small ? 5 : 5.6)), size + 8], note);
}
