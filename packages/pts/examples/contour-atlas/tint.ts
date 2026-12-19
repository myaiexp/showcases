// The hypsometric raster: one pixel per grid node in an Img.blank, drawn scaled up with smoothing under the lines
import { Img, type CanvasForm, type CanvasSpace } from 'pts';
import type { Atlas } from './atlas.ts';
import { buildRamp, tintField, type Ramp } from './ramp.ts';

export class Tint {
  readonly ramp: Ramp = buildRamp();
  private img: Img | null = null;

  private space: CanvasSpace;

  constructor(space: CanvasSpace) {
    this.space = space;
  }

  /** The raster is cols x rows px, so a resize that changes the grid makes a new one. */
  private ensure(cols: number, rows: number): Img {
    const cur = this.img;
    if (cur && cur.canvas.width === cols && cur.canvas.height === rows) return cur;
    cur?.dispose();
    // scale 1: the canvas is exactly one pixel per node, whatever the screen's density
    this.img = Img.blank([cols, rows], this.space, 1);
    return this.img;
  }

  /** Repaints every node's colour from the current field and sea level. */
  paint(a: Atlas): void {
    const f = a.field;
    const img = this.ensure(f.cols, f.rows);
    tintField(f, a.sea, this.ramp, img.data.data);
    img.updatePixels();
  }

  /** Draws the raster so each pixel is centred on its node, clipped to the map by the caller. */
  draw(form: CanvasForm, a: Atlas): void {
    if (!this.img) return;
    const { field: f, sheet: s } = a;
    const ctx = form.ctx;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const x0 = s.ox - f.cell / 2;
    const y0 = s.oy - f.cell / 2;
    form.image([[x0, y0], [x0 + f.cols * f.cell, y0 + f.rows * f.cell]], this.img.current);
  }

  dispose(): void {
    this.img?.dispose();
    this.img = null;
  }
}
