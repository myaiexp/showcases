// registerPlugin: list plugins by name, with options, once their factories are registered
import { createPlugin, TegakiEngine, taperPlugin } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Registered under its `name`, so 'register-own-plugin-wobble' now means this factory.
const wobble = createPlugin({
  name: 'register-own-plugin-wobble',
  params: {
    amount: { type: 'number', default: 0.04, min: 0, max: 0.12, step: 0.005 },
    color: { type: 'color', default: '#ff9f43' },
  },
  setup: ({ amount, color }) => ({
    geometry: (path, ctx) => path.map((p) => ({ ...p, y: p.y + Math.sin(p.x * 0.12 + ctx.seed) * amount * ctx.fontSize })),
    paint: (s, next) => next({ ...s, style: color }),
  }),
});

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The plugins list below holds no plugin objects: only names and options, the same shape a JSON file or an HTML attribute can carry.' });
  const box = stage.pane();
  box.style.fontSize = stage.preview ? '54px' : '120px';

  // Nothing is registered for you, not even the built-ins. Re-registering a name replaces it page-wide.
  TegakiEngine.registerPlugin(taperPlugin, wobble);

  const specs = (amount: number, color: string) => ['taper', ['register-own-plugin-wobble', { amount, color }]] as const;
  const state = { amount: 0.04, color: '#ff9f43' };
  const show = (): void => stage.info(`plugins: ${JSON.stringify(specs(state.amount, state.color))}\ngetPlugin('register-own-plugin-wobble') === wobble: ${TegakiEngine.getPlugin('register-own-plugin-wobble') === wobble}`);

  const engine = stage.own(
    new TegakiEngine(box, { text: 'By name', font: caveat, time: { mode: 'uncontrolled', loop: true, loopGap: 0.8 }, plugins: specs(state.amount, state.color) }),
  );
  const apply = (): void => (engine.update({ plugins: specs(state.amount, state.color) }), show());
  show();

  stage.slider('amount', { min: 0, max: 0.12, step: 0.005, value: state.amount, onInput: (v) => ((state.amount = v), apply()) });
  stage.color('color', { value: state.color, onInput: (v) => ((state.color = v), apply()) });

  stage.say("plugins: ['taper', ['register-own-plugin-wobble', { amount }]]");
  return stage.dispose;
};

export default mount;
