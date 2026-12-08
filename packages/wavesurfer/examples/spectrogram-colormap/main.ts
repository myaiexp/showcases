// Spectrogram Colour Maps: the three named colorMap values and your own 256-entry array, swapped with setOptions
import WaveSurfer from 'wavesurfer.js';
import SpectrogramPlugin from 'wavesurfer.js/dist/plugins/spectrogram.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { RATE } from '../../shared/samples.ts';

/** 256 rows of [r, g, b, alpha] (0..1): dark blue rising through red to pale yellow. */
const SUNSET: number[][] = Array.from({ length: 256 }, (_, i) => {
  const x = i / 255;
  return [Math.min(1, x * 1.5), Math.max(0, Math.min(1, x * 2 - 0.9)), Math.max(0, 0.45 - x), 1];
});
const MAPS = { roseus: 'roseus', gray: 'gray', igray: 'igray', sunset: SUNSET } as const;
type MapName = keyof typeof MAPS;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'colorMap is a display option: changing it redraws from the data already computed.' });
  const spectrogram = SpectrogramPlugin.create({ height: stage.px(190), colorMap: 'roseus' });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('sweep'),
      sampleRate: RATE,
      height: stage.px(60),
      waveColor: '#8fa6d6',
      progressColor: '#f2c14e',
      barWidth: 2,
      barGap: 1,
      plugins: [spectrogram],
    }),
  );

  const use = (name: MapName): void => {
    stage.say(`colorMap: ${name === 'sunset' ? 'your own 256-entry array' : `'${name}'`}`);
    spectrogram.setOptions({ colorMap: MAPS[name] }).catch(() => undefined);
  };
  stage.select<MapName>('colorMap', { options: (Object.keys(MAPS) as MapName[]).map((k) => ({ value: k, label: k })), value: 'roseus', onChange: use });
  stage.slider('Gain (dB)', { min: 0, max: 50, step: 1, value: 20, onInput: (gainDB) => void spectrogram.setOptions({ gainDB }).catch(() => undefined) });
  stage.say("colorMap: 'roseus' (the default)");

  if (stage.preview) {
    const names = Object.keys(MAPS) as MapName[];
    stage.every(2500, (i) => use(names[(i + 1) % names.length]!));
  }
  stage.drift(ws, { speed: 1.2 });
  return stage.dispose;
};

export default mount;
