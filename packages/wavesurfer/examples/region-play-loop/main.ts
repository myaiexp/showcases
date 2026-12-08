// Play and Loop a Region: region.play() with and without stopAtEnd, and a loop built on region-out
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin, { type Region } from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a region to play it. With "Loop" on it repeats; with "Stop at end" off it plays on past the end.' });
  const regions = RegionsPlugin.create();
  let loop = true;
  let stopAtEnd = true;
  let current: Region | null = null;

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('beat'),
      height: stage.px(130),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 2,
      barGap: 1,
      plugins: [regions],
    }),
  );

  ws.on('decode', () => {
    regions.addRegion({ start: 0, end: 2, content: 'bar 1', color: 'rgba(66, 165, 245, 0.3)' });
    regions.addRegion({ start: 2, end: 4, content: 'bar 2', color: 'rgba(255, 167, 38, 0.3)' });
    regions.addRegion({ start: 4, end: 8, content: 'bars 3 and 4', color: 'rgba(171, 71, 188, 0.3)' });
  });

  regions.on('region-clicked', (region, e) => {
    e.stopPropagation();
    current = region;
    region.play(stopAtEnd); // true: pause at region.end; false: keep playing
  });
  // region-out fires when the playhead crosses the end, so start the same region again.
  regions.on('region-out', (region) => {
    if (loop && region === current) region.play(stopAtEnd);
  });
  regions.on('region-in', (region) => stage.say(`Inside ${region.content?.textContent}`));

  stage.toggle('Loop', { checked: loop, onChange: (on) => (loop = on) });
  stage.toggle('Stop at end', { checked: stopAtEnd, onChange: (on) => (stopAtEnd = on) });
  stage.button('Pause', { onClick: () => ws.pause() });

  // Cards cannot play: step the cursor round the middle region so region-in and region-out still fire.
  stage.drift(ws, { from: 1.2, to: 4.8, speed: 1.5 });
  return stage.dispose;
};

export default mount;
