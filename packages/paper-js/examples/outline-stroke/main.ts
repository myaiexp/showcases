// Outline: PathItem#outline turns a thick round stroke into a filled shape you can edit
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Left: a stroked path. Right: its outline(), a path with a fill and its own segments (dots).' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group, Point } = paper;

  const line = new Path({ strokeColor: new Color('#7cc4ff'), strokeWidth: 34, strokeCap: 'round', strokeJoin: 'round' });
  line.add([40, 320], [100, 80], [160, 320], [220, 80]);
  line.translate(new Point(10, 0));
  const dots = new Group();
  let result: paper.PathItem | null = null;
  scope.view.onFrame = (event: { time: number }) => {
    line.segments.forEach((s, i) => (s.point.y = (i % 2 ? 320 : 80) + Math.sin(event.time * 1.4 + i) * 30));
    result?.remove();
    dots.removeChildren();
    result = line.outline();
    result.translate(new Point(280, 0));
    result.fillColor = new Color({ hue: 330, saturation: 0.55, brightness: 1 });
    result.strokeColor = new Color('white');
    result.strokeWidth = 1;
    for (const part of result.children ?? [result]) {
      for (const s of (part as paper.Path).segments) {
        dots.addChild(new Path.Circle({ center: s.point, radius: 3, fillColor: new Color('#12151b') }));
      }
    }
  };
  return stage.dispose;
};

export default mount;
