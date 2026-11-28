// A first mouse tool: every click adds a segment to one path
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Click anywhere: onMouseDown adds a segment at event.point to a path made once, up front.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Group } = paper;

  // Created once, when the script runs; the handler only adds to it.
  const path = new Path({ strokeColor: '#5ad1ff', strokeWidth: 5, strokeJoin: 'round', strokeCap: 'round' });
  const dots = new Group();

  const clear = (): void => {
    path.removeSegments();
    dots.removeChildren();
  };
  const tool = new Tool();
  let wipe = false;
  tool.onMouseDown = (event: paper.ToolEvent) => {
    if (wipe) {
      clear();
      wipe = false;
    }
    path.add(event.point);
    dots.addChild(new Path.Circle({ center: event.point, radius: 8, fillColor: '#ffffff' }));
  };

  button(stage, 'Clear', clear);

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    let n = 0;
    stage.repeat(async () => {
      if (n % 8 === 0) wipe = true;
      const k = n++ % 8;
      await ghost.click([80 + k * 58, 200 + (k % 2 ? -1 : 1) * (60 + (k % 3) * 30)]);
    }, 450);
  }
  return stage.dispose;
};

export default mount;
