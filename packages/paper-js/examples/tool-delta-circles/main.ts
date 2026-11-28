// Drag events with delta and middlePoint: circles sized by how far the mouse moved
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Drag fast for big circles, slowly for small ones: radius is event.delta.length / 2, centered on event.middlePoint.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Color } = paper;

  const tool = new Tool();
  tool.onMouseDrag = (event: paper.ToolEvent) => {
    new Path.Circle({
      center: event.middlePoint,
      radius: event.delta.length / 2,
      fillColor: new Color({ hue: (event.count * 9) % 360, saturation: 0.7, brightness: 1, alpha: 0.85 }),
    });
  };
  button(stage, 'Clear', () => scope.project.activeLayer.removeChildren());

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    let wipe = false;
    const down_tool = tool.onMouseDown;
    tool.onMouseDown = (e: paper.ToolEvent) => {
      if (wipe) {
        scope.project.activeLayer.removeChildren();
        wipe = false;
      }
      down_tool?.(e);
    };
    let n = 0;
    stage.repeat(async () => {
      if (n++ % 3 === 0) wipe = true;
      // Slow at the start, quick in the middle: the pointer's pace shows as circle size.
      const pts: [number, number][] = [];
      for (let i = 0; i <= 14; i++) {
        const t = (i / 14) ** 2;
        pts.push([60 + t * 440, 200 + Math.sin(i * 0.5 + n) * 100]);
      }
      await ghost.drag(pts, 1100);
    }, 300);
  }
  return stage.dispose;
};

export default mount;
