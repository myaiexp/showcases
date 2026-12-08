// registerPlugin(...factories) lets `plugins` name plugins as strings or [name, options] pairs
import { glowPlugin, registerPlugin, strokeGradientPlugin, taperPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Registering is idempotent: a factory goes under its own name.
registerPlugin(glowPlugin, taperPlugin, strokeGradientPlugin);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { direction: 'column' });
  const fontSize = stage.preview ? '40px' : '76px';

  const plain = stage.pane({ label: "plugins: ['taper', 'strokeGradient']" });
  plain.style.fontSize = fontSize;
  stage.own(
    new TegakiEngine(plain, {
      text: 'By name',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true },
      plugins: ['taper', 'strokeGradient'],
    }),
  );

  const optioned = stage.pane({ label: "['glow', { radius, color }]" });
  optioned.style.fontSize = fontSize;
  const withOptions = (radius: number) => ['strokeGradient', ['glow', { radius, color: '#00ccff' }]] as const;
  const engine = stage.own(
    new TegakiEngine(optioned, {
      text: 'With options',
      font: caveat,
      time: { mode: 'uncontrolled', loop: true },
      plugins: withOptions(0.1),
    }),
  );
  stage.slider('glow radius', {
    min: 0,
    max: 0.4,
    step: 0.01,
    value: 0.1,
    onInput: (radius) => engine.update({ plugins: withOptions(radius) }),
  });

  stage.say("registerPlugin(glowPlugin, ...) then plugins: ['taper', ['glow', { radius: 0.1 }]]");
  return stage.dispose;
};

export default mount;
