// glowPlugin color, offsetX and offsetY: a halo pushed away from the ink becomes a coloured shadow
import { glowPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'offsetX and offsetY are lengths too: bare numbers are em, so the shadow keeps its distance relative to the letter size.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '110px';

  const glow = { radius: 0.06, color: '#ff4d8d', offsetX: 0.05, offsetY: 0.05 };
  const engine = stage.own(
    new TegakiEngine(box, {
      text: 'Shadow',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 },
      plugins: [glowPlugin(glow)],
    }),
  );
  const apply = (): void => engine.update({ plugins: [glowPlugin(glow)] });

  stage.color('color', { value: glow.color, onInput: (color) => ((glow.color = color), apply()) });
  stage.slider('radius (em)', { min: 0, max: 0.3, step: 0.01, value: glow.radius, onInput: (v) => ((glow.radius = v), apply()) });
  stage.slider('offsetX (em)', { min: -0.15, max: 0.15, step: 0.005, value: glow.offsetX, onInput: (v) => ((glow.offsetX = v), apply()) });
  stage.slider('offsetY (em)', { min: -0.15, max: 0.15, step: 0.005, value: glow.offsetY, onInput: (v) => ((glow.offsetY = v), apply()) });

  // Cards: swing the shadow round the letters.
  if (stage.preview) {
    const corners = [[0.05, 0.05], [-0.05, 0.05], [-0.05, -0.05], [0.05, -0.05]] as const;
    stage.every(1200, (i) => {
      [glow.offsetX, glow.offsetY] = corners[i % 4]!;
      apply();
    });
  }

  stage.say('glowPlugin({ color, offsetX, offsetY })');
  return stage.dispose;
};

export default mount;
