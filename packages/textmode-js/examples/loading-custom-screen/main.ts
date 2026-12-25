// Custom loading screen: loading.draw() replaces the default spinner while setup() is running
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Setup takes three seconds here; the loading screen is drawn by the callback below until it finishes.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14), loadingScreen: { transition: 'fade', transitionDuration: 600 } }));

  t.setup(async () => {
    // The loading layer draws while setup() is pending. It has its own render context, so the
    // callback receives the textmodifier and its grid.
    t.loading.draw(({ textmodifier: tm, grid }) => {
      tm.background(6, 10, 18);
      tm.char('*');
      tm.charColor(255, 220, 120);
      const n = 12;
      const r = grid.rows * 0.3;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + tm.secs * 3;
        tm.push();
        tm.translate(Math.cos(a) * r * 2, Math.sin(a) * r);
        tm.charColor(255, 220 * (i / n), 120 + 100 * (i / n));
        tm.point();
        tm.pop();
      }
    });
    // stage.wait() is the stage's own timer: it stops when the example is closed.
    await stage.wait(3000);
  });

  t.draw(() => {
    t.background(10, 30, 20);
    t.char('#');
    t.charColor(120, 255, 170);
    t.rotateZ(t.frameCount * 2);
    t.rect(t.grid!.rows * 0.7, t.grid!.rows * 0.7);
    stage.say('setup() finished');
  });

  return stage.dispose;
};

export default mount;
