// PaperScript mouse handlers: global onMouseDown and onMouseDrag create a tool for you
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const code = `
var path;
tool.minDistance = 8;

function onMouseDown(event) {
  path = new Path({ strokeColor: { hue: Math.random() * 360, saturation: 0.7, brightness: 1 }, strokeWidth: 5, strokeCap: 'round' });
  path.add(event.point);
}

function onMouseDrag(event) {
  // Operators again: nudge the point sideways by half the drag vector.
  var side = event.delta.rotate(90) * 0.5;
  path.add(event.point + side);
  path.smooth();
}
`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Drag in the canvas. The handlers are global PaperScript functions.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  scope.execute(code);

  // Cards play a few drags through the view.
  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    let wipe = false;
    // The tool PaperScript made is the scope's first tool; wrap its press handler.
    const tool = scope.tools[0]!;
    const down = tool.onMouseDown;
    tool.onMouseDown = (e: paper.ToolEvent) => {
      if (wipe) {
        scope.project.activeLayer.removeChildren();
        wipe = false;
      }
      down?.(e);
    };
    let n = 0;
    stage.repeat(async () => {
      if (n++ % 4 === 0) wipe = true;
      const y = 90 + (n % 4) * 70;
      const wave = Array.from({ length: 9 }, (_, i) => [90 + i * 48, y + Math.sin(i * 1.3 + n) * 28] as const);
      await ghost.drag(wave, 1100);
    }, 300);
  }
  return stage.dispose;
};

export default mount;
