// Raster#setPixel: a 48 by 32 bitmap written pixel by pixel, then scaled up without smoothing
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'A raster made from nothing: every frame sets each of its 1536 pixels to a color from a moving wave pattern.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Raster, Color, Point, Size } = paper;

  const w = 48;
  const h = 32;
  const raster = new Raster({ size: new Size(w, h) });
  raster.smoothing = 'off';
  raster.position = new Point(280, 200);
  raster.scaling = new Point(10, 10);
  const color = new Color(0, 0, 0);

  scope.view.onFrame = (event: { time: number; count: number }) => {
    // setPixel() writes through the canvas one pixel at a time; every third frame is plenty.
    if (event.count % 3) return;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const v = Math.sin(x * 0.3 + event.time * 2) + Math.sin(y * 0.4 - event.time * 1.5) + Math.sin((x + y) * 0.2 + event.time);
        color.hue = 200 + v * 50;
        color.saturation = 0.7;
        color.brightness = 0.55 + v * 0.15;
        raster.setPixel(x, y, color);
      }
    }
  };
  return stage.dispose;
};

export default mount;
