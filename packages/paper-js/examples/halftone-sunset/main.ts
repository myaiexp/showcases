// A painted sunset turned into rippling halftone dots with Raster#getAverageColor
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { sunset } from '../../shared/images.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    scene: [560, 400],
    hint: 'Each dot takes the average colour of the picture under its cell; its size follows the brightness.',
  });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Raster, Path, Rectangle, Point, Group } = paper;

  // A canvas painted in code (shared/images.ts) stands in for a photo.
  const raster = new Raster(sunset(240, 172));
  raster.fitBounds(new Rectangle(0, 0, 560, 400), true);
  raster.visible = false;

  let cell = 16;
  let shape: 'circle' | 'diamond' | 'square' = 'circle';
  const dots = new Group();
  let samples: { at: paper.Point; color: paper.Color; brightness: number }[] = [];

  const sample = (): void => {
    samples = [];
    for (let y = cell / 2; y < 400; y += cell) {
      for (let x = cell / 2; x < 560; x += cell) {
        // The average over a rectangle of the raster, in project coordinates.
        const color = raster.getAverageColor(new Rectangle(x - cell / 2, y - cell / 2, cell, cell));
        if (color) samples.push({ at: new Point(x, y), color, brightness: color.brightness });
      }
    }
  };

  const build = (): void => {
    sample();
    dots.removeChildren();
    for (const s of samples) {
      const dot =
        shape === 'circle'
          ? new Path.Circle({ center: s.at, radius: cell / 2 })
          : new Path.RegularPolygon({ center: s.at, sides: 4, radius: cell / 2 });
      if (shape === 'square') dot.rotate(45);
      // Keep transformations in the item's matrix, so `scaling` below stays absolute.
      dot.applyMatrix = false;
      dot.fillColor = s.color;
      dots.addChild(dot);
    }
  };
  build();

  scope.view.onFrame = (event: { time: number }) => {
    dots.children.forEach((dot, i) => {
      const s = samples[i]!;
      const ripple = Math.sin(event.time * 2.2 - s.at.getDistance(new Point(350, 230)) / 38);
      const size = (0.25 + s.brightness * 0.75) * (0.75 + 0.25 * ripple);
      dot.scaling = new Point(size, size);
    });
  };

  slider(stage, 'cell', 8, 32, 2, cell, (v) => {
    cell = v;
    build();
  });
  select(stage, 'dot', ['circle', 'diamond', 'square'] as const, (v) => {
    shape = v;
    build();
  }, shape);
  return stage.dispose;
};

export default mount;
