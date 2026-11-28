// Item#selected and Segment#selected: selection marks a path, or just some of its points
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Left: individual segment points selected. Right: a whole path selected. Selection draws handles and outline in selectedColor.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;

  const left = new Path({ segments: [[50, 300], [110, 100], [190, 290], [250, 120]], strokeColor: '#8a95a5', strokeWidth: 3 });
  left.smooth();
  const right = new Path.Circle({ center: [410, 200], radius: 95 });
  right.strokeColor = new Color('#8a95a5');
  right.strokeWidth = 3;
  right.selectedColor = new Color('#ffc857');
  left.selectedColor = new Color('#5ad1ff');

  let tick = 0;
  stage.every(700, () => {
    tick++;
    // Walk a selection across the segment points, as the tutorial selects segments by index.
    left.segments.forEach((s, i) => (s.selected = i === tick % left.segments.length));
    right.selected = tick % 4 < 2;
  });
  scope.view.onFrame = () => {
    right.rotate(0.5);
  };
  return stage.dispose;
};

export default mount;
