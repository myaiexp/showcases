// analyze(size, minDb, maxDb, smooth): how the bin count and smoothing change what freqDomainTo draws
import { CanvasSpace, Color, Sound, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press Play: a sawtooth sweeps up and down. Fewer bins draw blocky bars; more bins resolve the harmonics. Smoothing blurs motion over time.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0c0f1a', retina: true }));
  const form = space.getForm();

  let sound: Sound | null = null;
  let bins = 64;
  let smooth = 0.8;
  let pts: Group | undefined;
  const kill = (): void => {
    sound?.stop();
    sound?.dispose();
    sound = null;
  };
  stage.onDispose(kill);

  space.add((time) => {
    if (!sound?.playing) {
      form.font(16).fillOnly('rgba(255,255,255,0.5)').text([space.width / 2 - 70, space.height / 2], 'press Play to hear it');
      return;
    }
    sound.frequency = 110 + (Math.sin(time / 1800) * 0.5 + 0.5) * 330; // a slow sweep
    pts = sound.freqDomainTo([space.width, space.height * 0.92], [0, 0], undefined, pts);
    const w = space.width / pts.length;
    pts.forEach((p, i) => {
      const hex = Color.oklch(0.55 + (p.y / space.height) * 0.4, 0.15, 260 - (i / pts!.length) * 220).toMode('rgb', true).hex;
      form.fillOnly(hex).rect([[p.x, space.height], [p.x + Math.max(1, w - 1), space.height - p.y]]);
    });
    stage.info(`sound.analyze(${bins}, -100, -30, ${smooth})  →  binSize ${sound.binSize}   frequency ${sound.frequency.toFixed(0)} Hz`);
  });

  space.bindMouse().bindTouch().play();
  stage.button('Play / Stop', {
    onClick: () => {
      if (sound?.playing) sound.stop();
      else {
        sound ??= Sound.generate('sawtooth', 110).analyze(bins, -100, -30, smooth);
        sound.volume = 0.18;
        sound.start();
      }
    },
  });
  stage.select('Bins', {
    options: [16, 32, 64, 128, 256, 512].map((n) => ({ value: n, label: String(n) })),
    value: bins,
    onChange: (v) => ((bins = v), sound?.analyze(bins, -100, -30, smooth)), // calling analyze again replaces the analyzer
  });
  stage.slider('Smoothing', { min: 0, max: 0.95, step: 0.05, value: smooth, onInput: (v) => ((smooth = v), sound?.analyze(bins, -100, -30, smooth)) });
  stage.say('sound.analyze(size, minDb, maxDb, smooth) → freqDomainTo(size)');
  return stage.dispose;
};

export default mount;
