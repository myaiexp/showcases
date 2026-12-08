// Markers Without an End: a region given only a start becomes a flag at one moment
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const NAMES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a marker to seek to it; drag one to move it. Add one at the playhead with the button.' });
  const regions = RegionsPlugin.create();
  let count = 0;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(130),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      cursorColor: '#fff3c4',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [regions],
    }),
  );

  /** No `end`: the region has zero length, so the plugin draws a marker with its label. */
  function addMarker(time: number): void {
    const name = NAMES[count++ % NAMES.length]!;
    regions.addRegion({ start: time, content: name, color: `hsl(${(count * 55) % 360}, 80%, 60%)`, resize: false });
  }

  ws.on('decode', () => [0, 2, 4, 6].forEach(addMarker));
  regions.on('region-clicked', (region, e) => {
    e.stopPropagation();
    ws.setTime(region.start);
  });
  regions.on('region-updated', (region) => stage.say(`Marker ${region.content?.textContent} moved to ${region.start.toFixed(2)}s`));
  stage.say('Markers are regions with no end.');

  stage.button('Add marker at playhead', { onClick: () => addMarker(ws.getCurrentTime()) });
  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
