// Stroke profile: two stops at the same offset make a step in the pen
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Stops at 120, 120, 260, 260 … hold a width on each side of the step. A step ends the stroke straight across, as a butt cap does.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;
  const stop = (props: object): paper.StrokeProfileStop => new paper.StrokeProfileStop(props);

  const road = new Path({ strokeColor: new Color('#c4a1ff'), strokeWidth: 20 });
  road.add([50, 300], [190, 110], [330, 300], [510, 110]);
  road.smooth();
  const len = road.length;
  scope.view.onFrame = (event: { time: number }) => {
    const wide = 1.4 + Math.sin(event.time * 2) * 0.5;
    const cuts = [0.25, 0.5, 0.75].map((f) => f * len);
    road.strokeProfile = [
      stop({ offset: 0, width: 0.5 }),
      stop({ offset: cuts[0]!, width: 0.5 }),
      stop({ offset: cuts[0]!, width: wide }),
      stop({ offset: cuts[1]!, width: wide }),
      stop({ offset: cuts[1]!, width: 0.3 }),
      stop({ offset: cuts[2]!, width: 0.3 }),
      stop({ offset: cuts[2]!, width: wide }),
      stop({ offset: len, width: wide }),
    ];
  };
  return stage.dispose;
};

export default mount;
