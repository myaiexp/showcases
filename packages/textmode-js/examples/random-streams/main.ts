// Independent random streams: randomStream(name) keeps one subsystem's dice apart from another's
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change the particle count: positions are re-rolled, but the colours stay put.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14), seed: 'streams' }));
  const palette = ['#80ffb0', '#78d8ff', '#ffd37a', '#ff87c7'];
  let count = 60;
  let dots: { x: number; y: number; color: string }[] = [];

  const build = (): void => {
    const { cols, rows } = t.grid!;
    // New streams of the same names start from the same place each time they are made.
    const particleRandom = t.randomStream('particles');
    const paletteRandom = t.randomStream('palette');
    dots = Array.from({ length: count }, () => ({
      x: particleRandom.random(-cols * 0.45, cols * 0.45),
      y: particleRandom.random(-rows * 0.45, rows * 0.45),
      color: paletteRandom.random(palette) ?? '#ffffff',
    }));
  };
  t.setup(build);
  stage.slider('Particles', { min: 10, max: 150, step: 10, value: count, onInput: (v) => ((count = v), build()) });
  if (stage.preview) {
    const counts = [60, 100, 30, 80];
    let i = 0;
    stage.every(1800, () => ((count = counts[++i % counts.length]!), build()));
  }

  t.draw(() => {
    t.background(6, 8, 14);
    t.char('o');
    for (const d of dots) {
      t.charColor(d.color);
      t.push();
      t.translate(d.x, d.y + Math.sin(t.secs * 2 + d.x) * 0.7);
      t.point();
      t.pop();
    }
    stage.say(`${count} particles: positions 'particles', colours 'palette'`);
  });

  return stage.dispose;
};

export default mount;
