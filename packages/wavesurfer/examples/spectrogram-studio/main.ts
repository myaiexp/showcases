// Spectrogram Studio: a waveform over a spectrogram with a hand-built colour map, frequency labels, hover and marked-up chirps
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';
import SpectrogramPlugin from 'wavesurfer.js/dist/plugins/spectrogram.esm.js';
import TimelinePlugin from 'wavesurfer.js/dist/plugins/timeline.esm.js';
import HoverPlugin from 'wavesurfer.js/dist/plugins/hover.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { RATE } from '../../shared/samples.ts';

type Stop = [at: number, r: number, g: number, b: number];

/** A 256-entry colour map (r, g, b, alpha as 0..1) blended between colour stops. */
function makeMap(stops: Stop[]): number[][] {
  return Array.from({ length: 256 }, (_, i) => {
    const x = i / 255;
    const hi = Math.max(1, stops.findIndex((s) => s[0] >= x));
    const [a0, ...c0] = stops[hi - 1]!;
    const [a1, ...c1] = stops[hi]!;
    const f = (x - a0) / (a1 - a0);
    return [...c0.map((c, k) => (c + (c1[k]! - c) * f) / 255), 1];
  });
}

const MAPS = {
  ember: makeMap([[0, 6, 4, 20], [0.25, 70, 12, 110], [0.5, 200, 40, 90], [0.75, 255, 150, 30], [1, 255, 250, 200]]),
  glacier: makeMap([[0, 2, 8, 24], [0.4, 20, 70, 140], [0.75, 90, 200, 230], [1, 250, 255, 255]]),
  acid: makeMap([[0, 0, 0, 0], [0.5, 20, 160, 60], [1, 230, 255, 120]]),
};

const MARKS: [string, number, number, string][] = [
  ['rising chirp', 0, 2, 'rgba(255, 209, 102, 0.22)'],
  ['chord', 2.2, 3.0, 'rgba(120, 220, 160, 0.22)'],
  ['chord', 3.1, 3.9, 'rgba(120, 220, 160, 0.22)'],
  ['chord', 4.0, 4.8, 'rgba(120, 220, 160, 0.22)'],
  ['falling chirp', 5, 7, 'rgba(255, 140, 140, 0.22)'],
  ['noise', 7.1, 7.7, 'rgba(160, 170, 255, 0.28)'],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hover for a time, click to seek. The colour map, scale and gain redraw the spectrogram live.' });
  const regions = RegionsPlugin.create();
  const spectrogram = SpectrogramPlugin.create({
    height: stage.px(210),
    labels: true,
    labelsColor: '#e8e6df',
    labelsBackground: 'rgba(0, 0, 0, 0.45)',
    colorMap: MAPS.ember,
    scale: 'logarithmic',
    fftSamples: 1024,
    frequencyMax: 8000,
    frequencyMin: 40,
  });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('sweep'),
      sampleRate: RATE, // decode at the clip's own rate, or everything above 4 kHz is lost
      height: stage.px(70),
      waveColor: '#8fa6d6',
      progressColor: '#f2c14e',
      cursorColor: '#fff',
      plugins: [
        spectrogram,
        regions,
        TimelinePlugin.create({ height: stage.px(18), style: { color: '#9aa3b5' } }),
        HoverPlugin.create({ lineColor: '#fff', labelBackground: '#111', labelColor: '#fff', labelSize: 11 }),
      ],
    }),
  );

  ws.on('decode', () => {
    for (const [content, start, end, color] of MARKS) {
      regions.addRegion({ start, end, content, color, drag: false, resize: false });
    }
  });
  ws.on('ready', () => stage.say('A chirp climbs, three chords stab, a chirp falls, then a noise burst.'));
  regions.on('region-clicked', (region, e) => {
    e.stopPropagation();
    region.play(true);
  });

  // setOptions redraws: colorMap is a display option, scale and gainDB re-run the analysis.
  const redraw = (o: Parameters<typeof spectrogram.setOptions>[0]): void => {
    spectrogram.setOptions(o).catch((err: unknown) => {
      if (!(err instanceof DOMException && err.name === 'AbortError')) console.error(err);
    });
  };
  stage.select<keyof typeof MAPS>('Colours', {
    options: [
      { value: 'ember', label: 'Ember' },
      { value: 'glacier', label: 'Glacier' },
      { value: 'acid', label: 'Acid' },
    ],
    value: 'ember',
    onChange: (name) => redraw({ colorMap: MAPS[name] }),
  });
  stage.select<'linear' | 'logarithmic' | 'mel' | 'bark' | 'erb'>('Scale', {
    options: (['linear', 'logarithmic', 'mel', 'bark', 'erb'] as const).map((s) => ({ value: s, label: s })),
    value: 'logarithmic',
    onChange: (scale) => redraw({ scale }),
  });
  stage.slider('Gain (dB)', { min: 0, max: 60, step: 1, value: 20, onInput: (gainDB) => redraw({ gainDB }) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 1.2 });
  return stage.dispose;
};

export default mount;
