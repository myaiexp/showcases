// postDraw: a callback that runs after the frame is drawn and resolved, timing the draw
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'draw() builds the frame, postDraw() runs once it is resolved.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let started = 0;
  let drawMs = 0;

  t.draw(() => {
    started = performance.now();
    t.background(6, 10, 20);
    const { cols, rows } = t.grid!;
    // Many small draw calls, so there is something to time.
    for (let y = -rows / 2; y < rows / 2; y += 2) {
      for (let x = -cols / 2; x < cols / 2; x += 2) {
        // noise() mirrors negative inputs and this grid is centred on 0, so sample from x, y ≥ 0.
        const v = t.noise(100 + x * 0.1, 100 + y * 0.14, t.secs * 0.3);
        t.char(v > 0.6 ? '#' : v > 0.4 ? '+' : '.');
        t.charColor(60 + v * 195, 120 + v * 100, 255);
        t.push();
        t.translate(x, y);
        t.point();
        t.pop();
      }
    }
    drawMs = performance.now() - started;
  });

  // Runs after draw(), the resolve pass and plugin output transforms, still once per frame.
  // Nothing here can change the picture, so it is the place to read results and update UI.
  t.postDraw(() => {
    if (t.frameCount % 10 === 0) {
      stage.say(`frame ${t.frameCount}: draw() took ${drawMs.toFixed(2)} ms, postDraw() ran ${(performance.now() - started).toFixed(2)} ms after it began`);
    }
  });

  return stage.dispose;
};

export default mount;
