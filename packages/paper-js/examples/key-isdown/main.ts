// Key.isDown and event.modifiers: holding "a" or shift changes what a mouse move does
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Click the canvas to focus it. Move the mouse: segments are added. Hold "a" or Shift and the last segment follows instead.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Color } = paper;

  const path = new Path({ strokeColor: '#5ad1ff', strokeWidth: 5, strokeJoin: 'round', strokeCap: 'round' });
  const light = new Path.Circle({ center: [520, 40], radius: 14, fillColor: '#ff6fb5' });
  const tool = new Tool();
  tool.minDistance = 22;
  tool.onMouseMove = (event: paper.ToolEvent) => {
    // Key.isDown reads the keyboard right now; event.modifiers is the state at this event.
    const held = paper.Key.isDown('a') || event.modifiers.shift;
    light.fillColor = new Color(held ? '#7cf5c0' : '#ff6fb5');
    if (held && path.lastSegment) path.lastSegment.point = event.point;
    else path.add(event.point);
  };
  button(stage, 'Clear', () => path.removeSegments());

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    let n = 0;
    stage.repeat(async () => {
      if (n++ % 2 === 0) path.removeSegments();
      const pts: [number, number][] = Array.from({ length: 10 }, (_, i) => [60 + i * 48, 200 + Math.sin(i * 0.9 + n) * 120]);
      // Hold the "a" key for the second half: the keydown without a keyup stays pressed.
      await ghost.hover(pts.slice(0, 5), 900);
      scope.view.dispatchKeyEvent('keydown', 'a', { character: 'a' });
      await ghost.hover(pts.slice(4), 900);
      scope.view.dispatchKeyEvent('keyup', 'a');
    }, 400);
  }
  return stage.dispose;
};

export default mount;
