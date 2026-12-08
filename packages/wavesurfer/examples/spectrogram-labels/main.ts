// Spectrogram Labels: labels, labelsColor, labelsHzColor and labelsBackground draw the frequency axis
import WaveSurfer from 'wavesurfer.js';
import SpectrogramPlugin, { type SpectrogramPluginOptions } from 'wavesurfer.js/dist/plugins/spectrogram.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { RATE } from '../../shared/samples.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Label options are fixed once the plugin exists, so each change registers a fresh plugin.' });
  let labels = true;
  let color = '#ffffff';
  let hzColor = '#ffd166';
  let background = '#000000';

  const make = (): SpectrogramPluginOptions => ({
    height: stage.px(200),
    labels,
    labelsColor: color,
    labelsHzColor: hzColor,
    labelsBackground: `${background}88`,
    scale: 'mel',
  });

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
      plugins: [],
    }),
  );

  let spectrogram = ws.registerPlugin(SpectrogramPlugin.create(make()));
  const rebuild = (): void => {
    spectrogram.destroy();
    spectrogram = ws.registerPlugin(SpectrogramPlugin.create(make()));
    stage.say(labels ? `labels on, labelsColor ${color}, labelsHzColor ${hzColor}` : 'labels: false');
  };
  stage.toggle('labels', { checked: true, onChange: (on) => ((labels = on), rebuild()) });
  stage.color('labelsColor', { value: color, onInput: (hex) => ((color = hex), rebuild()) });
  stage.color('labelsHzColor', { value: hzColor, onInput: (hex) => ((hzColor = hex), rebuild()) });
  stage.color('labelsBackground', { value: background, onInput: (hex) => ((background = hex), rebuild()) });
  stage.say('labels on, mel scale');

  // The card flips the axis labels on and off.
  if (stage.preview) stage.every(3200, (i) => ((labels = i % 2 === 1), rebuild()));
  stage.drift(ws, { speed: 1.2 });
  return stage.dispose;
};

export default mount;
