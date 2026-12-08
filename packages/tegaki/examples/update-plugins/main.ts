// engine.update({ plugins }) swaps the plugin list of a live engine
import { glowPlugin, strokeGradientPlugin, taperPlugin, TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Each list is built once: a new array of new plugin objects redraws the canvas.
const SETS = [
  { label: 'none', code: 'plugins: []', plugins: [] },
  { label: 'taper', code: 'plugins: [taperPlugin()]', plugins: [taperPlugin({ startLength: 0.3, endLength: 0.3 })] },
  { label: 'glow', code: "plugins: [glowPlugin({ color: '#00ccff' })]", plugins: [glowPlugin({ radius: 0.12, color: '#00ccff' })] },
  {
    label: 'gradient + glow',
    code: 'plugins: [strokeGradientPlugin(), glowPlugin()]',
    plugins: [strokeGradientPlugin(), glowPlugin({ radius: 0.1, color: '#ffffff' })],
  },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Plugins run in list order, each seeing the ink the one before made.' });
  const container = stage.pane();
  container.style.fontSize = stage.preview ? '48px' : '100px';

  const engine = stage.own(
    new TegakiEngine(container, { text: 'Plugins', font: caveat, time: { mode: 'uncontrolled', loop: true } }),
  );

  const use = (i: number): void => {
    engine.update({ plugins: SETS[i]!.plugins });
    stage.say(`engine.update({ ${SETS[i]!.code} })`);
  };
  const picker = stage.select('plugins', {
    options: SETS.map((s, i) => ({ value: i, label: s.label })),
    value: 0,
    onChange: use,
  });
  use(0);

  stage.every(3500, (i) => {
    picker?.set((i + 1) % SETS.length);
    use((i + 1) % SETS.length);
  });
  return stage.dispose;
};

export default mount;
