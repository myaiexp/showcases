// Regions on One Channel: channelIdx pins a region to one channel of a split stereo waveform
import WaveSurfer from 'wavesurfer.js';
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag across the waveform to draw a region on the channel you pick.' });
  const regions = RegionsPlugin.create();

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('stereo'),
      height: stage.px(160),
      splitChannels: [
        { waveColor: '#e0a458', progressColor: '#a06a1c' },
        { waveColor: '#6ec1e4', progressColor: '#2d7fa3' },
      ],
      cursorColor: '#fff3c4',
      barWidth: 2,
      barGap: 1,
      plugins: [regions],
    }),
  );

  // channelIdx 0 covers the top waveform, 1 the bottom one, and -1 (the default) both.
  ws.on('decode', () => {
    regions.addRegion({ start: 0.5, end: 3.5, content: 'left: bass', color: 'rgba(224, 164, 88, 0.35)', channelIdx: 0 });
    regions.addRegion({ start: 2, end: 6, content: 'right: melody', color: 'rgba(110, 193, 228, 0.35)', channelIdx: 1 });
    regions.addRegion({ start: 6.2, end: 7.8, content: 'both', color: 'rgba(200, 200, 200, 0.25)' });
  });

  let channelIdx = 0;
  let disable = regions.enableDragSelection({ color: 'rgba(120, 220, 160, 0.35)', channelIdx });
  stage.onDispose(() => disable());
  stage.select('New regions on', {
    options: [
      { value: 0, label: 'left (0)' },
      { value: 1, label: 'right (1)' },
      { value: -1, label: 'both (-1)' },
    ],
    value: 0,
    onChange: (idx) => {
      disable();
      channelIdx = idx;
      disable = regions.enableDragSelection({ color: 'rgba(120, 220, 160, 0.35)', channelIdx });
    },
  });
  regions.on('region-created', (r) => stage.info(`region-created: channelIdx ${r.channelIdx}, ${r.start.toFixed(2)}s to ${r.end.toFixed(2)}s`));
  regions.on('region-clicked', (r, e) => {
    e.stopPropagation();
    r.play(true);
  });
  stage.say('Each region covers one channel, or both.');

  stage.drift(ws);
  return stage.dispose;
};

export default mount;
