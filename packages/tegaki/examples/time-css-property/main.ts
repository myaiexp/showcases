// time: 'css' follows the container's --tegaki-progress, which a Web Animation runs from 0 to 1
import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The engine has no clock in this mode: pausing the CSS animation freezes the writing.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '44px' : '90px';

  stage.own(new TegakiEngine(container, { text: 'Driven by CSS', font: caveat, time: 'css' }));

  // --tegaki-progress is a registered <number> property, so it animates. No @keyframes needed.
  const run = container.animate({ '--tegaki-progress': [0, 1] }, { duration: 3600, iterations: Infinity, easing: 'linear' });
  stage.onDispose(() => run.cancel());

  stage.toggle('running', {
    checked: true,
    onChange: (on) => (on ? run.play() : run.pause()),
  });
  stage.slider('playbackRate', { min: 0.25, max: 3, step: 0.25, value: 1, onInput: (rate) => (run.playbackRate = rate) });
  stage.every(150, () => stage.info(`--tegaki-progress ${Number(getComputedStyle(container).getPropertyValue('--tegaki-progress')).toFixed(3)}`));
  stage.say("time: 'css' + container.animate({ '--tegaki-progress': [0, 1] })");
  return stage.dispose;
};

export default mount;
