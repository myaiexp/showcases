// Song Sections: a 48-second song marked up with regions, a timeline, a minimap and hover times
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';
import TimelinePlugin from 'wavesurfer.js/dist/plugins/timeline.esm.js';
import MinimapPlugin from 'wavesurfer.js/dist/plugins/minimap.esm.js';
import HoverPlugin from 'wavesurfer.js/dist/plugins/hover.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const SECTIONS = [
  { name: 'intro', color: 'rgba(120, 144, 156, 0.25)' },
  { name: 'verse', color: 'rgba(66, 165, 245, 0.25)' },
  { name: 'chorus', color: 'rgba(255, 167, 38, 0.3)' },
  { name: 'break', color: 'rgba(171, 71, 188, 0.25)' },
  { name: 'chorus', color: 'rgba(255, 167, 38, 0.3)' },
  { name: 'outro', color: 'rgba(120, 144, 156, 0.25)' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a section to play just that part; drag the minimap to move around.' });
  const regions = RegionsPlugin.create();

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('song'),
      height: stage.px(140),
      waveColor: '#5c6b8a',
      progressColor: '#e8c26a',
      cursorColor: '#fff3c4',
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      minPxPerSec: stage.preview ? 24 : 40,
      autoCenter: true,
      plugins: [
        regions,
        TimelinePlugin.create({ height: stage.px(20), primaryLabelInterval: 8, timeInterval: 1, style: { color: '#9aa3b5' } }),
        MinimapPlugin.create({
          height: stage.px(36),
          waveColor: '#3b4458',
          progressColor: '#8a7444',
          overlayColor: 'rgba(255, 255, 255, 0.12)',
          insertPosition: 'beforebegin',
        }),
        HoverPlugin.create({ lineColor: '#fff3c4', labelBackground: '#222', labelColor: '#fff3c4', labelSize: 11 }),
      ],
    }),
  );

  // One region per eight-second section, coloured by its part of the song.
  ws.on('decode', () => {
    SECTIONS.forEach(({ name, color }, i) => {
      regions.addRegion({ start: i * 8, end: i * 8 + 8, content: name, color, drag: false, resize: false });
    });
  });

  ws.on('ready', () => stage.say('Click a section to hear it, or press Play.'));
  regions.on('region-in', (region) => stage.say(`Now playing: ${region.content?.textContent ?? ''}`));
  regions.on('region-clicked', (region, e) => {
    e.stopPropagation();
    region.play(true);
  });

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.slider('Zoom (px/s)', { min: 10, max: 200, step: 1, value: 40, onInput: (v) => ws.zoom(v) });
  stage.drift(ws, { speed: 2.5 });
  return stage.dispose;
};

export default mount;
