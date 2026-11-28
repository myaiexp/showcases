// A Raster from a canvas: positioned, scaled and rotated like any item
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sunset } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The picture is a Raster: moved, scaled and rotated each frame. A canvas stands in for an image file.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Raster, Path, Point } = paper;

  const raster = new Raster(sunset(240, 180));
  raster.position = new Point(280, 200);
  const frame = new Path.Rectangle({ rectangle: raster.bounds, strokeColor: '#5ad1ff', strokeWidth: 3 });
  frame.visible = false;

  scope.view.onFrame = (event: { time: number }) => {
    raster.rotation = Math.sin(event.time * 0.7) * 25;
    raster.scaling = new Point(1.1 + Math.sin(event.time * 1.1) * 0.45, 1.1 + Math.sin(event.time * 1.1) * 0.45);
    raster.position = new Point(280 + Math.sin(event.time * 0.5) * 60, 200);
    // The bounds follow the transform.
    frame.visible = true;
    frame.segments = new Path.Rectangle({ rectangle: raster.bounds, insert: false }).segments;
  };
  return stage.dispose;
};

export default mount;
