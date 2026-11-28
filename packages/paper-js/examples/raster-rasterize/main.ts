// Item#rasterize: a vector star turned into pixels at a chosen resolution
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Left: the vector star. Right: its rasterized copy; at a low resolution the pixels show.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Point } = paper;

  const star = new Path.Star({ center: [140, 200], points: 7, radius1: 110, radius2: 55, fillColor: new Color({ hue: 330, saturation: 0.6, brightness: 1 }), strokeColor: '#ffffff', strokeWidth: 6, strokeJoin: 'round' });
  let raster: paper.Raster | null = null;
  let resolution = 10;
  let auto = true;

  scope.view.onFrame = (event: { time: number }) => {
    star.rotate(0.6);
    if (auto) resolution = Math.round(6 + (Math.sin(event.time * 0.7) + 1) * 22);
    raster?.remove();
    // rasterize() draws the item into a bitmap: a new Raster at the item's position.
    raster = star.rasterize({ resolution });
    raster.smoothing = 'off';
    raster.position = new Point(420, 200);
  };
  slider(stage, 'resolution', 4, 72, 1, resolution, (v) => {
    auto = false;
    resolution = v;
  }, (v) => `${v} ppi`);
  return stage.dispose;
};

export default mount;
