// Pixel density: pixelDensity(n) reallocates the canvas buffer, and in 0.19.0 the grid too
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Raise the density: the buffer behind the pinned CSS size grows, and so does the grid.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 18) }));

  t.draw(() => {
    const { cols, rows } = t.grid!;
    t.background(14, 8, 24);

    t.char('S');
    t.charColor(255, 170, 100);
    t.rotateZ(t.secs * 30);
    t.rect(Math.floor(cols * 0.25), Math.floor(rows * 0.45));
    t.resetMatrix();

    // Read everything back: this is where 0.19.0 differs from the docs' promise of a fixed grid.
    stage.say(`pixelDensity() ${t.pixelDensity()}: t.width ${t.width}, canvas.width ${t.canvas.width}, ${cols}x${rows} cells`);
  });

  // In 0.19.0 a runtime pixelDensity(n) also scales t.width and t.height (see the caption), so the
  // CSS size is pinned to the pane to keep the picture the same size while the buffer grows.
  const setDensity = (d: number): void => {
    t.pixelDensity(d);
    t.canvas.style.width = `${stage.size.width}px`;
    t.canvas.style.height = `${stage.size.height}px`;
  };
  stage.slider('Density', {
    min: 1,
    max: 3,
    step: 0.5,
    value: stage.size.pixelDensity,
    onInput: setDensity,
  });
  if (stage.preview) {
    const d = [1, 2, 1.5];
    let i = 0;
    stage.every(1400, () => setDensity(d[++i % d.length]!));
  }

  return stage.dispose;
};

export default mount;
