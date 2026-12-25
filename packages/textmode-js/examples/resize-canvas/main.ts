// Resize the canvas: resizeCanvas() changes the pixels and the grid follows in cells
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the sliders: the canvas is resized in logical pixels and the cell grid recomputes.' });
  const full = stage.size;
  const t = stage.own(textmode.create({ ...full, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  t.canvas.style.margin = '0 auto';

  // resizeCanvas takes logical pixels, while t.width and t.height read back device pixels in 0.19.0,
  // so the current size is kept here. Called mid-frame it is deferred, so a slider is safe.
  let [width, height] = [full.width, full.height];
  const resize = (w: number, h: number): void => {
    [width, height] = [Math.round(w), Math.round(h)];
    t.resizeCanvas(width, height);
  };

  // Browser-driven resizing has its own hook. Here the pane is fixed, so it only reports.
  t.windowResized(() => stage.say('the browser window changed size'));

  t.draw(() => {
    const { cols, rows } = t.grid!;
    t.background(8, 10, 22);

    // A frame around the whole grid, so the edge cells are visible as the grid changes shape.
    t.char('#');
    t.charColor(120, 200, 255);
    t.lineWeight(1);
    t.line(-cols / 2, -rows / 2, cols / 2 - 1, -rows / 2);
    t.line(cols / 2 - 1, -rows / 2, cols / 2 - 1, rows / 2 - 1);
    t.line(cols / 2 - 1, rows / 2 - 1, -cols / 2, rows / 2 - 1);
    t.line(-cols / 2, rows / 2 - 1, -cols / 2, -rows / 2);

    t.printAlign('center', 'middle');
    t.charColor(255, 220, 140);
    t.print(`${width} x ${height} px\n${cols} x ${rows} cells`, 0, 0);
  });

  stage.slider('Width', {
    min: 160,
    max: full.width,
    step: 10,
    value: full.width,
    format: (v) => `${v}px`,
    onInput: (v) => resize(v, height),
  });
  stage.slider('Height', {
    min: 120,
    max: full.height,
    step: 10,
    value: full.height,
    format: (v) => `${v}px`,
    onInput: (v) => resize(width, v),
  });

  // Cards have no controls, so the size steps through a few shapes on its own.
  const steps: [number, number][] = [
    [full.width, full.height],
    [full.width * 0.6, full.height * 0.7],
    [full.width * 0.4, full.height],
    [full.width, full.height * 0.5],
  ];
  let i = 0;
  if (stage.preview) stage.every(1100, () => resize(...steps[++i % steps.length]!));

  return stage.dispose;
};

export default mount;
