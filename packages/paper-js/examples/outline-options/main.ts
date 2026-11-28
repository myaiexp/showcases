// Outline: outline() options width, join and cap, independent of the path's own stroke
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { select, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The thin white line is the path. The filled shape is path.outline({ width, join, cap }).' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const zig = new Path({ strokeColor: new Color('white'), strokeWidth: 1 });
  zig.add([70, 300], [180, 100], [290, 300], [400, 100], [490, 260]);
  let width = 40;
  let join: 'miter' | 'round' | 'bevel' = 'miter';
  let cap: 'butt' | 'round' | 'square' = 'square';
  let shape: paper.PathItem | null = null;

  scope.view.onFrame = (event: { time: number }) => {
    zig.segments[2]!.point.y = 300 + Math.sin(event.time * 1.5) * 40;
    shape?.remove();
    shape = zig.outline({ width: width + Math.sin(event.time * 2) * 8, join, cap });
    shape.fillColor = new Color({ hue: 45 + Math.sin(event.time) * 30, saturation: 0.7, brightness: 1, alpha: 0.85 });
    shape.strokeColor = null;
    zig.bringToFront();
  };
  slider(stage, 'width', 8, 80, 1, width, (v) => (width = v));
  select(stage, 'join', ['miter', 'round', 'bevel'] as const, (v) => (join = v), join);
  select(stage, 'cap', ['butt', 'round', 'square'] as const, (v) => (cap = v), cap);
  return stage.dispose;
};

export default mount;
