// glowPlugin radius as em (scales with the font size) against px (fixed), at a shared font size
import { glowPlugin, TegakiEngine, type TegakiLength } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column', hint: 'Drag the font size: the em glow keeps its proportion to the letters, the px glow keeps its 12 pixels.' });
  const em = stage.pane({ label: 'radius: 0.15' });
  const px = stage.pane({ label: "radius: '12px'" });
  const resize = (size: number): void => {
    em.style.fontSize = px.style.fontSize = `${size}px`;
  };
  resize(stage.preview ? 30 : 64);

  const write = (box: HTMLElement, radius: TegakiLength) =>
    stage.own(
      new TegakiEngine(box, {
        text: 'glowing',
        font: caveat,
        time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
        plugins: [glowPlugin({ radius, color: '#4fd1ff' })],
      }),
    );
  write(em, 0.15);
  write(px, '12px');

  stage.slider('font size (px)', { min: 24, max: 110, step: 1, value: 64, onInput: resize });
  // A card has no slider: alternate the size so the difference shows.
  if (stage.preview) stage.every(1800, (i) => resize(i % 2 ? 26 : 44));

  stage.say("radius: 0.15 (em) vs '12px'");
  return stage.dispose;
};

export default mount;
