// Pattern: a PatternDefinition built from a raster tiles an image as a fill colour
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { blobs } from '../../shared/images.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'new PatternDefinition(raster) removes the raster from the scene; new Color(pattern) repeats it as a fill.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Raster, PatternDefinition, Matrix } = paper;

  const tile = new Raster(blobs(96, 96, 11));
  tile.position = new paper.Point(48, 48);
  const pattern = new PatternDefinition(tile);
  const shapes = [
    new Path.Circle({ center: [160, 200], radius: 120 }),
    new Path.Star({ center: [400, 200], points: 7, radius1: 70, radius2: 130 }),
  ];
  scope.view.onFrame = (event: { time: number }) => {
    shapes.forEach((shape, i) => {
      shape.fillColor = new Color(pattern, new Matrix().translate(event.time * 12 * (i ? -1 : 1), event.time * 8));
      shape.strokeColor = new Color('white');
      shape.strokeWidth = 3;
    });
  };
  return stage.dispose;
};

export default mount;
