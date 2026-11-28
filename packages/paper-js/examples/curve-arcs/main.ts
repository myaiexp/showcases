// Path: arcAround sweeps an angle about a centre, arcTowards continues smoothly to a point
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'moveTo, arcAround(centre, angle), then arcTowards(point), which keeps the direction the path ended in, without a corner.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group, Point } = paper;

  const path = new Path({ strokeColor: new Color('#ffcf6b'), strokeWidth: 6, strokeCap: 'round' });
  const marks = new Group();
  let sweep = 200;
  let aim = new Point(480, 320);
  const build = (): void => {
    path.removeSegments();
    path.moveTo([120, 280]);
    const centre = new Point(190, 200);
    path.arcAround(centre, sweep);
    path.arcTowards(aim);
    marks.removeChildren();
    marks.addChild(new Path.Circle({ center: centre, radius: 5, fillColor: new Color('#7cc4ff') }));
    marks.addChild(new Path.Circle({ center: aim, radius: 5, fillColor: new Color('#ff8fb1') }));
  };
  build();
  scope.view.onFrame = (event: { time: number; count: number }) => {
    if (!stage.preview || event.count % 2) return;
    sweep = 200 + Math.sin(event.time * 0.9) * 120;
    aim = new Point(440 + Math.cos(event.time * 0.6) * 60, 230 + Math.sin(event.time * 0.8) * 90);
    build();
  };
  slider(stage, 'angle', -330, 330, 5, sweep, (v) => ((sweep = v), build()), (v) => `${v}°`);
  slider(stage, 'target y', 60, 360, 5, aim.y, (v) => ((aim = new Point(aim.x, v)), build()));
  return stage.dispose;
};

export default mount;
