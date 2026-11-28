// The style object: copy one item's style onto another, then remove a part of it with null
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'The second circle takes the first one\'s whole style; then its fillColor is set to null.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path } = paper;

  const first = new Path.Circle({ center: [150, 200], radius: 90 });
  first.set({ fillColor: '#ff6fb5', strokeColor: '#ffffff', strokeWidth: 10, dashArray: [18, 10] });
  const second = new Path.Circle({ center: [410, 200], radius: 90 });

  const phase = (n: number): void => {
    if (n === 0) {
      // Nothing set yet: no fill, no stroke.
      second.fillColor = null;
      second.strokeColor = null;
      second.dashArray = [];
    } else if (n === 1) {
      second.style = first.style;
    } else {
      // null removes just the fill.
      second.fillColor = null;
    }
  };
  let n = 0;
  phase(0);
  stage.every(1500, () => phase(++n % 3));
  scope.view.onFrame = (event: { time: number }) => {
    first.dashOffset = event.time * 20;
    second.dashOffset = event.time * 20;
    first.rotate(0.3);
  };
  return stage.dispose;
};

export default mount;
