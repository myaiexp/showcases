// Matrix: translate, rotate, scale and shear compose into one matrix, read back by decompose
import paper from 'paper';
import type { Mount } from '@/types.ts';
import { readout, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { scene: [560, 400], hint: 'item.matrix is set from a Matrix built with translate, rotate, scale and shear. applyMatrix is off so the item keeps it.' });
  const scope = new paper.PaperScope();
  scope.setup(stage.canvas);
  stage.own(scope);
  const { Path, Matrix, Color } = paper;

  const state = { angle: 25, sx: 1.2, sy: 0.8, shear: 0.3 };
  const house = new Path({ segments: [[-60, 60], [-60, -20], [0, -80], [60, -20], [60, 60]], closed: true, fillColor: new Color('#7cc4ff'), strokeColor: new Color('white'), strokeWidth: 3, applyMatrix: false });
  const info = readout(stage);
  const apply = (): void => {
    const m = new Matrix().translate(280, 200).rotate(state.angle, 0, 0).scale(state.sx * 1.6, state.sy * 1.6).shear(state.shear, 0);
    house.matrix = m;
    if (info) info.textContent = `${m.toString()}\ndecompose: ${JSON.stringify(m.decompose(), (_k, v: unknown) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v))}`;
  };
  apply();
  scope.view.onFrame = (event: { time: number; count: number }) => {
    if (!stage.preview || event.count % 2) return;
    state.angle = Math.sin(event.time) * 40;
    state.sx = 1.3 + Math.sin(event.time * 0.7) * 0.4;
    state.shear = Math.sin(event.time * 0.9) * 0.4;
    apply();
  };
  slider(stage, 'rotate', -90, 90, 1, state.angle, (v) => ((state.angle = v), apply()));
  slider(stage, 'scale x', 0.3, 2, 0.05, state.sx, (v) => ((state.sx = v), apply()));
  slider(stage, 'scale y', 0.3, 2, 0.05, state.sy, (v) => ((state.sy = v), apply()));
  slider(stage, 'shear', -1, 1, 0.05, state.shear, (v) => ((state.shear = v), apply()));
  return stage.dispose;
};

export default mount;
