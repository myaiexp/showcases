// Stroke profile: the pen angle turns from 0 to 720 degrees, twisting a flat ribbon
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Angles are not wrapped: 0 at one stop and 720 at the next turns the pen twice in between.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color } = paper;
  const stop = (props: object): paper.StrokeProfileStop => new paper.StrokeProfileStop(props);

  const ribbon = new Path({ strokeColor: new Color('#ff9ec7'), strokeWidth: 64, strokeCap: 'round' });
  ribbon.add([50, 200], [510, 200]);
  let turns = 2;
  let phase = 0;
  scope.view.onFrame = (event: { time: number; count: number }) => {
    if (event.count % 3) return;
    phase = event.time * 90;
    ribbon.strokeProfile = [
      stop({ offset: 0, width: 1, aspect: 0.14, angle: phase }),
      stop({ offset: ribbon.length, width: 1, aspect: 0.14, angle: phase + turns * 360 }),
    ];
    ribbon.strokeColor = new Color({ hue: 320 + Math.sin(event.time) * 40, saturation: 0.55, brightness: 1 });
  };
  slider(stage, 'turns', 0, 5, 0.5, turns, (v) => (turns = v));
  return stage.dispose;
};

export default mount;
