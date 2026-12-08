// Create.gridCells and Create.gridPts: a grid whose cells swell and glow near the pointer
import { CanvasSpace, Color, Create, Num, Rectangle } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each cell is a Group of two Pts from gridCells; its centre point comes from gridPts.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0d1120', retina: true }));
  const form = space.getForm();

  let cols = stage.preview ? 9 : 14;
  let rows = stage.preview ? 6 : 9;

  space.add((time) => {
    const cells = Create.gridCells(space.innerBound, cols, rows); // one [topLeft, bottomRight] per cell
    const centres = Create.gridPts(space.innerBound, cols, rows); // the same grid as points, at each cell's middle
    const reach = Math.min(space.width, space.height) * 0.45;

    cells.forEach((cell, i) => {
      const d = centres[i]!.$subtract(space.pointer).magnitude();
      const near = Num.clamp(1 - d / reach, 0, 1);
      const wave = Num.cycle(((time / 3000 + i / cells.length) % 1));
      const box = Rectangle.fromCenter(centres[i]!, Rectangle.size(cell).$multiply(0.35 + near * 0.6 + wave * 0.08));
      form.fillOnly(Color.oklch(0.3 + near * 0.5, 0.05 + near * 0.15, 230 - near * 200).toMode('rgb', true).hex).rect(box);
    });
    form.fillOnly('rgba(255,255,255,0.5)').points(centres, 1.5, 'circle');
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.2 });
  stage.slider('Columns', { min: 3, max: 30, step: 1, value: cols, onInput: (v) => (cols = v) });
  stage.slider('Rows', { min: 3, max: 20, step: 1, value: rows, onInput: (v) => (rows = v) });
  stage.say(stage.preview ? 'gridCells + gridPts' : 'Create.gridCells(bound, cols, rows) and Create.gridPts(bound, cols, rows)');
  return stage.dispose;
};

export default mount;
