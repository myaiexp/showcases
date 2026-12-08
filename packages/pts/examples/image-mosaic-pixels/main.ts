// Img.pixel samples a painted picture on a grid of points; each sample becomes a disc of that colour
import { CanvasSpace, Create, Img, Num, Rectangle } from 'pts';
import type { Mount } from '@/types.ts';
import { PICTURE_H, PICTURE_W, paintPicture } from '../../shared/picture.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The picture is painted in code, loaded with Img.load, then read back one pixel per dot. Move the pointer to sharpen the mosaic around it.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0b0d16', retina: true }));
  const form = space.getForm();

  let img: Img | null = null;
  let cols = stage.preview ? 24 : 44;

  Img.load(paintPicture(), { editable: true, pixelScale: 1 }).then((loaded) => {
    if (stage.disposed) loaded.dispose();
    else img = loaded;
  });
  stage.onDispose(() => img?.dispose());

  space.add(() => {
    if (!img) return;
    const rows = Math.round((cols * PICTURE_H) / PICTURE_W);
    const fit = Math.min(space.width / PICTURE_W, space.height / PICTURE_H);
    const w = PICTURE_W * fit;
    const h = PICTURE_H * fit;
    const x0 = (space.width - w) / 2;
    const y0 = (space.height - h) / 2;
    const cell = w / cols;

    // one grid point per dot, in canvas coordinates; mapped back to picture pixels for img.pixel
    const grid = Create.gridPts(Rectangle.fromTopLeft([x0, y0], [w, h]).toBound(), cols, rows);
    grid.forEach((p) => {
      const rgba = img!.pixel([(p.x - x0) / fit, (p.y - y0) / fit]); // [r, g, b, a], 0..255
      const luma = (0.3 * rgba[0]! + 0.59 * rgba[1]! + 0.11 * rgba[2]!) / 255;
      const near = Num.clamp(1 - p.$subtract(space.pointer).magnitude() / (w * 0.3), 0, 1);
      const r = cell * 0.5 * (0.35 + luma * 0.65 + near * 0.3);
      form.fillOnly(`rgb(${rgba[0]},${rgba[1]},${rgba[2]})`).point(p, r, near > 0.15 ? 'square' : 'circle');
    });
    stage.info(`img.pixel([x, y]) → [r, g, b, a]   ${cols} × ${rows} samples of a ${PICTURE_W} × ${PICTURE_H} picture`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 0.8 });
  stage.slider('Columns', { min: 8, max: 80, step: 2, value: cols, onInput: (v) => (cols = v) });
  stage.say(stage.preview ? 'Img.load, Img.pixel' : 'Img.load(dataUrl, { editable: true }) → img.pixel([x, y])');
  return stage.dispose;
};

export default mount;
