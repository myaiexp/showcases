// Easing: ease(name, amount) shapes a 0..1 progress value, and lerp() maps it to a distance
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const names = ['linear', 'inOutCubic', 'outBounce', 'outElastic', 'inBack', 'outBack', 'inOutSine', 'inExpo'] as const;
type Name = (typeof names)[number];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Back, elastic and bounce curves overshoot 0..1 on purpose.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let pick: Name | 'all' = 'all';
  stage.select<Name | 'all'>('Curve', {
    options: [{ value: 'all' as const, label: 'all' }, ...names.map((n) => ({ value: n, label: n }))],
    value: 'all',
    onChange: (v) => (pick = v),
  });

  t.draw(() => {
    t.background(6, 8, 16);
    const { cols, rows } = t.grid!;
    const duration = 120;
    const amount = (t.frameCount % duration) / duration;
    const shown = pick === 'all' ? names : [pick];
    const rowGap = rows / (shown.length + 1);
    shown.forEach((name, i) => {
      const y = -rows / 2 + rowGap * (i + 1);
      // The track.
      t.char('.');
      t.charColor(50, 70, 100);
      t.line(-cols * 0.4, y, cols * 0.4, y);
      // ease() clamps its input to 0..1; lerp() turns the eased value into a position.
      const x = t.lerp(-cols * 0.4, cols * 0.4, t.ease(name, amount));
      t.char('@');
      t.charColor(255, 190, 90);
      t.push();
      t.translate(x, y);
      t.point();
      t.pop();
      if (!stage.preview) {
        t.printAlign('left', 'bottom');
        t.charColor(150, 170, 210);
        t.print(name, -cols * 0.45, y - 0.5);
      }
    });
  });

  return stage.dispose;
};

export default mount;
