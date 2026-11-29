// A single `brand` slot id on five properties across four layers
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, color, readout } from '../../shared/controls.ts';
import { animation, ellipse, fill, group, keys, rect, rgb, shapeLayer, star, stroke, value, EASE } from '../../shared/lottie.ts';
import { createStage } from '../../shared/stage.ts';

const brand = (): ReturnType<typeof value> => ({ ...value(rgb('#4f6df5')), sid: 'brand' });
const ink = { ...value(rgb('#e8ecf3')), sid: 'ink' };

const data = animation({
  w: 360, h: 300, fr: 60, op: 180, nm: 'shared slot',
  layers: [
    shapeLayer('dot', [group('dot', [ellipse([84, 84]), fill(brand())])], { p: [90, 90], s: keys([[0, [100, 100]], [90, [118, 118]], [180, [100, 100]]], EASE.inOut) }),
    shapeLayer('star', [group('star', [star(5, 50, 22), fill(brand())])], { p: [270, 90], r: keys([[0, 0], [180, 360]], EASE.linear) }),
    shapeLayer('square', [group('square', [rect([90, 90], [0, 0], 16), stroke(brand(), 12)])], { p: [90, 210] }),
    shapeLayer('rings', [
      group('outer', [ellipse([100, 100]), stroke(brand(), 8)]),
      group('inner', [ellipse([44, 44]), fill(ink)]),
    ], { p: [270, 210], s: keys([[0, [100, 100]], [90, [86, 86]], [180, [100, 100]]], EASE.inOut) }),
  ],
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { width: 460, height: 300, hint: 'One colour picker, one call: setColorSlot("brand", …). The inner dot uses a second slot, "ink".' });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, autoplay: true, loop: true }));
  const label = caption(stage, 'brand');
  const out = readout(stage);
  const set = (hex: string): void => {
    dotLottie.setColorSlot('brand', [...rgb(hex), 1]);
    label.textContent = `setColorSlot('brand', ${hex})`;
  };
  color(stage, 'brand', '#4f6df5', set);
  color(stage, 'ink', '#e8ecf3', (hex) => dotLottie.setColorSlot('ink', [...rgb(hex), 1]));
  dotLottie.addEventListener('load', () => {
    if (out) out.textContent = `getSlotIds() → ${JSON.stringify(dotLottie.getSlotIds())}: five properties, two slots`;
    if (!stage.preview) return;
    const palette = ['#ef476f', '#06d6a0', '#ffd166', '#4f6df5'];
    let n = 0;
    stage.repeat(async () => {
      set(palette[n++ % palette.length]!);
      await stage.wait(1200);
    }, 0);
  });
  return stage.dispose;
};

export default mount;
