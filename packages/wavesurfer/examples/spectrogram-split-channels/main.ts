// Spectrogram per Channel: splitChannels draws one spectrogram for the left channel and one for the right
import WaveSurfer from 'wavesurfer.js';
import SpectrogramPlugin from 'wavesurfer.js/dist/plugins/spectrogram.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { RATE } from '../../shared/samples.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Left: bass pulses. Right: a higher melody. Merged, both land in one picture.' });
  const spectrogram = SpectrogramPlugin.create({ height: stage.px(200), labels: true, labelsColor: '#fff', labelsBackground: 'rgba(0,0,0,0.4)', splitChannels: true, scale: 'logarithmic', frequencyMax: 4000 });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('stereo'),
      sampleRate: RATE,
      height: stage.px(70),
      splitChannels: [
        { waveColor: '#e0a458', progressColor: '#a06a1c' },
        { waveColor: '#6ec1e4', progressColor: '#2d7fa3' },
      ],
      barWidth: 2,
      barGap: 1,
      plugins: [spectrogram],
    }),
  );

  const split = (on: boolean): void => {
    stage.say(on ? 'splitChannels: true (one per channel)' : 'splitChannels: false (channels averaged)');
    spectrogram.setOptions({ splitChannels: on }).catch(() => undefined);
  };
  stage.toggle('splitChannels', { checked: true, onChange: split });
  stage.say('splitChannels: true (one per channel)');

  if (stage.preview) stage.every(3500, (i) => split(i % 2 === 1));
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
