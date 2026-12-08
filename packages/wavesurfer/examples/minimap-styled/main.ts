// Styled Minimap Overlay: overlayColor, wave colours and height restyle the minimap window
import WaveSurfer from 'wavesurfer.js';
import MinimapPlugin, { type MinimapPluginOptions } from 'wavesurfer.js/dist/plugins/minimap.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const LOOKS: MinimapPluginOptions[] = [
  { waveColor: '#4a5575', progressColor: '#c9a94f', overlayColor: 'rgba(255, 255, 255, 0.15)' },
  { waveColor: '#5b8a72', progressColor: '#c4f1d6', overlayColor: 'rgba(80, 220, 140, 0.25)', barWidth: 2, barGap: 1, barRadius: 1 },
  { waveColor: '#8a4a6a', progressColor: '#ffb3d1', overlayColor: 'rgba(255, 90, 150, 0.3)', barWidth: 4, barGap: 2, barRadius: 4 },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The overlay is the draggable window. Everything else is ordinary waveform styling.' });
  let height = 46;
  let overlay = '#ffffff';

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(100),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 2,
      barGap: 1,
      minPxPerSec: stage.preview ? 24 : 60,
      plugins: [],
    }),
  );

  const make = (i: number, extra: MinimapPluginOptions = {}): MinimapPluginOptions => ({ height: stage.px(height), ...LOOKS[i], ...extra });
  let look = 0;
  let minimap = ws.registerPlugin(MinimapPlugin.create(make(0)));
  const use = (extra: MinimapPluginOptions = {}): void => {
    minimap.destroy();
    minimap = ws.registerPlugin(MinimapPlugin.create(make(look, extra)));
    stage.say(`overlayColor ${extra.overlayColor ?? LOOKS[look]!.overlayColor}`);
  };
  stage.select('Look', {
    options: [
      { value: 0, label: 'Quiet' },
      { value: 1, label: 'Green bars' },
      { value: 2, label: 'Pink blocks' },
    ],
    value: 0,
    onChange: (i) => ((look = i), use()),
  });
  stage.slider('Height', { min: 24, max: 90, step: 2, value: height, onInput: (v) => ((height = v), use()) });
  stage.color('Overlay', { value: overlay, onInput: (hex) => ((overlay = hex), use({ overlayColor: `${hex}55` })) });
  stage.say(`overlayColor ${LOOKS[0]!.overlayColor}`);

  if (stage.preview) stage.every(2400, (i) => ((look = (i + 1) % LOOKS.length), use()));
  stage.drift(ws, { speed: 3 });
  return stage.dispose;
};

export default mount;
