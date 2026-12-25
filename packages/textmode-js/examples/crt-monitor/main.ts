// CRT monitor: a green-phosphor boot screen run through the filters add-on's bloom and curved CRT passes
import { textmode } from 'textmode.js';
import { FiltersPlugin } from 'textmode.filters.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const BOOT = [
  'TMOS v0.19 (c) textmode systems',
  'memory check ........ 640K OK',
  'glyph rom ........... 256 OK',
  'mounting /dev/grid ..... done',
  'starting renderer ...... done',
  '',
  '> run cube.tm',
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The scene is plain text and a spinning cube; the monitor look is all post-processing filters.' });
  // FiltersPlugin adds t.filter(), layer.filter() and t.filters to the sketch.
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14), plugins: [FiltersPlugin] }));

  let bloom = true;
  let crt = true;

  t.draw(() => {
    t.background(2, 8, 4);
    const { cols, rows } = t.grid!;
    const left = -Math.floor(cols / 2) + 2;
    const top = -Math.floor(rows / 2) + 1;

    // Type the boot log out a few characters a second, then loop (a card starts most of the way in).
    const typed = (Math.floor(t.frameCount * 0.6) + (stage.preview ? 160 : 0)) % 400;
    let budget = typed;
    t.charColor(90, 255, 120);
    t.printAlign('left', 'top');
    BOOT.forEach((line, i) => {
      const shown = line.slice(0, Math.max(0, budget));
      budget -= line.length + 4;
      if (shown) t.print(shown, left, top + i);
    });
    // A blinking block cursor after the last typed character.
    if (budget > 0 && t.frameCount % 30 < 15) t.print('[inv] [/inv]', left + BOOT.at(-1)!.length + 1, top + BOOT.length - 1);

    // Once the log is typed, a cube spins in the lower half.
    if (budget > 0) {
      t.push();
      t.translate(cols * 0.2, rows * 0.15, 0);
      t.rotateX(t.frameCount * 1.3);
      t.rotateY(t.frameCount * 0.9);
      t.char('#');
      t.charColor(120, 255, 150);
      t.box(rows * 0.35, rows * 0.35, rows * 0.35);
      t.pop();
    }

    // Global filters run on the composited frame, in the order they are queued.
    if (bloom) t.filter('bloom', { threshold: 0.2, intensity: 1.2, radius: 2 });
  });

  // finalDraw filters run after every global filter, just before the frame is shown.
  t.finalDraw(() => {
    if (crt) t.filter('crtMattias', { curvature: 0.35, scanSpeed: 1, time: t.secs });
  });

  stage.toggle('Bloom', { checked: bloom, onChange: (on) => (bloom = on) });
  stage.toggle('CRT', { checked: crt, onChange: (on) => (crt = on) });

  return stage.dispose;
};

export default mount;
