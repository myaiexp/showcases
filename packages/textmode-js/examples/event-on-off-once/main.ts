// Shared event API: on() returns a disposer, off() removes a handler, once() fires a single time
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the canvas. Each listener below reacts to the same mousePressed event.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  stage.ghost(t, { clickEvery: 500 });
  const counts = { on: 0, off: 0, once: 0 };
  let flash = 0;

  // A named handler, so that off() can remove it later.
  const handler = (): void => {
    counts.off++;
    flash = 6;
  };
  // on() returns a function that removes exactly this listener.
  let disposeOn: (() => void) | null = t.on('mousePressed', () => counts.on++);
  t.on('mousePressed', handler);
  // once() removes itself after the first event. Re-arm it from the button.
  const armOnce = (): void => {
    t.once('mousePressed', () => counts.once++);
  };
  armOnce();

  stage.button('Remove handler with off()', { onClick: () => t.off('mousePressed', handler) });
  stage.button('Add it back', { onClick: () => t.on('mousePressed', handler) });
  stage.button('Dispose the on() listener', { onClick: () => ((disposeOn?.(), (disposeOn = null))) });
  stage.button('Re-arm once()', { onClick: armOnce });

  // In a card, show all three states in turn so the counters visibly diverge.
  if (stage.preview) {
    stage.after(1600, () => t.off('mousePressed', handler));
    stage.after(3200, () => disposeOn?.());
  }

  t.draw(() => {
    t.background(flash-- > 0 ? 40 : 8, 10, 20);
    const { cols } = t.grid!;
    t.printAlign('left', 'middle');
    const rows = [
      ['on()   ', counts.on, [120, 200, 255]],
      ['off()  ', counts.off, [255, 170, 100]],
      ['once() ', counts.once, [150, 255, 160]],
    ] as const;
    rows.forEach(([name, n, c], i) => {
      t.charColor(c[0], c[1], c[2]);
      t.print(`${name} ${'#'.repeat(Math.min(n, Math.floor(cols * 0.5)))} ${n}`, Math.round(-cols * 0.4), (i - 1) * 3);
    });
  });

  return stage.dispose;
};

export default mount;
