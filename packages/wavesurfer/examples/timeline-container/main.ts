// Timeline in Its Own Container: the container option draws the timeline in any element, here a strip of its own
import WaveSurfer from 'wavesurfer.js';
import TimelinePlugin from 'wavesurfer.js/dist/plugins/timeline.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The timeline is outside the waveform, yet follows its scroll. Play, or drag the scroll bar.' });
  // A second pane is the timeline's home; it keeps its own height, so no space is taken from the waveform.
  const waveform = stage.pane();
  const strip = stage.pane({ label: 'timeline container', height: 46 });
  strip.style.background = 'rgba(255, 255, 255, 0.06)';
  strip.style.borderRadius = '4px';

  const ws = stage.own(
    WaveSurfer.create({
      container: waveform,
      url: stage.audio('song'),
      height: stage.px(110),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      cursorColor: '#fff3c4',
      barWidth: 2,
      barGap: 1,
      minPxPerSec: stage.preview ? 24 : 50,
      plugins: [
        TimelinePlugin.create({
          container: strip,
          height: stage.px(46),
          timeInterval: 1,
          primaryLabelInterval: 4,
          secondaryLabelInterval: 2,
          style: { color: '#f2c14e', fontSize: stage.preview ? '9px' : '12px' },
        }),
      ],
    }),
  );

  stage.say('The ticks live in their own container.');
  stage.button('Play / pause', { onClick: () => void ws.playPause() });
  stage.drift(ws, { speed: 3 });
  return stage.dispose;
};

export default mount;
