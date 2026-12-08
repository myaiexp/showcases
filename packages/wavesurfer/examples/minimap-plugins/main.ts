// Minimap With Its Own Plugins: the minimap takes WaveSurfer options, so it can carry a Regions plugin of its own, above the waveform
import WaveSurfer from 'wavesurfer.js';
import MinimapPlugin from 'wavesurfer.js/dist/plugins/minimap.esm.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SECTIONS: [string, string][] = [
  ['intro', 'rgba(120, 144, 156, 0.45)'],
  ['verse', 'rgba(66, 165, 245, 0.45)'],
  ['chorus', 'rgba(255, 167, 38, 0.5)'],
  ['break', 'rgba(171, 71, 188, 0.45)'],
  ['chorus', 'rgba(255, 167, 38, 0.5)'],
  ['outro', 'rgba(120, 144, 156, 0.45)'],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The song map above the waveform is a minimap with its own Regions plugin.' });
  const mapRegions = RegionsPlugin.create();
  const minimap = MinimapPlugin.create({
    height: stage.px(50),
    insertPosition: 'beforebegin', // above the main waveform
    waveColor: '#56627f',
    progressColor: '#b99d4f',
    overlayColor: 'rgba(255, 255, 255, 0.14)',
    plugins: [mapRegions], // ordinary WaveSurfer option, applied to the minimap's own instance
  });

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
      plugins: [minimap],
    }),
  );

  // The minimap decodes the clip itself; its ready event says when regions can be added.
  minimap.on('ready', () => {
    SECTIONS.forEach(([content, color], i) => {
      mapRegions.addRegion({ start: i * 8, end: i * 8 + 8, content, color, drag: false, resize: false });
    });
    stage.say('Section map in the minimap, waveform below.');
  });
  mapRegions.on('region-clicked', (region, e) => {
    e.stopPropagation();
    ws.setTime(region.start);
  });

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws, { speed: 3 });
  return stage.dispose;
};

export default mount;
