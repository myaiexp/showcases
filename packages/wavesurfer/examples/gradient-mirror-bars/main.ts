// Gradient Mirror Bars: CanvasGradient colours on split stereo channels, bars growing from a shared centre line
import WaveSurfer from 'wavesurfer.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Stops = [number, string][];
interface Palette {
  /** Wave and progress stops for the left channel (top half) and the right channel (bottom half). */
  left: [Stops, Stops];
  right: [Stops, Stops];
}

const PALETTES: Record<string, Palette> = {
  sunset: {
    left: [[[0, '#ff4d6d'], [1, '#ffb347']], [[0, '#ffffff'], [1, '#ffe08a']]],
    right: [[[0, '#7b2ff7'], [1, '#3a86ff']], [[0, '#c3a6ff'], [1, '#ffffff']]],
  },
  ocean: {
    left: [[[0, '#00b4d8'], [1, '#90e0ef']], [[0, '#caf0f8'], [1, '#ffffff']]],
    right: [[[0, '#023e8a'], [1, '#0077b6']], [[0, '#48cae4'], [1, '#caf0f8']]],
  },
  forest: {
    left: [[[0, '#2d6a4f'], [1, '#95d5b2']], [[0, '#d8f3dc'], [1, '#ffffff']]],
    right: [[[0, '#774936'], [1, '#e6b17e']], [[0, '#f4e3cf'], [1, '#ffffff']]],
  },
};

/** A top-to-bottom CanvasGradient. The canvases are drawn in device pixels, so scale the height. */
function gradient(height: number, stops: Stops): CanvasGradient {
  const ctx = document.createElement('canvas').getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, height * Math.max(1, window.devicePixelRatio));
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The left channel stands on the centre line, the right one hangs from it.' });
  const half = stage.px(64);

  const channels = (p: Palette) => [
    { waveColor: gradient(half, p.left[0]), progressColor: gradient(half, p.left[1]), barAlign: 'bottom' as const },
    { waveColor: gradient(half, p.right[0]), progressColor: gradient(half, p.right[1]), barAlign: 'top' as const },
  ];

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('stereo'),
      height: half, // with splitChannels the height is per channel
      splitChannels: channels(PALETTES.sunset!),
      barWidth: 4,
      barGap: 2,
      barRadius: 2,
      barMinHeight: 1,
      cursorColor: '#ffffff',
    }),
  );

  stage.select('Palette', {
    options: Object.keys(PALETTES).map((k) => ({ value: k, label: k })),
    onChange: (k) => ws.setOptions({ splitChannels: channels(PALETTES[k]!) }),
  });
  stage.slider('Bar width', { min: 1, max: 10, step: 1, value: 4, onInput: (v) => ws.setOptions({ barWidth: v }) });
  stage.slider('Bar height', { min: 0.3, max: 1.5, step: 0.05, value: 1, onInput: (v) => ws.setOptions({ barHeight: v }) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });

  stage.drift(ws, { speed: 1.2 });
  stage.say('Bass on the left, melody on the right');
  return stage.dispose;
};

export default mount;
