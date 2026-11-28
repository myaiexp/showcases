// Path#flatten: curves replaced by straight segments, as fine as the flatness allows
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'flatness is the largest distance the straight segments may stray from the curve.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Group } = paper;

  const text = readout(stage);
  const live = new Group();
  let flatness = 30;
  let auto = true;

  const build = (): void => {
    live.removeChildren();
    const shape = new Path.Circle({ center: [280, 200], radius: 140 });
    shape.flatten(flatness);
    shape.strokeColor = new paper.Color('#5ad1ff');
    shape.strokeWidth = 4;
    shape.strokeJoin = 'round';
    shape.fillColor = new paper.Color(0.35, 0.82, 1, 0.1);
    live.addChild(shape);
    for (const s of shape.segments) live.addChild(new Path.Circle({ center: s.point, radius: 6, fillColor: '#ffc857' }));
    if (text) text.textContent = `flatness ${flatness.toFixed(1)}: ${shape.segments.length} segments`;
  };
  build();

  scope.view.onFrame = (event: { time: number }) => {
    if (!auto) return;
    const next = Math.round((1 + (Math.sin(event.time * 0.8) + 1) * 15) * 2) / 2;
    if (next !== flatness) {
      flatness = next;
      build();
    }
  };
  slider(stage, 'flatness', 0.2, 40, 0.2, flatness, (v) => {
    auto = false;
    flatness = v;
    build();
  });
  return stage.dispose;
};

export default mount;
