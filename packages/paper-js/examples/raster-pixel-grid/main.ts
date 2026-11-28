// Raster#getPixel: a picture shrunk to 40 by 30 pixels and redrawn as one circle per pixel
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sunset } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Every circle takes its color from raster.getPixel(x, y) on a 40 by 30 version of the picture.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Raster, Path, Group, Size } = paper;

  const raster = new Raster(sunset(240, 180));
  // Shrink the raster itself: getPixel then reads the averaged result.
  raster.size = new Size(40, 30);
  raster.visible = false;

  const grid = new Group();
  const cell = 13.5;
  for (let y = 0; y < 30; y++) {
    for (let x = 0; x < 40; x++) {
      const circle = new Path.Circle({ center: [x * cell, y * cell], radius: cell / 2 / 1.2, fillColor: raster.getPixel(x, y), applyMatrix: false });
      grid.addChild(circle);
    }
  }
  grid.position = new paper.Point(280, 200);

  scope.view.onFrame = (event: { time: number }) => {
    // A wave of scale runs over the grid.
    grid.children.forEach((c, i) => {
      const x = i % 40;
      const y = Math.floor(i / 40);
      c.scaling = new paper.Point(1, 1).multiply(0.65 + Math.sin(event.time * 2.2 - x * 0.25 - y * 0.15) * 0.3);
    });
  };
  return stage.dispose;
};

export default mount;
