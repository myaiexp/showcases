// Dash: the dashOffset option slides a pattern along a path, driven by a slider or by time
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { checkbox, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'Three dash patterns on one path: path.dash({ dashArray, dashOffset }) with a different offset speed each.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Color, Group } = paper;

  const track = new Path({ closed: true, insert: false, strokeColor: new Color('white'), strokeWidth: 6 });
  track.add([80, 120], [280, 60], [480, 120], [480, 280], [280, 340], [80, 280]);
  track.smooth({ type: 'continuous' });
  const patterns: [number[], number, string][] = [[[30, 18], 1, '#ff6b8b'], [[8, 12], -1.6, '#ffd166'], [[60, 20, 6, 20], 0.7, '#6ee7ff']];
  const out = new Group();
  let running = true;
  let manual = 0;
  scope.view.onFrame = (event: { time: number }) => {
    out.removeChildren();
    patterns.forEach(([dashArray, speed, color], i) => {
      const lane = track.offset(-i * 22 + 22, { join: 'round', insert: false });
      lane.strokeColor = new Color(color);
      lane.strokeWidth = 5 - i;
      lane.strokeCap = 'round';
      lane.fillColor = null;
      out.addChild(lane.dash({ dashArray, dashOffset: (running ? event.time * 60 : manual) * speed, insert: false }));
    });
  };
  checkbox(stage, 'run', true, (v) => (running = v));
  slider(stage, 'offset', 0, 200, 1, 0, (v) => (manual = v));
  return stage.dispose;
};

export default mount;
