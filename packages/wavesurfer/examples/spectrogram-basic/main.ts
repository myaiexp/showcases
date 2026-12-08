// Spectrogram Basics: SpectrogramPlugin under a waveform, with its default colours and a mel frequency scale
import WaveSurfer from 'wavesurfer.js';
import SpectrogramPlugin from 'wavesurfer.js/dist/plugins/spectrogram.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { RATE } from '../../shared/samples.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Time runs left to right and pitch bottom to top; brighter means louder. Click to seek.' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('sweep'),
      sampleRate: RATE, // decode at 22 kHz so the spectrogram reaches 11 kHz instead of 4 kHz
      height: stage.px(70),
      waveColor: '#8fa6d6',
      progressColor: '#f2c14e',
      cursorColor: '#fff',
      barWidth: 2,
      barGap: 1,
      plugins: [SpectrogramPlugin.create({ height: stage.px(190) })],
    }),
  );

  ws.on('ready', () => stage.say('Chirp up, three chords, chirp down, a burst of noise.'));
  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws, { speed: 1.2 });
  return stage.dispose;
};

export default mount;
