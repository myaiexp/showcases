// Item#clone: copies of one path, each moved and restyled without touching the original
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The white star is the original; every other star is path.clone() moved by 75 and given a new color.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const original = new Path.Star({ center: [80, 200], points: 5, radius1: 55, radius2: 24, strokeColor: '#ffffff', strokeWidth: 4, strokeJoin: 'round' });
  const copies: paper.Path[] = [];
  for (let i = 1; i <= 6; i++) {
    const copy = original.clone();
    copy.position = copy.position.add([i * 68, 0]);
    copy.strokeColor = new Color({ hue: 190 + i * 28, saturation: 0.75, brightness: 1 });
    copy.fillColor = new Color({ hue: 190 + i * 28, saturation: 0.75, brightness: 1, alpha: 0.2 });
    copies.push(copy);
  }
  scope.view.onFrame = (event: { time: number }) => {
    copies.forEach((copy, i) => {
      copy.rotate(1.2 * (i + 1));
      copy.position = new paper.Point(80 + (i + 1) * 68, 200 + Math.sin(event.time * 2 + i * 0.8) * 70);
    });
    original.rotate(-1);
  };
  return stage.dispose;
};

export default mount;
