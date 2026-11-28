// Raster#getAverageColor: a circle filled with the average color of the pixels beneath it
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { sunset } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Move over the picture: each circle is filled with raster.getAverageColor(circle), laid down as you go.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Raster, Path, Point, Tool } = paper;

  const raster = new Raster(sunset(240, 180));
  raster.position = new Point(280, 200);
  raster.scale(2);
  raster.opacity = 0.18;

  const dab = (at: paper.Point): void => {
    const circle = new Path.Circle({ center: at, radius: 24, strokeColor: '#ffffff', strokeWidth: 1.5 });
    // The raster averages the pixels that fall inside the path.
    const color = raster.getAverageColor(circle);
    if (color) circle.fillColor = color;
  };

  const tool = new Tool();
  tool.minDistance = 28;
  tool.onMouseMove = (event: paper.ToolEvent) => dab(event.point);
  tool.onMouseDrag = (event: paper.ToolEvent) => dab(event.point);

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    let n = 0;
    let wipe = false;
    const move = tool.onMouseMove;
    tool.onMouseMove = (e: paper.ToolEvent) => {
      if (wipe) {
        scope.project.activeLayer.children.slice(1).forEach((c) => c.remove());
        wipe = false;
      }
      move?.(e);
    };
    stage.repeat(async () => {
      wipe = true;
      const pts: [number, number][] = Array.from({ length: 16 }, (_, i) => [60 + i * 31, 70 + ((n * 40 + i * 21) % 260)]);
      n++;
      await ghost.hover(pts, 2200);
    }, 600);
  }
  return stage.dispose;
};

export default mount;
