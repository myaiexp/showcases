// Windowed Spectrogram: rendering 'windowed' computes only the part you can see, so a long clip stays light
import WaveSurfer from 'wavesurfer.js';
import SpectrogramPlugin from 'wavesurfer.js/dist/plugins/spectrogram.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { RATE } from '../../shared/samples.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Scroll the zoomed waveform: new segments are computed as they come into view.' });
  const spectrogram = SpectrogramPlugin.create({
    rendering: 'windowed',
    progressiveLoading: true, // keep computing the rest of the song in the background
    height: stage.px(180),
    labels: true,
    labelsColor: '#fff',
    labelsBackground: 'rgba(0,0,0,0.4)',
    scale: 'mel',
    frequencyMax: 8000,
    fftSamples: 512,
  });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      sampleRate: RATE,
      height: stage.px(60),
      waveColor: '#8fa6d6',
      progressColor: '#f2c14e',
      barWidth: 2,
      barGap: 1,
      minPxPerSec: stage.preview ? 40 : 80,
      plugins: [spectrogram],
    }),
  );

  spectrogram.on('progress', (p) => stage.info(`background load ${Math.round(p * 100)}%`));
  spectrogram.on('ready', () => stage.say('Windowed: only the visible segments are drawn.'));
  ws.on('scroll', (a, b) => stage.info(`visible ${a.toFixed(1)}s to ${b.toFixed(1)}s, loaded ${Math.round(spectrogram.getLoadingProgress())}%`));

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.slider('Zoom (px/s)', { min: 30, max: 200, step: 1, value: 80, onInput: (v) => ws.zoom(v) });
  stage.drift(ws, { speed: 4 });
  return stage.dispose;
};

export default mount;
