// Height, Normalize and maxPeak: barHeight, normalize and maxPeak on a quiet clip, against the same clip untouched
import WaveSurfer from 'wavesurfer.js';
import { wavBlob } from '@/assets/wav.ts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { RATE, samplePcm } from '../../shared/samples.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The clip peaks at a quarter of full scale. maxPeak only matters while normalize is on.' });
  // The shared sample is normalised to 0.9; scale a copy down to make a quiet recording.
  const quiet = stage.url(wavBlob(samplePcm('beat').map((ch) => ch.map((v) => v * 0.25)), RATE));
  const base = { url: quiet, height: stage.px(60), waveColor: '#8aa0c8', progressColor: '#e07a5f', barWidth: 3, barGap: 1 };

  const plain = stage.own(WaveSurfer.create({ ...base, container: stage.pane({ label: 'as is' }) }));
  const tuned = stage.own(WaveSurfer.create({ ...base, container: stage.pane({ label: 'tuned' }), normalize: true }));

  const set = (o: Parameters<typeof tuned.setOptions>[0]): void => {
    tuned.setOptions(o);
    const { barHeight, normalize, maxPeak } = tuned.options;
    stage.info(`barHeight ${barHeight ?? 1}  normalize ${normalize}  maxPeak ${maxPeak ?? 'unset'}`);
  };
  stage.toggle('normalize', { checked: true, onChange: (n) => set({ normalize: n }) });
  stage.slider('barHeight', { min: 0.25, max: 2, step: 0.05, value: 1, onInput: (v) => set({ barHeight: v }) });
  stage.slider('maxPeak (0 = auto)', { min: 0, max: 1, step: 0.05, value: 0, onInput: (v) => set({ maxPeak: v }) });

  stage.drift(plain, { speed: 1.5 });
  stage.drift(tuned, { speed: 1.5 });
  stage.every(2000, (i) => {
    if (stage.preview) set({ normalize: i % 2 === 0 });
  });
  stage.say('normalize: true fills the height');
  return stage.dispose;
};

export default mount;
