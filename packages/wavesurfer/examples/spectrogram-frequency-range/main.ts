// Frequency Range and Scale: frequencyMin, frequencyMax and scale choose which pitches get the height
import WaveSurfer from 'wavesurfer.js';
import SpectrogramPlugin from 'wavesurfer.js/dist/plugins/spectrogram.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { RATE } from '../../shared/samples.ts';

type Scale = 'linear' | 'logarithmic' | 'mel' | 'bark' | 'erb';
const SCALES: Scale[] = ['linear', 'logarithmic', 'mel', 'bark', 'erb'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The rising chirp is a straight line on a log or mel scale and a curve on a linear one.' });
  const spectrogram = SpectrogramPlugin.create({ height: stage.px(200), labels: true, labelsColor: '#fff', labelsBackground: 'rgba(0,0,0,0.4)', scale: 'linear', frequencyMax: 11025 });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('sweep'),
      sampleRate: RATE,
      height: stage.px(50),
      waveColor: '#8fa6d6',
      progressColor: '#f2c14e',
      barWidth: 2,
      barGap: 1,
      plugins: [spectrogram],
    }),
  );

  const apply = (o: Parameters<typeof spectrogram.setOptions>[0]): void => {
    spectrogram.setOptions(o).catch(() => undefined); // a newer change aborts the older one
  };
  const setScale = (scale: Scale): void => {
    stage.say(`scale: ${scale}`);
    apply({ scale });
  };
  stage.select<Scale>('scale', { options: SCALES.map((s) => ({ value: s, label: s })), value: 'linear', onChange: setScale });
  stage.slider('frequencyMax (Hz)', { min: 1000, max: 11025, step: 25, value: 11025, onInput: (frequencyMax) => apply({ frequencyMax }) });
  stage.slider('frequencyMin (Hz)', { min: 0, max: 1000, step: 10, value: 0, onInput: (frequencyMin) => apply({ frequencyMin }) });
  stage.say('scale: linear');

  if (stage.preview) {
    stage.every(2600, (i) => setScale(SCALES[(i + 1) % SCALES.length]!));
  }
  stage.drift(ws, { speed: 1.2 });
  return stage.dispose;
};

export default mount;
