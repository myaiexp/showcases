// Stroke profile: a flat nib, set by aspect and angle, writes thick and thin like a pen
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'One stop with aspect 0.2 and angle 40 turns the round pen into a slanted flat nib.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;
  const stop = (props: object): paper.StrokeProfileStop => new paper.StrokeProfileStop(props);

  const loops = new Path({ strokeColor: new Color('#9be7c4'), strokeWidth: 30, strokeCap: 'round', strokeJoin: 'round' });
  for (let i = 0; i < 4; i++) loops.add([90 + i * 100, 270], [140 + i * 100, 90], [190 + i * 100, 270]);
  loops.smooth();
  let angle = 40;
  let aspect = 0.2;
  const apply = (): void => {
    loops.strokeProfile = [stop({ offset: 0, width: 1, aspect, angle })];
  };
  apply();
  scope.view.onFrame = (event: { time: number; count: number }) => {
    if (stage.preview && event.count % 3 === 0) {
      angle = 40 + Math.sin(event.time * 1.2) * 50;
      apply();
    }
  };
  slider(stage, 'angle', -90, 90, 1, angle, (v) => ((angle = v), apply()), (v) => `${v}°`);
  slider(stage, 'aspect', 0.05, 1, 0.05, aspect, (v) => ((aspect = v), apply()));
  return stage.dispose;
};

export default mount;
