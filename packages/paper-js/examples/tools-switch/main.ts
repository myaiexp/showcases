// Two tools in one scope: Lines and Clouds (Path#arcTo), switched with tool.activate()
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Drag with each tool. Clouds uses minDistance 20 and arcTo().' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool } = paper;

  let path: paper.Path;
  const onMouseDown = (event: paper.ToolEvent): void => {
    path = new Path({ strokeColor: '#ffffff', strokeWidth: 4, strokeCap: 'round' });
    path.strokeColor = new paper.Color({ hue: Math.random() * 360, saturation: 0.65, brightness: 1 });
    path.add(event.point);
  };

  // Tools are created in the active scope; both share the mouse down handler.
  const lines = new Tool();
  lines.onMouseDown = onMouseDown;
  lines.onMouseDrag = (event: paper.ToolEvent) => path.add(event.point);

  const clouds = new Tool();
  clouds.minDistance = 20;
  clouds.onMouseDown = onMouseDown;
  clouds.onMouseDrag = (event: paper.ToolEvent) => path.arcTo(event.point);

  const tools = { lines, clouds };
  lines.activate();
  select(stage, 'tool', ['lines', 'clouds'] as const, (name) => tools[name].activate(), 'lines');

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    let wipe = false;
    const down_lines = lines.onMouseDown;
    lines.onMouseDown = (e: paper.ToolEvent) => {
      if (wipe) {
        scope.project.activeLayer.removeChildren();
        wipe = false;
      }
      down_lines?.(e);
    };
    const down_clouds = clouds.onMouseDown;
    clouds.onMouseDown = (e: paper.ToolEvent) => {
      if (wipe) {
        scope.project.activeLayer.removeChildren();
        wipe = false;
      }
      down_clouds?.(e);
    };
    let n = 0;
    stage.repeat(async () => {
      if (n % 4 === 0) wipe = true;
      (n % 2 === 0 ? lines : clouds).activate();
      const y = 80 + (n % 4) * 80;
      const pts = Array.from({ length: 8 }, (_, i) => [70 + i * 62, y + (i % 2 ? -26 : 26)] as const);
      n++;
      await ghost.drag(pts, 1100);
    }, 200);
  }
  return stage.dispose;
};

export default mount;
