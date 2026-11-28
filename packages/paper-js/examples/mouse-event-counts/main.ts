// Counting mouse events: how often down, drag and up fire, drawn as growing bars
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Presses and releases add up; the drag bar counts events since the last press and restarts on every press.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Tool, Group } = paper;

  const counts = { down: 0, drag: 0, up: 0 };
  const rows: [keyof typeof counts, string, number][] = [['down', '#ff6fb5', 90], ['drag', '#5ad1ff', 200], ['up', '#ffc857', 310]];
  const bars = new Group();

  const draw = (): void => {
    bars.removeChildren();
    for (const [key, color, y] of rows) {
      bars.addChild(new Path.Rectangle({ point: [60, y - 22], size: [440, 44], radius: 10, strokeColor: '#2a3342', strokeWidth: 2 }));
      for (let i = 0; i < Math.min(counts[key], 30); i++) {
        bars.addChild(new Path.Rectangle({ point: [66 + i * 14.4, y - 16], size: [10, 32], radius: 3, fillColor: color }));
      }
    }
  };
  draw();

  const tool = new Tool();
  tool.minDistance = 12;
  tool.onMouseDown = () => {
    counts.down++;
    counts.drag = 0;
    draw();
  };
  tool.onMouseDrag = () => {
    counts.drag++;
    draw();
  };
  tool.onMouseUp = () => {
    counts.up++;
    draw();
  };

  if (stage.preview) {
    const ghost = stage.ghost(scope.view);
    let wipe = false;
    const down = tool.onMouseDown;
    tool.onMouseDown = (e: paper.ToolEvent) => {
      if (wipe) {
        Object.assign(counts, { down: 0, drag: 0, up: 0 });
        wipe = false;
      }
      down?.(e);
    };
    let n = 0;
    stage.repeat(async () => {
      if (n++ % 6 === 0) wipe = true;
      const pts: [number, number][] = Array.from({ length: 6 }, (_, i) => [90 + i * 70, 200 + Math.sin(i + n) * 90]);
      await ghost.drag(pts, 900);
    }, 250);
  }
  return stage.dispose;
};

export default mount;
