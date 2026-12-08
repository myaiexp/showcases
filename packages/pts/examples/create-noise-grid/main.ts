// Create.noisePts: a grid of Perlin Noise Pts whose values drive dot size, hue and a rotating tick
import { CanvasSpace, Color, Create, Num, type Group, type Noise } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Neighbouring dots get neighbouring noise values, so the field is smooth. step() slides it along.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1018', retina: true }));
  const form = space.getForm();

  const cols = stage.preview ? 16 : 30;
  const rows = stage.preview ? 10 : 18;
  let grid: Group;
  let field: Group;
  let scale = 0.12;

  const build = (): void => {
    Num.seed('create-noise-grid');
    grid = Create.gridPts(space.innerBound, cols, rows);
    // Row-major points, so `columns` tells noisePts where each row starts: offset = (dx * column, dy * row).
    field = Create.noisePts(grid, scale, scale, rows, cols);
  };

  space.add({
    start: build,
    animate: (time) => {
      if (!field) return;
      const cell = space.width / cols;
      (field as unknown as Noise[]).forEach((n, i) => {
        n.step(0.012, 0.006); // slide this point through the noise field
        const v = Num.clamp(n.noise2D() * 0.5 + 0.5, 0, 1); // raw Perlin is about -1..1
        const p = grid[i]!;
        const a = v * Math.PI * 2 + time / 4000;
        const hex = Color.oklch(0.4 + v * 0.45, 0.04 + v * 0.14, 200 + v * 160).toMode('rgb', true).hex;
        form.fillOnly(hex).point(p, 1 + v * cell * 0.36, 'circle');
        form.strokeOnly(hex, 1.5).line([p, p.$add([Math.cos(a) * cell * 0.5, Math.sin(a) * cell * 0.5])]);
      });
    },
  });

  space.bindMouse().bindTouch().play();
  stage.slider('Noise scale', { min: 0.02, max: 0.4, step: 0.01, value: scale, onInput: (v) => ((scale = v), build()) });
  stage.say(stage.preview ? 'Create.noisePts, Noise.noise2D' : 'Create.noisePts(grid, dx, dy, rows, cols) → noise.step() → noise.noise2D()');
  return stage.dispose;
};

export default mount;
