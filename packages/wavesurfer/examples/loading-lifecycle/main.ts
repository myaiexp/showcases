// Loading Lifecycle: init, load, loading, decode and ready, timed from creation
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const STEPS = ['init', 'load', 'loading', 'decode', 'ready'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press Reload to run the whole sequence again on the same instance.' });
  const seen = new Map<string, string>();
  const started = performance.now();

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(90),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 2,
      barGap: 1,
    }),
  );

  // Handlers go on right after create(): it loads on a microtask, so none are missed.
  let t0 = started;
  const log = (name: string, extra = ''): void => {
    if (!seen.has(name) || name === 'loading') seen.set(name, `${(performance.now() - t0).toFixed(0)} ms ${extra}`.trim());
    stage.info(STEPS.map((s) => `${seen.has(s) ? '●' : '○'} ${s.padEnd(8)} ${seen.get(s) ?? ''}`).join('\n'));
    stage.say(`${name}${extra ? ` (${extra})` : ''}`);
  };
  ws.on('init', () => log('init'));
  ws.on('load', () => log('load'));
  ws.on('loading', (pct) => log('loading', `${pct}%`));
  ws.on('decode', (d) => log('decode', `${d.toFixed(1)} s`));
  ws.on('ready', () => log('ready'));

  stage.button('Reload', {
    onClick: () => {
      seen.clear();
      t0 = performance.now();
      void ws.load(stage.audio('song'));
    },
  });
  stage.drift(ws, { speed: 4 });
  return stage.dispose;
};

export default mount;
