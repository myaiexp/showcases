// Adding Regions: addRegion with a start, an end, a label and a colour, and region.play on click
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a region to play it; drag it or its edges to change it.' });
  const regions = RegionsPlugin.create();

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

  // Regions need the duration, so add them once the clip is decoded.
  ws.on('decode', () => {
    regions.addRegion({ start: 0.5, end: 2.5, content: 'Rise', color: 'rgba(66, 165, 245, 0.3)' });
    regions.addRegion({ start: 3, end: 5, content: 'Peak', color: 'rgba(255, 167, 38, 0.3)' });
    regions.addRegion({ start: 5.5, end: 7.5, content: 'Fall', color: 'rgba(171, 71, 188, 0.3)' });
  });

  regions.on('region-clicked', (region, e) => {
    e.stopPropagation();
    region.play(true); // true: stop at the region's end
  });
  regions.on('region-created', (region) => stage.info(`region-created: ${region.content?.textContent} (${region.start.toFixed(2)}s to ${region.end.toFixed(2)}s)`));
  stage.say('Three regions: start, end, content and colour.');

  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
