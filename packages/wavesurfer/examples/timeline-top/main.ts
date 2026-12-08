// Timeline on Top: insertPosition 'beforebegin' puts the timeline above the waveform instead of below
import WaveSurfer from 'wavesurfer.js';
import TimelinePlugin, { type TimelinePluginOptions } from 'wavesurfer.js/dist/plugins/timeline.esm.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The player grows by the timeline height; the cursor and progress still cover the waveform.' });
  const make = (top: boolean): TimelinePluginOptions => ({
    height: stage.px(26),
    timeInterval: 1,
    primaryLabelInterval: 2,
    style: { color: '#c8cfdd', fontSize: stage.preview ? '9px' : '12px' },
    ...(top ? { insertPosition: 'beforebegin' as const } : {}),
  });

  const ws = stage.own(
    WaveSurfer.create({
      container: stage.pane(),
      url: stage.audio('melody'),
      height: stage.px(120),
      waveColor: '#7a8fb8',
      progressColor: '#f2c14e',
      barWidth: 3,
      barGap: 1,
      barRadius: 2,
      plugins: [],
    }),
  );

  let timeline = ws.registerPlugin(TimelinePlugin.create(make(true)));
  const place = (top: boolean): void => {
    timeline.destroy();
    timeline = ws.registerPlugin(TimelinePlugin.create(make(top)));
    stage.say(top ? "insertPosition: 'beforebegin' (above)" : 'no insertPosition (below, the default)');
  };
  stage.toggle("insertPosition: 'beforebegin'", { checked: true, onChange: place });
  stage.say("insertPosition: 'beforebegin' (above)");

  if (stage.preview) stage.every(2500, (i) => place(i % 2 === 1));
  stage.drift(ws);
  return stage.dispose;
};

export default mount;
