// FFT Size and Window Function: fftSamples trades time detail for pitch detail, windowFunc shapes the leakage
import WaveSurfer from 'wavesurfer.js';
import SpectrogramPlugin, { type SpectrogramPluginOptions } from 'wavesurfer.js/dist/plugins/spectrogram.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { RATE } from '../../shared/samples.ts';

type WindowFunc = NonNullable<SpectrogramPluginOptions['windowFunc']>;
const WINDOWS: WindowFunc[] = ['hann', 'hamming', 'blackman', 'bartlett', 'cosine', 'rectangular'];
const SIZES = [128, 256, 512, 1024, 2048];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Short windows blur pitch but keep the chord stabs sharp in time; long ones do the opposite.' });
  const spectrogram = SpectrogramPlugin.create({ height: stage.px(210), fftSamples: 512, windowFunc: 'hann', scale: 'logarithmic', frequencyMin: 50, frequencyMax: 6000 });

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

  let fft = 512;
  let fn: WindowFunc = 'hann';
  // fftSamples and windowFunc are analysis options: setOptions recomputes and redraws.
  const apply = (): void => {
    stage.say(`fftSamples ${fft}, windowFunc '${fn}'`);
    spectrogram.setOptions({ fftSamples: fft, windowFunc: fn }).catch(() => undefined);
  };
  stage.select('fftSamples', { options: SIZES.map((n) => ({ value: n, label: String(n) })), value: fft, onChange: (n) => ((fft = n), apply()) });
  stage.select<WindowFunc>('windowFunc', { options: WINDOWS.map((w) => ({ value: w, label: w })), value: fn, onChange: (w) => ((fn = w), apply()) });
  stage.say("fftSamples 512, windowFunc 'hann'");

  if (stage.preview) {
    stage.every(2800, (i) => {
      fft = SIZES[(i + 1) % SIZES.length]!;
      fn = WINDOWS[(i + 1) % WINDOWS.length]!;
      apply();
    });
  }
  stage.drift(ws, { speed: 1.2 });
  return stage.dispose;
};

export default mount;
