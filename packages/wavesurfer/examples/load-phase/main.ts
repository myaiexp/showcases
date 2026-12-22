// Load Phase Signal: loadPhase moves idle, fetching, decoding, ready (or error), lit up step by step
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PHASES = ['idle', 'fetching', 'decoding', 'ready', 'error'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Reload runs the whole pipeline; Break it feeds a Blob that is not audio and ends in error.' });
  const good = stage.audio('song');
  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: good,
      height: stage.px(80),
      waveColor: '#8aa0c8',
      progressColor: '#e07a5f',
      barWidth: 2,
      barGap: 1,
    }),
  );

  const strip = document.createElement('div');
  strip.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
  const chips = new Map(
    PHASES.map((p) => {
      const chip = document.createElement('div');
      chip.textContent = p;
      chip.style.cssText = `font:${stage.preview ? 9 : 12}px ui-monospace,monospace;padding:3px 8px;border-radius:10px;border:1px solid #3a4258;color:#6b7390`;
      strip.append(chip);
      return [p, chip] as const;
    }),
  );
  stage.pane().append(strip);

  // The signal's value is the current phase; each change lights its chip and keeps the earlier ones lit.
  let t0 = performance.now();
  let last = 'idle';
  const light = (phase: (typeof PHASES)[number]): void => {
    // A load of a Blob skips 'fetching', so 'decoding' can be where a run begins.
    if (phase === 'fetching' || (phase === 'decoding' && last !== 'fetching')) t0 = performance.now();
    last = phase;
    if (phase === 'idle' || phase === 'fetching') chips.forEach((c) => {
      c.style.background = '';
      c.style.color = '#6b7390';
    });
    const chip = chips.get(phase)!;
    chip.style.background = phase === 'error' ? '#c0392b' : '#2f6f5e';
    chip.style.color = '#fff';
    chip.title = `${(performance.now() - t0).toFixed(0)} ms`;
    stage.info(`loadPhase.value: '${phase}'`);
    stage.say(`loadPhase: ${phase}`);
  };
  const phase = ws.getState().loadPhase;
  stage.onDispose(phase.subscribe(light));
  light(phase.value);

  const reload = (): void => void ws.load(good).catch(() => undefined);
  const breakIt = (): void => void ws.loadBlob(new Blob(['nope'], { type: 'text/plain' })).catch(() => undefined);
  stage.button('Reload', { onClick: reload });
  stage.button('Break it', { onClick: breakIt });

  stage.drift(ws, { speed: 5 });
  stage.every(2200, (i) => {
    if (stage.preview) (i % 3 === 2 ? breakIt : reload)();
  });
  return stage.dispose;
};

export default mount;
