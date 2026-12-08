// Timeline Offset and Style: timeOffset slides the ticks along the waveform and style recolours them
import WaveSurfer from 'wavesurfer.js';
import TimelinePlugin, { type TimelinePluginOptions } from 'wavesurfer.js/dist/plugins/timeline.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'timeOffset moves every notch by that many seconds; style takes any CSS properties.' });
  let timeOffset = 0.5;
  let color = '#7ee0a8';
  let opacity = 0.35;

  const make = (): TimelinePluginOptions => ({
    height: stage.px(30),
    timeInterval: 1,
    primaryLabelInterval: 2,
    secondaryLabelInterval: 1,
    secondaryLabelOpacity: opacity,
    timeOffset,
    style: { color, fontSize: stage.preview ? '9px' : '13px', fontWeight: 'bold', background: 'rgba(255, 255, 255, 0.05)' },
  });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(110),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [],
    }),
  );

  let timeline = ws.registerPlugin(TimelinePlugin.create(make()));
  const rebuild = (): void => {
    timeline.destroy();
    timeline = ws.registerPlugin(TimelinePlugin.create(make()));
    stage.say(`timeOffset ${timeOffset}s, secondaryLabelOpacity ${opacity}`);
  };
  stage.slider('timeOffset (s)', { min: -1, max: 1.5, step: 0.25, value: timeOffset, onInput: (v) => ((timeOffset = v), rebuild()) });
  stage.slider('secondaryLabelOpacity', { min: 0, max: 1, step: 0.05, value: opacity, onInput: (v) => ((opacity = v), rebuild()) });
  stage.color('style.color', { value: color, onInput: (hex) => ((color = hex), rebuild()) });
  stage.say(`timeOffset ${timeOffset}s, secondaryLabelOpacity ${opacity}`);

  if (stage.preview) {
    const offsets = [0, 0.5, 1, 0.5];
    stage.every(1800, (i) => ((timeOffset = offsets[i % offsets.length]!), rebuild()));
  }
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
