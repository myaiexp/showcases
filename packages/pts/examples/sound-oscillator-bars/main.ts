// Sound.generate makes an oscillator; analyze() and freqDomainTo() turn its spectrum into bars
import { CanvasSpace, Color, Sound, type Group } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Wave = 'sine' | 'square' | 'sawtooth' | 'triangle';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press Play (browsers need a click before they allow sound). Square and sawtooth waves add upper harmonics: more bars.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0c0f1a', retina: true }));
  const form = space.getForm();

  let sound: Sound | null = null;
  let wave: Wave = 'sine';
  let freq = 220;
  let volume = 0.25;
  let bars: Group | undefined;

  // Sounds are made on a click only, so no audio context exists before then.
  const make = (): Sound => {
    const s = Sound.generate(wave, freq).analyze(128); // 128 frequency bins
    s.volume = volume;
    return s;
  };
  const kill = (): void => {
    sound?.stop();
    sound?.dispose();
    sound = null;
  };
  stage.onDispose(kill);

  space.add(() => {
    if (!sound?.playing) {
      form.font(16).fillOnly('rgba(255,255,255,0.5)').text([space.width / 2 - 70, space.height / 2], 'press Play to hear it');
      return;
    }
    // [index, value] pairs mapped into the canvas: x across the width, y up to the full height
    bars = sound.freqDomainTo([space.width, space.height], [0, 0], [0, 64], bars); // trim the top 64 bins to zoom on the low end
    bars.forEach((p, i) => {
      const hue = (i / bars!.length) * 280 + 180;
      form.strokeOnly(Color.oklch(0.75, 0.15, hue).toMode('rgb', true).hex, Math.max(2, space.width / bars!.length - 1)).line([[p.x, space.height], [p.x, space.height - p.y]]);
    });
    stage.info(`Sound.generate("${wave}", ${freq}) · bins ${sound.binSize} · sample rate ${sound.sampleRate}`);
  });

  space.bindMouse().bindTouch().play();
  stage.button('Play / Stop', {
    onClick: () => {
      if (sound?.playing) sound.stop();
      else (sound ??= make()).start();
    },
  });
  stage.select('Wave', {
    options: (['sine', 'square', 'sawtooth', 'triangle'] as Wave[]).map((v) => ({ value: v, label: v })),
    value: wave,
    onChange: (v) => {
      wave = v;
      if (sound) {
        const was = sound.playing;
        kill();
        sound = make();
        if (was) sound.start();
      }
    },
  });
  stage.slider('Frequency (Hz)', { min: 55, max: 880, step: 5, value: freq, onInput: (v) => ((freq = v), sound && (sound.frequency = v)) });
  stage.slider('Volume', { min: 0, max: 0.6, step: 0.01, value: volume, onInput: (v) => ((volume = v), sound && (sound.volume = v)) });
  stage.say('Sound.generate("sine", 220).analyze(128) → sound.freqDomainTo(size)');
  return stage.dispose;
};

export default mount;
